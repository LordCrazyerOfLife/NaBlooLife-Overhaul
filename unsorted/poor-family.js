/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
(() => {
  const e = [
      FL_I18N.L("FAMILY_EVENTS_UNEMPLOYED"),
      FL_I18N.L("JOBS_JANITOR"),
      FL_I18N.L("JOBS_CASHIER"),
      L("POOR_FAMILY_DAY_LABORER"),
      FL_I18N.L("JOBS_DISHWASHER"),
      L("AVATAR_AND_GAS_STATION_ATTENDANT"),
      FL_I18N.L("POOR_FAMILY_CLEANER"),
      L("JOBS_FAST_FOOD_WORKER"),
    ],
    o = () => (state.parents || []).filter((e) => !e.dead),
    t = (e) => e.jail && e.jail.until > state.age;
  function a() {
    if (state.poorRolled) return;
    if (
      ((state.poorRolled = !0),
      0 !== state.age ||
        "1800s" === state.era ||
        state.royal ||
        ("undefined" != typeof PICK && PICK && (PICK.money || PICK.famous || PICK.heir)))
    )
      return;
    if (state.parents.some((e) => e.celeb) || !chance(0.3)) return;
    const o = chance(0.4),
      t = Math.random(),
      [a, s] = [
        state.parents.find((e) => "Father" === e.role),
        state.parents.find((e) => "Mother" === e.role),
      ],
      r = (state.poor = { level: o ? 2 : 1, noSchool: o, addicts: [], cartel: null }),
      n = t < 0.2,
      i = !n && t < 0.35,
      l = !n && !i && t < 0.5,
      d = (t, a) => {
        if (!t) return;
        const s = profileOf(t, t.ageAtBirth);
        var n, i;
        (s.money = localPrice(o ? rint(0, 150) : rint(100, 1500))),
          (s.job = "cartel" === a ? L("POOR_FAMILY_CARTEL_MEMBER") : pickR(e)),
          (s.edu = chance(0.6) ? FL_I18N.L("JOBS_NONE") : L("JOBS_HIGH_SCHOOL")),
          "addict" === a &&
            ((n = t.look),
            (i = o || chance(0.4)),
            (n.addict = {
              seed: rint(1, 2e9),
              bags: i ? 0.8 + 0.2 * Math.random() : 0.5 + 0.3 * Math.random(),
              red: !0,
              hollow: i || chance(0.5),
              sores: i ? rint(2, 6) : rint(0, 2),
            }),
            (t.addictParent = !0),
            r.addicts.push(t.role)),
          "cartel" === a &&
            (((e) => {
              if (window.CARTEL && CARTEL.styleMember)
                for (let o = 0; o < 25 && (0 === o || !e.faceTat); o++)
                  CARTEL.styleMember({ look: e, rank: 2 });
            })(t.look),
            (t.cartelParent = !0),
            (r.cartel = t.role));
      },
      h = chance(0.5) ? [a, s] : [s, a];
    d(h[0], n || i || l ? "addict" : null),
      d(h[1], n ? "addict" : i ? "cartel" : null),
      say(
        o
          ? L("POOR_FAMILY_MY_FAMILY_IS_VERY_POOR")
          : L("POOR_FAMILY_MY_FAMILY_DOESN_T_HAVE"),
      ),
      r.addicts.length &&
        say(
          L("POOR_FAMILY_MY_ADDICTED_TO_DRUGS", { JOIN: r.addicts.map((e) => e.toLowerCase()).join(" and "), VALUE: r.addicts.length > 1 ? "are" : "is" }),
        ),
      r.cartel && say(L("POOR_FAMILY_MY_WORKS_FOR_A_CARTEL", { TO_LOWER_CASE: r.cartel.toLowerCase() })),
      "function" == typeof renderAvatar && renderAvatar();
  }
  setTimeout(a, 900);
  const s = [
      ["food", 3, L("POOR_FAMILY_THERE_WAS_NOTHING_IN_THE")],
      ["food", 3, L("POOR_FAMILY_DINNER_TONIGHT_WAS_PLAIN_RICE")],
      ["food", 5, L("POOR_FAMILY_YOU_SAW_YOUR_MOM_SKIP")],
      ["food", 5, L("POOR_FAMILY_THE_FOOD_BANK_RAN_OUT")],
      ["food", 6, L("POOR_FAMILY_YOUR_STOMACH_GROWLED_SO_LOUD")],
      ["food", 6, L("POOR_FAMILY_YOUR_SCHOOL_LUNCH_IS_THE")],
      ["food", 7, L("POOR_FAMILY_YOUR_PARENTS_FOOD_STAMPS_RAN")],
      ["food", 8, L("POOR_FAMILY_A_CLASSMATE_THREW_AWAY_HALF")],
      ["food", 8, L("POOR_FAMILY_YOUR_DAD_BROUGHT_HOME_EXPIRED")],
      ["food", 9, L("POOR_FAMILY_YOU_SPLIT_ONE_PACKET_OF")],
      ["food", 10, L("POOR_FAMILY_THE_CORNER_STORE_OWNER_CAUGHT")],
      ["food", 12, L("POOR_FAMILY_YOU_PRETENDED_YOU_WEREN_T")],
      ["home", 3, L("POOR_FAMILY_THE_HEAT_GOT_SHUT_OFF")],
      ["home", 3, L("POOR_FAMILY_THE_ROOF_IS_LEAKING_AND")],
      ["home", 4, L("POOR_FAMILY_YOU_SHARE_ONE_MATTRESS_WITH")],
      ["home", 5, L("POOR_FAMILY_THE_LANDLORD_BANGED_ON_THE")],
      ["home", 5, L("POOR_FAMILY_THE_POWER_WAS_CUT_OFF")],
      ["home", 6, L("POOR_FAMILY_YOU_FOUND_AN_EVICTION_NOTICE")],
      ["home", 7, L("POOR_FAMILY_MICE_GOT_INTO_THE_CEREAL")],
      ["home", 8, L("POOR_FAMILY_THE_WATER_GOT_SHUT_OFF")],
      ["home", 10, L("POOR_FAMILY_YOU_HEARD_YOUR_PARENTS_WHISPERING")],
      ["home", 12, L("POOR_FAMILY_YOU_MOVED_FOR_THE_THIRD")],
      ["school", 5, L("POOR_FAMILY_EVERYONE_ELSE_HAD_NEW_SCHOOL")],
      ["school", 6, L("POOR_FAMILY_YOUR_CLASS_WENT_ON_A")],
      ["school", 7, L("POOR_FAMILY_YOU_COULDN_T_DO_YOUR")],
      ["school", 8, L("POOR_FAMILY_KIDS_AT_SCHOOL_MADE_FUN")],
      ["school", 9, L("POOR_FAMILY_THE_SCHOOL_SENT_HOME_A")],
      ["school", 10, L("POOR_FAMILY_YOU_MISSED_SCHOOL_FOR_A")],
      ["school", 12, L("POOR_FAMILY_YOU_FELL_ASLEEP_IN_CLASS")],
      ["school", 14, L("POOR_FAMILY_YOUR_TEACHER_NOTICED_YOU_WEAR")],
      ["clothes", 4, L("POOR_FAMILY_YOUR_ONLY_COAT_HAS_A")],
      ["clothes", 6, L("POOR_FAMILY_YOUR_SHOES_ARE_TWO_SIZES")],
      [
        "clothes",
        8,
        L("POOR_FAMILY_YOU_GOT_YOUR_OLDER_COUSIN"),
      ],
      [
        "clothes",
        9,
        L("POOR_FAMILY_PICTURE_DAY_CAME_AND_YOU"),
      ],
      ["clothes", 11, L("POOR_FAMILY_KIDS_AT_SCHOOL_LAUGHED_BECAUSE")],
      ["clothes", 13, L("POOR_FAMILY_YOU_TAPED_THE_SOLE_OF")],
      ["money", 5, L("POOR_FAMILY_YOUR_PARENTS_COUNTED_COINS_ON")],
      ["money", 6, L("POOR_FAMILY_YOUR_BIRTHDAY_CAME_AND_WENT")],
      ["money", 7, L("POOR_FAMILY_YOUR_DAD_TOOK_OUT_A")],
      ["money", 8, L("POOR_FAMILY_YOUR_PARENTS_SOLD_THE_TV")],
      ["money", 9, L("POOR_FAMILY_YOU_FOUND_YOUR_MOM_S")],
      ["money", 10, L("POOR_FAMILY_A_DEBT_COLLECTOR_CALLED_THE")],
      ["money", 11, L("POOR_FAMILY_YOU_HEARD_YOUR_PARENTS_ARGUING")],
      ["money", 13, L("POOR_FAMILY_YOUR_FRIENDS_WENT_TO_THE")],
      ["family", 3, L("POOR_FAMILY_YOUR_PARENTS_HAD_A_SCREAMING")],
      ["family", 5, L("POOR_FAMILY_YOUR_MOM_WORKS_TWO_JOBS")],
      ["family", 6, L("POOR_FAMILY_YOUR_DAD_CAME_HOME_WITHOUT")],
      ["family", 7, L("POOR_FAMILY_YOUR_PARENTS_PAWNED_YOUR_GRANDMA")],
      ["family", 8, L("POOR_FAMILY_YOU_HEARD_YOUR_MOM_CRYING")],
      ["family", 9, L("POOR_FAMILY_A_SOCIAL_WORKER_CAME_TO")],
      ["family", 10, L("POOR_FAMILY_YOUR_DAD_SAID_HE_S")],
      ["family", 12, L("POOR_FAMILY_YOUR_PARENTS_ASKED_YOU_TO")],
      ["family", 14, L("POOR_FAMILY_YOUR_MOM_ASKED_TO_BORROW")],
      [
        "family",
        15,
        L("POOR_FAMILY_YOU_REALIZED_YOU_VE_BEEN"),
      ],
    ],
    r = {
      food: "1f37d-fe0f",
      home: "1f3da-fe0f",
      school: "1f392",
      clothes: "1f45f",
      money: "1f4b8",
      family: "1f622",
    },
    n = {
      food: FL_I18N.L("CRIME_AND_HUNGRY"),
      home: L("POOR_FAMILY_ROUGH_HOME"),
      school: L("POOR_FAMILY_SCHOOL_STRUGGLES"),
      clothes: L("POOR_FAMILY_WORN_OUT"),
      money: FL_I18N.L("CRIME_AND_BROKE"),
      family: L("POOR_FAMILY_HARD_TIMES"),
    },
    i = {
      food: [
        [L("POOR_FAMILY_GO_TO_BED_HUNGRY"), -4, -2, 0, 0],
        [L("POOR_FAMILY_SHARE_WHAT_LITTLE_THERE_IS"), -1, -1, 0, 3],
        [L("POOR_FAMILY_STEAL_SOME_FOOD"), 2, 1, 0, 0, "steal"],
      ],
      home: [
        [L("POOR_FAMILY_HUDDLE_UNDER_BLANKETS"), -2, -2, 0, 1],
        [L("POOR_FAMILY_HELP_FIX_THINGS_UP"), 0, 0, 1, 3],
        [L("COWORKER_EVENTS_COMPLAIN_ABOUT_IT"), -1, 0, 0, -3],
      ],
      school: [
        [L("LIFE_AND_MAKE_DO"), -2, 0, 0, 0],
        [L("POOR_FAMILY_ASK_A_TEACHER_FOR_HELP"), 1, 0, 2, 0],
        [L("POOR_FAMILY_SKIP_SCHOOL_FROM_EMBARRASSMENT"), -1, 0, -2, 0],
      ],
      clothes: [
        [L("POOR_FAMILY_WEAR_THEM_ANYWAY"), -3, 0, 0, 0],
        [L("POOR_FAMILY_FIX_THEM_YOURSELF"), 0, 0, 1, 1],
        [L("POOR_FAMILY_GET_MAD_AT_YOUR_PARENTS"), -1, 0, 0, -4],
      ],
      money: [
        [L("POOR_FAMILY_GIVE_THEM_YOUR_SAVINGS"), -1, 0, 0, 5, "give"],
        [L("POOR_FAMILY_DO_ODD_JOBS_FOR_CASH"), -1, -1, 0, 2, "earn"],
        [L("MILEV_GENERAL_STAY_OUT_OF_IT"), -2, 0, 0, 0],
      ],
      family: [
        [L("POOR_FAMILY_COMFORT_THEM"), -1, 0, 0, 4],
        [L("POOR_FAMILY_HIDE_IN_YOUR_ROOM"), -3, 0, 0, 0],
        [L("POOR_FAMILY_YELL_AT_THEM_TO_STOP"), -2, 0, 0, -4],
      ],
    },
    l = () => (state.poorSeen ||= []);
  function d() {
    const e = s.filter((e) => state.age >= e[1] && ("school" !== e[0] || state.school || state.age < 18));
    let a = e.filter((e) => !l().includes(e[2]));
    a.length || ((state.poorSeen = []), (a = e));
    const [d, , h] = pickR(a);
    l().push(h);
    const c = o().filter((e) => !t(e));
    jCard({
      tag: FL_I18N.L("POOR_FAMILY_POVERTY"),
      iconSrc: `emoji/${r[d]}.png`,
      title: n[d],
      surprise: !0,
      lead: `${h}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      choices: i[d].map(([e, o, t, a, s, r]) => [
        e,
        () => {
          const n = state.stats;
          (n.Happiness = clamp(n.Happiness + o)),
            (n.Health = clamp(n.Health + t)),
            (n.Smarts = clamp(n.Smarts + a)),
            c.forEach((e) => {
              e.rel = clamp((e.rel ?? 60) + s);
            });
          let i = "";
          if (
            ("steal" === r && chance(0.25)
              ? ((n.Happiness = clamp(n.Happiness - 4)),
                (i = L("POOR_FAMILY_THE_STORE_OWNER_CAUGHT_YOU")))
              : "steal" === r && (i = L("POOR_FAMILY_YOU_GOT_AWAY_WITH_A")),
            "give" === r)
          ) {
            const e = Math.min(state.money, localPrice(rint(10, 80)));
            (state.money -= e),
              (i = e
                ? L("MAFIA_YOU_HANDED_OVER", { USD: usd(e) })
                : L("POOR_FAMILY_YOU_DIDN_T_HAVE_ANYTHING"));
          }
          if ("earn" === r) {
            const e = localPrice(rint(5, 40));
            (state.money += e), (i = L("POOR_FAMILY_YOU_MOWED_LAWNS_AND_MADE", { USD: usd(e) }));
          }
          mindBump(o < -2 ? 1 : 0, o < -2 ? -2 : 0),
            renderStats(),
            say(
              `${h
                .replace(/\byour\b/gi, "my")
                .replace(/\bYou\b/g, "I")
                .replace(/\byou\b/g, "me")}`,
            ),
            i && setTimeout(() => notice(e, i, null, !0), 60);
        },
      ]),
    });
  }
  const h = (e) => ({
    name: `${e.first} ${SURNAME}`,
    look: e.look,
    g: e.gender,
    age: e.ageAtBirth + state.age,
    mood: "sad",
  });
  function c(e, t) {
    const a = "cartel" === t ? rint(6, 20) : rint(1, 4);
    e.jail = { until: state.age + a, why: t, years: a };
    const s = e.role.toLowerCase(),
      r = "cartel" === t ? L("POOR_FAMILY_CARTEL_ACTIVITY") : L("SPIRITS_AND_DRUG_POSSESSION");
    [...o(), ...(state.family || []).filter((e) => "sibling" === e.kind && !e.dead)].forEach((o) => {
      o !== e && (o.rel = clamp((o.rel ?? 60) - rint(5, 12)));
    }),
      (e.rel = clamp((e.rel ?? 60) - rint(8, 18))),
      (state.stats.Happiness = clamp(state.stats.Happiness - rint(8, 15))),
      mindBump(rint(2, 5), -rint(5, 10)),
      renderStats(),
      say(L("POOR_FAMILY_MY_WAS_ARRESTED_FOR_AND", { S: s, R: r, A: a, VALUE: a > 1 ? "s" : "" })),
      queueRoll(() =>
        jCard({
          tag: e.role,
          person: h(e),
          iconSrc: "prison/police.png",
          title: FL_I18N.L("POOR_FAMILY_ARRESTED"),
          lead: `${FL_I18N.L("POOR_FAMILY_THE_POLICE_CAME_TO_THE", { S: s, FIRST: e.first, R: r })}<br><br>${FL_I18N.L("POOR_FAMILY_WAS_SENTENCED_TO_YEAR_IN", { VALUE: "f" === e.gender ? "She" : "He", A: a, VALUE_2: a > 1 ? "s" : "" })}`,
          rows: [
            [FL_I18N.L("SETUP_AND_CRIME"), r[0].toUpperCase() + r.slice(1)],
            [FL_I18N.L("CRIME_AND_SENTENCE"), FL_I18N.L("POOR_FAMILY_YEAR", { A: a, VALUE: a > 1 ? "s" : "" })],
          ],
          ok: () => {},
        }),
      );
  }
  function u(e) {
    const o = e.role.toLowerCase();
    delete e.jail,
      say(L("POOR_FAMILY_MY_GOT_OUT_OF_PRISON", { O: o })),
      queueRoll(() =>
        jCard({
          tag: e.role,
          person: { ...h(e), mood: "happy" },
          iconSrc: "emoji/1f6aa.png",
          title: FL_I18N.L("CRIME_AND_RELEASED"),
          lead: L("POOR_FAMILY_YOUR_WAS_RELEASED_FROM_PRISON", { O: o, FIRST: e.first }),
          ok: () => {},
        }),
      );
  }
  function m() {
    if (state.dead) return;
    state.poorRolled || (state.poorRolled = !0);
    for (const e of o())
      e.jail && e.jail.until <= state.age
        ? u(e)
        : !e.jail && e.addictParent && chance(0.1)
          ? c(e, "drugs")
          : !e.jail && e.cartelParent && chance(0.12) && c(e, "cartel");
    const e = state.poor;
    !e ||
      state.prison ||
      state.age < 3 ||
      ((state.age < 18 || !(state.props || []).length) &&
        state.age < 25 &&
        chance(2 === e.level ? 0.7 : 0.45) &&
        queueRoll(d),
      e.noSchool &&
        5 === state.age &&
        (say(L("POOR_FAMILY_MY_FAMILY_CAN_T_AFFORD")),
        queueRoll(() =>
          notice(
            L("POOR_FAMILY_NO_SCHOOL"),
            `${FL_I18N.L("POOR_FAMILY_YOUR_FAMILY_CAN_T_AFFORD")}<br><br>${FL_I18N.L("POOR_FAMILY_WHEN_YOU_RE_16_YOU")}`,
            null,
            !0,
          ),
        )));
  }
  document.getElementById("ageBtn").addEventListener("click", () => m());
  window.POOR = {
    gedRow: () =>
      !state.graduated && !state.school && state.age >= 16
        ? `<div class="row" data-ed="ged"><img src="emoji/1f34e.png"><div class="t"><b>GED</b><span>${FL_I18N.L("POOR_FAMILY_GET_YOUR_HIGH_SCHOOL_EQUIVALENCY", { VALUE: state.gedTries ? FL_I18N.L("POOR_FAMILY_TRIED_TIME", { GED_TRIES: state.gedTries, VALUE: state.gedTries > 1 ? "s" : "" }) : "" })}</span></div>${DOTS}</div>`
        : "",
    gedCard: function () {
      const e = localPrice(100),
        o = Math.max(0.08, Math.min(0.92, 0.05 + 0.009 * state.stats.Smarts));
      jCard({
        tag: FL_I18N.L("SPEND_EVENTS_EDUCATION"),
        iconSrc: "emoji/1f34e.png",
        title: "GED",
        close: !0,
        lead: L("POOR_FAMILY_TAKE_THE_GED_TEST_PASS"),
        rows: [
          [FL_I18N.L("JOBS_AND_COST"), usd(e)],
          [L("POOR_FAMILY_YOUR_SMARTS"), `${state.stats.Smarts}%`],
          ...(state.gedTries ? [[FL_I18N.L("POOR_FAMILY_ATTEMPTS"), state.gedTries]] : []),
        ],
        choices: [
          [
            L("HOUSING_CARS_TAKE_THE_TEST"),
            () => {
              if (state.money < e)
                return notice(L("MY_JOB_NOT_ENOUGH_MONEY"), L("POOR_FAMILY_THE_GED_TEST_COSTS", { USD: usd(e) }), null, !0);
              if (
                ((state.money -= e),
                (state.gedTries = (state.gedTries || 0) + 1),
                screen.classList.remove("open"),
                chance(o))
              )
                return (
                  (state.graduated = !0),
                  (state.ged = !0),
                  (state.stats.Smarts = clamp(state.stats.Smarts + rint(2, 5))),
                  (state.stats.Happiness = clamp(state.stats.Happiness + rint(8, 14))),
                  renderStats(),
                  say(
                    L("POOR_FAMILY_I_PASSED_THE_GED", { VALUE: state.gedTries > 1 ? FL_I18N.L("POOR_FAMILY_ON_MY_TRY", { GED_TRIES: state.gedTries, VALUE: ["th", "st", "nd", "rd"][state.gedTries % 10 > 3 || [11, 12, 13].includes(state.gedTries % 100) ? 0 : state.gedTries % 10] }) : "" }),
                  ),
                  notice(
                    FL_I18N.L("POOR_FAMILY_PASSED"),
                    L("POOR_FAMILY_YOU_PASSED_THE_GED_YOU"),
                    null,
                    !0,
                  )
                );
              (state.stats.Happiness = clamp(state.stats.Happiness - rint(2, 5))), renderStats();
              const t = pickR(["math", "science", "reading", L("POOR_FAMILY_SOCIAL_STUDIES")]);
              say(L("POOR_FAMILY_I_FAILED_THE_PART_OF", { T: t })),
                notice(
                  FL_I18N.L("HOUSING_CARS_FAILED"),
                  `${FL_I18N.L("POOR_FAMILY_YOU_FAILED_THE_SECTION_OF", { T: t })}<br><br>${FL_I18N.L("POOR_FAMILY_YOU_CAN_TRY_AGAIN_WHENEVER")}`,
                  null,
                  !0,
                );
            },
          ],
        ],
      });
    },
    inJail: t,
    roll: a,
    year: m,
    arrestParent: c,
    hardshipCard: d,
    H: s,
  };
})();
