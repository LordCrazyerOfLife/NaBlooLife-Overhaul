/*! Copyright (c) 2026 Your Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
(() => {
  const e = (e) => `emoji/${e}.png`,
    t = {
      Action: "1f4a5",
      Comedy: "1f3ad",
      Drama: "1f3ad",
      Horror: "1f47b",
      Romance: "2764-fe0f",
      "Sci-Fi": "1f680",
      Thriller: "1f52a",
      Western: "1f920",
      Fantasy: "1f31f",
      Musical: "1f3b5",
      Animated: "1f3a8",
      Mystery: "1f575-fe0f",
    },
    a = (a) => e(t[a] || "1f3ac"),
    o = [
      FL_I18N.L("ACTING_THE_NINTH_ELEMENT"),
      FL_I18N.L("ACTING_ILLEGALLY_BLONDE"),
      FL_I18N.L("ACTING_30_GOING_ON_13"),
      FL_I18N.L("ACTING_FEAR_OF_CLOTHING_IN_LAS"),
      FL_I18N.L("ACTING_WERE_WE_THERE"),
      FL_I18N.L("ACTING_MERMAID_OF_THE_LIGHT"),
      FL_I18N.L("ACTING_A_DOOZY_IN_DJIBOUTI"),
      FL_I18N.L("ACTING_THE_NORWEGIAN_CANDIDATE"),
      FL_I18N.L("ACTING_HOMIES"),
      FL_I18N.L("ACTING_UNTRUE_GRIT"),
      FL_I18N.L("ACTING_PULP_FRICTION"),
      FL_I18N.L("ACTING_THE_DARK_NIGHT_SHIFT"),
      FL_I18N.L("ACTING_JURASSIC_PARKING"),
      FL_I18N.L("ACTING_SAVING_PRIVATE_BRIAN"),
      FL_I18N.L("ACTING_THE_SILENCE_OF_THE_CLAMS"),
      FL_I18N.L("ACTING_GONE_WITH_THE_WINDBREAKER"),
      FL_I18N.L("ACTING_BACK_TO_THE_FUTON"),
      FL_I18N.L("ACTING_THE_GODMOTHER"),
      FL_I18N.L("ACTING_FORREST_JUMP"),
      FL_I18N.L("ACTING_TITANIC_TWO_THE_ICEBERG_RETURNS"),
      FL_I18N.L("ACTING_PLANET_OF_THE_GRAPES"),
      FL_I18N.L("ACTING_RAIDERS_OF_THE_LOST_BARK"),
      FL_I18N.L("ACTING_GOOD_WILL_BUNTING"),
      FL_I18N.L("ACTING_THE_WIZARD_OF_OZZIE"),
      FL_I18N.L("ACTING_NO_COUNTRY_FOR_YOUNG_MEN"),
      FL_I18N.L("ACTING_THE_FAST_AND_THE_CURIOUS"),
      FL_I18N.L("ACTING_MEAN_GHOULS"),
      FL_I18N.L("ACTING_TOY_SAGA"),
      FL_I18N.L("ACTING_FINDING_NEMESIS"),
      FL_I18N.L("ACTING_KUNG_FU_PANDEMONIUM"),
      FL_I18N.L("ACTING_THE_GRAND_BUDAPEST_MOTEL"),
      FL_I18N.L("ACTING_INCEPTION_DECEPTION"),
      FL_I18N.L("ACTING_MAD_MAX_FURRY_ROAD"),
      FL_I18N.L("ACTING_LORD_OF_THE_KINGS"),
      FL_I18N.L("ACTING_HARRY_POTTER_AND_THE_MISSING"),
      FL_I18N.L("ACTING_THE_SOCIAL_NOTWORK"),
      FL_I18N.L("ACTING_AVATAR_THE_WAY_OF_WETNESS"),
      FL_I18N.L("ACTING_GET_OUTTA_HERE"),
      FL_I18N.L("ACTING_KNIVES_DOWN"),
      FL_I18N.L("ACTING_DUNE_BUGGY"),
      FL_I18N.L("ACTING_LA_LA_LANDLORD"),
      FL_I18N.L("ACTING_THE_REVENANT_RETURNS"),
      FL_I18N.L("ACTING_WHIPLASH_LITE"),
      FL_I18N.L("ACTING_BIRD_BOX_OFFICE"),
      FL_I18N.L("ACTING_A_QUIET_PLACE_TO_NAP"),
      FL_I18N.L("ACTING_TOP_GUN_MAVERICK_S_MOM"),
      FL_I18N.L("ACTING_DO_YOU_KNOW_THE_WAY"),
      FL_I18N.L("ACTING_ROMEO_JULIET"),
      FL_I18N.L("ACTING_NIGHT_AT_THE_MAUSOLEUM"),
      FL_I18N.L("TIMBER_METALS_THE_HANGUNDER"),
      FL_I18N.L("ACTING_SUPERBADDER"),
      FL_I18N.L("TIMBER_METALS_STEP_BROTHERS_IN_LAW"),
      FL_I18N.L("ACTING_BRIDESMAIDS_OF_HONOR"),
      FL_I18N.L("ACTING_THE_NOTEBOOK_PRO"),
      FL_I18N.L("ACTING_PIRATES_OF_THE_CARRY_ON"),
      FL_I18N.L("ACTING_MEN_IN_BEIGE"),
      FL_I18N.L("ACTING_GHOSTBUSTED"),
      FL_I18N.L("ACTING_THE_MATRIX_REVOLTS"),
      FL_I18N.L("ACTING_INTERSTELLAR_OVERDRIVE"),
      "Spider-Mann",
      FL_I18N.L("ACTING_IRON_WOMAN"),
      FL_I18N.L("ACTING_THE_INCREDIBLE_SULK"),
      FL_I18N.L("ACTING_PAW_PATROL_THE_RECKONING"),
    ],
    i = [
      FL_I18N.L("ACTING_THE_GOLDEN_PEARLS"),
      FL_I18N.L("ACTING_SEAMSTRESSES_WHO_THREAD"),
      FL_I18N.L("ACTING_BREAKING_BREAD"),
      FL_I18N.L("ACTING_STRANGER_TINGS"),
      FL_I18N.L("ACTING_GAME_OF_PHONES"),
      FL_I18N.L("ACTING_THE_OFFICE_PARTY"),
      FL_I18N.L("ACTING_FRIENDS_WITH_BENEFITS_PACKAGE"),
      FL_I18N.L("ACTING_GREY_S_AUTONOMY"),
      FL_I18N.L("ACTING_THE_WALKING_BREAD"),
      FL_I18N.L("ACTING_BETTER_CALL_PAUL"),
      FL_I18N.L("ACTING_PARKS_AND_REGULATION"),
      FL_I18N.L("ACTING_HOW_I_MET_YOUR_BROTHER"),
      FL_I18N.L("ACTING_TWO_AND_A_HALF_MEAN"),
      FL_I18N.L("ACTING_LAW_ORDERING_TAKEOUT"),
      FL_I18N.L("ACTING_THE_BIG_BANG_THESIS"),
      FL_I18N.L("ACTING_SONS_OF_ANARCHY_JUNIOR"),
      FL_I18N.L("ACTING_DESPERATE_HOUSEPETS"),
      FL_I18N.L("ACTING_SQUID_GAMES_NIGHT"),
      FL_I18N.L("ACTING_MAD_WOMEN"),
      FL_I18N.L("ACTING_THE_CROWN_JEWELS"),
      FL_I18N.L("ACTING_SUCCESSION_PLANNING"),
      FL_I18N.L("ACTING_TED_LASSOED"),
    ],
    n = [
      FL_I18N.L("ACTING_ATLAS_PICTURES"),
      FL_I18N.L("ACTING_SILVER_LAKE_STUDIOS"),
      FL_I18N.L("ACTING_CRESCENT_FILMS"),
      FL_I18N.L("ACTING_NORTHSTAR_ENTERTAINMENT"),
      FL_I18N.L("ACTING_BLUEBIRD_STUDIOS"),
      FL_I18N.L("ACTING_HARBOR_LIGHT_PICTURES"),
      FL_I18N.L("ACTING_GOLDEN_GATE_FILMS"),
      FL_I18N.L("ACTING_MERIDIAN_PICTURES"),
      FL_I18N.L("ACTING_REDWOOD_STUDIOS"),
      FL_I18N.L("ACTING_SUMMIT_PEAK_FILMS"),
      FL_I18N.L("ACTING_ORCHID_PICTURES"),
      FL_I18N.L("ACTING_LANTERN_FILMS"),
      FL_I18N.L("ACTING_CHICAGO_STUDIOS"),
      FL_I18N.L("ACTING_ATLANTA_FILMS"),
    ],
    s = [
      FL_I18N.L("ACTING_BEACON_BROADCASTING"),
      FL_I18N.L("ACTING_CHANNEL_NINE_NETWORK"),
      FL_I18N.L("ACTING_VISTA_TV"),
      FL_I18N.L("ACTING_PRIME_CHANNEL"),
      FL_I18N.L("ACTING_LIBERTY_BROADCASTING_COMPANY"),
      FL_I18N.L("ACTING_PARAGON_NETWORK"),
    ],
    r = ["StarStream", "Streamline+", "FlixHub", "WaveTV"],
    l = [
      FL_I18N.L("ACTING_A_FLIGHT_ATTENDANT"),
      FL_I18N.L("ACTING_A_WAITER"),
      FL_I18N.L("ACTING_COP_2"),
      FL_I18N.L("ACTING_A_BARISTA"),
      FL_I18N.L("ACTING_A_NURSE"),
      FL_I18N.L("ACTING_TAXI_DRIVER"),
      FL_I18N.L("ACTING_A_BANK_TELLER"),
      FL_I18N.L("KID_SOCIAL_PARTY_GUEST"),
      FL_I18N.L("ACTING_A_SECURITY_GUARD"),
      FL_I18N.L("ACTING_STUDENT_3"),
      FL_I18N.L("ACTING_A_REPORTER"),
      FL_I18N.L("ACTING_MALL_SHOPPER"),
    ],
    c = [
      FL_I18N.L("ACTING_NOT_WORTH_WATCHING_PAST_THE"),
      FL_I18N.L("ACTING_A_CRIME_AGAINST_CINEMA"),
      FL_I18N.L("ACTING_TWO_HOURS_THEY_WILL_NEVER"),
      FL_I18N.L("ACTING_A_MASTERCLASS_IN_WHAT_NOT"),
    ],
    d = [
      FL_I18N.L("ACTING_PERFECTLY_FINE_POPCORN_FUN"),
      FL_I18N.L("ACTING_FORGETTABLE_BUT_HARMLESS"),
      FL_I18N.L("ACTING_BETTER_THAN_IT_HAD_ANY"),
      FL_I18N.L("ACTING_A_DECENT_WAY_TO_SPEND"),
    ],
    h = [
      FL_I18N.L("ACTING_THE_CINEMATIC_EQUIVALENT_OF_A"),
      FL_I18N.L("ACTING_AN_INSTANT_CLASSIC"),
      FL_I18N.L("ACTING_A_CAREER_DEFINING_TRIUMPH"),
      FL_I18N.L("ACTING_THE_BEST_FILM_OF_THE"),
    ],
    u = [
      { k: "guild", name: FL_I18N.L("ACTING_STAGE_GUILD_AWARD"), img: "acting/award1.png", pres: FL_I18N.L("ACTING_THE_STAGE_GUILD") },
      { k: "reel", name: FL_I18N.L("ACTING_SILVER_REEL_AWARD"), img: "acting/award2.png", pres: FL_I18N.L("ACTING_THE_FILM_CRITICS_CIRCLE") },
      { k: "statue", name: FL_I18N.L("ACTING_GOLDEN_STATUETTE"), img: "acting/award3.png", pres: FL_I18N.L("ACTING_THE_MOTION_PICTURE_ACADEMY") },
      { k: "crystal", name: FL_I18N.L("ACTING_CRYSTAL_STAR_AWARD"), img: "acting/award4.png", pres: FL_I18N.L("ACTING_THE_TELEVISION_ACADEMY") },
      { k: "laurel", name: FL_I18N.L("ACTING_LIFETIME_LAUREL"), img: "acting/award5.png", pres: FL_I18N.L("ACTING_THE_HALL_OF_FAME") },
    ],
    p = [
      FL_I18N.L("ACTING_SAYS_HE_KNOWS_WHERE_ALL"),
      FL_I18N.L("ACTING_CLAIMS_HE_DISCOVERED_THREE_GOLDEN"),
      FL_I18N.L("ACTING_SAYS_HE_HAS_THE_PRIVATE"),
      FL_I18N.L("ACTING_PROMISES_TO_GET_YOU_ON"),
      FL_I18N.L("ACTING_USED_TO_BE_A_CHILD"),
    ],
    f = [
      FL_I18N.L("ACTING_KEVIN_BACONE"),
      FL_I18N.L("ACTING_MERYL_STRAP"),
      FL_I18N.L("ACTING_TOM_HANKERCHIEF"),
      FL_I18N.L("ACTING_SCARLETT_JOHANSSEN"),
      FL_I18N.L("ACTING_DENZEL_WASHINGTOWN"),
      FL_I18N.L("ACTING_KEANU_BREEVES"),
      FL_I18N.L("ACTING_EMMA_ROCKSTONE"),
      FL_I18N.L("ACTING_BRAD_PITTS"),
      FL_I18N.L("ACTING_JENNIFER_LAWRENZ"),
      FL_I18N.L("ACTING_WILL_SMITHERS"),
    ],
    g = () =>
      (state.acting ||= {
        skill: 0,
        films: [],
        agent: null,
        coworkers: [],
        awards: [],
        did: {},
        classAge: -1,
        classN: 0,
        aud: { age: -1, n: 0 },
        board: null,
        seq: 0,
      }),
    y = () => "acting" === state.talent,
    m = () => ("function" == typeof PG ? PG() : "f" === state.gender ? "f" : "m"),
    k = () => ("f" === m() ? FL_I18N.L("ACTING_ACTRESS") : FL_I18N.L("JOBS_ACTOR")),
    w = () => (state.art && state.art.fameOn && state.art.fame) || 0,
    $ = (e) => g().did[e] === state.age,
    b = (e) => {
      g().did[e] = state.age;
    },
    x = (e) => (/^[aeiou]/i.test(e) ? "an" : "a"),
    v = (e) =>
      e >= 1e6 ? 1e4 * Math.round(e / 1e4) : e >= 1e4 ? 100 * Math.round(e / 100) : 10 * Math.round(e / 10),
    S = (e) => Math.max(0, Math.min(100, Math.round(e))),
    T = (e, t, a) =>
      `<div class="rel">${e} <i><u style="width:${Math.max(t, 2)}%;background:${a || barCol(t)}"></u></i></div>`,
    C = "#f5b82e",
    A = (e) => {
      try {
        new Audio(`sounds/${e}`).play().catch(() => {});
      } catch (e) {}
    },
    M = () => !(!state.job || !state.job.acting),
    Y = () => (state.age < 18 && !M() ? He() : N());
  function L() {
    const e = g(),
      t = new Set(
        e.films
          .filter(
            (e) =>
              !e.left && (!e.released || ("TV" === e.kind && !e.cancelled && e.releasedAge === state.age)),
          )
          .map((e) => e.title),
      );
    e.coworkers = e.coworkers.filter((e) => t.has(e.film));
  }
  function B(e) {
    const t = state.art;
    if (t) {
      if (t.fameOn) t.fame = Math.min(100, (t.fame || 0) + e);
      else {
        g().fameBank = (g().fameBank || 0) + e;
        const a = g().films.filter((e) => e.released).length;
        (g().fameBank >= 10 || (a >= 2 && g().fameBank >= 3)) &&
          ((t.fameOn = !0),
          (t.fame = Math.max(t.fame || 0, Math.min(45, Math.max(4, Math.round(0.6 * g().fameBank))))),
          say(FL_I18N.L("ACTING_I_BECAME_FAMOUS_AS", { X: x(k().toLowerCase()), TO_LOWER_CASE: k().toLowerCase() })),
          queuePopup(() =>
            notice(
              FL_I18N.L("FAMILY_TREE_FAMOUS"),
              FL_I18N.L("ACTING_YOU_ARE_OFFICIALLY_A_FAMOUS", { TO_LOWER_CASE: k().toLowerCase() }),
              null,
              !0,
              `<div class="ev-bars nb"><b>${FL_I18N.L("SETUP_AND_FAME")}</b><i><u style="width:${Math.max(t.fame, 3)}%;background:${C}"></u></i></div>`,
            ),
          ));
      }
      renderStats();
    }
  }
  function R() {
    if (state.age < 18) return;
    if (window.FL_CAREERS && !window.FL_CAREERS.canStart(FL_I18N.L("JOBS_ACTOR"))) return;
    const e = w() >= 40 ? FL_I18N.L("ACTING_FAMOUS", { K: k() }) : k();
    state.job && state.job.acting
      ? (state.job.t = e)
      : ((state.job = {
          t: e,
          c: FL_I18N.L("JOBS_FILM_STUDIO"),
          emp: g().agent ? FL_I18N.L("ACTING_TALENT", { FIRST: g().agent.first, LAST: g().agent.last }) : FL_I18N.L("JOBS_FREELANCE"),
          pay: 0,
          acting: !0,
          perf: 100,
          icon: "special/actor.png",
          yrs: 0,
          tenure: 0,
          worked: !1,
          asked: !1,
        }),
        renderAvatar(),
        renderStats());
  }
  MB_LIST.push(["acting", FL_I18N.L("ACTING_ACTING_CLASSES"), FL_I18N.L("ACTING_TAKE_ACTING_CLASSES"), 5]),
    (MB_DO.acting = () => {
      const e = g(),
        t = state.age < 18,
        a = t ? 0 : localPrice(600),
        o = e.skill;
      jCard({
        tag: `${FL_I18N.L("SPIRITS_AND_MIND")} &amp; ${FL_I18N.L("SPIRITS_AND_BODY")}`,
        iconSrc: "mind/acting.png",
        title: FL_I18N.L("ACTING_ACTING_CLASSES"),
        close: !0,
        lead: y()
          ? FL_I18N.L("ACTING_ENROLL_IN_ACTING_CLASSES_YOU")
          : FL_I18N.L("ACTING_ENROLL_IN_ACTING_CLASSES_AND"),
        rows: a ? [[FL_I18N.L("JOBS_AND_COST"), usd(a)]] : [],
        bars: [[FL_I18N.L("ACTING_ACTING_SKILL"), o]],
        choices: [
          [
            FL_I18N.L("ACTING_TAKE_AN_ACTING_CLASS"),
            () => {
              if (t && !e.parentsOk) {
                if (chance(y() ? 0.05 : 0.15))
                  return (
                    snapClose(),
                    say(FL_I18N.L("ACTING_I_ASKED_MY_PARENTS_FOR")),
                    notice(FL_I18N.L("ACTING_ACTING_CLASSES"), FL_I18N.L("ACTING_YOUR_PARENTS_WON_T_PAY"), null, !0)
                  );
                (e.parentsOk = !0), say(FL_I18N.L("ACTING_MY_PARENTS_SIGNED_ME_UP"));
              }
              const i = () => {
                (e.classN = e.classAge === state.age ? e.classN + 1 : 1), (e.classAge = state.age);
                let t = e.classN <= 3 ? rint(2, 6) : rint(0, 1);
                y() && (t = e.classN <= 5 ? rint(7, 13) : rint(2, 4)),
                  (e.skill = Math.min(100, o + t)),
                  (state.stats.Happiness = clamp(state.stats.Happiness + rint(0, 2))),
                  mbRes(
                    pickR([FL_I18N.L("ACTING_BREAK_A_LEG"), FL_I18N.L("ACTING_AND_ACTION"), FL_I18N.L("ACTING_METHOD_ACTING"), FL_I18N.L("ACTING_SCENE_STUDY"), FL_I18N.L("ACTING_PROJECTION")]),
                    pickR([
                      FL_I18N.L("ACTING_YOU_PRACTICED_MONOLOGUES_AND_WORKED"),
                      FL_I18N.L("ACTING_YOU_LEARNED_HOW_TO_CRY"),
                      FL_I18N.L("ACTING_YOU_DID_IMPROV_GAMES_WITH"),
                      FL_I18N.L("ACTING_YOU_STUDIED_SCRIPT_ANALYSIS_AND"),
                    ]) + (y() ? `<br><br>${FL_I18N.L("ACTING_YOUR_TEACHER_SAYS_YOU_RE")}` : ""),
                    { bars: [[FL_I18N.L("ACTING_ACTING_SKILL"), e.skill]], log: FL_I18N.L("ACTING_I_TOOK_AN_ACTING_CLASS") },
                  );
              };
              a ? mbPay(a, i) : i();
            },
          ],
        ],
      });
    });
  const P = window.openMindBodyAct;
  window.openMindBodyAct = function () {
    const e = P.apply(this, arguments),
      t = sList.querySelector('[data-mb="acting"]');
    if (t && !t.classList.contains("dis")) {
      const e = t.querySelector(".t span");
      e && (e.outerHTML = T(FL_I18N.L("SPIRITS_AND_SKILL"), g().skill));
    }
    return e;
  };
  const j = window.openSpecialCareers;
  window.openSpecialCareers = function () {
    const e = j.apply(this, arguments),
      t = sList.querySelector('[data-pack="actor"]');
    return (
      t &&
        (t.classList.remove("dis"),
        t.querySelector(".chev") || t.insertAdjacentHTML("beforeend", CHEV),
        (t.onclick = () => {
          play("choice"), state.age < 18 ? He() : N();
        })),
      state.school && !state.school.college && (sBack.onclick = () => window.openSchool()),
      e
    );
  };
  const E = window.openJobScreen;
  function N() {
    if (state.age < 5)
      return notice(FL_I18N.L("SETUP_AND_ACTING"), FL_I18N.L("ACTING_YOU_RE_TOO_YOUNG_TO"), null, !0);
    L(), q();
    const t = g();
    syncProfile(),
      (sTitle.textContent = M() ? "JOB" : FL_I18N.L("ACTING_ACTING")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = M() ? openOccupation : openSpecialCareers);
    const a = (e, t, a, o, i = DOTS, n) =>
        `<div class="row${n ? " dis" : ""}" data-ac="${e}"><img src="${t}" style="object-fit:contain"><div class="t"><b>${a}</b>${o}</div>${n ? "" : i}</div>`,
      o = t.films.filter((e) => !e.released),
      i = t.aud.age === state.age ? t.aud.n : 0,
      n = state.age < 18;
    (sList.innerHTML =
      a(
        "me",
        "special/actor.png",
        n ? FL_I18N.L("ACTING_CHILD", { K: k() }) : w() >= 40 ? FL_I18N.L("ACTING_FAMOUS", { K: k() }) : k(),
        T(FL_I18N.L("ACTING_ACTING_SKILL"), t.skill),
        CHEV,
      ) +
      a("fame", e("2b50"), FL_I18N.L("SETUP_AND_FAME"), T(FL_I18N.L("SETUP_AND_FAME"), w(), C), "") +
      `<div class="sec">${FL_I18N.L("JOBS_AND_CAREER_2")}</div>` +
      a(
        "agent",
        e("1f4bc"),
        t.agent ? `${t.agent.first} ${t.agent.last}` : FL_I18N.L("ACTING_TALENT_AGENT"),
        t.agent ? T(FL_I18N.L("ACTING_AGENT_REPUTATION"), t.agent.rep) : `<span>${FL_I18N.L("ACTING_FIND_SOMEONE_TO_REPRESENT_YOU")}</span>`,
        CHEV,
      ) +
      a(
        "aud",
        e("1f3ac"),
        FL_I18N.L("ACTING_AUDITIONS"),
        `<span>${i >= 3 ? FL_I18N.L("ACTING_NO_MORE_AUDITIONS_THIS_YEAR") : FL_I18N.L("ACTING_AUDITION_LEFT_THIS_YEAR", { VALUE: 3 - i, VALUE_2: 3 - i == 1 ? "" : "s" })}</span>`,
        CHEV,
        i >= 3,
      ) +
      a(
        "film",
        e("1f3a5"),
        FL_I18N.L("ACTING_IN_PRODUCTION"),
        `<span>${o.length ? o.map((e) => e.title).join(", ") : FL_I18N.L("ACTING_NOTHING_FILMING_RIGHT_NOW")}</span>`,
        "",
        !o.length,
      ) +
      a(
        "practice",
        e("1f4dd"),
        FL_I18N.L("ACTING_PRACTICE_LINES"),
        `<span>${$("practice") ? FL_I18N.L("ACTING_YOU_ALREADY_PRACTICED_THIS_YEAR") : FL_I18N.L("ACTING_REHEARSE_ON_YOUR_OWN")}</span>`,
        DOTS,
        $("practice"),
      ) +
      a("classes", "mind/acting.png", FL_I18N.L("ACTING_ACTING_CLASSES"), `<span>${FL_I18N.L("ACTING_IMPROVE_YOUR_SKILL")}</span>`, CHEV) +
      `<div class="sec">${FL_I18N.L("ACTING_YOUR_WORK")}</div>` +
      a(
        "filmo",
        e("1f37f"),
        FL_I18N.L("ACTING_FILMOGRAPHY"),
        `<span>${FL_I18N.L("ACTING_PROJECT", { LENGTH: t.films.length, VALUE: 1 === t.films.length ? "" : "s" })}</span>`,
        CHEV,
        !t.films.length,
      ) +
      a(
        "co",
        e("1f465"),
        "Co-workers",
        `<span>${FL_I18N.L("ACTING_PEOPLE_YOU_VE_WORKED_WITH", { LENGTH: t.coworkers.length })}</span>`,
        CHEV,
        !t.coworkers.length,
      ) +
      a(
        "awards",
        "acting/award3.png",
        FL_I18N.L("WAR_AND_AWARDS"),
        `<span>${t.awards.length ? FL_I18N.L("ACTING_WON", { LENGTH: t.awards.length }) : FL_I18N.L("ACTING_NO_AWARDS_YET")}</span>`,
        CHEV,
        !t.awards.length,
      ) +
      (M() ? a("quit", "mafia/leave.png", FL_I18N.L("ACTING_QUIT_ACTING"), `<span>${FL_I18N.L("ACTING_WALK_AWAY_FROM_THE_BUSINESS")}</span>`) : "")),
      (sList.scrollTop = 0),
      sList.querySelectorAll("[data-ac]").forEach(
        (e) =>
          (e.onclick = () => {
            e.classList.contains("dis") ||
              (play("choice"),
              {
                me: V,
                fame: () => {},
                agent: D,
                aud: O,
                film: () => {},
                practice: H,
                classes: () => MB_DO.acting(),
                filmo: U,
                co: ee,
                awards: Q,
                quit: te,
              }[e.dataset.ac]());
          }),
      ),
      screen.classList.add("open");
  }
  function V() {
    const e = g();
    jCard({
      tag: FL_I18N.L("SETUP_AND_ACTING"),
      iconSrc: "special/actor.png",
      title: FL_I18N.L("ACTING_YOUR_CRAFT"),
      close: !0,
      lead: `${e.skill >= 90 ? FL_I18N.L("ACTING_DIRECTORS_CALL_YOU_ONE_OF") : e.skill >= 70 ? FL_I18N.L("ACTING_YOU_RE_A_SERIOUSLY_SKILLED") : e.skill >= 40 ? FL_I18N.L("ACTING_YOU_RE_GETTING_GOOD_KEEP") : FL_I18N.L("ACTING_YOU_RE_STILL_LEARNING_THE")}${y() ? `<br><br>${FL_I18N.L("ACTING_YOU_WERE_BORN_WITH_A")}` : ""}`,
      rows: [
        [FL_I18N.L("ACTING_PROJECTS"), e.films.length],
        [FL_I18N.L("WAR_AND_AWARDS"), e.awards.length],
        [FL_I18N.L("ACTING_AGENT"), e.agent ? `${e.agent.first} ${e.agent.last}` : FL_I18N.L("JOBS_NONE")],
      ],
      bars: [
        [FL_I18N.L("ACTING_ACTING_SKILL"), e.skill],
        [FL_I18N.L("LIFE_EVENTS_LOOKS"), state.stats.Looks],
        [FL_I18N.L("SETUP_AND_FAME"), w()],
      ],
      ok: () => {},
    });
  }
  function H() {
    const e = g();
    b("practice");
    const t = y() ? rint(3, 7) : rint(1, 3);
    (e.skill = Math.min(100, e.skill + t)),
      say(FL_I18N.L("ACTING_I_PRACTICED_MY_LINES")),
      notice(
        pickR([FL_I18N.L("ACTING_TO_BE_OR_NOT_TO"), FL_I18N.L("ACTING_RUNNING_LINES"), FL_I18N.L("ACTING_MIRROR_WORK")]),
        FL_I18N.L("ACTING_YOU_SPENT_HOURS_RUNNING_MONOLOGUES"),
        N,
        !0,
        `<div class="ev-bars nb"><b>${FL_I18N.L("ACTING_ACTING_SKILL")}</b><i><u style="width:${Math.max(e.skill, 2)}%;background:${barCol(e.skill)}"></u></i></div>`,
      );
  }
  function D() {
    const t = g();
    if (t.agent) {
      const a = t.agent;
      return jCard({
        tag: FL_I18N.L("SETUP_AND_ACTING"),
        person: {
          name: `${a.first} ${a.last}`,
          look: a.look,
          g: a.g,
          age: a.age + (state.age - a.hiredAt),
          mood: "happy",
        },
        iconSrc: e("1f4bc"),
        title: FL_I18N.L("ACTING_YOUR_AGENT"),
        close: !0,
        lead: FL_I18N.L("ACTING_HAS_REPRESENTED_YOU_SINCE_YOU", { FIRST: a.first, HIRED_AT: a.hiredAt }),
        rows: [
          [FL_I18N.L("JOBS_AND_COMMISSION"), `${a.comm}%`],
          [FL_I18N.L("ACTING_FAMOUS_CLIENTS"), a.clients],
        ],
        bars: [[FL_I18N.L("CRIME_AND_REPUTATION"), a.rep]],
        choices: [
          [
            FL_I18N.L("ACTING_FIRE_THEM"),
            () => {
              say(FL_I18N.L("ACTING_I_FIRED_MY_AGENT", { FIRST: a.first, LAST: a.last })),
                (t.agent = null),
                state.job && state.job.acting && (state.job.emp = FL_I18N.L("JOBS_FREELANCE")),
                notice(FL_I18N.L("WAR_AND_FIRED"), FL_I18N.L("ACTING_YOU_FIRED", { FIRST: a.first }), N, !0);
            },
          ],
          [FL_I18N.L("KID_EVENTS_KEEP_THEM"), () => {}],
        ],
      });
    }
    if ($("agentHunt")) return notice(FL_I18N.L("ACTING_NO_CALLBACKS"), FL_I18N.L("ACTING_NO_AGENTS_ARE_RETURNING_YOUR"), N, !0);
    b("agentHunt");
    const a = w() >= 50 ? 3 : t.skill >= 60 || w() >= 20 ? 2 : 1,
      o = chance(0.6) ? "m" : "f",
      i = rint(28, 66),
      n = Math.min(i - 22, rint(2, 40)),
      s = {
        first: uname(o),
        last: any(LAST),
        g: o,
        age: i,
        look: randomLook(o, i),
        yrs: n,
        comm: rint(10, 20),
        rep: S(rint(15, 45) + 15 * a + n / 2),
        clients: chance(0.2 * a) ? pickR(f) : FL_I18N.L("JOBS_NONE"),
        hiredAt: state.age,
      },
      r = "f" === o ? "she" : "he",
      l = "f" === o ? FL_I18N.L("LIFE_EVENTS_SHE") : "He";
    jCard({
      tag: FL_I18N.L("SETUP_AND_ACTING"),
      person: { name: `${s.first} ${s.last}`, look: s.look, g: o, age: i, mood: "happy" },
      iconSrc: e("1f4bc"),
      title: FL_I18N.L("ACTING_TALENT_AGENT"),
      surprise: !0,
      lead: `${FL_I18N.L("ACTING_NAMED_HAS_OFFERED_TO_REPRESENT", { VALUE: "an" === x("f" === o ? "woman" : "guy") ? "An" : "A", VALUE_2: "f" === o ? "woman" : "guy", FIRST: s.first, LAST: s.last })}<br><br>${FL_I18N.L("ACTING_IF_YOU_HIRE", { L: l, REPLACE: pickR(
        p,
      )
        .replace(/\bhe\b/g, r)
        .replace(
          /\bhimself\b/g,
          "f" === o ? "herself" : "himself",
        ), VALUE: "f" === o ? "her" : "him" })}`,
      rows: [
        [FL_I18N.L("GAME_HTML_AGE"), i],
        [FL_I18N.L("ACTING_YEARS_OF_EXPERIENCE"), n],
        [FL_I18N.L("JOBS_AND_COMMISSION"), `${s.comm}%`],
        [FL_I18N.L("ACTING_FAMOUS_CLIENTS"), s.clients],
      ],
      bars: [[FL_I18N.L("CRIME_AND_REPUTATION"), s.rep]],
      choices: [
        [
          FL_I18N.L("ACTING_HIRE") + ("f" === o ? "her" : "him"),
          () => {
            (t.agent = s),
              say(FL_I18N.L("ACTING_I_HIRED_AS_MY_AGENT", { FIRST: s.first, LAST: s.last })),
              state.job && state.job.acting && (state.job.emp = FL_I18N.L("ACTING_TALENT", { FIRST: s.first, LAST: s.last })),
              notice(FL_I18N.L("CRIME_AND_HIRED"), FL_I18N.L("ACTING_IS_YOUR_AGENT_NOW_EXPECT", { FIRST: s.first }), N, !0);
          },
        ],
        [
          FL_I18N.L("ACTING_TURN_DOWN", { VALUE: "f" === o ? "her" : "him" }),
          () => {
            say(FL_I18N.L("ACTING_I_TURNED_DOWN_A_TALENT", { FIRST: s.first, LAST: s.last }));
          },
        ],
      ],
    });
  }
  function I(e) {
    const a = g(),
      c = a.agent,
      d = w(),
      h = state.age < 18,
      u = state.birthYear + state.age,
      p = chance(0.35),
      f = pickR(Object.keys(t)),
      y = (c ? 0.12 + c.rep / 400 : 0.03) + d / 220,
      k = (c ? 0.35 : 0.18) + d / 300,
      $ = e || (chance(y) ? FL_I18N.L("ACTING_LEAD") : chance(k) ? FL_I18N.L("ACTING_SUPPORTING") : FL_I18N.L("ACTING_BIT")),
      b = m(),
      x = "Bit" === $ ? pickR(l) : `${uname(b)} ${any(LAST)}`,
      T = p ? (u >= 2013 && chance(0.4) ? pickR(r) : pickR(s)) : pickR(n),
      C = S(rint(5, 100) + (c ? c.rep / 10 : 0)),
      A = (0.6 + a.skill / 120) * (1 + d / 30) * (1 + (c ? c.rep : 0) / 250) * (h ? 0.5 : 1),
      M = p
        ? { Bit: [800, 4e3], Supporting: [8e3, 6e4], Lead: [25e3, 4e5] }[$]
        : { Bit: [1500, 12e3], Supporting: [25e3, 3e5], Lead: [15e4, 3e6] }[$],
      Y = Math.min(p ? 2e6 : 3e7, rint(M[0], M[1]) * A),
      L = v(localPrice(p ? 1e6 * rint(2, 15) : 1e6 * (C > 70 && chance(0.4) ? rint(80, 330) : rint(1, 90)))),
      B = p ? rint(10, 24) : 0,
      R = chance(0.7) ? "m" : "f",
      P = { first: uname(R), last: any(LAST), g: R, age: rint(32, 70) };
    return {
      id: ++a.seq,
      kind: p ? "TV" : FL_I18N.L("TIMBER_METALS_MOVIE"),
      title: p ? pickR(i) : pickR(o),
      genre: f,
      tier: $,
      char: x,
      studio: T,
      quality: C,
      budget: L,
      pay: v(localPrice(Math.round(Y * (typeof window.inflFx === "function" ? window.inflFx() : 1)))),
      eps: B,
      director: `${P.first} ${P.last}`,
      dir: P,
    };
  }
  function O() {
    const e = (function () {
      const e = g();
      return (
        (e.board && e.board.age === state.age) ||
          (e.board = { age: state.age, list: Array.from({ length: rint(4, 6) }, () => I()) }),
        e.board.list
      );
    })();
    (sTitle.textContent = FL_I18N.L("ACTING_AUDITIONS_2")),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = N),
      (sList.innerHTML =
        `<div class="sec">${FL_I18N.L("ACTING_CASTING_THIS_YEAR")}</div>` +
        e
          .map(
            (e, t) =>
              `<div class="row${e.taken ? " dis" : ""}" data-pj="${t}"><img src="${a(e.genre)}"><div class="t"><b>${e.title} <em>(${e.tier} Role)</em></b>${T(FL_I18N.L("ACTING_SCRIPT_QUALITY"), e.quality)}</div>${e.taken ? "" : DOTS}</div>`,
          )
          .join("")),
      (sList.scrollTop = 0),
      sList.querySelectorAll("[data-pj]").forEach(
        (t) =>
          (t.onclick = () => {
            t.classList.contains("dis") ||
              (play("choice"),
              (function (e) {
                const t = "TV" === e.kind ? `${usd(e.pay)}/episode` : usd(e.pay);
                jCard({
                  tag: "TV" === e.kind ? FL_I18N.L("JOBS_TELEVISION") : FL_I18N.L("TIMBER_METALS_MOVIE"),
                  iconSrc: a(e.genre),
                  title: e.title,
                  close: () => O(),
                  lead: FL_I18N.L("ACTING_IS_CASTING_OF_IN_THE", { STUDIO: e.studio, VALUE: "Bit" === e.tier ? FL_I18N.L("ACTING_A_BIT_PART") : FL_I18N.L("ACTING_THE_ROLE", { TO_LOWER_CASE: e.tier.toLowerCase() }), CHAR: e.char, TO_LOWER_CASE: e.genre.toLowerCase(), VALUE_2: "TV" === e.kind ? FL_I18N.L("ACTING_TV_SHOW") : "movie", TITLE: e.title }),
                  rows: [
                    [FL_I18N.L("MUSICIAN_ROLE"), `${e.char} (${e.tier})`],
                    ["TV" === e.kind ? FL_I18N.L("ACTING_TV_SHOW_2") : FL_I18N.L("TIMBER_METALS_MOVIE"), `${e.title} (${e.genre})`],
                    [FL_I18N.L("ACTING_DIRECTOR"), e.director],
                    ["TV" === e.kind ? FL_I18N.L("ACTING_NETWORK") : FL_I18N.L("ACTING_PRODUCER"), e.studio],
                    ...("TV" === e.kind ? [[FL_I18N.L("ACTING_EPISODES_PER_SEASON"), e.eps]] : [[FL_I18N.L("ACTING_BUDGET"), usd(e.budget)]]),
                    [FL_I18N.L("ACTING_PAY"), t],
                  ],
                  bars: [[FL_I18N.L("ACTING_SCRIPT_QUALITY"), e.quality]],
                  choices: [
                    [
                      FL_I18N.L("KID_EVENTS_AUDITION"),
                      () =>
                        (function (e) {
                          const t = g(),
                            a = t.agent;
                          if (
                            ((t.aud = t.aud.age === state.age ? t.aud : { age: state.age, n: 0 }),
                            t.aud.n >= 3)
                          )
                            return notice(
                              FL_I18N.L("ACTING_TOO_MANY_AUDITIONS"),
                              FL_I18N.L("ACTING_YOU_VE_AUDITIONED_THREE_TIMES"),
                              N,
                              !0,
                            );
                          t.aud.n++;
                          const o = { Bit: 0.8, Supporting: 0.45, Lead: 0.22 }[e.tier],
                            i = S(
                              0.8 * t.skill + rint(-15, 20) + (y() ? 10 : 0) + (state.stats.Looks - 50) / 8,
                            ),
                            n = Math.max(
                              0.03,
                              Math.min(
                                0.95,
                                o * (0.35 + i / 90) * (1 + w() / 150) * (1 + (a ? a.rep : 0) / 220),
                              ),
                            );
                          say(
                            FL_I18N.L("ACTING_I_AUDITIONED_FOR_THE_ROLE", { TO_LOWER_CASE: e.tier.toLowerCase(), CHAR: e.char, TITLE: e.title }),
                          );
                          const s = chance(n),
                            r =
                              i >= 80
                                ? pickR([FL_I18N.L("SALON_SURGERY_NAILED_IT"), FL_I18N.L("ACTING_STANDING_OVATION"), FL_I18N.L("MUSICIAN_SHOWSTOPPER")])
                                : i >= 50
                                  ? pickR([FL_I18N.L("ACCOUNT_MARKET_NOT_BAD"), FL_I18N.L("MUSICIAN_FINGERS_CROSSED"), FL_I18N.L("ACTING_DECENT_READ")])
                                  : pickR([FL_I18N.L("MUSICIAN_CHOKED"), FL_I18N.L("ACTING_FORGOT_YOUR_LINES"), FL_I18N.L("MUSICIAN_ROUGH_DAY")]);
                          notice(
                            r,
                            FL_I18N.L("ACTING_YOU_AUDITIONED_FOR_THE_ROLE", { CHAR: e.char, TITLE: e.title }),
                            () =>
                              setTimeout(
                                () =>
                                  s
                                    ? F(e)
                                    : (say(FL_I18N.L("ACTING_I_DIDN_T_GET_THE", { TITLE: e.title })),
                                      notice(
                                        FL_I18N.L("ACTING_DIDN_T_GET_THE_PART"),
                                        `${pickR([FL_I18N.L("ACTING_THE_CASTING_DIRECTOR_WENT_WITH"), FL_I18N.L("ACTING_THEY_SAID_YOU_WEREN_T"), FL_I18N.L("ACTING_THEY_DECIDED_TO_GO_WITH"), FL_I18N.L("ACTING_YOU_NEVER_HEARD_BACK")])}`,
                                        O,
                                        !0,
                                      )),
                                120,
                              ),
                            !0,
                            `<div class="ev-bars nb"><b>${FL_I18N.L("ACTING_YOUR_PERFORMANCE")}</b><i><u style="width:${Math.max(i, 2)}%;background:${barCol(i)}"></u></i></div>`,
                          );
                        })(e),
                    ],
                    [FL_I18N.L("SOCIAL_ACCOUNTS_NEVER_MIND"), () => setTimeout(O, 60)],
                  ],
                });
              })(e[+t.dataset.pj]));
          }),
      );
  }
  function F(t, a) {
    const o = "TV" === t.kind ? t.pay * t.eps : t.pay,
      i = g().agent ? g().agent.comm : 0;
    jCard({
      tag: "TV" === t.kind ? FL_I18N.L("JOBS_TELEVISION") : FL_I18N.L("TIMBER_METALS_MOVIE"),
      iconSrc: e("1f4dd"),
      title: FL_I18N.L("ACTING_CONTRACT_OFFER"),
      surprise: !0,
      lead: FL_I18N.L("ACTING_HAS_OFFERED_YOU_A_CONTRACT", { STUDIO: t.studio, CHAR: t.char, VALUE: "TV" === t.kind ? FL_I18N.L("ACTING_TV_SHOW") : "movie", TITLE: t.title, VALUE_2: a ? "<br><br>They came to you. No audition needed." : "" }),
      rows: [
        [FL_I18N.L("SOCIAL_ACCOUNTS_COMPENSATION"), "TV" === t.kind ? `${usd(t.pay)}/episode` : usd(t.pay)],
        ...("TV" === t.kind ? [[FL_I18N.L("ACTING_EPISODES_PER_SEASON"), t.eps]] : []),
        [FL_I18N.L("MUSICIAN_ROLE"), `${t.char} (${t.tier})`],
        ["TV" === t.kind ? FL_I18N.L("ACTING_TV_SHOW_2") : FL_I18N.L("TIMBER_METALS_MOVIE"), `${t.title} (${t.genre})`],
        [FL_I18N.L("ACTING_PRODUCER"), t.studio],
        [FL_I18N.L("ACTING_PAID_UP_FRONT"), usd(o)],
        ...(i ? [[FL_I18N.L("ACTING_AGENT_COMMISSION"), `${i}%`]] : []),
      ],
      choices: [
        [
          FL_I18N.L("MILEV_GENERAL_ACCEPT_IT"),
          () =>
            (function (t) {
              const a = () => {
                const a = g(),
                  o = "TV" === t.kind ? t.pay * t.eps : t.pay,
                  i = a.agent ? Math.round((o * a.agent.comm) / 100) : 0,
                  n = o - i;
                t.taken = !0;
                const s = {
                  ...t,
                  signedAge: state.age,
                  released: !1,
                  paid: n,
                  seasons: "TV" === t.kind ? 1 : 0,
                  co: [],
                };
                delete s.dir;
                const r = "Bit" === t.tier ? 2 : 3,
                  l = (e, o, i) => {
                    const n = o || (chance(0.5) ? "m" : "f"),
                      s = i || rint(18, 60);
                    return {
                      id: ++a.seq,
                      first: uname(n),
                      last: any(LAST),
                      g: n,
                      born: state.birthYear + state.age - s,
                      look: randomLook(n, s),
                      job: e,
                      film: t.title,
                      rel: rint(35, 65),
                      famous: chance(0.2),
                    };
                  },
                  c = [
                    l(FL_I18N.L("ACTING_DIRECTOR"), t.dir.g, t.dir.age),
                    ...Array.from({ length: r }, () => l(chance(0.8) ? "Co-star" : FL_I18N.L("ACTING_PRODUCER"))),
                  ];
                (c[0].first = t.dir.first),
                  (c[0].last = t.dir.last),
                  c.forEach((e) => {
                    s.co.push(e.id), a.coworkers.unshift(e);
                  }),
                  (a.coworkers = a.coworkers.slice(0, 60)),
                  a.films.push(s),
                  (state.money += n),
                  R(),
                  A("a16_sndCasinoCardFlip.wav"),
                  "function" == typeof chaChing && chaChing(),
                  say(
                    FL_I18N.L("ACTING_I_WAS_CAST_AS_IN", { CHAR: t.char, VALUE: "TV" === t.kind ? FL_I18N.L("ACTING_TV_SHOW") : "movie", TITLE: t.title, USD: usd(n) }),
                  ),
                  renderStats(),
                  notice(
                    FL_I18N.L("ACTING_YOU_GOT_THE_PART"),
                    `${FL_I18N.L("ACTING_YOU_LL_BE_PLAYING_IN_2", { CHAR: t.char, TITLE: t.title })}<br><br>${FL_I18N.L("ACTING_WAS_PAID_UP_FRONT", { USD: usd(n), VALUE: i ? FL_I18N.L("ACTING_AFTER_YOUR_AGENT_S_CUT", { USD: usd(i) }) : "" })}`,
                    () =>
                      setTimeout(
                        () =>
                          (function (t, a) {
                            const o = t[0],
                              i = t.find((e) => "Co-star" === e.job);
                            jCard({
                              tag: "TV" === a.kind ? FL_I18N.L("JOBS_TELEVISION") : FL_I18N.L("TIMBER_METALS_MOVIE"),
                              person: {
                                name: `${o.first} ${o.last}`,
                                look: o.look,
                                g: o.g,
                                age: G(o),
                                mood: "happy",
                              },
                              iconSrc: e("1f3ac"),
                              title: FL_I18N.L("ACTING_FIRST_DAY_ON_SET"),
                              lead: `${FL_I18N.L("ACTING_YOUR_DIRECTOR_WALKS_YOU_AROUND", { FIRST: o.first, LAST: o.last, VALUE: i ? `<br><br>${FL_I18N.L("ACTING_YOU_MEET_YOUR_CO_STAR", { FIRST: i.first, LAST: i.last, L: i.famous ? FL_I18N.L("ACTING_WHO_YOU_DEFINITELY_RECOGNIZE_FROM") : "" })}` : "" })}<br><br>${FL_I18N.L("ACTING_CAST_AND_CREW_MEMBERS_WERE", { VALUE: t.length - 1 })}`,
                              choices: [
                                [
                                  FL_I18N.L("MILEV_DELTA_INTRODUCE_YOURSELF_TO_EVERYONE"),
                                  () => {
                                    t.forEach((e) => {
                                      e.rel = clamp(e.rel + rint(3, 8));
                                    }),
                                      notice(
                                        FL_I18N.L("ACTING_GOOD_FIRST_IMPRESSION"),
                                        FL_I18N.L("ACTING_EVERYONE_ON_SET_SEEMS_TO"),
                                        null,
                                        !0,
                                      );
                                  },
                                ],
                                [
                                  FL_I18N.L("ACTING_GO_STRAIGHT_TO_YOUR_TRAILER"),
                                  () => {
                                    t.forEach((e) => {
                                      e.rel = clamp(e.rel - rint(2, 6));
                                    }),
                                      notice(
                                        FL_I18N.L("ACTING_DIVA"),
                                        FL_I18N.L("ACTING_PEOPLE_ARE_ALREADY_WHISPERING_THAT"),
                                        null,
                                        !0,
                                      );
                                  },
                                ],
                              ],
                            });
                          })(c, s),
                        150,
                      ),
                    !0,
                  );
              };
              if (state.job && !state.job.acting && state.age >= 18) {
                const e = state.job;
                return iosConfirm(
                  FL_I18N.L("JOBS_AND_CONFIRM"),
                  FL_I18N.L("ACTING_TAKING_THIS_ROLE_MEANS_QUITTING", { T: e.t }),
                  () => {
                    say(FL_I18N.L("ACTING_I_QUIT_MY_JOB_AS", { T: e.t })), (state.job = null), a();
                  },
                );
              }
              a();
            })(t),
        ],
        [
          FL_I18N.L("MILEV_RAIDERS_TURN_IT_DOWN"),
          () => {
            say(FL_I18N.L("ACTING_I_TURNED_DOWN_A_ROLE", { TITLE: t.title }));
          },
        ],
      ],
    });
  }
  window.openJobScreen = function () {
    return M() ? N() : E.apply(this, arguments);
  };
  const G = (e) => state.birthYear + state.age - e.born;
  function W(e) {
    const t = e.boxS || 0;
    let a = "Bit" === e.tier ? 1 : "Supporting" === e.tier ? 3 + t / 18 : 6 + t / 7;
    return (
      "Lead" === e.tier && t >= 70 && (e.critic || 0) >= 45
        ? ((a += rint(15, 30)), (e.breakout = !0))
        : "Supporting" === e.tier && t >= 80 && (a += rint(4, 9)),
      (e.fameDone = !0),
      a * ("TV" === e.kind ? 1.3 : 1)
    );
  }
  function q() {
    const e = g();
    let t = 0;
    if (
      (e.films
        .filter((e) => e.released && !e.fameDone)
        .forEach((e) => {
          t += W(e);
        }),
      !t)
    )
      return;
    e.films.some((e) => e.released && "Lead" === e.tier) &&
      state.art &&
      !state.art.fameOn &&
      (e.fameBank = Math.max(e.fameBank || 0, 12)),
      B(Math.round(t)),
      e.films
        .filter((e) => e.breakout && !e.breakShown)
        .forEach((e) => {
          (e.breakShown = !0),
            queuePopup(() =>
              notice(
                FL_I18N.L("ACTING_BREAKOUT_STAR"),
                FL_I18N.L("ACTING_YOUR_PERFORMANCE_AS_IN_MADE", { CHAR: e.char, TITLE: e.title }),
                null,
                !0,
                `<div class="ev-bars nb"><b>${FL_I18N.L("SETUP_AND_FAME")}</b><i><u style="width:${Math.max(w(), 3)}%;background:${C}"></u></i></div>`,
              ),
            );
        }),
      e.films
        .filter((e) => e.released && !e.awardRolled && !e.award && "Bit" !== e.tier)
        .forEach((e) => {
          const t = z(e);
          t && queuePopup(() => J(t, e));
        });
  }
  function K() {
    const t = state.acting;
    if (!t || state.dead) return;
    q();
    const a = t.films.filter((e) => !e.released && e.signedAge < state.age);
    let o = 0,
      i = 0;
    a.forEach((a) => {
      const n = S(0.6 * t.skill + 25 + rint(-10, 20) + (y() ? 8 : 0) + (a.bonus || 0)),
        s = S(0.55 * a.quality + 0.35 * n + rint(-15, 15)),
        r = S(
          0.35 * s +
            0.35 * a.quality +
            0.2 * w() +
            Math.min(15, (a.budget || 0) / localPrice(1e7)) +
            ("TV" === a.kind ? 8 : 0) +
            rint(-15, 20),
        );
      (a.released = !0),
        (a.releasedAge = state.age),
        (a.perf = n),
        (a.critic = s),
        (a.boxS = r),
        (a.boxOffice =
          "TV" === a.kind ? 0 : v(Math.round(a.budget * (0.2 + r / 22) * (0.6 + 0.8 * Math.random())))),
        (i += W(a)),
        a.breakout &&
          !a.breakShown &&
          ((a.breakShown = !0),
          queuePopup(() =>
            notice(
              FL_I18N.L("ACTING_BREAKOUT_STAR"),
              FL_I18N.L("ACTING_YOUR_PERFORMANCE_AS_IN_MADE_2", { CHAR: a.char, TITLE: a.title }),
              null,
              !0,
              `<div class="ev-bars nb"><b>${FL_I18N.L("SETUP_AND_FAME")}</b><i><u style="width:${Math.max(w(), 3)}%;background:${C}"></u></i></div>`,
            ),
          ));
      let l = 0;
      "Lead" === a.tier &&
        "Movie" === a.kind &&
        a.boxOffice > 4 * a.budget &&
        (l = v(Math.round(0.5 * a.paid))),
        l && ((state.money += l), (a.paid += l));
      const u = z(a),
        p =
          r >= 80
            ? FL_I18N.L("ACTING_A_SMASH_HIT")
            : r >= 55
              ? FL_I18N.L("ACTING_A_COMMERCIAL_SUCCESS")
              : r >= 30
                ? FL_I18N.L("ACTING_A_MODEST_PERFORMER")
                : FL_I18N.L("ACTING_A_BOX_OFFICE_FLOP"),
        f = s >= 75 ? pickR(h) : s >= 40 ? pickR(d) : pickR(c);
      say(
        "TV" === a.kind
          ? FL_I18N.L("ACTING_SEASON_OF_MY_TV_SHOW", { SEASONS: a.seasons, TITLE: a.title })
          : FL_I18N.L("ACTING_MY_MOVIE_CAME_OUT_AND", { TITLE: a.title, P: p }),
      ),
        o++ < 2 &&
          queuePopup(() =>
            _(
              a,
              `${FL_I18N.L("ACTING_WAS", { L: "TV" === a.kind ? FL_I18N.L("ACTING_SEASON_OF_YOUR_TV_SHOW", { SEASONS: a.seasons }) : FL_I18N.L("ACTING_YOUR_MOVIE"), TITLE: a.title, L_2: "TV" === a.kind ? (r >= 55 ? FL_I18N.L("ACTING_A_HIT_WITH_VIEWERS") : FL_I18N.L("ACTING_MOSTLY_IGNORED")) : p })}<br><br>${FL_I18N.L("ACTING_CRITICS_CALLED_IT", { F: f, VALUE: l ? `<br><br>${FL_I18N.L("ACTING_YOU_EARNED_A_BOX_OFFICE", { USD: usd(l) })}` : "" })}`,
            ),
          ),
        u && queuePopup(() => J(u, a)),
        "TV" === a.kind &&
          (function (t, a, o) {
            if (t.real && (t.left || "Bit" === t.tier || state.birthYear + state.age > t.end))
              return (t.cancelled = !0), void ("Bit" !== t.tier && say(FL_I18N.L("ACTING_ENDED_ITS_RUN", { TITLE: t.title })));
            if (!chance(Math.min(0.85, (a + o) / 160)))
              return (t.cancelled = !0), void say(FL_I18N.L("ACTING_MY_TV_SHOW_WAS_CANCELLED", { TITLE: t.title }));
            const i = g(),
              n = 1 + rint(5, 25) / 100,
              s = { ...t, id: ++i.seq, pay: v(Math.round(t.pay * n)), seasons: t.seasons + 1, taken: !1 };
            delete s.released,
              delete s.signedAge,
              delete s.co,
              (s.dir = {
                first: t.director.split(" ")[0],
                last: t.director.split(" ").slice(1).join(" "),
                g: "m",
                age: 45,
              }),
              queuePopup(() =>
                jCard({
                  tag: FL_I18N.L("JOBS_TELEVISION"),
                  iconSrc: e("1f4fa"),
                  title: FL_I18N.L("ACTING_RENEWED"),
                  surprise: !0,
                  lead: FL_I18N.L("ACTING_WAS_RENEWED_FOR_SEASON_WANTS", { TITLE: t.title, SEASONS: s.seasons, STUDIO: t.studio, CHAR: t.char }),
                  rows: [
                    [FL_I18N.L("ACTING_PAY"), `${usd(s.pay)}/episode`],
                    [FL_I18N.L("ACTING_EPISODES"), s.eps],
                    [FL_I18N.L("ACTING_PAID_UP_FRONT"), usd(s.pay * s.eps)],
                  ],
                  choices: [
                    [
                      FL_I18N.L("ACTING_SIGN_ON_FOR_ANOTHER_SEASON"),
                      () => {
                        const e = g(),
                          a = s.pay * s.eps,
                          o = e.agent ? Math.round((a * e.agent.comm) / 100) : 0;
                        e.films.push({
                          ...s,
                          signedAge: state.age,
                          released: !1,
                          paid: a - o,
                          co: t.co || [],
                        }),
                          delete e.films[e.films.length - 1].dir,
                          (state.money += a - o),
                          renderStats(),
                          say(FL_I18N.L("ACTING_I_SIGNED_ON_FOR_SEASON", { SEASONS: s.seasons, TITLE: t.title, USD: usd(a - o) }));
                        const i = e.films[e.films.length - 1];
                        (i.bonus = 0),
                          notice(
                            FL_I18N.L("ACTING_BACK_TO_WORK"),
                            FL_I18N.L("ACTING_YOU_SIGNED_ON_FOR_SEASON", { SEASONS: s.seasons, USD: usd(a - o) }),
                            i.real ? () => setTimeout(() => Ke(i), 150) : null,
                            !0,
                          );
                      },
                    ],
                    [
                      FL_I18N.L("ACTING_LEAVE_THE_SHOW"),
                      () => {
                        (t.cancelled = !0),
                          L(),
                          say(FL_I18N.L("ACTING_I_LEFT_THE_TV_SHOW", { TITLE: t.title })),
                          notice(
                            FL_I18N.L("ACTING_WRITTEN_OFF"),
                            FL_I18N.L("ACTING_THE_WRITERS_KILLED_OFF_IN", { CHAR: t.char }),
                            null,
                            !0,
                          );
                      },
                    ],
                  ],
                }),
              );
          })(a, r, s);
    }),
      i
        ? B(Math.round(i))
        : state.art &&
          state.art.fameOn &&
          !a.length &&
          t.films.length &&
          (state.art.fame = Math.max(1, (state.art.fame || 0) - rint(0, 2))),
      w() >= 35 &&
        !state.prison &&
        chance(Math.min(0.6, w() / 120)) &&
        queuePopup(() => F(I(w() >= 60 && chance(0.6) ? FL_I18N.L("ACTING_LEAD") : FL_I18N.L("ACTING_SUPPORTING")), !0)),
      state.job && state.job.acting && R(),
      L();
  }
  function z(e) {
    if (((e.awardRolled = !0), "Bit" === e.tier || e.perf < 58 || e.critic < 50)) return null;
    const t =
      (e.perf - 50) / 110 + (e.critic - 45) / 150 + ("Lead" === e.tier ? 0.12 : 0) + (e.breakout ? 0.25 : 0);
    if (!chance(Math.min(e.breakout ? 0.85 : 0.6, t))) return null;
    const a =
        "Lead" === e.tier
          ? "f" === m()
            ? FL_I18N.L("ACTING_BEST_ACTRESS")
            : FL_I18N.L("ACTING_BEST_ACTOR")
          : "f" === m()
            ? FL_I18N.L("ACTING_BEST_SUPPORTING_ACTRESS")
            : FL_I18N.L("ACTING_BEST_SUPPORTING_ACTOR"),
      o =
        "TV" === e.kind
          ? u[3]
          : e.critic >= 88 && e.perf >= 85 && chance(0.45)
            ? u[2]
            : chance(0.5)
              ? u[1]
              : u[0],
      i = g(),
      n = {
        k: o.k,
        name: o.name,
        img: o.img,
        cat: e.critic >= 90 && chance(0.25) && "Lead" === e.tier ? FL_I18N.L("ACTING_BEST_PICTURE") : a,
        film: e.title,
        age: state.age,
        char: e.char,
        kind: e.kind,
      };
    if (
      (i.awards.push(n),
      (e.award = `${n.cat} (${o.name})`),
      B("statue" === o.k ? 12 : 5),
      say(FL_I18N.L("ACTING_I_WON_THE_FOR_FOR", { NAME: o.name, CAT: n.cat, TITLE: e.title })),
      i.awards.length >= 8 && w() >= 80 && !i.awards.some((e) => "laurel" === e.k))
    ) {
      const e = {
        k: "laurel",
        name: u[4].name,
        img: u[4].img,
        cat: FL_I18N.L("ACTING_LIFETIME_ACHIEVEMENT"),
        film: FL_I18N.L("JOBS_AND_CAREER_2"),
        age: state.age,
      };
      i.awards.push(e), queuePopup(() => J(e, null));
    }
    return n;
  }
  function J(e, t) {
    A("a16_sndBugleSuccess.wav"),
      jCard({
        tag: "TV" === e.kind ? FL_I18N.L("JOBS_TELEVISION") : FL_I18N.L("TIMBER_METALS_MOVIE"),
        iconSrc: e.img,
        title: e.name,
        lead:
          "laurel" === e.k
            ? FL_I18N.L("ACTING_THE_HALL_OF_FAME_HONORED")
            : `${FL_I18N.L("ACTING_YOU_WON_THE_FOR_FOR", { NAME: e.name, CAT: e.cat, CHAR: e.char, FILM: e.film })}<div style="text-align:center;margin-top:10px"><img src="${e.img}" alt="" style="width:110px;height:110px;object-fit:contain"></div>`,
        rows: t
          ? [
              [FL_I18N.L("WAR_AND_AWARD"), e.cat],
              ["TV" === t.kind ? FL_I18N.L("ACTING_TV_SHOW_2") : FL_I18N.L("TIMBER_METALS_MOVIE"), `${t.title} (${t.genre})`],
              [FL_I18N.L("ACTING_YOUR_ROLE"), `${t.char} (${t.tier})`],
              [FL_I18N.L("ACTING_DIRECTOR"), t.director],
              [FL_I18N.L("ACTING_PRODUCER"), t.studio],
            ]
          : [],
        bars: t ? [[FL_I18N.L("ACTING_YOUR_PERFORMANCE"), t.perf]] : [],
        ok: () => {},
      });
  }
  function _(e, t, o) {
    const i = e.released ? state.age - e.releasedAge : 0;
    jCard({
      tag: "TV" === e.kind ? FL_I18N.L("JOBS_TELEVISION") : FL_I18N.L("TIMBER_METALS_MOVIE"),
      iconSrc: a(e.genre),
      title: e.title,
      close: o || !0,
      lead:
        t ||
        (e.released
          ? FL_I18N.L("ACTING_CAME_OUT", { TITLE: e.title, VALUE: i ? FL_I18N.L("ACTING_YEAR_AGO", { I: i, VALUE: i > 1 ? "s" : "" }) : FL_I18N.L("WAR_AND_THIS_YEAR") })
          : FL_I18N.L("ACTING_IS_STILL_FILMING", { TITLE: e.title })),
      rows: [
        ["TV" === e.kind ? FL_I18N.L("ACTING_TV_SHOW_2") : FL_I18N.L("TIMBER_METALS_MOVIE"), `${e.title} (${e.genre})`],
        [FL_I18N.L("ACTING_YOUR_ROLE"), `${e.char} (${e.tier})`],
        [FL_I18N.L("ACTING_DIRECTOR"), e.director],
        [FL_I18N.L("ACTING_PRODUCER"), e.studio],
        ...("TV" === e.kind
          ? [
              [FL_I18N.L("ACTING_SEASON"), e.seasons],
              [FL_I18N.L("ACTING_EPISODES"), e.eps],
            ]
          : [[FL_I18N.L("ACTING_BUDGET"), usd(e.budget)], ...(e.released ? [[FL_I18N.L("ACTING_BOX_OFFICE"), usd(e.boxOffice)]] : [])]),
        ...(e.released ? [[FL_I18N.L("ACTING_YEARS_SINCE_RELEASE"), i]] : []),
        [FL_I18N.L("ACTING_YOUR_EARNINGS"), usd(e.paid)],
        ...(e.award ? [[FL_I18N.L("WAR_AND_AWARD"), e.award]] : []),
      ],
      bars: e.released
        ? [
            ["TV" === e.kind ? FL_I18N.L("ACTING_RATINGS") : FL_I18N.L("ACTING_BOX_OFFICE_SUCCESS"), e.boxS],
            [FL_I18N.L("ACTING_CRITICAL_RECEPTION"), e.critic],
            [FL_I18N.L("ACTING_YOUR_PERFORMANCE"), e.perf],
          ]
        : [[FL_I18N.L("ACTING_SCRIPT_QUALITY"), e.quality]],
      ...(o ? {} : { ok: () => {} }),
    });
  }
  function U(e) {
    const t = g();
    (sTitle.textContent = FL_I18N.L("ACTING_FILMOGRAPHY_2")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = "function" == typeof e ? e : Y);
    const o = [...t.films].reverse();
    (sList.innerHTML = o
      .map(
        (e, t) =>
          `<div class="row" data-fl="${t}"><img src="${a(e.genre)}"><div class="t"><b>${e.title}${"TV" === e.kind && e.seasons > 1 ? ` S${e.seasons}` : ""} <em>(${e.tier} Role)</em>${e.award ? ' <img src="emoji/1f3c6.png" alt="" style="width:15px;height:15px;vertical-align:-2px">' : ""}</b>${e.released ? T("TV" === e.kind ? FL_I18N.L("ACTING_RATINGS") : FL_I18N.L("ACTING_BOX_OFFICE"), e.boxS || 0) : `<span>${FL_I18N.L("ACTING_FILMING_NOW_COMES_OUT_NEXT")}</span>`}</div>${DOTS}</div>`,
      )
      .join("")),
      (sList.scrollTop = 0),
      screen.classList.add("open"),
      sList.querySelectorAll("[data-fl]").forEach(
        (t) =>
          (t.onclick = () => {
            play("choice"), _(o[+t.dataset.fl], null, () => U(e));
          }),
      );
  }
  function Q(e) {
    const t = g();
    (sTitle.textContent = FL_I18N.L("ACTING_AWARDS")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = "function" == typeof e ? e : Y);
    const a = [...t.awards].reverse();
    (sList.innerHTML = a.length
      ? a
          .map(
            (e, t) =>
              `<div class="row" data-aw="${t}"><img src="${e.img}" style="object-fit:contain"><div class="t"><b>${e.name}</b><span>${FL_I18N.L("ACTING_AGE", { CAT: e.cat, VALUE: "Career" !== e.film ? ` · '${e.film}'` : "", AGE: e.age })}</span></div>${DOTS}</div>`,
          )
          .join("")
      : `<div class="row dis"><div class="t"><b>${FL_I18N.L("ACTING_NO_AWARDS")}</b><span>${FL_I18N.L("ACTING_YOUR_TROPHY_SHELF_IS_EMPTY")}</span></div></div>`),
      (sList.scrollTop = 0),
      screen.classList.add("open"),
      sList.querySelectorAll("[data-aw]").forEach(
        (t) =>
          (t.onclick = () => {
            play("choice"),
              (function (e, t) {
                const a = X(e),
                  o =
                    {
                      guild: FL_I18N.L("ACTING_COLLECTORS_WILL_PAY_A_NICE"),
                      reel: FL_I18N.L("ACTING_FILM_COLLECTORS_WOULD_PAY_GOOD"),
                      crystal: FL_I18N.L("ACTING_THIS_ONE_IS_WORTH_A"),
                      statue:
                        FL_I18N.L("ACTING_THIS_IS_THE_MOST_VALUABLE"),
                      laurel: FL_I18N.L("ACTING_THERE_ARE_ONLY_A_HANDFUL"),
                    }[e.k] || "";
                jCard({
                  tag: FL_I18N.L("WAR_AND_AWARDS"),
                  iconSrc: e.img,
                  title: e.name,
                  close: t,
                  lead: `${FL_I18N.L("ACTING_YOU_WON_THIS_FOR_WHEN", { CAT: e.cat, VALUE: "Career" !== e.film ? ` in '${e.film}'` : "", AGE: e.age })}<div style="text-align:center;margin-top:10px"><img src="${e.img}" alt="" style="width:110px;height:110px;object-fit:contain"></div>${o}`,
                  rows: [
                    [FL_I18N.L("WAR_AND_AWARD"), e.name],
                    [FL_I18N.L("ACTING_CATEGORY"), e.cat],
                    [FL_I18N.L("WAR_AND_ESTIMATED_VALUE"), usd(a)],
                  ],
                  choices: [
                    [
                      FL_I18N.L("ACTING_SELL_IT_TO_A_COLLECTOR"),
                      () =>
                        iosConfirm(
                          FL_I18N.L("ACTING_SELL_AWARD"),
                          FL_I18N.L("ACTING_SELL_YOUR_FOR_YOU_CAN", { NAME: e.name, USD: usd(a) }),
                          () => {
                            const o = g(),
                              i = o.awards.indexOf(e);
                            i >= 0 && o.awards.splice(i, 1),
                              (state.money += a),
                              renderStats(),
                              "function" == typeof chaChing && chaChing(),
                              say(FL_I18N.L("ACTING_I_SOLD_MY_FOR_TO", { NAME: e.name, CAT: e.cat, USD: usd(a) })),
                              state.art &&
                                state.art.fameOn &&
                                "statue" === e.k &&
                                (state.art.fame = Math.max(0, state.art.fame - rint(1, 4))),
                              notice(
                                FL_I18N.L("ACCOUNT_SECURITY_SOLD_2"),
                                FL_I18N.L("ACTING_A_COLLECTOR_BOUGHT_YOUR_FOR", { NAME: e.name, USD: usd(a), VALUE: "statue" === e.k ? "<br><br>Some fans think it's tacky that you sold it." : "" }),
                                t,
                                !0,
                              );
                          },
                        ),
                    ],
                    [FL_I18N.L("ACTING_KEEP_IT_ON_THE_SHELF"), () => t()],
                  ],
                });
              })(a[+t.dataset.aw], () => Q(e));
          }),
      );
  }
  const Z = {
      guild: [8e3, 25e3],
      reel: [25e3, 9e4],
      crystal: [6e4, 25e4],
      statue: [4e5, 18e5],
      laurel: [12e5, 4e6],
    },
    X = (e) =>
      e.value || (e.value = v(localPrice(Math.round(rint(...(Z[e.k] || Z.guild)) * (1 + w() / 100)))));
  function ee() {
    const t = g();
    (sTitle.textContent = "CO-WORKERS"),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = Y),
      (sList.innerHTML = t.coworkers
        .map(
          (e, t) =>
            `<div class="row sm" data-cw="${t}"><i class="acf" data-i="${t}"></i><div class="t"><b>${e.first} ${e.last} <em>(${e.job}${e.famous ? ", famous" : ""})</em></b><div class="rel">'${e.film}' <i><u style="width:${Math.max(e.rel, 2)}%;background:${barCol(e.rel)}"></u></i></div></div>${CHEV}</div>`,
        )
        .join("")),
      sList.querySelectorAll("i.acf").forEach((e) => {
        const a = t.coworkers[+e.dataset.i];
        try {
          e.replaceWith(npcFace(a.look, a.g, G(a), a.rel >= 50 ? "happy" : "sad", "face"));
        } catch (e) {}
      }),
      (sList.scrollTop = 0),
      sList.querySelectorAll("[data-cw]").forEach(
        (a) =>
          (a.onclick = () => {
            play("choice"),
              (function (t) {
                const a = "f" === t.g ? "her" : "him",
                  o = "f" === t.g ? "she" : "he",
                  i = `cw${t.id}`,
                  n = (e, t) => {
                    notice(e, t, ee, !0);
                  };
                jCard({
                  tag: FL_I18N.L("SETUP_AND_ACTING"),
                  person: {
                    name: `${t.first} ${t.last}`,
                    look: t.look,
                    g: t.g,
                    age: G(t),
                    mood: t.rel >= 50 ? "happy" : "sad",
                  },
                  iconSrc: e("1f3ac"),
                  title: t.job,
                  close: () => ee(),
                  lead: FL_I18N.L("ACTING_YOU_WORKED_WITH_ON", { FIRST: t.first, FILM: t.film, VALUE: t.famous ? `<br><br>${o[0].toUpperCase() + o.slice(1)}'s pretty famous.` : "" }),
                  bars: [[FL_I18N.L("WAR_AND_RELATIONSHIP"), t.rel]],
                  choices: [
                    [
                      FL_I18N.L("ACTING_HANG_OUT"),
                      () => {
                        if ($(i)) return n(FL_I18N.L("WARD_BUSY"), FL_I18N.L("ACTING_IS_BUSY_MAYBE_NEXT_YEAR", { FIRST: t.first }));
                        b(i),
                          (t.rel = clamp(t.rel + rint(4, 12))),
                          say(FL_I18N.L("ACTING_I_HUNG_OUT_WITH_WHO", { FIRST: t.first, LAST: t.last, FILM: t.film })),
                          n(
                            FL_I18N.L("ACTING_HUNG_OUT"),
                            pickR([
                              FL_I18N.L("ACTING_YOU_GRABBED_DRINKS_WITH_AND", { FIRST: t.first }),
                              FL_I18N.L("ACTING_YOU_AND_WENT_TO_A", { FIRST: t.first }),
                              FL_I18N.L("ACTING_SHOWED_YOU_AROUND_FAVORITE_RESTAURANT", { FIRST: t.first, VALUE: "her" === a ? "her" : "his" }),
                            ]),
                          );
                      },
                    ],
                    [
                      FL_I18N.L("ACTING_ASK_FOR_ACTING_ADVICE"),
                      () => {
                        if ($(i + "adv"))
                          return n(FL_I18N.L("SPEND_EVENTS_NOT_NOW"), FL_I18N.L("ACTING_ALREADY_GAVE_YOU_ADVICE_THIS", { FIRST: t.first }));
                        b(i + "adv");
                        const e = "Director" === t.job ? rint(2, 4) : rint(1, 3);
                        (g().skill = Math.min(100, g().skill + e)),
                          (t.rel = clamp(t.rel + rint(1, 4))),
                          n(FL_I18N.L("ACTING_GOOD_ADVICE"), FL_I18N.L("ACTING_GAVE_YOU_SOME_GREAT_NOTES", { FIRST: t.first }));
                      },
                    ],
                    [
                      FL_I18N.L("WARD_BECOME_FRIENDS"),
                      () => {
                        if (t.rel < 45 && !chance(0.35))
                          return (
                            (t.rel = clamp(t.rel - 3)),
                            n(FL_I18N.L("KID_EVENTS_NOT_INTERESTED"), FL_I18N.L("ACTING_DOESN_T_SEEM_THAT_INTO", { FIRST: t.first }))
                          );
                        addFriend(
                          { first: t.first, last: t.last, g: t.g, look: t.look, age: G(t) },
                          clamp(t.rel + 10),
                        ),
                          say(FL_I18N.L("ACTING_I_BECAME_FRIENDS_WITH_WHO", { FIRST: t.first, LAST: t.last })),
                          n(
                            FL_I18N.L("ACTING_NEW_FRIEND"),
                            FL_I18N.L("ACTING_YOU_AND_ARE_FRIENDS_NOW", { FIRST: t.first, VALUE: o[0].toUpperCase() + o.slice(1) }),
                          );
                      },
                    ],
                  ],
                });
              })(t.coworkers[+a.dataset.cw]);
          }),
      );
  }
  function te() {
    iosConfirm(FL_I18N.L("ACTING_QUIT_ACTING"), FL_I18N.L("ACTING_ARE_YOU_SURE_YOU_WANT"), () => {
      state.job;
      (state.job = null),
        say(FL_I18N.L("ACTING_I_QUIT_ACTING")),
        renderAvatar(),
        renderStats(),
        notice(
          FL_I18N.L("FAMILY_EVENTS_RETIRED"),
          FL_I18N.L("ACTING_YOU_WALKED_AWAY_FROM_ACTING"),
          null,
          !0,
        );
    });
  }
  const ae = window.openAssets;
  window.openAssets = function () {
    const t = ae.apply(this, arguments);
    if ("ASSETS" !== sTitle.textContent || !state.acting) return t;
    const a = state.acting,
      o =
        (a.films.length
          ? `<div class="row" id="acFilmo"><img src="${e("1f37f")}"><div class="t"><b>${FL_I18N.L("ACTING_FILMOGRAPHY")}</b><span>${FL_I18N.L("ACTING_MOVIE_AND_SHOWS", { LENGTH: a.films.length, VALUE: 1 === a.films.length ? "" : "s" })}</span></div>${CHEV}</div>`
          : "") +
        (a.awards.length
          ? `<div class="row" id="acAwards"><img src="acting/award3.png" style="object-fit:contain"><div class="t"><b>${FL_I18N.L("WAR_AND_AWARDS")}</b><span>${FL_I18N.L("ACTING_TROPHIES_ON_YOUR_SHELF", { LENGTH: a.awards.length })}</span></div>${CHEV}</div>`
          : "");
    if (!o) return t;
    const i = document.getElementById("invRow");
    i ? i.insertAdjacentHTML("afterend", o) : sList.insertAdjacentHTML("afterbegin", o);
    const n = document.getElementById("acFilmo");
    n &&
      (n.onclick = () => {
        play("choice"), U(window.openAssets);
      });
    const s = document.getElementById("acAwards");
    return (
      s &&
        (s.onclick = () => {
          play("choice"), Q(window.openAssets);
        }),
      t
    );
  };
  const oe = {
      Nickelodeon: ["1f4a6", "#f57c00"],
      "Disney Channel": ["1f3f0", "#1e6fd9"],
      "Network TV": ["1f4fa", "#5b6b7a"],
      Streaming: ["1f4bb", "#c2185b"],
    },
    ie =
      /^(Mary-Kate|Ashley|Jodie|Candace|Lori|Christine|Kelly|Melissa|Elizabeth|Rachel|Rachael|Danielle|Betsy|Britney|Christina|Keri|Amanda|Vanessa|Teneisha|Nancy|Jane|Christy|Donna|Hilary|Lalaine|Hallie|Raven|Anneliese|T'Keyah|Miranda|Lindsey|Jamie|Erin|Victoria|Brenda|Kim|Imani|Tichina|Miley|Emily|Allie|Jennette|Selena|Maria|Debby|Keke|Demi|Tiffany|Ciara|Challen|Ariel|Sarah|Sofía|Sofia|Julie|Eden|Patricia|Ariana|Daniella|Bridgit|Mia|Leigh-Allyn|Bella|Zendaya|Skai|Laura|Raini|China|Sierra|G\.|Francesca|Beth|Maree|Kira|Addison|Rosa|Dove|Kali|Riele|Ella|Lizzy|Allison|Rowan|Sabrina|Cree|Madisyn|Veronica|Trinitee|Tammy|Millie|Sadie|Winona|Jenna|Ronni|Cerina|Navia|Lilan|Raegan|Zoe|Annie|Ruby|Ava|Jackie|Olivia|Julia|Kate|Dana|Jules|Jayden|Sophie|Momona|Shay|Malia|Alicia|Alaya|Gabrielle|Emma|Gwendoline|Catherine|Sydney|Jessica|Leah|Virginia|Janice|Mimi|Mara|Rhea|Embeth|Kirsten|Bonnie|Lindsay|Natasha|Geena|Maggie|Alexa|Carla|Sigourney|Joan|AnnaSophia|Helena|Kristen|Zooey|Alexandra|Chloë|Quvenzhané|Sophia|Calah|Alisha|Lashana|Jennifer|Peyton List|Peyton Elizabeth|Cameron Diaz)\b/,
    ne = {},
    se = (e) => ne[e] || (ie.test(e) ? "f" : "m"),
    re = () => state.birthYear + state.age,
    le = (e, t = re()) => {
      const a =
        "Nickelodeon" === e
          ? t < 2009
            ? "nick-1984"
            : t < 2023
              ? "nick-2009"
              : "nick-2023"
          : "Disney Channel" === e
            ? t < 2002
              ? "disney-1997"
              : t < 2010
                ? "disney-2002"
                : t < 2014
                  ? "disney-2010"
                  : t < 2019
                    ? "disney-2017"
                    : "disney-2019"
            : "ABC" === e
              ? t < 2013
                ? "abc-2007"
                : "abc"
              : "CBS" === e
                ? "cbs"
                : "Netflix" === e
                  ? "netflix"
                  : "Disney+" === e
                    ? "disneyplus"
                    : /UPN|CW/.test(e)
                      ? t < 2006
                        ? "upn"
                        : "cw"
                      : null;
      return "Fox" === e ? "networks/fox.png?v=2" : a ? `networks/${a}.png` : null;
    },
    ce = (t, a = "ka-net") => {
      const o = le(t);
      return o ? `<img class="${a}" src="${o}" alt="${t}">` : `<img src="${e("1f4fa")}">`;
    },
    de = (e) => (le(e) ? `<div class="ka-logo"><img src="${le(e)}" alt="${e}"></div>` : ""),
    he = [
      FL_I18N.L("ACTING_NEW_KID_AT_SCHOOL"),
      FL_I18N.L("ACTING_BULLY_2"),
      FL_I18N.L("ACTING_SPELLING_BEE_CONTESTANT"),
      FL_I18N.L("ACTING_KID_IN_THE_CAFETERIA"),
      FL_I18N.L("ACTING_CONTEST_WINNER"),
      FL_I18N.L("ACTING_TALENT_SHOW_KID"),
      FL_I18N.L("ACTING_PIZZA_DELIVERY_KID"),
      FL_I18N.L("ACTING_CAMP_KID"),
      FL_I18N.L("ACTING_SCIENCE_FAIR_RIVAL"),
      FL_I18N.L("LIFE_AND_LITTLE_COUSIN"),
      FL_I18N.L("ACTING_KID_AT_THE_MALL"),
      FL_I18N.L("WORK_EVENTS_LOST_KID"),
    ],
    ue = [
      FL_I18N.L("ACTING_KID_IN_THE_CROWD"),
      FL_I18N.L("ACTING_STUDENT_4"),
      FL_I18N.L("ACTING_KID_ON_THE_BUS"),
      FL_I18N.L("ACTING_KID_AT_THE_PARTY"),
      FL_I18N.L("ACTING_KID_RUNNING_AWAY"),
      FL_I18N.L("ACTING_CLASSROOM_EXTRA"),
    ],
    pe = {
      guest: [FL_I18N.L("ACTING_BIT"), FL_I18N.L("ACTING_GUEST_STAR")],
      recur: [FL_I18N.L("ACTING_SUPPORTING"), FL_I18N.L("ACTING_RECURRING_ROLE")],
      main: [FL_I18N.L("ACTING_LEAD"), FL_I18N.L("ACTING_SERIES_REGULAR")],
      background: [FL_I18N.L("ACTING_BIT"), FL_I18N.L("ACTING_BACKGROUND_EXTRA")],
      supporting: [FL_I18N.L("ACTING_SUPPORTING"), FL_I18N.L("ACTING_SUPPORTING_ROLE")],
      lead: [FL_I18N.L("ACTING_LEAD"), FL_I18N.L("ACTING_LEAD_ROLE")],
    },
    fe = document.createElement("style");
  (fe.textContent =
    ".ka-tabs{display:grid;grid-template-columns:repeat(auto-fit,minmax(78px,1fr));gap:6px;padding:10px 12px}.ka-tabs button{min-width:0;display:flex;align-items:center;justify-content:center;min-height:34px;border:2px solid;border-radius:18px;padding:4px 6px;background:#fff;font-family:inherit;font-weight:800;font-size:11.5px;white-space:nowrap;overflow:hidden;cursor:pointer;opacity:.5}.ka-tabs button img{height:22px;max-width:100%;object-fit:contain}.ka-tabs button.two{gap:5px}.ka-tabs button.two img{height:16px;max-width:46%}.ka-tabs button.on{opacity:1;box-shadow:0 0 0 2px currentColor,0 2px 8px rgba(0,0,0,.3)}.row img.ka-net{width:58px;height:40px;object-fit:contain;background:#fff;border-radius:8px;padding:4px;box-sizing:border-box}.ka-logo{text-align:center;margin:0 0 10px}.ka-logo img{max-width:170px;max-height:60px;object-fit:contain;background:#fff;border-radius:10px;padding:6px 10px}.ka-st{white-space:nowrap;margin:0;display:inline-flex;gap:2px;vertical-align:-2px}.ka-st img,.row .t b .ka-st img{width:15px!important;height:15px!important;margin:0!important}.ka-cast{margin-top:10px;text-align:left;font-size:13px;line-height:1.45}.ka-cast b{display:block;margin-top:8px;font-size:12px;text-transform:uppercase;opacity:.7}"),
    document.head.appendChild(fe);
  let ge = FL_I18N.L("JOBS_AND_ALL");
  const ye = () => {
      const e = g();
      return (e.kaud && e.kaud.age === state.age) || (e.kaud = { age: state.age, n: 0, tried: [] }), e.kaud;
    },
    me = 2026,
    ke = (e, t) => {
      let a = e >>> 0;
      const o = Math.random;
      Math.random = () => {
        a = (a + 1831565813) >>> 0;
        let e = a;
        return (
          (e = Math.imul(e ^ (e >>> 15), 1 | e)),
          (e ^= e + Math.imul(e ^ (e >>> 7), 61 | e)),
          ((e ^ (e >>> 14)) >>> 0) / 4294967296
        );
      };
      try {
        return t();
      } finally {
        Math.random = o;
      }
    },
    we = [
      FL_I18N.L("ACTING_TOTALLY"),
      FL_I18N.L("ACTING_SERIOUSLY"),
      FL_I18N.L("ACTING_SECRETLY"),
      FL_I18N.L("ACTING_SUPER"),
      FL_I18N.L("ACTING_COSMIC"),
      FL_I18N.L("HOUSING_CARS_ELECTRIC"),
      FL_I18N.L("FERTILITY_AND_WILD"),
      FL_I18N.L("ACTING_HAUNTED"),
      FL_I18N.L("ACTING_UNDERCOVER"),
      FL_I18N.L("KID_EVENTS_LUCKY"),
      FL_I18N.L("ACTING_EPIC"),
      FL_I18N.L("ACTING_GLITCHY"),
      FL_I18N.L("ACTING_MEGA"),
      FL_I18N.L("AVATAR_AND_MIDNIGHT"),
      FL_I18N.L("FERTILITY_AND_NEON"),
    ],
    $e = [
      FL_I18N.L("ACTING_SISTERS"),
      FL_I18N.L("ACTING_TWINS"),
      FL_I18N.L("HOUSING_CARS_ACADEMY"),
      FL_I18N.L("ACTING_AGENTS"),
      FL_I18N.L("KID_EVENTS_CLUB"),
      FL_I18N.L("ACTING_SQUAD"),
      FL_I18N.L("ACTING_CAMP"),
      FL_I18N.L("ACTING_NEIGHBORS"),
      FL_I18N.L("ACTING_SUPERSTARS"),
      FL_I18N.L("ACTING_DETECTIVES"),
      FL_I18N.L("ACTING_WIZARDS"),
      FL_I18N.L("ACTING_ROBOTS"),
      FL_I18N.L("ACTING_BABYSITTERS"),
      FL_I18N.L("ACTING_INFLUENCERS"),
      FL_I18N.L("HEALTH_AND_GAMERS"),
    ],
    be = [
      FL_I18N.L("CRIME_AND_PINE_HOLLOW"),
      FL_I18N.L("ACTING_STARFALL_BAY"),
      FL_I18N.L("ACTING_MAPLE_CREEK"),
      FL_I18N.L("ACTING_CAMP_WILDWOOD"),
      FL_I18N.L("ACTING_CRYSTAL_LAKE"),
      FL_I18N.L("ACTING_SUNNYVALE"),
      FL_I18N.L("ACTING_MOONRIDGE"),
      FL_I18N.L("ACTING_HARBOR_POINT"),
      FL_I18N.L("ACTING_WILLOW_FALLS"),
      FL_I18N.L("ACTING_ECHO_VALLEY"),
    ],
    xe = [
      FL_I18N.L("ACTING_LOST_ROBOT"),
      FL_I18N.L("ACTING_SECRET_MAP"),
      FL_I18N.L("ACTING_DRAGON_EGG"),
      FL_I18N.L("TIMBER_METALS_TIME_MACHINE"),
      FL_I18N.L("ACTING_MAGIC_PHONE"),
      FL_I18N.L("ACTING_LAST_ARCADE"),
      FL_I18N.L("ACTING_MISSING_COMET"),
      FL_I18N.L("ACTING_GOLDEN_SKATEBOARD"),
      FL_I18N.L("ACTING_SHADOW_PORTAL"),
      FL_I18N.L("ACTING_INVISIBLE_DOG"),
    ],
    ve = [
      FL_I18N.L("KIDS_MEDIA_WALT_DISNEY_PICTURES"),
      FL_I18N.L("KIDS_MEDIA_WARNER_BROS"),
      FL_I18N.L("WEB_AND_PARAMOUNT_PICTURES"),
      FL_I18N.L("ACTING_UNIVERSAL_PICTURES"),
      FL_I18N.L("KIDS_MEDIA_SONY_PICTURES"),
      FL_I18N.L("EMAIL_POOL_NETFLIX"),
      FL_I18N.L("KIDS_MEDIA_LIONSGATE"),
      FL_I18N.L("ACTING_DREAMWORKS_PICTURES"),
      FL_I18N.L("ACTING_20TH_CENTURY_STUDIOS"),
    ],
    Se = [
      FL_I18N.L("KIDS_MEDIA_SITCOM"),
      FL_I18N.L("KIDS_MEDIA_SITCOM"),
      FL_I18N.L("RELATIONSHIPS_AND_COMEDY"),
      FL_I18N.L("KIDS_MEDIA_FANTASY_SITCOM"),
      FL_I18N.L("KIDS_MEDIA_SUPERHERO_SITCOM"),
      FL_I18N.L("KIDS_MEDIA_MUSICAL_COMEDY"),
      FL_I18N.L("SPIRITS_AND_MYSTERY"),
      "Sci-Fi",
      FL_I18N.L("RELATIONSHIPS_AND_DRAMA"),
      FL_I18N.L("KIDS_MEDIA_SKETCH_COMEDY"),
    ],
    Te = [FL_I18N.L("RELATIONSHIPS_AND_COMEDY"), FL_I18N.L("LIFE_AND_ADVENTURE"), FL_I18N.L("RELATIONSHIPS_AND_FANTASY"), FL_I18N.L("RELATIONSHIPS_AND_MUSICAL"), "Sci-Fi", FL_I18N.L("RELATIONSHIPS_AND_ACTION"), FL_I18N.L("KID_EVENTS_FAMILY"), FL_I18N.L("SPIRITS_AND_MYSTERY"), FL_I18N.L("RELATIONSHIPS_AND_HORROR")],
    Ce = (e) => {
      const t = `${pickR(namesOf("us")[e])} ${ulast("us")}`;
      return (ne[t] = e), t;
    },
    Ae = (e, t) => ({
      kids: Array.from({ length: e }, () => Ce(chance(0.5) ? "m" : "f")),
      adults: Array.from({ length: t }, () => Ce(chance(0.5) ? "m" : "f")),
    }),
    Me = {};
  function Ye(e, t) {
    const a = `s${e}:${t}`;
    return Me[a]
      ? Me[a]
      : (Me[a] = ke(7919 * e + 104729 * t + 17, () => {
          const t = [
              [FL_I18N.L("LIFE1900_NICKELODEON"), FL_I18N.L("LIFE1900_NICKELODEON")],
              [FL_I18N.L("KIDS_MEDIA_DISNEY_CHANNEL"), FL_I18N.L("KIDS_MEDIA_DISNEY_CHANNEL")],
              ...(e >= 1995 ? [[e >= 2006 ? FL_I18N.L("ACTING_THE_CW") : "UPN", FL_I18N.L("KIDS_MEDIA_NETWORK_TV")]] : []),
              ["ABC", FL_I18N.L("KIDS_MEDIA_NETWORK_TV")],
              ["CBS", FL_I18N.L("KIDS_MEDIA_NETWORK_TV")],
              [FL_I18N.L("FERTILITY_AND_FOX"), FL_I18N.L("KIDS_MEDIA_NETWORK_TV")],
              ...(e >= 2013
                ? [
                    [FL_I18N.L("EMAIL_POOL_NETFLIX"), FL_I18N.L("KIDS_MEDIA_STREAMING")],
                    [FL_I18N.L("EMAIL_POOL_NETFLIX"), FL_I18N.L("KIDS_MEDIA_STREAMING")],
                  ]
                : []),
              ...(e >= 2019 ? [["Disney+", FL_I18N.L("KIDS_MEDIA_STREAMING")]] : []),
            ],
            [a, o] = pickR(
              t.filter((t) => ("Nickelodeon" === t[0] ? e >= 1979 : "Disney Channel" !== t[0] || e >= 1983)),
            ),
            i = pickR(Se),
            n = Ae(rint(3, 5), rint(1, 2)),
            s = n.kids[0].split(" ")[0],
            r = n.kids[1].split(" ")[0];
          return {
            t: pickR([
              `${s} & ${r}`,
              FL_I18N.L("ACTING_GOES_VIRAL", { S: s }),
              FL_I18N.L("ACTING_THE_S", { REPLACE: ulast("us").replace(/(s|x|z|ch|sh)$/, "$1e") }),
              `${pickR(we)} ${pickR($e)}`,
              `${pickR(we)} ${pickR($e)}`,
              FL_I18N.L("ACTING_WELCOME_TO", { PICK_R: pickR(be) }),
              FL_I18N.L("ACTING_IN_CHARGE", { S: s }),
              FL_I18N.L("ACTING_UNPLUGGED", { S: s }),
            ]),
            net: a,
            grp: o,
            from: e,
            to: e + rint(0, 5),
            genre: i,
            kids: n.kids,
            adults: n.adults,
            gen: !0,
          };
        }));
  }
  function Le(e, t) {
    const a = `m${e}:${t}`;
    return Me[a]
      ? Me[a]
      : (Me[a] = ke(6271 * e + 15485863 * t + 29, () => {
          const t = Ae(rint(2, 4), rint(1, 2)),
            a = t.kids[0].split(" ")[0];
          return {
            t: pickR([
              FL_I18N.L("ACTING_AND_THE", { A: a, PICK_R: pickR(xe) }),
              FL_I18N.L("ACTING_THE_LAST_SUMMER_AT", { PICK_R: pickR(be) }),
              FL_I18N.L("ACTING_RETURN_TO", { PICK_R: pickR(be) }),
              FL_I18N.L("ACTING_OPERATION", { PICK_R: pickR($e) }),
              FL_I18N.L("MUSICIAN_THE", { PICK_R: pickR(we), PICK_R_2: pickR($e) }),
              FL_I18N.L("ACTING_THE_MOVIE", { PICK_R: pickR(we), PICK_R_2: pickR($e) }),
              FL_I18N.L("ACTING_ESCAPE_FROM", { PICK_R: pickR(be) }),
            ]),
            y: e,
            genre: pickR(Te),
            studio: pickR(ve),
            cast: [...t.kids, ...t.adults],
            gen: !0,
          };
        }));
  }
  const Be = () => {
      const e = re(),
        t = (window.KIDS_TV || [])
          .map((e) => (e.to >= me ? { ...e, to: me + ke(31 * e.from + e.t.length, () => rint(0, 4)) } : e))
          .filter((t) => t.from <= e && t.to >= e);
      if (e > me || !t.length)
        for (let a = Math.max(e - 5, e > me ? 2027 : 0); a <= e; a++)
          for (let o = 0; o < 4; o++) {
            const i = Ye(a, o);
            i.to >= e && t.push(i);
          }
      return t;
    },
    Re = () => {
      const e = re(),
        t = (window.KIDS_MOVIES || []).filter((t) => t.y >= e && t.y <= e + 2);
      for (let a = e; a <= e + 2; a++) if (a > me || !t.length) for (let e = 0; e < 2; e++) t.push(Le(a, e));
      return t;
    },
    Pe = (e) =>
      e._h ||
      (e._h = ke(131 * (e.y || e.from) + 977 * e.t.length + 31 * e.t.charCodeAt(0), () => {
        const t = e.gen ? rint(12, 96) : rint(62, 99);
        return { hype: t, pay: 0.5 + t / 90 + rint(0, 40) / 100 };
      })),
    je = (e, t) => (t ? C : e >= 40 ? "#2fa03b" : "#b3261e"),
    Ee = (e) => `<small class="ka-st">${'<img src="emoji/2b50.png" alt="">'.repeat(e)}</small>`,
    Ne = () => g().films.filter((e) => e.real && !e.released && !e.left),
    Ve = (e, t, a) =>
      `<div class="ka-cast"><b>${FL_I18N.L("ACTING_STARRING")}</b>${e.join("<br>")}${t && t.length ? `<b>${FL_I18N.L("ACTING_ALSO_STARRING")}</b>${t.join("<br>")}` : ""}${a ? `<b>${FL_I18N.L("ACTING_NEW_CAST_MEMBER")}</b>${a}` : ""}</div>`;
  function He() {
    L(), q();
    const t = g(),
      a = ye();
    syncProfile(),
      (sTitle.textContent = FL_I18N.L("ACTING_ACTING")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = () => window.openSpecialCareers());
    const o = (e, t, a, o, i = CHEV, n) =>
        `<div class="row${n ? " dis" : ""}" data-ka="${e}"><img src="${t}" style="object-fit:contain"><div class="t"><b>${a}</b>${o}</div>${n ? "" : i}</div>`,
      i = Ne(),
      n = Be(),
      s = Re(),
      r = Math.max(0, 3 - a.n);
    (sList.innerHTML =
      o("me", "special/actor.png", FL_I18N.L("ACTING_CHILD", { K: k() }), T(FL_I18N.L("ACTING_ACTING_SKILL"), t.skill), CHEV) +
      `<div class="sec">${FL_I18N.L("ACTING_CASTING_CALLS_AUDITION_LEFT", { RE: re(), R: r, VALUE: 1 === r ? "" : "s" })}</div>` +
      o(
        "tv",
        e("1f4fa"),
        FL_I18N.L("ACTING_TV_SHOWS"),
        `<span>${n.length ? FL_I18N.L("ACTING_SHOWS_CASTING_KIDS_RIGHT_NOW", { LENGTH: n.length }) : FL_I18N.L("ACTING_NO_KIDS_SHOWS_ARE_CASTING")}</span>`,
        CHEV,
        !n.length,
      ) +
      o(
        "movies",
        e("1f37f"),
        FL_I18N.L("FIGHT_EVENTS_MOVIES"),
        `<span>${s.length ? FL_I18N.L("ACTING_MOVIE_CASTING_KIDS_RIGHT_NOW", { LENGTH: s.length, VALUE: 1 === s.length ? "" : "s" }) : FL_I18N.L("ACTING_NO_KIDS_MOVIES_ARE_CASTING")}</span>`,
        CHEV,
        !s.length,
      ) +
      `<div class="sec">${FL_I18N.L("ACTING_YOUR_WORK")}</div>` +
      o(
        "roles",
        e("1f3ac"),
        FL_I18N.L("ACTING_ON_SET"),
        `<span>${i.length ? i.map((e) => e.title).join(", ") : FL_I18N.L("ACTING_YOU_RE_NOT_WORKING_ON")}</span>`,
        CHEV,
        !i.length,
      ) +
      o(
        "filmo",
        e("1f3a5"),
        FL_I18N.L("ACTING_FILMOGRAPHY"),
        `<span>${FL_I18N.L("ACTING_PROJECT", { LENGTH: t.films.length, VALUE: 1 === t.films.length ? "" : "s" })}</span>`,
        CHEV,
        !t.films.length,
      ) +
      o(
        "co",
        e("1f465"),
        "Co-workers",
        `<span>${FL_I18N.L("ACTING_PEOPLE_YOU_VE_WORKED_WITH", { LENGTH: t.coworkers.length })}</span>`,
        CHEV,
        !t.coworkers.length,
      ) +
      o("classes", "mind/acting.png", FL_I18N.L("ACTING_ACTING_CLASSES"), `<span>${FL_I18N.L("ACTING_IMPROVE_YOUR_SKILL")}</span>`)),
      (sList.scrollTop = 0),
      sList.querySelectorAll("[data-ka]").forEach(
        (e) =>
          (e.onclick = () => {
            e.classList.contains("dis") ||
              (play("choice"),
              {
                me: V,
                tv: () => Ie(ge),
                movies: Oe,
                roles: We,
                filmo: () => U(He),
                co: () => {
                  ee(), (sBack.onclick = He);
                },
                classes: () => MB_DO.acting(),
              }[e.dataset.ka]());
          }),
      ),
      screen.classList.add("open");
  }
  function De(e) {
    return Ne().some((t) => t.title === e)
      ? FL_I18N.L("ACTING_YOU_RE_WORKING_ON_THIS")
      : ye().tried.includes(e)
        ? FL_I18N.L("ACTING_ALREADY_AUDITIONED_THIS_YEAR")
        : "";
  }
  function Ie(t) {
    (ge = t), (sTitle.textContent = FL_I18N.L("ACTING_TV_SHOWS_2")), (sBack.innerHTML = BACK_ICON), (sBack.onclick = He);
    const a = Be(),
      o = "All" === t ? a : a.filter((e) => e.grp === t),
      i = [...a].sort((e, t) => Pe(t).pay - Pe(e).pay).slice(0, 3),
      n = [...a].sort((e, t) => Pe(t).hype - Pe(e).hype)[0],
      s = {
        Nickelodeon: [FL_I18N.L("LIFE1900_NICKELODEON")],
        "Disney Channel": [FL_I18N.L("KIDS_MEDIA_DISNEY_CHANNEL")],
        "Network TV": ["ABC", "CBS"],
        Streaming: [FL_I18N.L("EMAIL_POOL_NETFLIX"), "Disney+"],
      },
      r = [FL_I18N.L("JOBS_AND_ALL"), ...Object.keys(oe)]
        .map((e) => {
          const a = "All" === e ? "#2f3a44" : oe[e][1],
            o = (s[e] || []).map((e) => le(e)).filter(Boolean);
          return `<button data-kg="${e}" class="${e === t ? "on" : ""}${o.length > 1 ? " two" : ""}" title="${e}" style="color:${a};border-color:${a}">${o.length ? o.map((e) => `<img src="${e}" alt="">`).join("") : e}</button>`;
        })
        .join("");
    (sList.innerHTML =
      `<div class="ka-tabs">${r}</div>` +
      (o.length
        ? o
            .map((e) => {
              const t = De(e.t),
                o = Pe(e).hype,
                s = i.indexOf(e) + 1,
                r = o >= 75 || (e === n && o >= 55);
              return `<div class="row${t ? " dis" : ""}${r ? " ft-famous" : ""}" data-ks="${a.indexOf(e)}">${ce(e.net)}<div class="t"><b>${e.t}</b><span>${t || FL_I18N.L("ACTING_SEASON_2", { VALUE: s ? Ee(4 - s) + " " : "", L: r ? FL_I18N.L("ACTING_HYPED") : "", NET: e.net, GENRE: e.genre, VALUE_2: re() - e.from + 1 })}</span>${T(FL_I18N.L("ACTING_EXPECTATIONS"), o, je(o, r))}</div>${t ? "" : DOTS}</div>`;
            })
            .join("")
        : `<div class="row dis"><div class="t"><b>${FL_I18N.L("ACTING_NOTHING_CASTING")}</b><span>${FL_I18N.L("ACTING_NO_SHOWS_ARE_ON_THE", { T: t, RE: re() })}</span></div></div>`)),
      (sList.scrollTop = 0),
      sList.querySelectorAll("[data-kg]").forEach(
        (e) =>
          (e.onclick = () => {
            play("choice"), Ie(e.dataset.kg);
          }),
      ),
      sList.querySelectorAll("[data-ks]").forEach(
        (t) =>
          (t.onclick = () => {
            if (t.classList.contains("dis")) return;
            play("choice");
            const o = a[+t.dataset.ks];
            !(function (t, a, o) {
              const i = () => Ie(ge),
                n = Pe(t).hype;
              jCard({
                tag: t.net,
                iconSrc: e("1f4fa"),
                title: t.t,
                close: i,
                lead:
                  de(t.net) +
                  FL_I18N.L("ACTING_S_IS_FILMING_SEASON_AND", { NET: t.net, TO_LOWER_CASE: t.genre.toLowerCase(), T: t.t, VALUE: re() - t.from + 1, VALUE_2: o ? "<br><br>Everyone is talking about this show right now." : "" }) +
                  Ve(t.kids, t.adults),
                rows: [
                  [FL_I18N.L("ACTING_NETWORK"), t.net],
                  [FL_I18N.L("ACTING_ON_THE_AIR_SINCE"), t.from],
                  ...(a ? [[FL_I18N.L("ACTING_PAY"), FL_I18N.L("ACTING_HIGHEST_PAYING", { EE: Ee(4 - a), A: a })]] : []),
                  [FL_I18N.L("ACTING_AUDITIONS_LEFT"), Math.max(0, 3 - ye().n)],
                ],
                bars: [[FL_I18N.L("ACTING_EXPECTATIONS"), n, je(n, o)]],
                choices: [
                  [FL_I18N.L("ACTING_GUEST_STAR_IN_AN_EPISODE"), () => Fe(t, "guest", i)],
                  [FL_I18N.L("ACTING_TRY_OUT_FOR_A_RECURRING"), () => Fe(t, "recur", i)],
                  [FL_I18N.L("ACTING_TRY_OUT_FOR_A_SERIES"), () => Fe(t, "main", i)],
                ],
              });
            })(o, i.indexOf(o) + 1, t.classList.contains("ft-famous"));
          }),
      );
  }
  function Oe() {
    (sTitle.textContent = FL_I18N.L("ACTING_MOVIES")), (sBack.innerHTML = BACK_ICON), (sBack.onclick = He);
    const t = Re(),
      o = [...t].sort((e, t) => Pe(t).pay - Pe(e).pay).slice(0, 3),
      i = [...t].sort((e, t) => Pe(t).hype - Pe(e).hype)[0];
    (sList.innerHTML =
      `<div class="sec">${FL_I18N.L("ACTING_CASTING_NOW")}</div>` +
      t
        .map((t, a) => {
          const n = De(t.t),
            s = Pe(t).hype,
            r = o.indexOf(t) + 1,
            l = s >= 75 || (t === i && s >= 55);
          return `<div class="row${n ? " dis" : ""}${l ? " ft-famous" : ""}" data-km="${a}"><img src="${e("1f37f")}"><div class="t"><b>${t.t}</b><span>${n || FL_I18N.L("ACTING_COMING", { VALUE: r ? Ee(4 - r) + " " : "", L: l ? FL_I18N.L("ACTING_HYPED") : "", STUDIO: t.studio, GENRE: t.genre, Y: t.y })}</span>${T(FL_I18N.L("ACTING_EXPECTATIONS"), s, je(s, l))}</div>${n ? "" : DOTS}</div>`;
        })
        .join("")),
      (sList.scrollTop = 0),
      sList.querySelectorAll("[data-km]").forEach(
        (e) =>
          (e.onclick = () => {
            if (e.classList.contains("dis")) return;
            play("choice");
            const i = t[+e.dataset.km];
            !(function (e, t, o) {
              const i = Oe,
                n = Pe(e).hype;
              jCard({
                tag: FL_I18N.L("TIMBER_METALS_MOVIE"),
                iconSrc: a(e.genre),
                title: e.t,
                close: i,
                lead:
                  FL_I18N.L("ACTING_IS_CASTING_KIDS_FOR_THE", { STUDIO: e.studio, TO_LOWER_CASE: e.genre.toLowerCase(), T: e.t, Y: e.y, VALUE: n >= 75 ? "<br><br>Everyone in Hollywood is talking about this one." : "" }) +
                  Ve(e.cast, []),
                rows: [
                  [FL_I18N.L("JOBS_STUDIO"), e.studio],
                  [FL_I18N.L("22B_NIGHTLIFE_RELEASE"), e.y],
                  ...(t ? [[FL_I18N.L("ACTING_PAY"), FL_I18N.L("ACTING_HIGHEST_PAYING_2", { EE: Ee(4 - t), T: t })]] : []),
                  [FL_I18N.L("ACTING_AUDITIONS_LEFT"), Math.max(0, 3 - ye().n)],
                ],
                bars: [[FL_I18N.L("ACTING_EXPECTATIONS"), n, je(n, o)]],
                choices: [
                  [FL_I18N.L("ACTING_BE_A_BACKGROUND_EXTRA"), () => Fe(e, "background", i)],
                  [FL_I18N.L("ACTING_TRY_OUT_FOR_A_SUPPORTING"), () => Fe(e, "supporting", i)],
                  [FL_I18N.L("ACTING_TRY_OUT_FOR_THE_LEAD"), () => Fe(e, "lead", i)],
                ],
              });
            })(i, o.indexOf(i) + 1, e.classList.contains("ft-famous"));
          }),
      );
  }
  function Fe(t, a, o) {
    const i = g(),
      n = ye(),
      [s, r] = pe[a],
      l = !!t.net;
    if (n.n >= 3)
      return notice(
        FL_I18N.L("ACTING_NO_MORE_AUDITIONS"),
        FL_I18N.L("ACTING_YOUR_PARENTS_SAY_THREE_AUDITIONS"),
        o,
        !0,
      );
    n.n++, n.tried.push(t.t);
    const c = "Lead" === s ? 0.2 : "Supporting" === s ? 0.1 : 0,
      d = Math.max(
        0.08,
        Math.min(0.92, 0.6 + i.skill / 300 + w() / 200 + (i.agent ? 0.12 : 0) + (y() ? 0.08 : 0) - c),
      );
    if ((say(FL_I18N.L("ACTING_I_ASKED_TO_AUDITION_FOR", { X: x(r), TO_LOWER_CASE: r.toLowerCase(), T: t.t })), !chance(d)))
      return (
        say(FL_I18N.L("ACTING_THE_CASTING_OFFICE_FOR_NEVER", { T: t.t })),
        notice(
          FL_I18N.L("ACTING_NO_CALLBACK"),
          pickR([
            FL_I18N.L("ACTING_THE_CASTING_OFFICE_FOR_NEVER_2", { T: t.t }),
            FL_I18N.L("ACTING_THEY_SAID_THEY_ALREADY_SAW"),
            FL_I18N.L("ACTING_YOUR_HEADSHOT_ENDED_UP_AT"),
            FL_I18N.L("ACTING_THEY_RE_LOOKING_FOR_SOMEONE"),
          ]),
          o,
          !0,
        )
      );
    const h = "Bit" === s ? pickR(l ? he : ue) : `${uname(m())} ${any(LAST)}`,
      u = /Comedy|Sitcom|Sketch/.test(t.genre),
      p = /Musical|Variety/.test(t.genre);
    jCard({
      tag: FL_I18N.L("KID_EVENTS_AUDITION"),
      iconSrc: e("1f3ac"),
      title: FL_I18N.L("ACTING_YOU_GOT_AN_AUDITION"),
      surprise: !0,
      lead: `${FL_I18N.L("ACTING_THE_CASTING_OFFICE_FOR_CALLED", { T: t.t, L: "Bit" === s ? FL_I18N.L("ACTING_THE_PART_OF") : FL_I18N.L("ACTING_THE_ROLE_OF"), H: h, R: r })}<br><br>${FL_I18N.L("ACTING_YOU_WALK_INTO_A_SMALL")}`,
      choices: [
        [FL_I18N.L("ACTING_READ_IT_EXACTLY_AS_WRITTEN"), () => Ge(t, a, h, rint(-3, 6), o)],
        [FL_I18N.L("ACTING_THROW_IN_A_FUNNY_AD"), () => Ge(t, a, h, u ? rint(3, 16) : rint(-12, 8), o)],
        [FL_I18N.L("ACTING_BUST_OUT_A_SONG_AND"), () => Ge(t, a, h, p ? rint(6, 18) : rint(-10, 7), o)],
        [FL_I18N.L("ACTING_CRY_REAL_TEARS_ON_CUE"), () => Ge(t, a, h, i.skill >= 50 ? rint(2, 14) : rint(-10, 5), o)],
      ],
    });
  }
  function Ge(t, o, i, n, s) {
    const r = g(),
      l = r.agent,
      [c] = pe[o],
      d = { guest: 0.7, recur: 0.4, main: 0.18, background: 0.85, supporting: 0.38, lead: 0.15 }[o],
      h = S(0.8 * r.skill + rint(-15, 20) + (y() ? 10 : 0) + (state.stats.Looks - 50) / 8 + n),
      u = Math.max(0.03, Math.min(0.95, d * (0.35 + h / 90) * (1 + w() / 150) * (1 + (l ? l.rep : 0) / 220)));
    say(FL_I18N.L("ACTING_I_AUDITIONED_FOR_THE_PART", { I: i, T: t.t }));
    const p = chance(u),
      f =
        h >= 80
          ? pickR([FL_I18N.L("SALON_SURGERY_NAILED_IT"), FL_I18N.L("ACTING_STANDING_OVATION"), FL_I18N.L("MUSICIAN_SHOWSTOPPER")])
          : h >= 50
            ? pickR([FL_I18N.L("ACCOUNT_MARKET_NOT_BAD"), FL_I18N.L("MUSICIAN_FINGERS_CROSSED"), FL_I18N.L("ACTING_DECENT_READ")])
            : pickR([FL_I18N.L("MUSICIAN_CHOKED"), FL_I18N.L("ACTING_FORGOT_YOUR_LINES"), FL_I18N.L("MUSICIAN_ROUGH_DAY")]);
    notice(
      f,
      FL_I18N.L("ACTING_YOU_READ_FOR_THE_PART", { I: i, T: t.t }),
      () =>
        setTimeout(
          () =>
            p
              ? (function (t, o, i) {
                  const n = g(),
                    s = !!t.net,
                    r = re(),
                    [l, c] = pe[o],
                    d = Pe(t),
                    h = 1 + Math.max(0, r - 1990) / 35,
                    u = (0.7 + n.skill / 150) * h * (1 + w() / 40) * (d ? d.pay : 1),
                    p = s ? { guest: 1, recur: rint(3, 8), main: rint(13, 26) }[o] : 0,
                    f = s
                      ? { guest: [2500, 9e3], recur: [4e3, 15e3], main: [8e3, 35e3] }[o]
                      : { background: [400, 2500], supporting: [2e4, 15e4], lead: [9e4, 9e5] }[o],
                    y = v(localPrice(Math.round(rint(f[0], f[1]) * u))),
                    m = s ? y * p : y,
                    k = n.agent ? Math.round((m * n.agent.comm) / 100) : 0,
                    $ = m - k,
                    b = s ? t.kids : t.cast,
                    x = s ? t.adults : [],
                    T = chance(0.7) ? "m" : "f",
                    C = `${uname(T)} ${any(LAST)}`,
                    M = {
                      id: ++n.seq,
                      kind: s ? "TV" : FL_I18N.L("TIMBER_METALS_MOVIE"),
                      title: t.t,
                      genre: t.genre,
                      tier: l,
                      char: i,
                      studio: s ? t.net : t.studio,
                      quality: S(d.hype + rint(-12, 12)),
                      budget: s ? 0 : v(localPrice(1e6 * Math.round(10 + 1.6 * d.hype + rint(-5, 5)))),
                      pay: y,
                      eps: p,
                      director: C,
                      signedAge: state.age,
                      released: !1,
                      paid: $,
                      seasons: s ? r - t.from + 1 : 0,
                      co: [],
                      real: !0,
                      end: s ? t.to : t.y,
                      grp: t.grp || FL_I18N.L("FIGHT_EVENTS_MOVIES"),
                      role: c,
                      cast: [...b, ...x],
                      bonus: 0,
                    },
                    Y = (e, a, o, i) => {
                      const [s, ...l] = e.split(" "),
                        c = l.join(" ");
                      if (n.coworkers.some((e) => e.first === s && e.last === c)) return;
                      const d = {
                        id: ++n.seq,
                        first: s,
                        last: c,
                        g: i,
                        born: r - o,
                        look: randomLook(i, o),
                        job: a,
                        film: t.t,
                        rel: rint(40, 65),
                        famous: "Director" !== a,
                      };
                      M.co.push(d.id), n.coworkers.unshift(d);
                    };
                  b.forEach((e) =>
                    Y(e, "Co-star", Math.max(6, Math.min(25, state.age + rint(-2, 4))), se(e)),
                  ),
                    x.forEach((e) => Y(e, "Co-star", rint(30, 58), se(e))),
                    Y(C, FL_I18N.L("ACTING_DIRECTOR"), rint(32, 65), T),
                    (n.coworkers = n.coworkers.slice(0, 80)),
                    n.films.push(M),
                    (state.money += $),
                    renderStats(),
                    A("a16_sndCasinoCardFlip.wav"),
                    "function" == typeof chaChing && chaChing();
                  say(
                    FL_I18N.L("ACTING_I_WAS_CAST_AS_IN_2", { I: i, TO_LOWER_CASE: c.toLowerCase(), VALUE: s ? FL_I18N.L("ACTING_THE_SHOW", { NET: t.net }) : FL_I18N.L("ACTING_THE_MOVIE_2"), T: t.t, USD: usd($) }),
                  ),
                    jCard({
                      tag: s ? t.net : FL_I18N.L("TIMBER_METALS_MOVIE"),
                      iconSrc: s ? e("1f4fa") : a(t.genre),
                      title: FL_I18N.L("ACTING_YOU_GOT_CAST"),
                      lead:
                        (s ? de(t.net) : "") +
                        FL_I18N.L("ACTING_YOU_LL_BE_PLAYING_IN", { I: i, T: t.t }) +
                        Ve(b, x, FL_I18N.L("ACTING_YOU_AS", { I: i })),
                      rows: [
                        [s ? FL_I18N.L("ACTING_TV_SHOW_2") : FL_I18N.L("TIMBER_METALS_MOVIE"), t.t],
                        [s ? FL_I18N.L("ACTING_NETWORK") : FL_I18N.L("JOBS_STUDIO"), M.studio],
                        [FL_I18N.L("ACTING_YOUR_ROLE"), c],
                        [FL_I18N.L("ACTING_CHARACTER"), i],
                        ...(s
                          ? [
                              [FL_I18N.L("ACTING_EPISODES"), p],
                              [FL_I18N.L("ACTING_PAY_PER_EPISODE"), usd(y)],
                            ]
                          : []),
                        [FL_I18N.L("ACTING_PAID_UP_FRONT"), usd($)],
                        ...(k ? [[FL_I18N.L("ACTING_AGENT_COMMISSION"), usd(k)]] : []),
                      ],
                      ok: () => setTimeout(() => Ke(M, He, !0), 150),
                    }),
                    He();
                })(t, o, i)
              : (say(FL_I18N.L("ACTING_I_DIDN_T_GET_THE_2", { T: t.t })),
                notice(
                  FL_I18N.L("ACTING_DIDN_T_GET_THE_PART"),
                  pickR([
                    FL_I18N.L("ACTING_THE_CASTING_DIRECTOR_WENT_WITH_2"),
                    FL_I18N.L("ACTING_THEY_SAID_YOU_WERE_GREAT"),
                    FL_I18N.L("ACTING_THEY_DECIDED_TO_GO_WITH_2"),
                    FL_I18N.L("ACTING_YOUR_MOM_CHECKED_THE_PHONE"),
                  ]),
                  s,
                  !0,
                )),
          120,
        ),
      !0,
      `<div class="ev-bars nb"><b>${FL_I18N.L("ACTING_YOUR_PERFORMANCE")}</b><i><u style="width:${Math.max(h, 2)}%;background:${barCol(h)}"></u></i></div>`,
    );
  }
  function We() {
    (sTitle.textContent = FL_I18N.L("ACTING_ON_SET_2")), (sBack.innerHTML = BACK_ICON), (sBack.onclick = He);
    const t = Ne();
    if (!t.length) return He();
    (sList.innerHTML = t
      .map(
        (t, a) =>
          `<div class="row" data-kr="${a}">${"TV" === t.kind ? ce(t.studio) : `<img src="${e("1f37f")}">`}<div class="t"><b>${t.title} <em>(${t.role || t.tier})</em></b>${T(FL_I18N.L("ACTING_ON_SET_PERFORMANCE"), S(50 + 2 * (t.bonus || 0)))}</div>${CHEV}</div>`,
      )
      .join("")),
      (sList.scrollTop = 0),
      sList.querySelectorAll("[data-kr]").forEach(
        (o) =>
          (o.onclick = () => {
            play("choice"),
              (function (t) {
                const o = g(),
                  i = o.setDays && o.setDays.age === state.age ? o.setDays : (o.setDays = { age: state.age }),
                  n = i[t.id] || 0,
                  s = t.cast || [];
                jCard({
                  tag: "TV" === t.kind ? t.studio : FL_I18N.L("TIMBER_METALS_MOVIE"),
                  iconSrc: "TV" === t.kind ? e("1f4fa") : a(t.genre),
                  title: t.title,
                  close: () => We(),
                  lead:
                    ("TV" === t.kind ? de(t.studio) : "") +
                    FL_I18N.L("ACTING_YOU_PLAY_IN", { CHAR: t.char, TO_LOWER_CASE: (t.role || t.tier).toLowerCase(), TITLE: t.title }) +
                    (s.length ? Ve(s, [], FL_I18N.L("ACTING_YOU_AS_2", { CHAR: t.char })) : ""),
                  rows: [
                    ["TV" === t.kind ? FL_I18N.L("ACTING_NETWORK") : FL_I18N.L("JOBS_STUDIO"), t.studio],
                    [FL_I18N.L("ACTING_DIRECTOR"), t.director],
                    ...("TV" === t.kind
                      ? [
                          [FL_I18N.L("ACTING_SEASON"), t.seasons],
                          [FL_I18N.L("ACTING_EPISODES"), t.eps],
                        ]
                      : []),
                    [FL_I18N.L("ACTING_YOUR_EARNINGS"), usd(t.paid)],
                    [FL_I18N.L("ACTING_SET_DAYS_LEFT"), Math.max(0, 3 - n)],
                  ],
                  bars: [[FL_I18N.L("ACTING_ON_SET_PERFORMANCE"), S(50 + 2 * (t.bonus || 0))]],
                  choices: [
                    [
                      FL_I18N.L("ACTING_GO_TO_SET"),
                      () => {
                        if (n >= 3)
                          return notice(
                            FL_I18N.L("ACTING_PRODUCTION_BREAK"),
                            FL_I18N.L("ACTING_YOU_VE_FILMED_ALL_YOUR", { TITLE: t.title }),
                            We,
                            !0,
                          );
                        (i[t.id] = n + 1), Ke(t, We);
                      },
                    ],
                    [
                      "TV" === t.kind ? FL_I18N.L("ACTING_LEAVE_THE_SHOW") : FL_I18N.L("ACTING_DROP_OUT_OF_THE_MOVIE"),
                      () =>
                        iosConfirm(FL_I18N.L("MILEV_SEALS_LEAVE"), FL_I18N.L("ACTING_ARE_YOU_SURE_YOU_WANT_2", { TITLE: t.title }), () => {
                          (t.left = !0),
                            (t.cancelled = !0),
                            (t.bonus = (t.bonus || 0) - 10),
                            L(),
                            say(FL_I18N.L("ACTING_I_LEFT", { TITLE: t.title })),
                            notice(
                              FL_I18N.L("ACTING_YOU_RE_OUT"),
                              "TV" === t.kind
                                ? FL_I18N.L("ACTING_THE_WRITERS_SENT_OFF_TO", { CHAR: t.char })
                                : FL_I18N.L("ACTING_THEY_RECAST_WITH_ANOTHER_KID", { CHAR: t.char }),
                              He,
                              !0,
                            );
                        }),
                    ],
                  ],
                });
              })(t[+o.dataset.kr]);
          }),
      );
  }
  const qe = [
    {
      t: FL_I18N.L("ACTING_TABLE_READ"),
      ico: "1f4d6",
      lead: (e) =>
        FL_I18N.L("ACTING_THE_WHOLE_CAST_SITS_AROUND", { E: e }),
      ch: (e) => [
        [
          FL_I18N.L("ACTING_READ_WITH_TONS_OF_ENERGY"),
          () => ({ txt: FL_I18N.L("ACTING_THE_WRITERS_LOVED_YOUR_ENERGY"), perf: 4, rel: 3 }),
        ],
        [
          FL_I18N.L("MILEV_GENERAL_KEEP_IT_LOW_KEY"),
          () => ({ txt: FL_I18N.L("ACTING_YOU_SAVED_YOUR_ENERGY_FOR"), perf: 1 }),
        ],
        [
          FL_I18N.L("ACTING_CRACK_A_JOKE_BETWEEN_SCENES"),
          () =>
            chance(0.6)
              ? { txt: FL_I18N.L("ACTING_LAUGHED_SO_HARD_THEY_SNORTED", { E: e }), rel: 8, perf: 2, hap: 3 }
              : { txt: FL_I18N.L("ACTING_NOBODY_LAUGHED_THE_DIRECTOR_TOLD"), perf: -3 },
        ],
      ],
    },
    {
      t: FL_I18N.L("ACTING_BLANKED_ON_YOUR_LINE"),
      ico: "1f633",
      lead: () =>
        FL_I18N.L("ACTING_IT_S_TAKE_TWELVE_THE"),
      ch: () => [
        [
          FL_I18N.L("ACTING_ASK_FOR_YOUR_LINE"),
          () => ({ txt: FL_I18N.L("ACTING_THE_SCRIPT_SUPERVISOR_FED_YOU"), perf: 0 }),
        ],
        [
          FL_I18N.L("MILEV_GREENBERETS_MAKE_SOMETHING_UP"),
          () =>
            chance(0.55)
              ? { txt: FL_I18N.L("ACTING_THE_DIRECTOR_LOVED_IT_SO"), perf: 7, skill: 2 }
              : { txt: FL_I18N.L("ACTING_WHAT_CAME_OUT_OF_YOUR"), perf: -4 },
        ],
        [
          FL_I18N.L("ACTING_PRETEND_YOU_DID_IT_ON"),
          () => ({ txt: FL_I18N.L("ACTING_NOBODY_BELIEVED_YOU_BUT_THE"), perf: -1, hap: 1 }),
        ],
      ],
    },
    {
      t: FL_I18N.L("COWORKER_EVENTS_PRANK_WAR"),
      ico: "1f4a6",
      lead: (e, t) =>
        FL_I18N.L("ACTING_BETWEEN_TAKES_DUMPED_RIGHT_ON", { E: e, VALUE: "Nickelodeon" === t.grp ? FL_I18N.L("ACTING_A_BUCKET_OF_GREEN_SLIME") : FL_I18N.L("ACTING_A_WHOLE_BAG_OF_GLITTER") }),
      ch: (e) => [
        [
          FL_I18N.L("ACTING_PRANK_THEM_BACK"),
          () =>
            chance(0.75)
              ? {
                  txt: FL_I18N.L("ACTING_YOU_FILLED_S_DRESSING_ROOM", { E: e }),
                  rel: 8,
                  hap: 4,
                }
              : {
                  txt: FL_I18N.L("ACTING_YOUR_PRANK_WENT_WRONG_AND"),
                  rel: 3,
                  perf: -3,
                },
        ],
        [
          FL_I18N.L("MILEV_GENERAL_LAUGH_IT_OFF"),
          () => ({ txt: FL_I18N.L("ACTING_YOU_LAUGHED_IT_OFF_EVERYONE"), rel: 5, hap: 2 }),
        ],
        [
          FL_I18N.L("ACTING_TELL_THE_DIRECTOR"),
          () => ({ txt: FL_I18N.L("ACTING_GOT_IN_TROUBLE_AND_IS", { E: e }), rel: -9 }),
        ],
      ],
    },
    {
      t: FL_I18N.L("ACTING_STUNT_DAY"),
      ico: "1f3c3",
      lead: () =>
        FL_I18N.L("ACTING_TODAY_S_SCENE_HAS_YOU"),
      ch: () => [
        [
          FL_I18N.L("ACTING_DO_THE_STUNT_YOURSELF"),
          () =>
            chance(0.75)
              ? { txt: FL_I18N.L("ACTING_YOU_DID_IT_IN_ONE"), perf: 6, fame: 1, hap: 3 }
              : {
                  txt: FL_I18N.L("ACTING_YOU_LANDED_WRONG_AND_TWISTED"),
                  health: -rint(5, 12),
                  perf: 1,
                },
        ],
        [
          FL_I18N.L("ACTING_ASK_FOR_A_STUNT_DOUBLE"),
          () => ({ txt: FL_I18N.L("ACTING_A_TINY_STUNTWOMAN_IN_A"), perf: 0 }),
        ],
      ],
    },
    {
      t: FL_I18N.L("ACTING_MEET_AND_GREET"),
      ico: "1f4f8",
      lead: (e, t) =>
        FL_I18N.L("ACTING_SET_UP_A_FAN_MEET", { STUDIO: t.studio }),
      ch: () => [
        [
          FL_I18N.L("ACTING_SIGN_EVERY_SINGLE_AUTOGRAPH"),
          () => ({
            txt: FL_I18N.L("ACTING_YOU_STAYED_UNTIL_THE_VERY"),
            fame: 2,
            hap: 3,
          }),
        ],
        [
          re() >= 2010 ? FL_I18N.L("ACTING_TAKE_SELFIES_WITH_FANS") : FL_I18N.L("ACTING_POSE_FOR_PICTURES_WITH_FANS"),
          () => ({ txt: FL_I18N.L("ACTING_THE_PICTURES_WENT_EVERYWHERE_MORE"), fame: 2, hap: 1 }),
        ],
        [
          FL_I18N.L("FAMILY_DRAMA_LEAVE_EARLY"),
          () => ({
            txt: FL_I18N.L("ACTING_SOME_LITTLE_KIDS_CRIED_WHEN"),
            fame: -1,
            hap: -1,
          }),
        ],
      ],
    },
    {
      t: FL_I18N.L("ACTING_ON_SET_TUTOR"),
      ico: "1f4da",
      lead: () =>
        FL_I18N.L("ACTING_KID_ACTORS_STILL_HAVE_TO"),
      ch: () => [
        [
          FL_I18N.L("ACTING_DO_YOUR_SCHOOLWORK"),
          () => ({
            txt: FL_I18N.L("ACTING_YOU_FINISHED_EVERY_WORKSHEET_YOUR"),
            grades: rint(3, 7),
            smarts: 1,
          }),
        ],
        [
          FL_I18N.L("ACTING_REHEARSE_YOUR_LINES_INSTEAD"),
          () => ({
            txt: FL_I18N.L("ACTING_YOU_WERE_SUPER_PREPARED_ON"),
            perf: 3,
            grades: -rint(3, 8),
          }),
        ],
      ],
    },
    {
      t: FL_I18N.L("ACTING_WRITERS_ROOM"),
      ico: "1f4dd",
      lead: (e, t) =>
        FL_I18N.L("ACTING_THE_WRITERS_WANT_TO_GIVE", { CHAR: t.char, VALUE: "TV" === t.kind ? "episode" : "week" }),
      ch: () => [
        [
          FL_I18N.L("ACTING_SAY_YOU_LOVE_IT"),
          () => ({ txt: FL_I18N.L("ACTING_THE_WRITERS_WERE_HAPPY_YOUR"), perf: 3 }),
        ],
        [
          FL_I18N.L("ACTING_ASK_FOR_MORE_LINES"),
          () =>
            chance(0.5)
              ? { txt: FL_I18N.L("ACTING_THEY_ACTUALLY_GAVE_YOU_MORE"), perf: 5 }
              : { txt: FL_I18N.L("ACTING_THE_HEAD_WRITER_ROLLED_THEIR"), perf: -2 },
        ],
        [
          FL_I18N.L("ACTING_PITCH_A_MUSICAL_EPISODE"),
          () =>
            chance(0.3)
              ? { txt: FL_I18N.L("ACTING_THEY_LOVED_IT_YOU_GET"), perf: 6, fame: 2 }
              : { txt: FL_I18N.L("ACTING_THEY_SAID_MAYBE_NEXT_SEASON"), perf: 0 },
        ],
      ],
    },
    {
      t: FL_I18N.L("ACTING_SAD_CO_STAR"),
      ico: "1f62d",
      lead: (e) => FL_I18N.L("ACTING_YOU_FIND_SITTING_ALONE_IN", { E: e }),
      ch: (e) => [
        [
          FL_I18N.L("ACTING_CHEER_THEM_UP"),
          () => ({
            txt: FL_I18N.L("ACTING_YOU_TOLD_YOUR_WORST_JOKES", { E: e }),
            rel: 12,
            hap: 2,
          }),
        ],
        [FL_I18N.L("ACTING_GIVE_THEM_SPACE"), () => ({ txt: FL_I18N.L("ACTING_YOU_LEFT_ALONE_THEY_SEEMED", { E: e }), rel: 2 })],
        [
          FL_I18N.L("LIFE_EVENTS_ASK_WHAT_S_WRONG"),
          () => ({ txt: FL_I18N.L("ACTING_SAID_THEY_JUST_MISS_HOME", { E: e }), rel: 8 }),
        ],
      ],
    },
    {
      t: FL_I18N.L("ACTING_BIG_CRYING_SCENE"),
      ico: "1f62d",
      lead: () => FL_I18N.L("ACTING_TODAY_YOU_HAVE_TO_CRY"),
      ch: () => [
        [
          FL_I18N.L("ACTING_THINK_ABOUT_SOMETHING_REALLY_SAD"),
          () =>
            chance(Math.min(0.9, g().skill / 100 + 0.25))
              ? {
                  txt: FL_I18N.L("ACTING_REAL_TEARS_THE_WHOLE_CREW"),
                  perf: 8,
                  skill: 2,
                }
              : { txt: FL_I18N.L("ACTING_NOTHING_CAME_OUT_YOU_JUST"), perf: -3 },
        ],
        [FL_I18N.L("ACTING_USE_THE_EYE_DROPS"), () => ({ txt: FL_I18N.L("ACTING_MAKEUP_PUT_DROPS_IN_YOUR"), perf: 1 })],
        [
          FL_I18N.L("ACTING_ASK_THEM_TO_CHANGE_THE"),
          () => ({ txt: FL_I18N.L("ACTING_THE_DIRECTOR_SIGHED_AND_REWROTE"), perf: -3 }),
        ],
      ],
    },
    {
      t: FL_I18N.L("ACTING_SILLY_COSTUME"),
      ico: "1f454",
      lead: () => FL_I18N.L("ACTING_WARDROBE_HANDS_YOU_YOUR_COSTUME"),
      ch: () => [
        [
          FL_I18N.L("FAMILY_EVENTS_WEAR_IT_PROUDLY"),
          () => ({
            txt: FL_I18N.L("ACTING_YOU_OWNED_THAT_HOT_DOG"),
            perf: 5,
            fame: 1,
          }),
        ],
        [
          FL_I18N.L("ACTING_COMPLAIN_TO_WARDROBE"),
          () => ({ txt: FL_I18N.L("ACTING_YOU_WORE_IT_ANYWAY_BUT"), perf: -2 }),
        ],
      ],
    },
    {
      t: FL_I18N.L("ACTING_WRAP_PARTY"),
      ico: "1f389",
      lead: (e) =>
        FL_I18N.L("ACTING_IT_S_THE_WRAP_PARTY", { E: e }),
      ch: (e) => [
        [
          FL_I18N.L("ACTING_DANCE_WITH_EVERYONE"),
          () => ({
            txt: FL_I18N.L("ACTING_YOU_AND_HAD_A_DANCE", { E: e }),
            rel: 7,
            hap: 5,
          }),
        ],
        [
          FL_I18N.L("ACTING_EAT_WAY_TOO_MUCH_PIZZA"),
          () => ({ txt: FL_I18N.L("ACTING_YOU_ATE_SEVEN_SLICES_AND"), hap: 4, health: -1 }),
        ],
        [FL_I18N.L("WORK_EVENTS_GO_HOME_EARLY"), () => ({ txt: FL_I18N.L("ACTING_YOU_WENT_HOME_AND_SLEPT"), hap: 1 })],
      ],
    },
    {
      t: FL_I18N.L("ACTING_DANCE_NUMBER"),
      ico: "1f483",
      lead: () => FL_I18N.L("ACTING_THE_EPISODE_HAS_A_BIG"),
      ch: () => [
        [
          FL_I18N.L("ACTING_REHEARSE_ALL_WEEKEND"),
          () => ({
            txt: FL_I18N.L("ACTING_YOU_NAILED_EVERY_STEP_THE"),
            perf: 5,
            hap: -1,
          }),
        ],
        [
          FL_I18N.L("MILEV_GREENBERETS_WING_IT"),
          () =>
            chance(0.45)
              ? { txt: FL_I18N.L("ACTING_SOMEHOW_YOU_PULLED_IT_OFF"), perf: 3 }
              : { txt: FL_I18N.L("ACTING_YOU_CRASHED_INTO_THE_KID"), perf: -5 },
        ],
      ],
    },
    {
      t: FL_I18N.L("ACTING_STAGE_PARENT"),
      ico: "1f468-200d-1f467",
      lead: () => FL_I18N.L("ACTING_ONE_OF_YOUR_PARENTS_WANTS"),
      ch: () => [
        [
          FL_I18N.L("ACTING_LET_THEM_STAY"),
          () =>
            chance(0.35)
              ? {
                  txt: FL_I18N.L("ACTING_THEY_KEPT_GIVING_THE_DIRECTOR"),
                  perf: -2,
                  hap: -1,
                }
              : { txt: FL_I18N.L("ACTING_THEY_WATCHED_QUIETLY_AND_CRIED"), hap: 3 },
        ],
        [
          FL_I18N.L("ACTING_ASK_THEM_TO_WAIT_IN"),
          () => ({ txt: FL_I18N.L("ACTING_THEY_SULKED_A_BIT_BUT"), perf: 1 }),
        ],
      ],
    },
    {
      t: FL_I18N.L("ACTING_AWARD_SHOW"),
      ico: "1f3c6",
      lead: (e, t) =>
        FL_I18N.L("ACTING_YOU_GOT_INVITED_TO_WITH", { VALUE: "Nickelodeon" === t.grp ? FL_I18N.L("ACTING_THE_KIDS_CHOICE_AWARDS") : FL_I18N.L("ACTING_A_BIG_AWARDS_SHOW"), TITLE: t.title }),
      ch: (e, t) => [
        [
          FL_I18N.L("ACTING_WALK_THE_CARPET", { VALUE: "Nickelodeon" === t.grp ? "orange" : "red" }),
          () => ({ txt: FL_I18N.L("ACTING_PHOTOGRAPHERS_SCREAMED_YOUR_NAME_POSED", { E: e }), fame: 3, rel: 3, hap: 4 }),
        ],
        [FL_I18N.L("KID_EVENTS_STAY_HOME"), () => ({ txt: FL_I18N.L("ACTING_YOU_WATCHED_IT_ON_TV"), hap: 1 })],
      ],
    },
    {
      t: FL_I18N.L("ACTING_SCENE_STEALER"),
      ico: "1f62c",
      lead: (e) => FL_I18N.L("ACTING_KEEPS_STEPPING_IN_FRONT_OF", { E: e }),
      ch: (e) => [
        [
          FL_I18N.L("ACTING_TALK_TO_THEM_NICELY"),
          () => ({ txt: FL_I18N.L("ACTING_SAID_SORRY_THEY_DIDN_T", { E: e }), rel: 4 }),
        ],
        [
          FL_I18N.L("ACTING_STEP_IN_FRONT_OF_THEM"),
          () => ({ txt: FL_I18N.L("ACTING_YOU_WON_THE_SHOT_BUT"), perf: 2, rel: -7 }),
        ],
        [FL_I18N.L("MILEV_GENERAL_LET_IT_GO"), () => ({ txt: FL_I18N.L("ACTING_YOU_LET_IT_GO_YOU"), perf: -2 })],
      ],
    },
    {
      t: FL_I18N.L("ACTING_IMPROV_SCENE"),
      ico: "1f3ad",
      lead: () => FL_I18N.L("ACTING_THE_DIRECTOR_WANTS_TO_TRY"),
      ch: () => [
        [
          FL_I18N.L("ACTING_GO_TOTALLY_WILD"),
          () =>
            chance(g().skill >= 40 ? 0.65 : 0.35)
              ? { txt: FL_I18N.L("ACTING_YOU_WERE_HILARIOUS_THEY_RE"), perf: 7, skill: 2 }
              : { txt: FL_I18N.L("ACTING_YOU_WENT_TOO_FAR_AND"), perf: -3 },
        ],
        [FL_I18N.L("ACTING_PLAY_IT_SAFE"), () => ({ txt: FL_I18N.L("ACTING_SOLID_BUT_NOTHING_SPECIAL"), perf: 1 })],
      ],
    },
  ];
  function Ke(t, a, o) {
    const i = o ? qe[0] : pickR(qe),
      n = pickR(t.cast && t.cast.length ? t.cast : [FL_I18N.L("ACTING_YOUR_CO_STAR")]);
    jCard({
      tag: t.title,
      iconSrc: e(i.ico),
      title: o ? FL_I18N.L("ACTING_FIRST_DAY_ON_SET") : i.t,
      lead: (o ? FL_I18N.L("ACTING_WELCOME_TO_2", { TITLE: t.title }) : "") + i.lead(n, t),
      choices: i.ch(n, t).map(([e, o]) => [
        e,
        () =>
          (function (e, t, a, o, i) {
            const n = g(),
              s = state.stats;
            if (((e.bonus = Math.max(-20, Math.min(25, (e.bonus || 0) + (o.perf || 0)))), o.rel)) {
              const e = n.coworkers.find((e) => `${e.first} ${e.last}` === t);
              e && (e.rel = clamp(e.rel + o.rel));
            }
            o.fame > 0
              ? B(o.fame)
              : o.fame < 0 &&
                state.art &&
                state.art.fameOn &&
                (state.art.fame = Math.max(0, (state.art.fame || 0) + o.fame));
            o.hap && (s.Happiness = clamp(s.Happiness + o.hap));
            o.health && (s.Health = clamp(s.Health + o.health));
            o.smarts && (s.Smarts = clamp(s.Smarts + o.smarts));
            o.skill && (n.skill = Math.min(100, n.skill + o.skill));
            o.grades && state.school && (state.school.grades = clamp(state.school.grades + o.grades));
            renderStats(), say(FL_I18N.L("ACTING_I_SPENT_A_DAY_ON", { TITLE: e.title }));
            const r = S(50 + 2 * e.bonus);
            notice(
              a.t,
              o.txt,
              i || null,
              !0,
              `<div class="ev-bars nb"><b>${FL_I18N.L("ACTING_ON_SET_PERFORMANCE")}</b><i><u style="width:${Math.max(r, 2)}%;background:${barCol(r)}"></u></i></div>`,
            );
          })(t, n, i, o(), a),
      ]),
    });
  }
  const ze = [
    {
      t: FL_I18N.L("ACTING_AUTOGRAPH_REQUEST"),
      ico: "270d-fe0f",
      lead: (e) => FL_I18N.L("ACTING_SHYLY_WALKS_UP_TO_YOUR", { N: e.n }),
      ch: (e) => [
        [
          FL_I18N.L("ACTING_SIGN_IT_WITH_A_DOODLE"),
          () => ({ txt: FL_I18N.L("ACTING_SQUEALED_AND_SHOWED_THE_WHOLE", { N: e.n }), pop: 4, rel: 8 }),
        ],
        [
          FL_I18N.L("ACTING_SAY_YOU_ONLY_SIGN_AFTER"),
          () => ({ txt: FL_I18N.L("ACTING_WAITED_BY_THE_GATE_FOR", { N: e.n }), rel: 4 }),
        ],
        [
          FL_I18N.L("ACTING_CHARGE_A_DOLLAR"),
          () => ({ txt: FL_I18N.L("ACTING_PAID_UP_BUT_SOME_KIDS", { N: e.n }), cash: 1, pop: -3 }),
        ],
      ],
    },
    {
      t: FL_I18N.L("ACTING_SUDDEN_BEST_FRIEND"),
      ico: "1f91d",
      lead: (e) =>
        FL_I18N.L("ACTING_HAS_NEVER_TALKED_TO_YOU", { N: e.n, HE: e.he, HIS: e.his }),
      ch: (e) => [
        [
          FL_I18N.L("MILEV_GENERAL_GO_ALONG_WITH_IT"),
          () =>
            chance(0.5)
              ? { txt: FL_I18N.L("ACTING_TURNS_OUT_IS_ACTUALLY_REALLY", { N: e.n }), friend: 55 }
              : {
                  txt: FL_I18N.L("ACTING_ONLY_WANTED_TO_BE_SEEN", { N: e.n, HE: e.He }),
                  hap: -3,
                },
        ],
        [
          FL_I18N.L("ACTING_ASK_WHY_THE_SUDDEN_INTEREST"),
          () => ({
            txt: FL_I18N.L("ACTING_TURNED_RED_AND_ADMITTED_SAW", { N: e.n, HE: e.he, HE_2: e.he }),
            rel: 5,
          }),
        ],
        [FL_I18N.L("LIFE1900_KEEP_YOUR_DISTANCE"), () => ({ txt: FL_I18N.L("ACTING_GOT_THE_MESSAGE", { N: e.n }), rel: -6 })],
      ],
    },
    {
      t: FL_I18N.L("KID_SOCIAL_LUNCH_TABLE"),
      ico: "1f354",
      lead: () => FL_I18N.L("ACTING_WALKING_INTO_THE_CAFETERIA_THREE"),
      ch: () => [
        [
          FL_I18N.L("ACTING_SIT_WITH_YOUR_OLD_FRIENDS"),
          () => ({ txt: FL_I18N.L("ACTING_YOUR_REAL_FRIENDS_WERE_GLAD"), hap: 4, pop: 1 }),
        ],
        [
          FL_I18N.L("ACTING_SIT_WITH_THE_POPULAR_KIDS"),
          () => ({ txt: FL_I18N.L("ACTING_THE_POPULAR_KIDS_HUNG_ON"), pop: 7, hap: 1 }),
        ],
        [
          FL_I18N.L("ACTING_EAT_IN_THE_LIBRARY"),
          () => ({ txt: FL_I18N.L("ACTING_YOU_ATE_IN_PEACE_IT"), hap: -2, smarts: 1 }),
        ],
      ],
    },
    {
      t: FL_I18N.L("ACTING_PHOTO_REQUEST"),
      ico: "1f4f8",
      lead: (e) => FL_I18N.L("ACTING_ASKS_IF_CAN_TAKE_A", { N: e.n, HE: e.he, VALUE: re() >= 2010 ? "selfie" : "picture" }),
      ch: (e) => [
        [
          FL_I18N.L("SPIRITS_AND_STRIKE_A_POSE"),
          () => ({
            txt: `${e.n} ${re() >= 2010 ? FL_I18N.L("ACTING_POSTED_IT_EVERYWHERE") : FL_I18N.L("ACTING_GOT_IT_PRINTED_AND_TAPED")}.`,
            rel: 6,
            fame: 1,
          }),
        ],
        [FL_I18N.L("ACTING_MAKE_A_GOOFY_FACE"), () => ({ txt: FL_I18N.L("ACTING_IT_BECAME_THE_FUNNIEST_PICTURE"), pop: 3, rel: 4 })],
        [FL_I18N.L("ACTING_SAY_NO_PICTURES"), () => ({ txt: FL_I18N.L("ACTING_LOOKED_CRUSHED", { N: e.n }), rel: -5, pop: -2 })],
      ],
    },
    {
      t: FL_I18N.L("ACTING_JEALOUS_KID"),
      ico: "1f620",
      lead: (e) =>
        FL_I18N.L("ACTING_ROLLS_EYES_AND_SAYS_YOU", { N: e.n, HIS: e.his }),
      ch: (e) => [
        [
          FL_I18N.L("ACTING_STAND_UP_FOR_YOURSELF"),
          () => ({ txt: FL_I18N.L("ACTING_YOU_TOLD_YOU_JUST_WORK", { N: e.n }), pop: 4, rel: -3 }),
        ],
        [FL_I18N.L("MILEV_GREENBERETS_WALK_AWAY"), () => ({ txt: FL_I18N.L("ACTING_YOU_WALKED_AWAY_KEPT_MUTTERING", { N: e.n }), hap: -1 })],
        [
          FL_I18N.L("ACTING_INVITE_THEM_TO_SET"),
          () =>
            chance(0.6)
              ? { txt: FL_I18N.L("ACTING_WAS_STUNNED_IS_NICER_TO", { N: e.n, HE: e.He }), rel: 15 }
              : { txt: FL_I18N.L("ACTING_SAID_THAT_WAS_CRINGE", { N: e.n }), rel: -2 },
        ],
      ],
    },
    {
      t: FL_I18N.L("LIFE_STAGES_RUMOR_MILL"),
      ico: "1f5e3-fe0f",
      lead: () => FL_I18N.L("ACTING_A_RUMOR_IS_GOING_AROUND"),
      ch: () => [
        [FL_I18N.L("WARD_SET_THE_RECORD_STRAIGHT"), () => ({ txt: FL_I18N.L("ACTING_YOU_CLEARED_IT_UP_PEOPLE"), pop: 3 })],
        [FL_I18N.L("MILEV_GENERAL_IGNORE_IT"), () => ({ txt: FL_I18N.L("ACTING_THE_RUMOR_DIED_DOWN_AFTER"), hap: -2 })],
        [
          FL_I18N.L("ACTING_MAKE_UP_A_CRAZIER_RUMOR"),
          () => ({ txt: FL_I18N.L("ACTING_NOW_EVERYONE_THINKS_YOU_WERE"), pop: 5 }),
        ],
      ],
    },
    {
      t: FL_I18N.L("ACTING_TEACHER_S_REQUEST"),
      ico: "1f9d1-200d-1f3eb",
      lead: () =>
        FL_I18N.L("ACTING_YOUR_TEACHER_PULLS_YOU_ASIDE"),
      ch: () => [
        [
          FL_I18N.L("MILEV_GENERAL_SIGN_IT"),
          () => ({
            txt: FL_I18N.L("ACTING_YOUR_TEACHER_WAS_SO_GRATEFUL"),
            grades: 4,
          }),
        ],
        [
          FL_I18N.L("ACTING_WRITE_A_PERSONAL_MESSAGE"),
          () => ({ txt: FL_I18N.L("ACTING_YOU_WROTE_A_WHOLE_LETTER"), grades: 6, hap: 2 }),
        ],
        [FL_I18N.L("ACTING_SAY_NOT_AT_SCHOOL"), () => ({ txt: FL_I18N.L("ACTING_YOUR_TEACHER_RESPECTED_THAT_MOSTLY"), grades: -1 })],
      ],
    },
    {
      t: FL_I18N.L("ACTING_CATCHPHRASE"),
      ico: "1f602",
      lead: () => FL_I18N.L("ACTING_HALF_THE_SCHOOL_KEEPS_SHOUTING"),
      ch: () => [
        [FL_I18N.L("ACTING_SHOUT_IT_BACK"), () => ({ txt: FL_I18N.L("ACTING_THE_HALLWAY_WENT_WILD"), pop: 5, hap: 3 })],
        [FL_I18N.L("KID_EVENTS_PRETEND_NOT_TO_HEAR"), () => ({ txt: FL_I18N.L("ACTING_THEY_JUST_SHOUTED_IT_LOUDER"), hap: -1 })],
      ],
    },
    {
      t: FL_I18N.L("SCHOOL_EVENTS_PARTY_INVITE"),
      ico: "1f382",
      lead: (e) =>
        FL_I18N.L("ACTING_INVITES_YOU_TO_BIRTHDAY_PARTY", { N: e.n, HIS: e.his, HE: e.he }),
      ch: (e) => [
        [
          FL_I18N.L("MILEV_GREENBERETS_GO_ANYWAY"),
          () => ({ txt: FL_I18N.L("ACTING_YOU_SHOWED_UP_AND_MADE", { N: e.n }), rel: 15, pop: 4, hap: 2 }),
        ],
        [
          FL_I18N.L("ACTING_SEND_A_GIFT_INSTEAD"),
          () => ({ txt: FL_I18N.L("ACTING_WAS_A_LITTLE_DISAPPOINTED_BUT", { N: e.n }), rel: 6, cash: -15 }),
        ],
        [FL_I18N.L("KID_EVENTS_DON_T_GO"), () => ({ txt: FL_I18N.L("ACTING_HAD_TO_TELL_EVERYONE_YOU", { N: e.n }), rel: -10 })],
      ],
    },
    {
      t: FL_I18N.L("ACTING_CLASS_PRESIDENT"),
      ico: "1f5f3-fe0f",
      lead: () => FL_I18N.L("ACTING_A_GROUP_OF_KIDS_BEG"),
      ch: () => [
        [
          FL_I18N.L("KID_SOCIAL_RUN_FOR_IT"),
          () =>
            chance(0.75)
              ? { txt: FL_I18N.L("ACTING_YOU_WON_IN_A_LANDSLIDE"), pop: 10, hap: 4 }
              : { txt: FL_I18N.L("ACTING_YOU_LOST_TO_THE_KID"), pop: -2, hap: -3 },
        ],
        [FL_I18N.L("MILEV_GREENBERETS_DECLINE"), () => ({ txt: FL_I18N.L("ACTING_YOU_SAID_YOU_WERE_TOO"), pop: -1 })],
      ],
    },
    {
      t: FL_I18N.L("ACTING_LOCKER_NOTE"),
      ico: "1f48c",
      lead: () => FL_I18N.L("ACTING_YOU_OPEN_YOUR_LOCKER_AND"),
      ch: () => [
        [
          FL_I18N.L("ACTING_READ_EVERY_ONE"),
          () => ({ txt: FL_I18N.L("ACTING_SOME_OF_THEM_WERE_REALLY"), hap: 4 }),
        ],
        [
          FL_I18N.L("ACTING_WRITE_REPLIES"),
          () => ({ txt: FL_I18N.L("ACTING_YOU_REPLIED_TO_ALL_OF"), pop: 6, hap: 2 }),
        ],
        [FL_I18N.L("ACTING_TOSS_THEM"), () => ({ txt: FL_I18N.L("ACTING_SOMEONE_SAW_YOU_THROW_THEM"), pop: -6 })],
      ],
    },
    {
      t: FL_I18N.L("ACTING_BIG_DREAMS"),
      ico: "1f3ac",
      lead: (e) => FL_I18N.L("ACTING_ASKS_IF_YOU_CAN_GET", { N: e.n, HIM: e.him, PICK_R: pickR(["movie", "episode"]) }),
      ch: (e) => [
        [FL_I18N.L("ACTING_PROMISE_TO_ASK"), () => ({ txt: FL_I18N.L("ACTING_HAS_BEEN_PRACTICING_LINES_EVERY", { N: e.n }), rel: 10 })],
        [FL_I18N.L("ACTING_GIVE_ACTING_TIPS"), () => ({ txt: FL_I18N.L("ACTING_YOU_TAUGHT_SOME_TRICKS_FROM", { N: e.n }), rel: 6, skill: 1 })],
        [FL_I18N.L("KID_SOCIAL_LAUGH"), () => ({ txt: FL_I18N.L("ACTING_DIDN_T_THINK_IT_WAS", { N: e.n }), rel: -8 })],
      ],
    },
    {
      t: FL_I18N.L("COWORKER_EVENTS_BORROWING_MONEY"),
      ico: "1f4b5",
      lead: (e) => FL_I18N.L("ACTING_THINKS_YOU_RE_RICH_NOW", { N: e.n }),
      ch: (e) => [
        [
          FL_I18N.L("FAMILY_EVENTS_LEND_IT"),
          () =>
            chance(0.4)
              ? { txt: FL_I18N.L("ACTING_ACTUALLY_PAID_YOU_BACK", { N: e.n }), rel: 8 }
              : { txt: FL_I18N.L("ACTING_YOU_NEVER_SAW_THAT_MONEY"), cash: -20, rel: 3 },
        ],
        [FL_I18N.L("KID_EVENTS_SAY_NO_2"), () => ({ txt: FL_I18N.L("ACTING_CALLED_YOU_STINGY", { N: e.n }), rel: -4 })],
      ],
    },
    {
      t: FL_I18N.L("HEALTH_AND_YEARBOOK"),
      ico: "1f4d6",
      lead: () => FL_I18N.L("ACTING_IT_S_YEARBOOK_DAY_AND"),
      ch: () => [
        [FL_I18N.L("ACTING_SIGN_THEM_ALL"), () => ({ txt: FL_I18N.L("ACTING_YOUR_HAND_CRAMPED_UP_BUT"), pop: 6 })],
        [
          FL_I18N.L("ACTING_ONLY_SIGN_YOUR_FRIENDS"),
          () => ({ txt: FL_I18N.L("ACTING_YOUR_FRIENDS_FELT_SPECIAL_OTHERS"), hap: 2, pop: -2 }),
        ],
      ],
    },
    {
      t: FL_I18N.L("ACTING_SCHOOL_ASSEMBLY"),
      ico: "1f3a4",
      lead: () => FL_I18N.L("ACTING_THE_PRINCIPAL_ASKS_YOU_TO"),
      ch: () => [
        [
          FL_I18N.L("ACTING_GIVE_AN_INSPIRING_SPEECH"),
          () =>
            chance(0.6 + g().skill / 300)
              ? { txt: FL_I18N.L("ACTING_STANDING_OVATION_FROM_THE_WHOLE"), pop: 8, fame: 1 }
              : { txt: FL_I18N.L("ACTING_YOU_FROZE_UP_FUNNY_HOW"), pop: -3, hap: -2 },
        ],
        [FL_I18N.L("ACTING_DO_A_BIT_FROM_YOUR"), () => ({ txt: FL_I18N.L("ACTING_THE_LITTLE_KIDS_LOST_THEIR"), pop: 6 })],
        [FL_I18N.L("MILEV_GENERAL_POLITELY_DECLINE"), () => ({ txt: FL_I18N.L("ACTING_THE_PRINCIPAL_UNDERSTOOD"), hap: 1 })],
      ],
    },
    {
      t: FL_I18N.L("KID_EVENTS_TALENT_SHOW"),
      ico: "1f3ad",
      lead: () => FL_I18N.L("ACTING_THE_SCHOOL_TALENT_SHOW_IS"),
      ch: () => [
        [FL_I18N.L("ACTING_PERFORM_A_MONOLOGUE"), () => ({ txt: FL_I18N.L("ACTING_YOU_CRUSHED_IT"), pop: 6, skill: 1 })],
        [
          FL_I18N.L("ACTING_OFFER_TO_BE_A_JUDGE"),
          () => ({ txt: FL_I18N.L("ACTING_YOU_GAVE_EVERYONE_NICE_SCORES"), pop: 4 }),
        ],
        [FL_I18N.L("MILEV_GENERAL_SKIP_IT"), () => ({ txt: FL_I18N.L("ACTING_PEOPLE_WERE_DISAPPOINTED"), pop: -3 })],
      ],
    },
    {
      t: FL_I18N.L("MONEY_AND_FAN_ART"),
      ico: "1f3a8",
      lead: (e) => FL_I18N.L("ACTING_MADE_A_DRAWING_OF_YOU", { N: e.n }),
      ch: (e) => [
        [FL_I18N.L("ACTING_HANG_IT_IN_YOUR_LOCKER"), () => ({ txt: FL_I18N.L("ACTING_IS_OVER_THE_MOON", { N: e.n }), rel: 12, hap: 2 })],
        [FL_I18N.L("FAMILY_EVENTS_SAY_THANKS"), () => ({ txt: FL_I18N.L("ACTING_SMILED", { N: e.n }), rel: 4 })],
        [
          FL_I18N.L("ACTING_POINT_OUT_IT_LOOKS_NOTHING"),
          () => ({ txt: FL_I18N.L("ACTING_CRIED_IN_THE_BATHROOM", { N: e.n }), rel: -12, pop: -3 }),
        ],
      ],
    },
    {
      t: FL_I18N.L("SCHOOL_EVENTS_GROUP_PROJECT"),
      ico: "1f4dd",
      lead: () => FL_I18N.L("ACTING_YOUR_TEACHER_ASSIGNS_A_GROUP"),
      ch: () => [
        [FL_I18N.L("ACTING_PICK_THE_SMART_KIDS"), () => ({ txt: FL_I18N.L("ACTING_YOU_GOT_AN_A"), grades: 6 })],
        [FL_I18N.L("ACTING_PICK_THE_POPULAR_KIDS"), () => ({ txt: FL_I18N.L("ACTING_YOU_HAD_FUN_BUT_GOT"), pop: 4, grades: -3 })],
        [FL_I18N.L("ACTING_DO_IT_ALONE"), () => ({ txt: FL_I18N.L("ACTING_YOU_WORKED_HARD_AND_DID"), grades: 2, hap: -1 })],
      ],
    },
    {
      t: FL_I18N.L("ACTING_FAKE_FRIEND"),
      ico: "1f62e",
      lead: (e) =>
        FL_I18N.L("ACTING_YOU_FOUND_OUT_HAS_BEEN", { N: e.n, VALUE: re() >= 2006 ? "account" : "magazine" }),
      ch: (e) => [
        [
          FL_I18N.L("SALON_SURGERY_CONFRONT_THEM"),
          () => ({ txt: FL_I18N.L("ACTING_DENIED_IT_THEN_CRIED_THEN", { N: e.n }), rel: -20, hap: -2 }),
        ],
        [FL_I18N.L("ACTING_CUT_THEM_OFF_QUIETLY"), () => ({ txt: FL_I18N.L("ACTING_YOU_STOPPED_TELLING_THEM_ANYTHING"), rel: -15 })],
        [FL_I18N.L("DEATH_AND_FORGIVE_THEM"), () => ({ txt: FL_I18N.L("ACTING_PROMISED_NEVER_TO_DO_IT", { N: e.n }), rel: 5, hap: -1 })],
      ],
    },
    {
      t: FL_I18N.L("ACTING_ONLINE_POST"),
      ico: "1f4f1",
      when: () => re() >= 2006,
      lead: (e) => FL_I18N.L("ACTING_POSTED_A_VIDEO_OF_YOU", { N: e.n }),
      ch: (e) => [
        [
          FL_I18N.L("ACTING_REPOST_IT"),
          () => ({ txt: FL_I18N.L("ACTING_YOUR_FANS_LOVED_THE_BEHIND"), fame: 2, rel: 6 }),
        ],
        [
          FL_I18N.L("ACTING_ASK_THEM_TO_TAKE_IT"),
          () => ({ txt: FL_I18N.L("ACTING_TOOK_IT_DOWN_BUT_IT", { N: e.n }), rel: -3 }),
        ],
      ],
    },
    {
      t: FL_I18N.L("ACTING_PARENTS_AT_PICKUP"),
      ico: "1f697",
      lead: () => FL_I18N.L("ACTING_AT_PICKUP_A_GROUP_OF"),
      ch: () => [
        [FL_I18N.L("ACTING_SIGN_FOR_EVERYONE"), () => ({ txt: FL_I18N.L("ACTING_YOUR_RIDE_WAITED_20_MINUTES"), pop: 3, fame: 1 })],
        [FL_I18N.L("ACTING_WAVE_AND_HOP_IN_THE"), () => ({ txt: FL_I18N.L("ACTING_SOME_PARENTS_GRUMBLED"), pop: -1 })],
      ],
    },
    {
      t: FL_I18N.L("KID_EVENTS_FIELD_TRIP"),
      ico: "1f68c",
      lead: () => FL_I18N.L("ACTING_ON_THE_CLASS_FIELD_TRIP"),
      ch: () => [
        [
          FL_I18N.L("ACTING_SIGN_EVERYTHING"),
          () => ({
            txt: FL_I18N.L("ACTING_YOUR_CLASS_WAITED_WHILE_YOU"),
            fame: 2,
            grades: -2,
          }),
        ],
        [FL_I18N.L("ACTING_HIDE_BEHIND_THE_CHAPERONE"), () => ({ txt: FL_I18N.L("ACTING_YOU_SAW_THE_DINOSAURS_IN"), smarts: 1 })],
        [FL_I18N.L("ACTING_PRETEND_YOU_RE_YOUR_OWN"), () => ({ txt: FL_I18N.L("ACTING_SOMEHOW_IT_WORKED"), hap: 3, pop: 2 })],
      ],
    },
    {
      t: FL_I18N.L("ACTING_STARSTRUCK"),
      ico: "1f633",
      lead: (e) => FL_I18N.L("ACTING_WHEN_YOU_SAID_HI_TO", { N: e.n, HE: e.he, HE_2: e.he, HIS: e.his }),
      ch: (e) => [
        [FL_I18N.L("ACTING_HELP_PICK_THEM_UP"), () => ({ txt: FL_I18N.L("ACTING_WILL_REMEMBER_THAT_FOREVER", { N: e.n }), rel: 15, pop: 2 })],
        [FL_I18N.L("KID_SOCIAL_LAUGH"), () => ({ txt: FL_I18N.L("ACTING_WAS_HUMILIATED", { N: e.n }), rel: -12, pop: -2 })],
      ],
    },
    {
      t: FL_I18N.L("ACTING_HALLWAY_POSTER"),
      ico: "1f5bc-fe0f",
      lead: () => FL_I18N.L("ACTING_SOMEONE_TAPED_A_GIANT_POSTER"),
      ch: () => [
        [FL_I18N.L("ACTING_SIGN_THE_POSTER"), () => ({ txt: FL_I18N.L("ACTING_IT_STAYS_UP_ALL_YEAR"), pop: 5 })],
        [FL_I18N.L("ACTING_TAKE_IT_DOWN"), () => ({ txt: FL_I18N.L("ACTING_PEOPLE_THOUGHT_YOU_WERE_BEING"), pop: -2 })],
      ],
    },
    {
      t: FL_I18N.L("ACTING_COACH_S_OFFER"),
      ico: "26bd",
      lead: () => FL_I18N.L("ACTING_THE_COACH_WANTS_YOU_ON"),
      ch: () => [
        [
          FL_I18N.L("COWORKER_EVENTS_JOIN_THE_TEAM"),
          () => ({ txt: FL_I18N.L("ACTING_GAMES_ARE_PACKED_NOW_YOU"), pop: 5, health: 3 }),
        ],
        [FL_I18N.L("LIFE_STAGES_SAY_YOU_RE_TOO_BUSY"), () => ({ txt: FL_I18N.L("ACTING_THE_COACH_LOOKED_DISAPPOINTED"), pop: -1 })],
      ],
    },
    {
      t: FL_I18N.L("KID_EVENTS_SLEEPOVER"),
      ico: "1f6cf-fe0f",
      lead: (e) => FL_I18N.L("ACTING_INVITES_YOU_TO_A_SLEEPOVER", { N: e.n }),
      ch: (e) => [
        [
          FL_I18N.L("MILEV_RANGERS_GO"),
          () => ({
            txt: FL_I18N.L("ACTING_YOU_STAYED_UP_ALL_NIGHT"),
            friend: 60,
            hap: 4,
          }),
        ],
        [FL_I18N.L("ACTING_YOUR_SCHEDULE_S_TOO_PACKED"), () => ({ txt: FL_I18N.L("ACTING_SAID_MAYBE_NEXT_TIME", { N: e.n }), rel: -3 })],
      ],
    },
    {
      t: FL_I18N.L("ACTING_FAN_CLUB"),
      ico: "2b50",
      lead: (e) => FL_I18N.L("ACTING_WANTS_TO_START_AN_OFFICIAL", { N: e.n }),
      ch: (e) => [
        [
          FL_I18N.L("ACTING_LET_THEM"),
          () => ({ txt: FL_I18N.L("ACTING_THE_FAN_CLUB_HAS_30"), pop: 6, fame: 1, rel: 10 }),
        ],
        [FL_I18N.L("ACTING_SAY_THAT_S_TOO_MUCH"), () => ({ txt: FL_I18N.L("ACTING_STARTED_IT_ANYWAY_BUT_SECRETLY", { N: e.n }), rel: -2 })],
      ],
    },
    {
      t: FL_I18N.L("FAMILY_EVENTS_CAREER_ADVICE"),
      ico: "1f4a1",
      lead: (e) => FL_I18N.L("ACTING_ASKS_HOW_CAN_BECOME_TOO", { N: e.n, HE: e.he, X: x(k().toLowerCase()), TO_LOWER_CASE: k().toLowerCase() }),
      ch: (e) => [
        [
          FL_I18N.L("ACTING_TELL_THEM_TO_TAKE_CLASSES"),
          () => ({ txt: FL_I18N.L("ACTING_SIGNED_UP_FOR_DRAMA_CLUB", { N: e.n }), rel: 8 }),
        ],
        [FL_I18N.L("ACTING_TELL_THEM_IT_S_REALLY"), () => ({ txt: FL_I18N.L("ACTING_LOOKED_A_LITTLE_DISCOURAGED", { N: e.n }), rel: -2 })],
        [FL_I18N.L("ACTING_PUT_IN_A_WORD_WITH"), () => ({ txt: FL_I18N.L("ACTING_CAN_T_STOP_THANKING_YOU", { N: e.n }), rel: 15 })],
      ],
    },
    {
      t: FL_I18N.L("ACTING_OLDER_KIDS"),
      ico: "1f60e",
      lead: () => FL_I18N.L("ACTING_SOME_OLDER_KIDS_WHO_NEVER"),
      ch: () => [
        [
          FL_I18N.L("MILEV_RANGERS_GO"),
          () =>
            chance(0.5)
              ? { txt: FL_I18N.L("ACTING_THEY_WERE_ACTUALLY_PRETTY_COOL"), pop: 6 }
              : { txt: FL_I18N.L("ACTING_THEY_JUST_WANTED_YOU_TO"), cash: -10, hap: -2 },
        ],
        [FL_I18N.L("ACTING_STICK_WITH_YOUR_FRIENDS"), () => ({ txt: FL_I18N.L("ACTING_YOUR_FRIENDS_NOTICED_YOU_CHOSE"), hap: 3 })],
      ],
    },
    {
      t: FL_I18N.L("ACTING_SNACK_TRADE"),
      ico: "1f36a",
      lead: (e) => FL_I18N.L("ACTING_OFFERS_YOU_ENTIRE_LUNCH_FOR", { N: e.n, HIS: e.his }),
      ch: (e) => [
        [FL_I18N.L("ACTING_TAKE_THE_DEAL"), () => ({ txt: FL_I18N.L("ACTING_YOU_ATE_LIKE_ROYALTY"), rel: 6, health: 1 })],
        [FL_I18N.L("ACTING_DO_THE_PHOTO_FOR_FREE"), () => ({ txt: FL_I18N.L("ACTING_THINKS_YOU_RE_THE_NICEST", { N: e.n }), rel: 12 })],
      ],
    },
    {
      t: FL_I18N.L("ACTING_SUBSTITUTE_TEACHER"),
      ico: "1f9d1-200d-1f3eb",
      lead: () => FL_I18N.L("ACTING_THE_SUBSTITUTE_TEACHER_HAS_NO"),
      ch: () => [
        [FL_I18N.L("ACTING_CORRECT_THEM"), () => ({ txt: FL_I18N.L("ACTING_THE_CLASS_LAUGHED"), pop: 1 })],
        [FL_I18N.L("ACTING_ENJOY_BEING_A_NORMAL_KID"), () => ({ txt: FL_I18N.L("ACTING_HONESTLY_IT_WAS_THE_BEST"), hap: 6 })],
      ],
    },
    {
      t: FL_I18N.L("ACTING_SCHOOL_NEWSPAPER"),
      ico: "1f4f0",
      lead: (e) => FL_I18N.L("ACTING_FROM_THE_SCHOOL_NEWSPAPER_WANTS", { N: e.n }),
      ch: (e) => [
        [FL_I18N.L("ACCOUNT_SECURITY_DO_THE_INTERVIEW"), () => ({ txt: FL_I18N.L("ACTING_IT_WAS_THE_MOST_READ"), pop: 4, rel: 8 })],
        [
          FL_I18N.L("ACTING_GIVE_A_FUNNY_FAKE_INTERVIEW"),
          () => ({ txt: FL_I18N.L("ACTING_PEOPLE_LOVED_IT_THE_TEACHER"), pop: 5, grades: -1 }),
        ],
        [FL_I18N.L("MILEV_PARARESCUE_NO_COMMENT"), () => ({ txt: FL_I18N.L("ACTING_RAN_THE_HEADLINE_STAR_SNUBS", { N: e.n }), pop: -3 })],
      ],
    },
    {
      t: FL_I18N.L("ACTING_FAKE_COUSIN"),
      ico: "1f921",
      lead: (e) => FL_I18N.L("ACTING_HAS_BEEN_TELLING_EVERYONE_S", { N: e.n, HE: e.he }),
      ch: (e) => [
        [FL_I18N.L("MILEV_RANGERS_PLAY_ALONG"), () => ({ txt: FL_I18N.L("ACTING_OWES_YOU_BIG_TIME", { N: e.n }), rel: 12 })],
        [FL_I18N.L("ACTING_EXPOSE_THE_LIE"), () => ({ txt: FL_I18N.L("ACTING_WAS_MORTIFIED", { N: e.n }), rel: -15, pop: 2 })],
      ],
    },
    {
      t: FL_I18N.L("ACTING_BUS_RIDE"),
      ico: "1f68c",
      lead: () => FL_I18N.L("ACTING_THE_WHOLE_SCHOOL_BUS_STARTS"),
      ch: () => [
        [FL_I18N.L("KID_SOCIAL_SING_ALONG"), () => ({ txt: FL_I18N.L("ACTING_BEST_BUS_RIDE_EVER"), pop: 5, hap: 4 })],
        [FL_I18N.L("ACTING_PUT_YOUR_HEADPHONES_IN"), () => ({ txt: FL_I18N.L("ACTING_THEY_SANG_LOUDER"), hap: -1 })],
      ],
    },
    {
      t: FL_I18N.L("KID_EVENTS_RECESS"),
      ico: "1f3c0",
      lead: () => FL_I18N.L("ACTING_AT_RECESS_EVERYONE_KEEPS_LETTING"),
      ch: () => [
        [
          FL_I18N.L("ACTING_TELL_THEM_TO_PLAY_FOR"),
          () => ({ txt: FL_I18N.L("ACTING_YOU_LOST_EVERY_GAME_AND"), hap: 4, pop: 2 }),
        ],
        [
          FL_I18N.L("ACTING_ENJOY_THE_WINNING_STREAK"),
          () => ({ txt: FL_I18N.L("ACTING_YOU_RE_UNDEFEATED_FEELS_A"), hap: 1 }),
        ],
      ],
    },
    {
      t: FL_I18N.L("ACTING_LEFT_OUT"),
      ico: "1f61e",
      lead: (e) => FL_I18N.L("ACTING_ONE_OF_YOUR_OLDEST_FRIENDS", { N: e.n, HIM: e.him }),
      ch: (e) => [
        [
          FL_I18N.L("ACTING_MAKE_TIME_THIS_WEEKEND"),
          () => ({ txt: FL_I18N.L("ACTING_YOU_HUNG_OUT_LIKE_OLD", { N: e.n }), friend: 70, hap: 4 }),
        ],
        [
          FL_I18N.L("ACTING_SAY_YOU_RE_JUST_BUSY"),
          () => ({ txt: FL_I18N.L("ACTING_SAID_OKAY_IN_THAT_WAY", { N: e.n }), rel: -10, hap: -2 }),
        ],
      ],
    },
    {
      t: FL_I18N.L("ACTING_PENCIL_THIEF"),
      ico: "270f-fe0f",
      lead: () => FL_I18N.L("ACTING_SOMEONE_STOLE_YOUR_PENCIL_AND"),
      ch: () => [
        [FL_I18N.L("FAMILY_EVENTS_LAUGH_ABOUT_IT"), () => ({ txt: FL_I18N.L("ACTING_IT_SOLD_FOR_TWELVE_DOLLARS"), hap: 3 })],
        [FL_I18N.L("MILEV_GENERAL_REPORT_IT"), () => ({ txt: FL_I18N.L("ACTING_THE_PRINCIPAL_MADE_THEM_GIVE"), pop: -1 })],
      ],
    },
    {
      t: FL_I18N.L("LIFE_STAGES_VALENTINE_S_DAY"),
      ico: "1f498",
      lead: () => FL_I18N.L("ACTING_YOUR_DESK_IS_BURIED_IN"),
      ch: () => [
        [FL_I18N.L("ACTING_SHARE_THE_CANDY_WITH_THE"), () => ({ txt: FL_I18N.L("ACTING_INSTANT_HERO"), pop: 6 })],
        [FL_I18N.L("ACTING_EAT_IT_ALL"), () => ({ txt: FL_I18N.L("ACTING_YOU_FELT_SICK_FOR_TWO"), health: -3, hap: 2 })],
      ],
    },
    {
      t: FL_I18N.L("SCHOOL_EVENTS_SPELLING_BEE"),
      ico: "1f41d",
      lead: () => FL_I18N.L("ACTING_THE_WHOLE_SCHOOL_SHOWED_UP"),
      ch: () => [
        [
          FL_I18N.L("ACTING_FOCUS_HARD"),
          () =>
            chance(0.4 + state.stats.Smarts / 250)
              ? { txt: FL_I18N.L("ACTING_YOU_WON_THE_HEADLINE_WROTE"), smarts: 2, pop: 4 }
              : { txt: FL_I18N.L("ACTING_YOU_MISSPELLED_NECESSARY_IN_FRONT"), hap: -3 },
        ],
        [
          FL_I18N.L("ACTING_HAM_IT_UP_FOR_THE"),
          () => ({ txt: FL_I18N.L("ACTING_YOU_LOST_IN_ROUND_ONE"), pop: 4 }),
        ],
      ],
    },
    {
      t: FL_I18N.L("ACTING_VIDEO_REQUEST"),
      ico: "1f3a5",
      when: () => re() >= 2008,
      lead: (e) =>
        FL_I18N.L("ACTING_WANTS_TO_FILM_YOU_FOR", { N: e.n, HIS: e.his, VALUE: re() >= 2020 ? "TikTok" : re() >= 2014 ? "Musical.ly" : FL_I18N.L("ACTING_YOUTUBE_CHANNEL") }),
      ch: (e) => [
        [FL_I18N.L("ACTING_DO_A_SKIT"), () => ({ txt: FL_I18N.L("ACTING_S_VIDEO_WENT_VIRAL", { N: e.n }), fame: 2, rel: 10 })],
        [FL_I18N.L("ACTING_SAY_YOUR_AGENT_WOULDN_T"), () => ({ txt: FL_I18N.L("ACTING_UNDERSTOOD", { N: e.n }), rel: -2 })],
      ],
    },
    {
      t: FL_I18N.L("HEALTH_AND_BROKEN_ARM"),
      ico: "1f915",
      lead: (e) => FL_I18N.L("ACTING_BROKE_ARM_AND_ASKS_YOU", { N: e.n, HIS: e.his, HIS_2: e.his }),
      ch: (e) => [
        [FL_I18N.L("ACTING_SIGN_IT_BIG"), () => ({ txt: FL_I18N.L("ACTING_SAYS_S_NEVER_WASHING_IT", { N: e.n, HE: e.he }), rel: 10 })],
        [FL_I18N.L("ACTING_DRAW_A_FUNNY_PICTURE"), () => ({ txt: FL_I18N.L("ACTING_EVERYONE_WANTED_TO_SEE_THE"), rel: 8, pop: 2 })],
      ],
    },
    {
      t: FL_I18N.L("ACTING_READ_LINES"),
      ico: "1f4dc",
      lead: (e) => FL_I18N.L("ACTING_ASKS_IF_CAN_HELP_YOU", { N: e.n, HE: e.he }),
      ch: (e) => [
        [FL_I18N.L("WARD_SURE"), () => ({ txt: FL_I18N.L("ACTING_WAS_A_SURPRISINGLY_GOOD_SCENE", { N: e.n }), skill: 1, rel: 8 })],
        [FL_I18N.L("ACTING_STUDY_INSTEAD"), () => ({ txt: FL_I18N.L("ACTING_YOU_ACTUALLY_GOT_SOME_HOMEWORK"), grades: 3 })],
      ],
    },
    {
      t: FL_I18N.L("PERK_BRACELET"),
      ico: "1f381",
      lead: (e) => FL_I18N.L("ACTING_MADE_YOU_A_FRIENDSHIP_BRACELET", { N: e.n }),
      ch: (e) => [
        [FL_I18N.L("ACTING_WEAR_IT"), () => ({ txt: FL_I18N.L("ACTING_NOTICED_YOU_WEARING_IT_EVERY", { N: e.n }), rel: 14, friend: 50 })],
        [FL_I18N.L("ACTING_SAY_THANKS_AND_POCKET_IT"), () => ({ txt: FL_I18N.L("ACTING_SEEMED_A_LITTLE_LET_DOWN", { N: e.n }), rel: 2 })],
      ],
    },
    {
      t: FL_I18N.L("SCHOOL_EVENTS_DODGEBALL"),
      ico: "1f3d0",
      lead: () => FL_I18N.L("ACTING_EVERYONE_IN_GYM_CLASS_WANTS"),
      ch: () => [
        [
          FL_I18N.L("KID_EVENTS_FIGHT_BACK"),
          () =>
            chance(0.5)
              ? { txt: FL_I18N.L("ACTING_YOU_CAUGHT_THREE_BALLS_IN"), pop: 5 }
              : { txt: FL_I18N.L("ACTING_YOU_GOT_PELTED_YOUR_NOSE"), health: -2, hap: -2 },
        ],
        [FL_I18N.L("ACTING_SIT_OUT"), () => ({ txt: FL_I18N.L("ACTING_YOU_WATCHED_FROM_THE_BENCH"), pop: -1 })],
      ],
    },
    {
      t: FL_I18N.L("KID_EVENTS_PICTURE_DAY"),
      ico: "1f4f7",
      lead: () => FL_I18N.L("ACTING_THE_SCHOOL_PHOTOGRAPHER_GETS_WAY"),
      ch: () => [
        [
          FL_I18N.L("ACTING_GIVE_YOUR_BEST_HEADSHOT_FACE"),
          () => ({ txt: FL_I18N.L("ACTING_YOUR_SCHOOL_PHOTO_LOOKS_BETTER"), hap: 2 }),
        ],
        [FL_I18N.L("ACTING_BLINK_ON_PURPOSE"), () => ({ txt: FL_I18N.L("ACTING_THEY_MADE_YOU_RETAKE_IT"), pop: 2 })],
      ],
    },
    {
      t: FL_I18N.L("KID_EVENTS_SCIENCE_FAIR"),
      ico: "1f52c",
      lead: (e) => FL_I18N.L("ACTING_WANTS_YOUR_NAME_ON_SCIENCE", { N: e.n, HIS: e.his }),
      ch: (e) => [
        [FL_I18N.L("ACTING_ACTUALLY_HELP_BUILD_IT"), () => ({ txt: FL_I18N.L("ACTING_YOU_WON_SECOND_PLACE_TOGETHER"), smarts: 2, rel: 10 })],
        [FL_I18N.L("ACTING_JUST_LEND_YOUR_NAME"), () => ({ txt: FL_I18N.L("ACTING_THE_JUDGES_SAW_THROUGH_IT"), grades: -2 })],
        [FL_I18N.L("KID_EVENTS_SAY_NO_2"), () => ({ txt: FL_I18N.L("ACTING_WAS_ANNOYED", { N: e.n }), rel: -5 })],
      ],
    },
    {
      t: FL_I18N.L("ACTING_IGNORED_FAN"),
      ico: "1f622",
      lead: (e) => FL_I18N.L("ACTING_YOU_DIDN_T_NOTICE_WAVING", { N: e.n, HE: e.he }),
      ch: (e) => [
        [FL_I18N.L("ACTING_GO_APOLOGIZE"), () => ({ txt: FL_I18N.L("ACTING_CHEERED_RIGHT_UP", { N: e.n }), rel: 12 })],
        [FL_I18N.L("ACTING_IT_S_NOT_YOUR_FAULT"), () => ({ txt: FL_I18N.L("ACTING_WORD_GOT_AROUND_THAT_YOU"), pop: -4 })],
      ],
    },
    {
      t: FL_I18N.L("ACTING_TEACHER_S_WARNING"),
      ico: "1f6ab",
      lead: () => FL_I18N.L("ACTING_YOUR_TEACHER_SAYS_ALL_THE"),
      ch: () => [
        [FL_I18N.L("ACTING_PROMISE_TO_KEEP_IT_LOW"), () => ({ txt: FL_I18N.L("ACTING_YOUR_TEACHER_APPRECIATED_IT"), grades: 3 })],
        [FL_I18N.L("ACTING_ARGUE_THAT_IT_S_NOT"), () => ({ txt: FL_I18N.L("ACTING_YOU_GOT_A_DETENTION"), grades: -3, hap: -2 })],
      ],
    },
    {
      t: FL_I18N.L("ACTING_LUNCH_LADY"),
      ico: "1f35f",
      lead: () => FL_I18N.L("ACTING_THE_LUNCH_LADY_KEEPS_GIVING"),
      ch: () => [
        [FL_I18N.L("ACTING_SHARE_THEM_WITH_FRIENDS"), () => ({ txt: FL_I18N.L("ACTING_YOUR_TABLE_LOVES_YOU"), pop: 3 })],
        [FL_I18N.L("PARENT_EVENTS_EAT_THEM_ALL"), () => ({ txt: FL_I18N.L("ACTING_DELICIOUS_YOUR_STOMACH_DISAGREES"), health: -1, hap: 2 })],
      ],
    },
    {
      t: FL_I18N.L("ACTING_HATER"),
      ico: "1f644",
      lead: (e) => FL_I18N.L("ACTING_TELLS_EVERYONE_YOUR_SHOW_IS", { N: e.n }),
      ch: (e) => [
        [
          FL_I18N.L("ACTING_ROAST_THEM_BACK"),
          () =>
            chance(0.6)
              ? { txt: FL_I18N.L("ACTING_THE_CLASS_WENT_OOOOH_YOU"), pop: 5, rel: -8 }
              : { txt: FL_I18N.L("ACTING_YOUR_COMEBACK_FLOPPED"), pop: -3 },
        ],
        [FL_I18N.L("FAMILY_EVENTS_SHRUG_IT_OFF"), () => ({ txt: FL_I18N.L("ACTING_NOBODY_REALLY_CARED_WHAT_THEY"), hap: 1 })],
      ],
    },
    {
      t: FL_I18N.L("KID_EVENTS_NEW_KID"),
      ico: "1f60a",
      lead: (e) => FL_I18N.L("ACTING_THE_NEW_KID_HAS_NO", { N: e.n }),
      ch: (e) => [
        [FL_I18N.L("ACTING_BEFRIEND_THEM"), () => ({ txt: FL_I18N.L("ACTING_LIKES_YOU_FOR_YOU_THAT", { N: e.n }), friend: 65, hap: 5 })],
        [FL_I18N.L("ACTING_FEEL_WEIRDLY_OFFENDED"), () => ({ txt: FL_I18N.L("ACTING_YOU_SPENT_ALL_DAY_THINKING"), hap: -2 })],
      ],
    },
    {
      t: FL_I18N.L("KID_EVENTS_SCHOOL_PLAY"),
      ico: "1f3ad",
      lead: () => FL_I18N.L("ACTING_THE_DRAMA_TEACHER_BEGS_YOU"),
      ch: () => [
        [FL_I18N.L("ACTING_TAKE_THE_LEAD"), () => ({ txt: FL_I18N.L("ACTING_THE_PLAY_SOLD_OUT_FOR"), pop: 8, skill: 2 })],
        [
          FL_I18N.L("ACTING_TAKE_A_SMALL_ROLE"),
          () => ({ txt: FL_I18N.L("ACTING_YOU_PLAYED_TREE_3_THE"), pop: 4, hap: 3 }),
        ],
        [FL_I18N.L("MILEV_GREENBERETS_DECLINE"), () => ({ txt: FL_I18N.L("ACTING_THE_DRAMA_KIDS_WERE_HURT"), pop: -3 })],
      ],
    },
    {
      t: FL_I18N.L("FAMILY_EVENTS_COPYCAT"),
      ico: "1f465",
      lead: (e) => FL_I18N.L("ACTING_STARTED_DRESSING_EXACTLY_LIKE_YOU", { N: e.n }),
      ch: (e) => [
        [FL_I18N.L("ACTING_BE_FLATTERED"), () => ({ txt: FL_I18N.L("ACTING_THINKS_YOU_RE_TWINS_NOW", { N: e.n }), rel: 8 })],
        [FL_I18N.L("WARD_ASK_THEM_TO_STOP"), () => ({ txt: FL_I18N.L("ACTING_SWITCHED_TO_COPYING_SOMEONE_ELSE", { N: e.n }), rel: -6 })],
      ],
    },
    {
      t: FL_I18N.L("ACTING_HALL_PASS"),
      ico: "1f6aa",
      lead: () => FL_I18N.L("ACTING_A_HALL_MONITOR_LETS_YOU"),
      ch: () => [
        [FL_I18N.L("ACTING_USE_IT_TO_SKIP_CLASS"), () => ({ txt: FL_I18N.L("ACTING_YOU_GOT_CAUGHT_BY_THE"), grades: -4, hap: 2 })],
        [FL_I18N.L("ACTING_GO_BACK_TO_CLASS"), () => ({ txt: FL_I18N.L("ACTING_RESPONSIBLE"), grades: 1 })],
      ],
    },
    {
      t: FL_I18N.L("ACTING_GIFT_BOX"),
      ico: "1f381",
      lead: () => FL_I18N.L("ACTING_A_CLASSMATE_S_MOM_SENT"),
      ch: () => [
        [FL_I18N.L("ACTING_SHARE_THEM_WITH_THE_CLASS"), () => ({ txt: FL_I18N.L("ACTING_EVERYONE_LOVED_THEM"), pop: 4 })],
        [FL_I18N.L("ACTING_WRITE_A_THANK_YOU_NOTE"), () => ({ txt: FL_I18N.L("ACTING_THE_MOM_FRAMED_YOUR_NOTE"), hap: 3 })],
      ],
    },
    {
      t: FL_I18N.L("ACTING_AWARD_BRAG"),
      ico: "1f3c6",
      when: () => g().awards.length > 0,
      lead: () => FL_I18N.L("ACTING_KIDS_KEEP_ASKING_TO_SEE"),
      ch: () => [
        [
          FL_I18N.L("ACTING_BRING_IT_TO_SHOW_AND"),
          () => ({ txt: FL_I18N.L("ACTING_EVERYONE_TOOK_TURNS_HOLDING_IT"), pop: 7 }),
        ],
        [FL_I18N.L("ACTING_KEEP_IT_AT_HOME"), () => ({ txt: FL_I18N.L("ACTING_SOME_KIDS_THINK_YOU_MADE"), pop: -1 })],
      ],
    },
  ];
  function Je() {
    const t = state.school;
    if (!t || state.dead) return;
    const a = (t.classmates || []).filter((e) => e && e.first),
      o = a.length
        ? pickR(a)
        : (() => {
            const e = chance(0.5) ? "m" : "f";
            return {
              first: uname(e),
              last: any(LAST),
              g: e,
              ageOffset: 0,
              look: randomLook(e, state.age),
              rel: rint(10, 40),
            };
          })(),
      i = "f" === o.g,
      n = {
        n: o.first,
        he: i ? "she" : "he",
        He: i ? FL_I18N.L("LIFE_EVENTS_SHE") : "He",
        him: i ? "her" : "him",
        his: i ? "her" : "his",
      },
      s = pickR(ze.filter((e) => !e.when || e.when())),
      r = Math.max(4, state.age + (o.ageOffset || 0));
    jCard({
      tag: FL_I18N.L("JOBS_SCHOOL"),
      person: { name: `${o.first} ${o.last}`, look: o.look, g: o.g, age: r, mood: "happy" },
      iconSrc: e(s.ico),
      title: s.t,
      lead: s.lead(n),
      choices: s.ch(n).map(([e, a]) => [
        e,
        () => {
          const e = a(),
            i = state.stats;
          e.pop && (t.popularity = clamp(t.popularity + e.pop)),
            e.grades && (t.grades = clamp(t.grades + e.grades)),
            e.rel && "rel" in o && (o.rel = clamp(o.rel + e.rel)),
            e.hap && (i.Happiness = clamp(i.Happiness + e.hap)),
            e.smarts && (i.Smarts = clamp(i.Smarts + e.smarts)),
            e.health && (i.Health = clamp(i.Health + e.health)),
            e.skill && (g().skill = Math.min(100, g().skill + e.skill)),
            e.fame && B(e.fame),
            e.cash && (state.cash = Math.max(0, (state.cash || 0) + localPrice(e.cash))),
            e.friend &&
              addFriend({ first: o.first, last: o.last, g: o.g, look: o.look, age: r }, e.friend, "school"),
            renderStats(),
            say(
              FL_I18N.L("ACTING_AT_SCHOOL_BECAUSE_I_M", { FIRST: o.first, LAST: o.last, PICK_R: pickR([FL_I18N.L("ACTING_CAME_UP_TO_ME"), FL_I18N.L("ACTING_RECOGNIZED_ME"), FL_I18N.L("ACTING_WANTED_TO_TALK_TO_ME")]) }),
            ),
            notice(s.t, e.txt, null, !0);
        },
      ]),
    });
  }
  const _e = window.openSchool;
  (window.openSchool = function () {
    const e = _e.apply(this, arguments);
    if ("SCHOOL" !== sTitle.textContent || state.age < 5) return e;
    const t = `<div class="row" id="kaRow"><img src="occ/special.png"><div class="t"><b>${FL_I18N.L("AVATAR_AND_SPECIAL_CAREERS")}</b><span>${FL_I18N.L("AVATAR_AND_FIND_A_SPECIAL_CAREER")}</span></div>${CHEV}</div>`,
      a = sList.querySelector('[data-s="class"]');
    return (
      a ? a.insertAdjacentHTML("beforebegin", t) : sList.insertAdjacentHTML("beforeend", t),
      (document.getElementById("kaRow").onclick = () => {
        play("choice"), window.openSpecialCareers();
      }),
      e
    );
  }),
    document.getElementById("ageBtn").addEventListener("click", () =>
      setTimeout(() => {
        K(),
          (function () {
            if (
              "1800s" === state.era ||
              !state.school ||
              state.school.college ||
              state.dead ||
              state.prison ||
              !state.art ||
              !state.art.fameOn
            )
              return;
            const e = w();
            chance(Math.min(0.9, 0.45 + e / 100)) && queuePopup(Je),
              e >= 30 && chance(Math.min(0.7, e / 100)) && queuePopup(Je);
          })();
      }, 0),
    ),
    (window.ACTING = { open: N, state: g, schoolFame: Je });
})();
