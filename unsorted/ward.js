/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
(() => {
  const e = (e) => `emoji/${e}.png`,
    t = () => state.ward,
    o = () => state.birthYear + state.age,
    a = document.getElementById("ageBtn"),
    n = document.querySelector(".phone"),
    r = (e) =>
      "f" === e
        ? { he: "she", He: FL_I18N.L("LIFE_EVENTS_SHE"), him: "her", his: "her", His: FL_I18N.L("WAR_AND_HER") }
        : { he: "he", He: "He", him: "him", his: "his", His: FL_I18N.L("WAR_AND_HIS") },
    i = (e) => Math.max(0, Math.min(100, Math.round(e))),
    s = (e, t, o) =>
      `<div class="rel">${e} <i><u style="width:${Math.max(t, 2)}%;background:${o || barCol(t)}"></u></i></div>`,
    l = "#8e44ad",
    h = () => Math.floor(t().week / 5),
    d = document.createElement("style");
  (d.textContent =
    '.phone.warded .tab[data-tab]:not([data-tab="Occupation"]) > *{visibility:hidden}.phone.warded .tab[data-tab]:not([data-tab="Occupation"]){cursor:default}.phone.warded .tab[data-tab="Occupation"]{background:var(--blue)}.phone.warded .tab[data-tab="Occupation"] .ic.img img{width:40px;height:40px;margin-top:-4px}.phone.warded #ageBtn,.phone.warded #tmBtn{filter:grayscale(1) brightness(.85);opacity:.55}.phone.warded #weekBtn{filter:drop-shadow(0 0 6px #8e44ad)}.wd-face{width:44px;height:44px;flex:none;margin-right:10px}.wd-two .rel+.rel{margin-top:2px}'),
    document.head.appendChild(d);
  const c = [
      FL_I18N.L("WARD_COLLECTS_PLASTIC_SPOONS"),
      FL_I18N.L("WARD_ONLY_TALKS_IN_A_WHISPER"),
      FL_I18N.L("WARD_IS_HERE_FOR_THE_THIRD"),
      FL_I18N.L("WARD_DRAWS_DRAGONS_ALL_DAY"),
      FL_I18N.L("WARD_IS_CONVINCED_THE_TV_IS"),
      FL_I18N.L("WARD_KNOWS_EVERY_NURSE_S_BIRTHDAY"),
      FL_I18N.L("WARD_PACES_THE_HALLWAY_EVERY_NIGHT"),
      FL_I18N.L("WARD_IS_REALLY_FUNNY_WHEN_THEY"),
      FL_I18N.L("WARD_WRITES_POEMS_ON_NAPKINS"),
      FL_I18N.L("WARD_BARELY_SPEAKS"),
      FL_I18N.L("WARD_IS_ALWAYS_ASKING_TO_BORROW"),
      FL_I18N.L("WARD_SWEARS_THE_FOOD_IS_POISONED"),
      FL_I18N.L("WARD_IS_FRIENDLY_TO_EVERYONE"),
      FL_I18N.L("WARD_HAS_BEEN_HERE_LONGER_THAN"),
      FL_I18N.L("WARD_CRIES_DURING_GROUP"),
      FL_I18N.L("WARD_PLAYS_THE_SAME_CARD_GAME"),
    ],
    u = [
      [FL_I18N.L("JOBS_PSYCHIATRIST"), 1, [35, 64]],
      [FL_I18N.L("ACCOUNT_MARKET_THERAPIST"), 0, [26, 58]],
      [FL_I18N.L("JOBS_NURSE"), 0, [24, 60]],
      [FL_I18N.L("JOBS_NURSE"), 0, [24, 60]],
      [FL_I18N.L("WARD_ORDERLY"), 0, [20, 55]],
    ];
  function m(e, t) {
    return (
      (t = t || (chance(0.5) ? "m" : "f")),
      { first: uname(t), last: ulast(), g: t, age: e, look: randomLook(t, e), rel: rint(25, 60) }
    );
  }
  function y(e) {
    const t = state.city || (COUNTRIES[state.country] || [, FL_I18N.L("WARD_COUNTY")])[1];
    return o() < 1960
      ? FL_I18N.L("WARD_STATE_ASYLUM", { T: t })
      : e
        ? FL_I18N.L("WARD_YOUTH_PSYCHIATRIC_UNIT", { T: t })
        : `${t} ${pickR([FL_I18N.L("WARD_BEHAVIORAL_HEALTH_CENTER"), FL_I18N.L("WARD_PSYCHIATRIC_HOSPITAL"), FL_I18N.L("WARD_MENTAL_HEALTH_INSTITUTE"), FL_I18N.L("WARD_RECOVERY_CENTER")])}`;
  }
  function f(t) {
    const o = r(t.gender),
      a = parentsAlive().length > 1 ? FL_I18N.L("WARD_YOUR_PARENTS") : FL_I18N.L("ACCOUNT_MARKET_YOUR", { TO_LOWER_CASE: t.role.toLowerCase() });
    jCard({
      tag: FL_I18N.L("KID_EVENTS_FAMILY"),
      person: {
        name: `${t.first} ${SURNAME}`,
        look: t.look,
        g: t.gender,
        age: t.ageAtBirth + state.age,
        mood: "sad",
      },
      iconSrc: e("1f3e5"),
      title: FL_I18N.L("DRUG_USE_INTERVENTION"),
      lead: `${FL_I18N.L("WARD_SAT_YOU_DOWN_AT_THE", { A: a, FIRST: t.first })}<br><br>${FL_I18N.L("WARD_WE_VE_WATCHED_YOU_GET")}`,
      choices: [
        [FL_I18N.L("WARD_GO_QUIETLY"), () => p(t, 10, FL_I18N.L("WARD_I_AGREED_TO_GO"))],
        [
          FL_I18N.L("WARD_BEG_THEM_NOT_TO_SEND"),
          () => {
            if (chance(0.15 + (t.rel ?? 50) / 250))
              return (
                (mindOf().wardAt = state.age),
                say(
                  FL_I18N.L("WARD_I_BEGGED_MY_NOT_TO", { TO_LOWER_CASE: t.role.toLowerCase(), HE: o.he }),
                ),
                notice(
                  FL_I18N.L("WARD_ONE_MORE_CHANCE"),
                  FL_I18N.L("WARD_BROKE_DOWN_AND_AGREED_TO", { FIRST: t.first }),
                  null,
                  !0,
                )
              );
            p(
              t,
              -5,
              FL_I18N.L("WARD_I_BEGGED_MY_NOT_TO_2", { TO_LOWER_CASE: t.role.toLowerCase(), HE: o.he, HIS: o.his }),
            );
          },
        ],
        [
          FL_I18N.L("WARD_TRY_TO_RUN_AWAY"),
          () => {
            if (chance(0.2))
              return (
                (mindOf().ins = clamp(mindOf().ins + rint(3, 8))),
                (mindOf().wardAt = state.age),
                say(FL_I18N.L("WARD_I_RAN_AWAY_BEFORE_MY")),
                notice(
                  FL_I18N.L("WARD_YOU_RAN"),
                  FL_I18N.L("WARD_YOU_CLIMBED_OUT_THE_WINDOW"),
                  null,
                  !0,
                )
              );
            p(t, -15, FL_I18N.L("WARD_I_TRIED_TO_RUN_AWAY"));
          },
        ],
      ],
    });
  }
  function p(e, t, a) {
    const n = state.age < 18,
      r = mindOf(),
      s = o() < 1960 ? rint(5, 45) : rint(15, 95);
    (state.ward = {
      name: y(n),
      week: 0,
      len: 52,
      coop: i(50 + t),
      prog: 0,
      quality: s,
      kid: n,
      by: e.role.toLowerCase(),
      did: {},
      seen: {},
      start: { mh: Math.round(r.mh), ins: Math.round(r.ins), age: state.age },
      evalBlock: -9,
      staff: u.map(([e, t, o]) => ({
        ...m(rint(...o)),
        role: e,
        dr: !!t,
        skill: rint(Math.max(10, s - 30), Math.min(100, s + 25)),
      })),
      patients: Array.from({ length: rint(5, 7) }, () => ({
        ...m(n ? rint(12, 17) : rint(18, 65)),
        quirk: pickR(c),
      })),
    }),
      a && say(a),
      say(FL_I18N.L("WARD_MY_HAD_ME_ADMITTED_TO", { TO_LOWER_CASE: e.role.toLowerCase(), NAME: state.ward.name })),
      w(),
      notice(
        FL_I18N.L("WARD_ADMITTED"),
        `${FL_I18N.L("WARD_YOU_VE_BEEN_ADMITTED_TO", { NAME: state.ward.name })}<br><br>${FL_I18N.L("WARD_YOUR_AGE_BUTTON_IS_LOCKED")} <b>5 Weeks</b> ${FL_I18N.L("WARD_BUTTON_TO_PASS_TIME")}`,
        () => v(),
        !0,
      );
  }
  function w() {
    const e = !!t();
    n.classList.toggle("warded", e);
    const o = document.getElementById("weekBtn");
    if (o) {
      const t = o.querySelector("small");
      t && (t.textContent = e ? "5 Weeks" : "1 Week");
    }
    if (e) g();
    else {
      const e = document.querySelector('.tab[data-tab="Occupation"]');
      e && "ward" === e.dataset.mode && ((e.dataset.mode = ""), updateDockTab());
    }
  }
  function g() {
    const t = document.querySelector('.tab[data-tab="Occupation"]');
    if (!t || "ward" === t.dataset.mode) return;
    t.dataset.jobIc || (t.dataset.jobIc = t.querySelector(".ic").innerHTML), (t.dataset.mode = "ward");
    const o = t.querySelector(".ic");
    o.classList.add("img"),
      (o.innerHTML = `<img src="${e("1f3e5")}" alt="">`),
      (t.querySelector("span").textContent = FL_I18N.L("WARD_FACILITY"));
  }
  const k = window.queuePopup;
  window.queuePopup = function (e) {
    if (!t() || !e || e.ward) return k.apply(this, arguments);
  };
  const b = (e) => {
      (e.ward = !0), queuePopup(e);
    },
    $ = window.updateDockTab;
  function v() {
    const o = t();
    if (!o) return;
    const a = mindOf();
    (sTitle.textContent = FL_I18N.L("WARD_FACILITY_2")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = X_ICON),
      (sBack.onclick = () => screen.classList.remove("open"));
    const n = Math.max(0, o.len - o.week),
      r = (e, t, o, a, n = DOTS, r) =>
        `<div class="row${r ? " dis" : ""}" data-wd="${e}"><img src="${t}" style="object-fit:contain"><div class="t"><b>${o}</b>${a}</div>${r ? "" : n}</div>`,
      i = (e) => `<span>${e}</span>`,
      d = (e) => o.did[e] === h();
    (sList.innerHTML =
      r("stay", e("1f3e5"), o.name, s(FL_I18N.L("FAMILY_TREE_RECOVERY"), o.prog, "#2fa03b")) +
      r(
        "mind",
        e("1f9e0"),
        FL_I18N.L("WARD_YOUR_MIND"),
        `<div class="wd-two">${s(FL_I18N.L("SETUP_AND_MENTAL_HEALTH"), a.mh)}${s(FL_I18N.L("SETUP_AND_INSANITY"), a.ins, l)}</div>`,
        "",
      ) +
      `<div class="sec">${FL_I18N.L("WARD_WEEK_OF_WEEKS_LEFT", { WEEK: o.week, LEN: o.len, N: n })}</div>` +
      r(
        "group",
        e("1f465"),
        FL_I18N.L("WARD_GROUP_THERAPY"),
        i(d("group") ? FL_I18N.L("ACCOUNT_MARKET_DONE_FOR_NOW") : FL_I18N.L("WARD_TALK_IT_OUT_WITH_THE")),
        DOTS,
        d("group"),
      ) +
      r(
        "doc",
        e("1f9d1-200d-2695-fe0f"),
        `Dr. ${o.staff[0].last}`,
        i(d("doc") ? FL_I18N.L("ACCOUNT_MARKET_DONE_FOR_NOW") : FL_I18N.L("WARD_ONE_ON_ONE_WITH_YOUR")),
        DOTS,
        d("doc"),
      ) +
      r(
        "meds",
        e("1f48a"),
        FL_I18N.L("FAMILY_TREE_MEDICATION"),
        i(d("meds") ? FL_I18N.L("ACCOUNT_MARKET_DONE_FOR_NOW") : FL_I18N.L("WARD_TAKE_YOUR_MEDS_OR_NOT")),
        DOTS,
        d("meds"),
      ) +
      r(
        "art",
        e("1f3a8"),
        FL_I18N.L("WARD_ART_THERAPY"),
        i(d("art") ? FL_I18N.L("ACCOUNT_MARKET_DONE_FOR_NOW") : FL_I18N.L("WARD_PAINT_HOW_YOU_FEEL")),
        DOTS,
        d("art"),
      ) +
      r(
        "journal",
        e("1f4dd"),
        FL_I18N.L("WARD_JOURNAL"),
        i(d("journal") ? FL_I18N.L("ACCOUNT_MARKET_DONE_FOR_NOW") : FL_I18N.L("WARD_WRITE_DOWN_YOUR_THOUGHTS")),
        DOTS,
        d("journal"),
      ) +
      r(
        "walk",
        e("1f333"),
        FL_I18N.L("WARD_COURTYARD"),
        i(d("walk") ? FL_I18N.L("ACCOUNT_MARKET_DONE_FOR_NOW") : FL_I18N.L("WARD_GET_SOME_FRESH_AIR")),
        DOTS,
        d("walk"),
      ) +
      `<div class="sec">${FL_I18N.L("WEB_AND_PEOPLE")}</div>` +
      r("patients", e("1f465"), FL_I18N.L("WARD_PATIENTS"), i(FL_I18N.L("WARD_PEOPLE_ON_YOUR_WARD", { LENGTH: o.patients.length })), CHEV) +
      r("staff", e("1f9d1-200d-2695-fe0f"), FL_I18N.L("WARD_STAFF"), i(FL_I18N.L("WARD_DOCTORS_NURSES_AND_ORDERLIES")), CHEV) +
      `<div class="sec">${FL_I18N.L("WEB_AND_OTHER")}</div>` +
      r(
        "call",
        e("1f4de"),
        FL_I18N.L("WARD_CALL_HOME"),
        i(d("call") ? FL_I18N.L("ACCOUNT_MARKET_DONE_FOR_NOW") : FL_I18N.L("WARD_CALL_YOUR", { BY: o.by })),
        DOTS,
        d("call"),
      ) +
      r(
        "eval",
        e("1f4cb"),
        FL_I18N.L("WARD_REQUEST_EVALUATION"),
        i(
          o.week < 20
            ? FL_I18N.L("WARD_AVAILABLE_AFTER_WEEK_20")
            : h() - o.evalBlock < 2
              ? FL_I18N.L("WARD_TRY_AGAIN_IN_A_FEW")
              : FL_I18N.L("WARD_TRY_TO_CONVINCE_THEM_TO"),
        ),
        DOTS,
        o.week < 20 || h() - o.evalBlock < 2,
      ) +
      r("escape", e("1f6aa"), FL_I18N.L("WARD_TRY_TO_LEAVE"), i(FL_I18N.L("WARD_WALK_OUT_WHEN_NOBODY_S")))),
      (sList.scrollTop = 0),
      sList.querySelectorAll("[data-wd]").forEach(
        (o) =>
          (o.onclick = () => {
            o.classList.contains("dis") ||
              (play("choice"),
              (function (o) {
                const a = t(),
                  n = (e) => {
                    a.did[e] = h();
                  };
                if ("stay" === o)
                  return jCard({
                    tag: FL_I18N.L("WARD_FACILITY"),
                    iconSrc: e("1f3e5"),
                    title: a.name,
                    close: () => v(),
                    lead: FL_I18N.L("WARD_YOUR_HAD_YOU_ADMITTED_WHEN", { BY: a.by, AGE: a.start.age, VALUE: a.quality < 35 ? " The place is understaffed and run down." : a.quality > 75 ? " It's one of the best facilities around." : "" }),
                    rows: [
                      [FL_I18N.L("WEEK_WEEK"), `${a.week} of ${a.len}`],
                      [
                        FL_I18N.L("WARD_FACILITY_QUALITY"),
                        a.quality >= 75
                          ? FL_I18N.L("ERA_ACTIVITIES_EXCELLENT")
                          : a.quality >= 50
                            ? FL_I18N.L("MINING_AND_DECENT")
                            : a.quality >= 30
                              ? FL_I18N.L("ERA_ACTIVITIES_POOR")
                              : FL_I18N.L("WARD_TERRIBLE"),
                      ],
                      [FL_I18N.L("WARD_MENTAL_HEALTH_WHEN_ADMITTED"), `${a.start.mh}%`],
                      [FL_I18N.L("WARD_INSANITY_WHEN_ADMITTED"), `${a.start.ins}%`],
                    ],
                    bars: [
                      [FL_I18N.L("FAMILY_TREE_RECOVERY"), a.prog, "#2fa03b"],
                      [FL_I18N.L("WARD_COOPERATION"), a.coop],
                      [FL_I18N.L("SETUP_AND_MENTAL_HEALTH"), mindOf().mh],
                      [FL_I18N.L("SETUP_AND_INSANITY"), mindOf().ins, l],
                    ],
                  });
                if ("mind" === o) return;
                if ("patients" === o) return I("patients");
                if ("staff" === o) return I("staff");
                if ("escape" === o)
                  return void jCard({
                    tag: FL_I18N.L("WARD_FACILITY"),
                    iconSrc: e("1f6aa"),
                    title: FL_I18N.L("WARD_TRY_TO_LEAVE"),
                    lead: FL_I18N.L("WARD_THE_DOOR_TO_THE_LOADING"),
                    choices: [
                      [
                        FL_I18N.L("WARD_MAKE_A_RUN_FOR_IT"),
                        () => {
                          if (chance(0.12))
                            return (
                              say(FL_I18N.L("WARD_I_ESCAPED_FROM", { NAME: t().name })),
                              O(
                                FL_I18N.L("WARD_YOU_SLIPPED_OUT_THE_LOADING", { BY: t().by }),
                                FL_I18N.L("MARKET_HORSES_ESCAPED"),
                                !0,
                              )
                            );
                          S(FL_I18N.L("MY_JOB_CAUGHT"), {
                            txt: FL_I18N.L("WARD_AN_ORDERLY_TACKLED_YOU_BEFORE"),
                            c: -15,
                            p: -8,
                            ext: 6,
                            i: rint(1, 4),
                          });
                        },
                      ],
                      [
                        FL_I18N.L("WARD_CLOSE_THE_DOOR_AND_WALK"),
                        () =>
                          S(FL_I18N.L("WARD_GOOD_CALL"), {
                            txt: FL_I18N.L("WARD_YOU_CLOSED_THE_DOOR_A"),
                            c: 6,
                            p: 3,
                          }),
                      ],
                    ],
                  });
                if ("eval" === o) return N(!1);
                if (a.did[o] === h())
                  return notice(
                    FL_I18N.L("WARD_NOT_RIGHT_NOW"),
                    FL_I18N.L("WARD_YOU_ALREADY_DID_THAT_RECENTLY"),
                    v,
                    !0,
                  );
                if ((n(o), "group" === o))
                  return jCard({
                    tag: FL_I18N.L("WARD_FACILITY"),
                    iconSrc: e("1f465"),
                    title: FL_I18N.L("WARD_GROUP_THERAPY"),
                    lead: FL_I18N.L("WARD_EIGHT_CHAIRS_IN_A_CIRCLE"),
                    choices: [
                      [
                        FL_I18N.L("WARD_OPEN_UP_ABOUT_HOW_YOU"),
                        () =>
                          S(
                            FL_I18N.L("WARD_GROUP_THERAPY"),
                            x(0.1)
                              ? {
                                  txt: FL_I18N.L("WARD_SAYING_IT_OUT_LOUD_HELPED"),
                                  i: -rint(3, 7),
                                  m: rint(3, 7),
                                  p: rint(5, 10),
                                  c: 5,
                                }
                              : {
                                  txt: FL_I18N.L("WARD_SOMEONE_LAUGHED_WHILE_YOU_WERE"),
                                  m: -rint(1, 4),
                                  h: -3,
                                },
                          ),
                      ],
                      [
                        FL_I18N.L("WARD_LISTEN_TO_THE_OTHERS"),
                        () =>
                          S(FL_I18N.L("WARD_GROUP_THERAPY"), {
                            txt: FL_I18N.L("WARD_YOU_LISTENED_IT_S_STRANGE"),
                            i: -rint(1, 4),
                            m: rint(1, 4),
                            p: rint(2, 5),
                          }),
                      ],
                      [
                        FL_I18N.L("WARD_MAKE_JOKES_THE_WHOLE_TIME"),
                        () =>
                          S(FL_I18N.L("WARD_GROUP_THERAPY"), {
                            txt: FL_I18N.L("WARD_THE_GROUP_LAUGHED_THE_THERAPIST"),
                            h: 3,
                            c: -6,
                            p: -2,
                          }),
                      ],
                    ],
                  });
                if ("doc" === o) {
                  const t = a.staff[0];
                  return jCard({
                    tag: FL_I18N.L("WARD_FACILITY"),
                    person: {
                      name: `Dr. ${t.first} ${t.last}`,
                      look: t.look,
                      g: t.g,
                      age: t.age,
                      mood: "happy",
                    },
                    iconSrc: e("1f9d1-200d-2695-fe0f"),
                    title: FL_I18N.L("JOBS_PSYCHIATRIST"),
                    lead: FL_I18N.L("WARD_DR_FLIPS_THROUGH_YOUR_CHART", { LAST: t.last }),
                    choices: [
                      [
                        FL_I18N.L("WARD_TELL_THE_WHOLE_TRUTH"),
                        () =>
                          S(
                            FL_I18N.L("JOBS_PSYCHIATRIST"),
                            chance(0.3 + t.skill / 160)
                              ? {
                                  txt: FL_I18N.L("WARD_DR_ADJUSTED_YOUR_TREATMENT_PLAN", { LAST: t.last }),
                                  i: -rint(4, 9),
                                  m: rint(3, 8),
                                  p: rint(6, 12),
                                  c: 6,
                                  rel: 6,
                                }
                              : {
                                  txt: FL_I18N.L("WARD_DR_WROTE_A_LOT_OF", { LAST: t.last }),
                                  i: -rint(0, 2),
                                  p: rint(1, 3),
                                },
                            t,
                          ),
                      ],
                      [
                        FL_I18N.L("WARD_SAY_YOU_RE_TOTALLY_FINE"),
                        () =>
                          S(
                            FL_I18N.L("JOBS_PSYCHIATRIST"),
                            {
                              txt: FL_I18N.L("WARD_DR_RAISED_AN_EYEBROW_EVERYONE", { LAST: t.last }),
                              c: -4,
                              p: -2,
                            },
                            t,
                          ),
                      ],
                      [
                        FL_I18N.L("WARD_ASK_WHEN_YOU_CAN_GO"),
                        () =>
                          S(
                            FL_I18N.L("JOBS_PSYCHIATRIST"),
                            { txt: FL_I18N.L("WARD_WHEN_YOU_RE_READY_DR", { LAST: t.last }), h: -2 },
                            t,
                          ),
                      ],
                    ],
                  });
                }
                if ("meds" === o)
                  return jCard({
                    tag: FL_I18N.L("WARD_FACILITY"),
                    iconSrc: e("1f48a"),
                    title: FL_I18N.L("FAMILY_TREE_MEDICATION"),
                    lead: FL_I18N.L("WARD_THE_NURSE_HANDS_YOU_A"),
                    choices: [
                      [
                        FL_I18N.L("WARD_TAKE_THEM"),
                        () =>
                          S(
                            FL_I18N.L("FAMILY_TREE_MEDICATION"),
                            a.quality >= 30 || chance(0.5)
                              ? {
                                  txt: FL_I18N.L("WARD_A_FEW_DAYS_LATER_THE"),
                                  i: -rint(3, 8),
                                  m: rint(1, 5),
                                  p: rint(3, 7),
                                  c: 4,
                                }
                              : {
                                  txt: FL_I18N.L("WARD_THESE_PILLS_MADE_YOU_FOGGY"),
                                  m: -rint(2, 5),
                                  hp: -2,
                                  i: rint(0, 2),
                                },
                          ),
                      ],
                      [
                        FL_I18N.L("WARD_HIDE_THEM_UNDER_YOUR_TONGUE"),
                        () =>
                          chance(0.5)
                            ? S(FL_I18N.L("FAMILY_TREE_MEDICATION"), {
                                txt: FL_I18N.L("WARD_THE_NURSE_MADE_YOU_OPEN"),
                                c: -10,
                                p: -4,
                                ext: 2,
                              })
                            : S(FL_I18N.L("FAMILY_TREE_MEDICATION"), {
                                txt: FL_I18N.L("WARD_YOU_SPAT_THEM_OUT_LATER"),
                                i: rint(0, 3),
                              }),
                      ],
                      [
                        FL_I18N.L("MILEV_GENERAL_REFUSE"),
                        () =>
                          S(FL_I18N.L("FAMILY_TREE_MEDICATION"), {
                            txt: FL_I18N.L("WARD_YOU_REFUSED_THE_NURSE_WROTE"),
                            c: -8,
                            p: -3,
                          }),
                      ],
                    ],
                  });
                if ("art" === o)
                  return S(
                    FL_I18N.L("WARD_ART_THERAPY"),
                    x()
                      ? {
                          txt: pickR([
                            FL_I18N.L("WARD_YOU_PAINTED_A_STORMY_OCEAN"),
                            FL_I18N.L("WARD_YOU_MADE_A_CLAY_BOWL"),
                            FL_I18N.L("WARD_YOU_DREW_YOUR_FAMILY_IT"),
                          ]),
                          i: -rint(2, 5),
                          m: rint(2, 5),
                          p: rint(3, 6),
                          h: 2,
                        }
                      : { txt: FL_I18N.L("WARD_YOU_STARED_AT_THE_BLANK"), m: -1 },
                  );
                if ("journal" === o)
                  return S(FL_I18N.L("WARD_JOURNAL"), {
                    txt: pickR([
                      FL_I18N.L("WARD_YOU_FILLED_THREE_PAGES_SOME"),
                      FL_I18N.L("WARD_YOU_WROTE_A_LETTER_YOU"),
                      FL_I18N.L("WARD_YOU_WROTE_DOWN_THE_THINGS"),
                    ]),
                    i: -rint(1, 4),
                    m: rint(1, 4),
                    p: rint(2, 4),
                  });
                if ("walk" === o)
                  return S(FL_I18N.L("WARD_COURTYARD"), {
                    txt: pickR([
                      FL_I18N.L("WARD_TWENTY_MINUTES_OF_SKY_YOU"),
                      FL_I18N.L("WARD_YOU_WALKED_LAPS_AROUND_THE"),
                      FL_I18N.L("WARD_IT_WAS_COLD_BUT_THE"),
                    ]),
                    m: rint(1, 4),
                    h: rint(1, 4),
                    hp: 1,
                  });
                if ("call" === o) {
                  const t = parentsAlive().find((e) => e.role.toLowerCase() === a.by) || parentsAlive()[0];
                  t
                    ? jCard({
                        tag: FL_I18N.L("WARD_FACILITY"),
                        person: {
                          name: `${t.first} ${SURNAME}`,
                          look: t.look,
                          g: t.gender,
                          age: t.ageAtBirth + state.age,
                          mood: "happy",
                        },
                        iconSrc: e("1f4de"),
                        title: FL_I18N.L("WARD_CALL_HOME"),
                        lead: FL_I18N.L("WARD_HI_SWEETHEART_HOW_ARE_YOU"),
                        choices: [
                          [
                            FL_I18N.L("WARD_TELL_THEM_IT_S_HELPING"),
                            () =>
                              S(
                                FL_I18N.L("WARD_CALL_HOME"),
                                { txt: FL_I18N.L("WARD_CRIED_A_LITTLE_HAPPY_TEARS", { FIRST: t.first }), h: 4, m: 2, c: 3 },
                                t,
                              ),
                          ],
                          [
                            FL_I18N.L("WARD_BEG_THEM_TO_GET_YOU"),
                            () =>
                              S(
                                FL_I18N.L("WARD_CALL_HOME"),
                                { txt: FL_I18N.L("WARD_I_CAN_T_NOT_YET"), h: -4, m: -2 },
                                t,
                              ),
                          ],
                          [
                            FL_I18N.L("WARD_YELL_AT_THEM_FOR_SENDING"),
                            () =>
                              S(
                                FL_I18N.L("WARD_CALL_HOME"),
                                { txt: FL_I18N.L("WARD_HUNG_UP_IN_TEARS", { FIRST: t.first }), h: -2, c: -4, rel: -10 },
                                t,
                              ),
                          ],
                        ],
                      })
                    : S(FL_I18N.L("WARD_CALL_HOME"), { txt: FL_I18N.L("WARD_NOBODY_PICKED_UP"), h: -2 });
                }
              })(o.dataset.wd));
          }),
      ),
      screen.classList.add("open");
  }
  (window.updateDockTab = function () {
    return t() && !state.dead ? g() : $.apply(this, arguments);
  }),
    document.addEventListener(
      "click",
      (e) => {
        if (!t() || state.dead) return;
        const o = e.target.closest(".tab[data-tab]");
        return o
          ? (e.stopImmediatePropagation(),
            e.preventDefault(),
            void ("Occupation" === o.dataset.tab && (play("choice"), v())))
          : e.target.closest("#ageBtn, #tmBtn") && !t().allowAge
            ? (e.stopImmediatePropagation(),
              e.preventDefault(),
              void notice(
                FL_I18N.L("WARD_LOCKED"),
                `${FL_I18N.L("WARD_YOU_CAN_T_AGE_UP", { NAME: t().name })} <b>5 Weeks</b> button.`,
                null,
                !0,
              ))
            : void (
                e.target.closest("#weekBtn") &&
                (e.stopImmediatePropagation(),
                e.preventDefault(),
                (function () {
                  const e = t();
                  if (
                    state.dead ||
                    evWrap.classList.contains("open") ||
                    jmWrap.classList.contains("open") ||
                    document.querySelector(".notice-wrap")
                  )
                    return;
                  const o = e.week;
                  (e.week = Math.min(e.len, e.week + 5)), play("choice");
                  const n = mindOf(),
                    r = 0.5 * e.quality + 0.4 * e.coop + 0.2 * e.prog;
                  r >= 55
                    ? ((n.ins = clamp(n.ins - rint(1, 3))),
                      (n.mh = clamp(n.mh + rint(1, 3))),
                      (e.prog = i(e.prog + rint(1, 3))))
                    : r < 35 && ((n.ins = clamp(n.ins + rint(0, 2))), (n.mh = clamp(n.mh - rint(0, 2))));
                  say(FL_I18N.L("WARD_WEEK_AT", { WEEK: e.week, NAME: e.name })),
                    renderStats(),
                    Math.floor(o / 52) < Math.floor(e.week / 52) &&
                      (function () {
                        const e = t();
                        e.allowAge = !0;
                        try {
                          a.click();
                        } finally {
                          e.allowAge = !1;
                        }
                      })();
                  if (e.week >= e.len) return b(() => N(!0));
                  b(() => L());
                })())
              );
      },
      !0,
    );
  const T = () => 0.4 + t().quality / 100;
  function Y(e, o) {
    const a = t(),
      n = mindOf(),
      r = state.stats;
    e.i && (n.ins = clamp(n.ins + (e.i < 0 ? e.i * T() : e.i * (1.6 - 0.6 * T())))),
      e.m && (n.mh = clamp(n.mh + (e.m > 0 ? e.m * T() : e.m))),
      n.mh >= 30 && (n.low = 0),
      e.h && (r.Happiness = clamp(r.Happiness + e.h)),
      e.hp && (r.Health = clamp(r.Health + e.hp)),
      e.c && (a.coop = i(a.coop + e.c)),
      e.p && (a.prog = i(a.prog + (e.p > 0 ? e.p * T() : e.p))),
      e.rel && o && (o.rel = i(o.rel + e.rel)),
      e.ext && (a.len += e.ext),
      (n.ins = Math.round(n.ins)),
      (n.mh = Math.round(n.mh)),
      renderStats();
  }
  const S = (e, t, o, a = v) => {
      Y(t, o), notice(e, t.txt + (t.ext ? `<br><br>${FL_I18N.L("WARD_YOUR_STAY_WAS_EXTENDED_BY", { EXT: t.ext })}` : ""), a, !0);
    },
    x = (e = 0) => chance(Math.min(0.9, (0.55 * t().quality + 0.35 * t().coop) / 100 + 0.08 + e));
  function I(e) {
    const o = t()[e];
    (sTitle.textContent = "staff" === e ? FL_I18N.L("WARD_STAFF_2") : FL_I18N.L("WARD_PATIENTS_2")),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = v),
      (sList.innerHTML = o
        .map(
          (t, o) =>
            `<div class="row sm" data-pp="${o}"><i class="wdf" data-i="${o}"></i><div class="t"><b>${"staff" === e && t.dr ? "Dr. " : ""}${t.first} ${t.last} <em>(${"staff" === e ? t.role : `age ${t.age}`})</em></b>${s(FL_I18N.L("WAR_AND_RELATIONSHIP"), t.rel)}</div>${CHEV}</div>`,
        )
        .join("")),
      sList.querySelectorAll("i.wdf").forEach((e) => {
        const t = o[+e.dataset.i];
        try {
          e.replaceWith(npcFace(t.look, t.g, t.age, t.rel >= 50 ? "happy" : "sad", "face"));
        } catch (e) {}
      }),
      (sList.scrollTop = 0),
      sList.querySelectorAll("[data-pp]").forEach(
        (t) =>
          (t.onclick = () => {
            play("choice"), ("staff" === e ? A : C)(o[+t.dataset.pp]);
          }),
      );
  }
  function C(o) {
    const a = r(o.g),
      n = () => I("patients"),
      i = `p${o.first}${o.last}`,
      s = t(),
      l = () =>
        s.did[i] === h()
          ? (notice(FL_I18N.L("WARD_BUSY"), FL_I18N.L("WARD_DOESN_T_WANT_TO_TALK", { FIRST: o.first }), n, !0),
            !1)
          : ((s.did[i] = h()), !0);
    jCard({
      tag: FL_I18N.L("WARD_PATIENT"),
      person: {
        name: `${o.first} ${o.last}`,
        look: o.look,
        g: o.g,
        age: o.age,
        mood: o.rel >= 50 ? "happy" : "sad",
      },
      iconSrc: e("1f465"),
      title: FL_I18N.L("WARD_PATIENT"),
      close: n,
      lead: `${o.first} ${o.quirk}.`,
      bars: [[FL_I18N.L("WAR_AND_RELATIONSHIP"), o.rel]],
      choices: [
        [
          FL_I18N.L("WARD_TALK"),
          () =>
            l() &&
            S(
              FL_I18N.L("WARD_TALK"),
              chance(0.6)
                ? {
                    txt: FL_I18N.L("WARD_TOLD_YOU_ABOUT_LIFE_BEFORE", { FIRST: o.first, HE: a.He }),
                    rel: 8,
                    m: 2,
                  }
                : {
                    txt: FL_I18N.L("WARD_TALKED_AT_YOU_FOR_FORTY", { FIRST: o.first, PICK_R: pickR([FL_I18N.L("WARD_THE_MOON_LANDING"), FL_I18N.L("WARD_THEIR_EX"), FL_I18N.L("WARD_THE_REAL_MENU"), "birds"]) }),
                    rel: 3,
                    h: -1,
                  },
              o,
              n,
            ),
        ],
        [
          FL_I18N.L("ERA_ACTIVITIES_PLAY_CARDS"),
          () =>
            l() &&
            S(
              FL_I18N.L("WARD_CARDS"),
              chance(0.5)
                ? { txt: FL_I18N.L("WARD_YOU_BEAT_AT_GO_FISH", { FIRST: o.first, HE: a.He }), rel: 6, h: 3 }
                : { txt: FL_I18N.L("WARD_WON_EVERY_HAND_YOU_SUSPECT", { FIRST: o.first }), rel: 4, h: 1 },
              o,
              n,
            ),
        ],
        [
          FL_I18N.L("WARD_BECOME_FRIENDS"),
          () =>
            l() &&
            (o.rel >= 50 || chance(0.35)
              ? ((o.friend = !0),
                S(
                  FL_I18N.L("KID_EVENTS_FRIENDS"),
                  {
                    txt: FL_I18N.L("WARD_YOU_AND_ARE_FRIENDS_NOW", { FIRST: o.first }),
                    rel: 12,
                    m: 4,
                    h: 3,
                  },
                  o,
                  n,
                ))
              : S(
                  FL_I18N.L("KID_EVENTS_NOT_INTERESTED"),
                  { txt: FL_I18N.L("WARD_SAID_DOESN_T_DO_FRIENDS", { FIRST: o.first, HE: a.he }), rel: -3 },
                  o,
                  n,
                )),
        ],
        [
          FL_I18N.L("WARD_AVOID_THEM"),
          () =>
            S(
              FL_I18N.L("WARD_AVOID"),
              { txt: FL_I18N.L("WARD_YOU_STARTED_EATING_AT_THE", { FIRST: o.first }), rel: -8 },
              o,
              n,
            ),
        ],
      ],
    });
  }
  function A(o) {
    const a = () => I("staff"),
      n = `${o.dr ? "Dr. " : ""}${o.first} ${o.last}`,
      r = `s${o.first}${o.last}`,
      i = t(),
      s = () =>
        i.did[r] === h()
          ? (notice(FL_I18N.L("WARD_BUSY"), FL_I18N.L("WARD_IS_BUSY_TRY_AGAIN_IN", { N: n }), a, !0), !1)
          : ((i.did[r] = h()), !0);
    jCard({
      tag: o.role,
      person: { name: n, look: o.look, g: o.g, age: o.age, mood: "happy" },
      iconSrc: e("1f9d1-200d-2695-fe0f"),
      title: o.role,
      close: a,
      lead: FL_I18N.L("WARD_HAS_WORKED_HERE_FOR_YEARS", { N: n, RINT: rint(1, 25) }),
      bars: [
        [FL_I18N.L("WAR_AND_RELATIONSHIP"), o.rel],
        [FL_I18N.L("SPIRITS_AND_SKILL"), o.skill],
      ],
      choices: [
        [
          FL_I18N.L("WARD_TALK_TO_THEM"),
          () =>
            s() &&
            S(
              FL_I18N.L("WARD_TALK"),
              chance(0.3 + o.skill / 150)
                ? {
                    txt: FL_I18N.L("WARD_GAVE_YOU_SOME_ADVICE_THAT", { N: n }),
                    i: -rint(1, 4),
                    m: rint(2, 4),
                    p: rint(2, 5),
                    rel: 6,
                  }
                : { txt: FL_I18N.L("WARD_WAS_NICE_BUT_CLEARLY_OVERWORKED", { N: n }), rel: 3 },
              o,
              a,
            ),
        ],
        [
          FL_I18N.L("WARD_ASK_FOR_MORE_PRIVILEGES"),
          () =>
            s() &&
            (i.coop >= 60 && chance(0.6)
              ? S(
                  FL_I18N.L("WARD_PRIVILEGES"),
                  {
                    txt: FL_I18N.L("WARD_YOU_GOT_EXTRA_TIME_IN"),
                    h: 4,
                    c: 2,
                    rel: 2,
                  },
                  o,
                  a,
                )
              : S(FL_I18N.L("RELATIONSHIPS_AND_DENIED"), { txt: FL_I18N.L("WARD_SHOW_US_YOU_RE_COOPERATING"), h: -2 }, o, a)),
        ],
        [
          FL_I18N.L("WORK_EVENTS_THANK_THEM"),
          () => s() && S(FL_I18N.L("WARD_THANKS"), { txt: FL_I18N.L("WARD_LOOKED_GENUINELY_TOUCHED", { N: n }), rel: 10, c: 4 }, o, a),
        ],
        [
          FL_I18N.L("WARD_COMPLAIN_ABOUT_THEM"),
          () =>
            S(
              FL_I18N.L("WARD_COMPLAINT"),
              {
                txt: FL_I18N.L("WARD_YOU_FILED_A_COMPLAINT_ABOUT", { N: n }),
                rel: -15,
                c: -3,
              },
              o,
              a,
            ),
        ],
      ],
    });
  }
  const H = (e, t) => ({ txt: e, ...t }),
    M = [
      {
        t: FL_I18N.L("WARD_MORNING_CHECK_IN"),
        ico: "1f9d1-200d-2695-fe0f",
        who: "s",
        lead: (e) =>
          FL_I18N.L("WARD_KNOCKS_ON_YOUR_DOOR_WITH", { NAME: e.name }),
        ch: (e) => [
          [
            FL_I18N.L("MILEV_DELTA_ANSWER_HONESTLY"),
            () =>
              H(
                FL_I18N.L("WARD_YOU_SAID_FOUR_IT_WAS"),
                { p: 4, c: 4, m: 1 },
              ),
          ],
          [FL_I18N.L("WARD_SAY_TEN"), () => H(FL_I18N.L("WARD_TEN_HUH_DIDN_T_BUY", { NAME: e.name }), { c: -3 })],
          [
            FL_I18N.L("WARD_PULL_THE_BLANKET_OVER_YOUR"),
            () => H(FL_I18N.L("WARD_THEY_LEFT_YOU_ALONE_YOU"), { m: -2, h: -1 }),
          ],
        ],
      },
      {
        t: FL_I18N.L("WARD_MED_ROUND"),
        ico: "1f48a",
        who: "s",
        lead: (e) => FL_I18N.L("WARD_IS_DOING_THE_EVENING_MED", { NAME: e.name }),
        ch: () => [
          [FL_I18N.L("WARD_TAKE_THEM"), () => H(FL_I18N.L("WARD_YOU_SWALLOWED_THEM_WITHOUT_A"), { i: -rint(2, 5), p: 3, c: 3 })],
          [
            FL_I18N.L("WARD_ASK_WHAT_THEY_RE_FOR"),
            () => H(FL_I18N.L("WARD_THE_NURSE_EXPLAINED_EACH_ONE"), { c: 2, m: 1 }),
          ],
          [
            FL_I18N.L("WARD_THROW_THE_CUP"),
            () => H(FL_I18N.L("WARD_THE_CUP_BOUNCED_OFF_THE"), { c: -12, ext: 3, i: rint(1, 4) }),
          ],
        ],
      },
      {
        t: FL_I18N.L("WARD_NEW_THERAPIST"),
        ico: "1f6cb-fe0f",
        who: "s",
        lead: (e) =>
          FL_I18N.L("WARD_A_NEW_THERAPIST_INTRODUCES_SELF", { NAME: e.name, HIM: e.him, HE: e.He }),
        ch: (e) => [
          [
            FL_I18N.L("WARD_GIVE_THEM_A_CHANCE"),
            () =>
              D(
                FL_I18N.L("WARD_TURNED_OUT_TO_BE_REALLY", { NAME: e.name }),
                FL_I18N.L("WARD_TRIED_HARD_BUT_IT_DIDN", { NAME: e.name }),
                4,
              ),
          ],
          [
            FL_I18N.L("WARD_TEST_THEM_WITH_SARCASM"),
            () => H(FL_I18N.L("WARD_GAVE_IT_RIGHT_BACK_YOU", { NAME: e.name }), { c: 1, h: 2 }),
          ],
          [FL_I18N.L("WARD_REFUSE_TO_TALK"), () => H(FL_I18N.L("WARD_AN_HOUR_OF_SILENCE_LONG"), { c: -5 })],
        ],
      },
      {
        t: FL_I18N.L("LIFE_STAGES_NIGHT_NURSE"),
        ico: "1f319",
        who: "s",
        lead: (e) =>
          FL_I18N.L("WARD_YOU_CAN_T_SLEEP_THE", { NAME: e.name }),
        ch: (e) => [
          [
            FL_I18N.L("WARD_TALK_WITH_THEM"),
            () =>
              H(FL_I18N.L("WARD_YOU_TALKED_UNTIL_2_A", { NAME: e.name }), {
                m: rint(2, 5),
                i: -rint(1, 3),
                rel: 10,
              }),
          ],
          [FL_I18N.L("WARD_ASK_TO_BE_LEFT_ALONE"), () => H(FL_I18N.L("WARD_THEY_LEFT_THE_TEA_AND"), { h: 1 })],
        ],
      },
      {
        t: FL_I18N.L("WARD_STRICT_ORDERLY"),
        ico: "1f624",
        who: "s",
        lead: (e) => FL_I18N.L("WARD_AN_ORDERLY_YELLS_AT_YOU", { NAME: e.name }),
        ch: (e) => [
          [FL_I18N.L("FIGHT_EVENTS_APOLOGIZE"), () => H(FL_I18N.L("WARD_YOU_WENT_BACK_TO_YOUR"), { c: 3 })],
          [
            FL_I18N.L("PARENT_EVENTS_ARGUE"),
            () => H(FL_I18N.L("WARD_YOU_AND_GOT_INTO_IT", { NAME: e.name }), { c: -8, ext: 2, rel: -10 }),
          ],
          [
            FL_I18N.L("WARD_REPORT_THEM_TO_THE_DOCTOR"),
            () => H(FL_I18N.L("WARD_THE_DOCTOR_SAID_THEY_WOULD"), { rel: -6, c: 1 }),
          ],
        ],
      },
      {
        t: FL_I18N.L("WARD_MEDICATION_CHANGE"),
        ico: "1f48a",
        who: "d",
        lead: (e) => FL_I18N.L("WARD_WANTS_TO_TRY_YOU_ON", { NAME: e.name }),
        ch: () => [
          [
            FL_I18N.L("MILEV_DELTA_AGREE"),
            () =>
              chance(t().quality / 120 + 0.3)
                ? H(FL_I18N.L("WARD_THE_NEW_MEDICATION_WORKS_BETTER"), {
                    i: -rint(4, 8),
                    m: rint(3, 6),
                    p: 6,
                  })
                : H(FL_I18N.L("WARD_ROUGH_SIDE_EFFECTS_FOR_WEEKS"), { hp: -3, m: -3 }),
          ],
          [
            FL_I18N.L("WARD_ASK_ABOUT_SIDE_EFFECTS_FIRST"),
            () => H(FL_I18N.L("WARD_THEY_WALKED_YOU_THROUGH_EVERYTHING"), { c: 4, p: 2 }),
          ],
          [FL_I18N.L("MILEV_GENERAL_REFUSE"), () => H(FL_I18N.L("WARD_IT_S_YOUR_CHOICE_THE"), { c: -6 })],
        ],
      },
      {
        t: FL_I18N.L("WARD_BREAKTHROUGH"),
        ico: "1f4ac",
        who: "d",
        lead: (e) =>
          FL_I18N.L("WARD_IN_YOUR_SESSION_ASKS_ABOUT", { NAME: e.name }),
        ch: () => [
          [
            FL_I18N.L("WARD_TELL_THE_STORY"),
            () =>
              D(
                FL_I18N.L("WARD_YOU_CRIED_IT_FELT_LIKE"),
                FL_I18N.L("WARD_YOU_TOLD_IT_BUT_IT"),
                6,
                !0,
              ),
          ],
          [FL_I18N.L("MILEV_DELTA_CHANGE_THE_SUBJECT"), () => H(FL_I18N.L("WARD_YOU_TALKED_ABOUT_THE_WEATHER"), { p: -1 })],
        ],
      },
      {
        t: FL_I18N.L("FAMILY_DRAMA_ROOM_SEARCH"),
        ico: "1f575-fe0f",
        who: "s",
        lead: () => FL_I18N.L("WARD_STAFF_ARE_SEARCHING_ROOMS_FOR"),
        ch: () => [
          [FL_I18N.L("DEATH_AND_COOPERATE"), () => H(FL_I18N.L("WARD_THEY_FOUND_NOTHING_YOU_GOT"), { c: 4 })],
          [FL_I18N.L("WARD_PROTEST"), () => H(FL_I18N.L("WARD_THEY_SEARCHED_ANYWAY_AND_IT"), { c: -5, h: -2 })],
        ],
      },
      {
        t: FL_I18N.L("WARD_FORGOT_YOUR_NAME"),
        ico: "1f615",
        who: "s",
        lead: (e) => FL_I18N.L("WARD_NEW_ON_SHIFT_KEEPS_CALLING", { NAME: e.name }),
        ch: () => [
          [FL_I18N.L("WARD_CORRECT_THEM_POLITELY"), () => H(FL_I18N.L("WARD_THEY_APOLOGIZED_AND_WROTE_IT"), { c: 2 })],
          [FL_I18N.L("SYNDROMES_SNAP_AT_THEM"), () => H(FL_I18N.L("WARD_YOU_SNAPPED_YOU_FELT_BAD"), { c: -4, m: -1 })],
        ],
      },
      {
        t: FL_I18N.L("WARD_PRIVILEGE_REVIEW"),
        ico: "1f4cb",
        who: "s",
        lead: () => FL_I18N.L("WARD_THE_TREATMENT_TEAM_IS_REVIEWING"),
        ch: () =>
          t().coop >= 60
            ? [
                [FL_I18N.L("WARD_ASK_FOR_COURTYARD_TIME"), () => H(FL_I18N.L("WARD_GRANTED_DAILY_SUNSHINE"), { h: 4, m: 2 })],
                [FL_I18N.L("WARD_ASK_FOR_PHONE_TIME"), () => H(FL_I18N.L("WARD_GRANTED_YOU_CAN_CALL_HOME"), { h: 3 })],
              ]
            : [
                [FL_I18N.L("WARD_ASK_ANYWAY"), () => H(FL_I18N.L("WARD_WORK_ON_YOUR_COOPERATION_FIRST"), { h: -2 })],
                [FL_I18N.L("WARD_PROMISE_TO_DO_BETTER"), () => H(FL_I18N.L("WARD_THEY_SAID_THEY_D_REVISIT"), { c: 5 })],
              ],
      },
      {
        t: FL_I18N.L("LIFE_STAGES_HOMEWORK"),
        ico: "1f4dd",
        who: "s",
        lead: (e) => FL_I18N.L("WARD_GIVES_YOU_THERAPY_HOMEWORK_WRITE", { NAME: e.name }),
        ch: () => [
          [
            FL_I18N.L("WARD_DO_IT_EVERY_DAY"),
            () =>
              H(FL_I18N.L("WARD_SOME_DAYS_IT_WAS_HARD"), {
                m: rint(3, 6),
                i: -rint(1, 3),
                p: 5,
              }),
          ],
          [FL_I18N.L("MILEV_GENERAL_SKIP_IT"), () => H(FL_I18N.L("WARD_THE_SHEET_STAYED_BLANK"), { c: -3 })],
        ],
      },
      {
        t: FL_I18N.L("WARD_MEDICAL_STUDENT"),
        ico: "1f393",
        who: null,
        lead: () => FL_I18N.L("WARD_A_MEDICAL_STUDENT_ASKS_IF"),
        ch: () => [
          [FL_I18N.L("WARD_SURE"), () => H(FL_I18N.L("WARD_THEY_TOOK_A_LOT_OF"), { c: 2, h: -1 })],
          [FL_I18N.L("KID_EVENTS_NO_THANKS"), () => H(FL_I18N.L("WARD_THEY_RESPECTED_THAT"), {})],
        ],
      },
      {
        t: FL_I18N.L("WARD_LIGHTS_OUT"),
        ico: "1f4a4",
        who: null,
        lead: () => FL_I18N.L("WARD_LIGHTS_OUT_WAS_MOVED_AN"),
        ch: () => [
          [FL_I18N.L("FAMILY_EVENTS_GO_TO_BED"), () => H(FL_I18N.L("WARD_YOU_SLEPT_BETTER_THAN_YOU"), { hp: 2, m: 2 })],
          [
            FL_I18N.L("WARD_SNEAK_TO_THE_COMMON_ROOM"),
            () =>
              chance(0.5)
                ? H(FL_I18N.L("WARD_YOU_WATCHED_TV_WITH_THE"), { h: 3 })
                : H(FL_I18N.L("WARD_CAUGHT_BACK_TO_BED_AND"), { c: -5 }),
          ],
        ],
      },
      {
        t: FL_I18N.L("WARD_BURNT_OUT_STAFF"),
        ico: "1f62e-200d-1f4a8",
        who: "s",
        lead: (e) =>
          FL_I18N.L("WARD_IS_SHORT_WITH_EVERYONE_TODAY", { NAME: e.name, HE: e.he }),
        ch: (e) => [
          [
            FL_I18N.L("WARD_CUT_THEM_SOME_SLACK"),
            () => H(FL_I18N.L("WARD_NOTICED_THANKED_YOU_LATER", { NAME: e.name, HE: e.He }), { rel: 10, c: 2 }),
          ],
          [FL_I18N.L("SALON_SURGERY_FILE_A_COMPLAINT"), () => H(FL_I18N.L("WARD_NOTHING_CHANGED_EXCEPT_NOW_THEY"), { rel: -12 })],
        ],
      },
      {
        t: FL_I18N.L("WARD_STOLEN_PUDDING"),
        ico: "1f36a",
        who: "p",
        lead: (e) => FL_I18N.L("WARD_SWIPED_THE_PUDDING_CUP_OFF", { NAME: e.name }),
        ch: (e) => [
          [
            FL_I18N.L("SALON_SURGERY_CONFRONT_THEM"),
            () =>
              chance(0.5)
                ? H(FL_I18N.L("WARD_GAVE_YOU_COOKIE_INSTEAD_FAIR", { NAME: e.name, HIS: e.his }), { rel: 4 })
                : H(FL_I18N.L("WARD_LAUGHED_IN_YOUR_FACE", { NAME: e.name }), { rel: -6, h: -2 }),
          ],
          [FL_I18N.L("MILEV_GENERAL_LET_IT_GO"), () => H(FL_I18N.L("WARD_IT_S_JUST_PUDDING"), { m: 1 })],
          [
            FL_I18N.L("WARD_TELL_A_NURSE"),
            () =>
              H(FL_I18N.L("WARD_LOST_DESSERT_PRIVILEGES_FOR_A", { NAME: e.name, HE: e.He }), {
                rel: -10,
                c: 2,
              }),
          ],
        ],
      },
      {
        t: FL_I18N.L("FAMILY_EVENTS_CARD_GAME"),
        ico: "1f0cf",
        who: "p",
        lead: (e) => FL_I18N.L("WARD_IS_SHUFFLING_A_WORN_OUT", { NAME: e.name }),
        ch: (e) => [
          [FL_I18N.L("KID_EVENTS_PLAY"), () => H(FL_I18N.L("WARD_YOU_PLAYED_UNTIL_DINNER_IS", { NAME: e.name }), { rel: 8, h: 3 })],
          [
            FL_I18N.L("WARD_CHEAT"),
            () =>
              chance(0.5)
                ? H(FL_I18N.L("WARD_YOU_WON_THEY_NEVER_FOUND"), { h: 2 })
                : H(FL_I18N.L("WARD_CAUGHT_YOU_AND_FLIPPED_THE", { NAME: e.name }), { rel: -12, c: -4 }),
          ],
          [FL_I18N.L("MILEV_GREENBERETS_DECLINE"), () => H(FL_I18N.L("WARD_THEY_FOUND_SOMEONE_ELSE"), {})],
        ],
      },
      {
        t: FL_I18N.L("FAMILY_EVENTS_ROOMMATE"),
        ico: "1f634",
        who: "p",
        lead: (e) => FL_I18N.L("WARD_YOUR_ROOMMATE_TALKS_IN_SLEEP", { NAME: e.name, HIS: e.his }),
        ch: (e) => [
          [FL_I18N.L("WARD_ASK_FOR_EARPLUGS"), () => H(FL_I18N.L("WARD_THE_NURSE_BROUGHT_YOU_EARPLUGS"), { hp: 2, m: 1 })],
          [
            FL_I18N.L("WARD_ASK_TO_SWITCH_ROOMS"),
            () =>
              chance(0.4)
                ? H(FL_I18N.L("WARD_YOU_GOT_A_NEW_ROOM"), { m: 2, rel: -4 })
                : H(FL_I18N.L("WARD_DENIED_WE_DON_T_HAVE"), { h: -2 }),
          ],
          [FL_I18N.L("WARD_WAKE_THEM_UP"), () => H(FL_I18N.L("WARD_WAS_NOT_HAPPY_ABOUT_IT", { NAME: e.name }), { rel: -8 })],
        ],
      },
      {
        t: FL_I18N.L("WARD_READ_YOUR_JOURNAL"),
        ico: "1f4dd",
        who: "p",
        lead: (e) => FL_I18N.L("WARD_YOU_CATCH_READING_YOUR_JOURNAL", { NAME: e.name }),
        ch: (e) => [
          [
            FL_I18N.L("SALON_SURGERY_CONFRONT_THEM"),
            () =>
              H(FL_I18N.L("WARD_SAID_SORRY_SAID_FELT_THE", { NAME: e.name, HE: e.He, HE_2: e.he }), {
                rel: 5,
              }),
          ],
          [FL_I18N.L("WARD_HIDE_IT_BETTER"), () => H(FL_I18N.L("WARD_UNDER_THE_MATTRESS_IT_GOES"), {})],
          [FL_I18N.L("WARD_TELL_STAFF"), () => H(FL_I18N.L("WARD_GOT_MOVED_TO_ANOTHER_HALLWAY", { NAME: e.name }), { rel: -15, c: 2 })],
        ],
      },
      {
        t: FL_I18N.L("WARD_WARD_RUMOR"),
        ico: "1f92b",
        who: "p",
        lead: (e) =>
          FL_I18N.L("WARD_IS_TELLING_EVERYONE_YOU", { NAME: e.name, PICK_R: pickR([FL_I18N.L("WARD_BIT_A_NURSE"), FL_I18N.L("WARD_ARE_SECRETLY_FAMOUS"), FL_I18N.L("WARD_TRIED_TO_ESCAPE_THROUGH_THE"), FL_I18N.L("WARD_ARE_AN_UNDERCOVER_REPORTER")]) }),
        ch: (e) => [
          [FL_I18N.L("MILEV_GENERAL_IGNORE_IT"), () => H(FL_I18N.L("WARD_THE_RUMOR_DIED_OUT_IN"), { h: -1 })],
          [FL_I18N.L("WARD_SET_THE_RECORD_STRAIGHT"), () => H(FL_I18N.L("WARD_MOST_PEOPLE_BELIEVED_YOU"), { m: 1 })],
          [
            FL_I18N.L("WARD_START_A_RUMOR_ABOUT_THEM"),
            () => H(FL_I18N.L("WARD_NOW_THERE_ARE_TWO_RUMORS"), { rel: -10, c: -4, h: 2 }),
          ],
        ],
      },
      {
        t: FL_I18N.L("WARD_THE_SPY"),
        ico: "1f575-fe0f",
        who: "p",
        lead: (e) => FL_I18N.L("WARD_IS_CONVINCED_YOU_RE_A", { NAME: e.name }),
        ch: (e) => [
          [
            FL_I18N.L("WARD_GENTLY_TELL_THEM_YOU_RE"),
            () => H(FL_I18N.L("WARD_SAID_THAT_S_WHAT_A", { NAME: e.name }), { rel: 4 }),
          ],
          [
            FL_I18N.L("MILEV_RANGERS_PLAY_ALONG"),
            () => H(FL_I18N.L("WARD_NOW_SALUTES_YOU_IN_THE", { NAME: e.name }), { rel: 8, h: 2, c: -2 }),
          ],
          [FL_I18N.L("WARD_AVOID_THEM"), () => H(FL_I18N.L("WARD_YOU_STARTED_TAKING_THE_LONG", { NAME: e.name }), { rel: -5 })],
        ],
      },
      {
        t: FL_I18N.L("WARD_CRYING_AT_NIGHT"),
        ico: "1f62d",
        who: "p",
        lead: (e) => FL_I18N.L("WARD_YOU_HEAR_CRYING_IN_THE", { NAME: e.name }),
        ch: (e) => [
          [
            FL_I18N.L("WARD_KNOCK_AND_SIT_WITH_THEM"),
            () =>
              H(FL_I18N.L("WARD_YOU_SAT_WITH_UNTIL_FELL", { NAME: e.name, HE: e.he }), {
                rel: 14,
                m: 3,
                i: -1,
              }),
          ],
          [FL_I18N.L("WARD_CALL_THE_NURSE"), () => H(FL_I18N.L("WARD_THE_NURSE_WENT_IN_AND"), { rel: 3, c: 2 })],
          [FL_I18N.L("WARD_PUT_YOUR_PILLOW_OVER_YOUR"), () => H(FL_I18N.L("WARD_YOU_DIDN_T_SLEEP_MUCH"), { hp: -1 })],
        ],
      },
      {
        t: FL_I18N.L("WARD_REMOTE_CONTROL_WAR"),
        ico: "1f4fa",
        who: "p",
        lead: (e) => FL_I18N.L("WARD_WON_T_GIVE_UP_THE", { NAME: e.name }),
        ch: (e) => [
          [FL_I18N.L("WARD_LET_THEM_HAVE_IT"), () => H(FL_I18N.L("WARD_YOU_LEARNED_HOW_TO_MAKE"), { m: 1 })],
          [
            FL_I18N.L("WARD_GRAB_THE_REMOTE"),
            () =>
              chance(0.5)
                ? H(FL_I18N.L("WARD_YOU_WON_THE_REMOTE_YOU"), { rel: -10, h: 2 })
                : H(FL_I18N.L("WARD_SCREAMED_UNTIL_STAFF_TOOK_THE", { NAME: e.name }), { rel: -8, c: -4 }),
          ],
          [FL_I18N.L("WARD_SUGGEST_A_VOTE"), () => H(FL_I18N.L("WARD_DEMOCRACY_PREVAILED_CARTOONS_WON"), { rel: 3, h: 2, c: 2 })],
        ],
      },
      {
        t: FL_I18N.L("WARD_ESCAPE_PLAN"),
        ico: "1f6aa",
        who: "p",
        lead: (e) =>
          FL_I18N.L("WARD_WHISPERS_THAT_HAS_AN_ESCAPE", { NAME: e.name, HE: e.he, HE_2: e.He }),
        ch: (e) => [
          [
            FL_I18N.L("WARD_JOIN_THE_PLAN"),
            () =>
              chance(0.15)
                ? H(FL_I18N.L("WARD_SOMEHOW_THE_LAUNDRY_CART_PLAN"), {
                    i: rint(1, 3),
                    esc: !0,
                  })
                : H(FL_I18N.L("WARD_THE_LAUNDRY_CART_TIPPED_OVER"), {
                    c: -15,
                    ext: 5,
                    rel: 6,
                  }),
          ],
          [FL_I18N.L("KID_EVENTS_SAY_NO_2"), () => H(FL_I18N.L("WARD_CALLED_YOU_A_COWARD", { NAME: e.name }), { rel: -4 })],
          [
            FL_I18N.L("WARD_TELL_STAFF"),
            () => H(FL_I18N.L("WARD_THE_PLAN_WAS_SHUT_DOWN"), { c: 8, rel: -20, p: 2 }),
          ],
        ],
      },
      {
        t: FL_I18N.L("WARD_CONTRABAND_CANDY"),
        ico: "1f36c",
        who: "p",
        lead: (e) => FL_I18N.L("WARD_SLIPS_YOU_A_CHOCOLATE_BAR", { NAME: e.name, HIS: e.his }),
        ch: (e) => [
          [FL_I18N.L("MILEV_GENERAL_EAT_IT"), () => H(FL_I18N.L("WARD_BEST_CHOCOLATE_OF_YOUR_LIFE"), { h: 4, rel: 5 })],
          [FL_I18N.L("MILEV_RAIDERS_TURN_IT_DOWN"), () => H(FL_I18N.L("WARD_SHRUGGED_AND_ATE_IT_SELF", { NAME: e.name, HIM: e.him }), {})],
        ],
      },
      {
        t: FL_I18N.L("WARD_MOCKED_IN_GROUP"),
        ico: "1f624",
        who: "p",
        lead: (e) => FL_I18N.L("WARD_ROLLS_EYES_AND_MOCKS_WHAT", { NAME: e.name, HIS: e.his }),
        ch: (e) => [
          [FL_I18N.L("CHURCH_RESPOND_CALMLY"), () => H(FL_I18N.L("WARD_THE_THERAPIST_PRAISED_HOW_YOU"), { c: 6, p: 3, rel: -2 })],
          [
            FL_I18N.L("WARD_SNAP_BACK"),
            () => H(FL_I18N.L("WARD_IT_TURNED_INTO_A_SHOUTING"), { c: -6, rel: -10, m: -2 }),
          ],
          [FL_I18N.L("MILEV_GREENBERETS_WALK_OUT"), () => H(FL_I18N.L("WARD_YOU_LEFT_YOU_FELT_WORSE"), { m: -3, c: -3 })],
        ],
      },
      {
        t: FL_I18N.L("WARD_A_DRAWING"),
        ico: "1f5bc-fe0f",
        who: "p",
        lead: (e) => FL_I18N.L("WARD_HANDS_YOU_A_DRAWING_MADE", { NAME: e.name, HE: e.he }),
        ch: (e) => [
          [FL_I18N.L("WARD_HANG_IT_ON_YOUR_WALL"), () => H(FL_I18N.L("WARD_BEAMED", { NAME: e.name }), { rel: 12, h: 3, m: 2 })],
          [FL_I18N.L("FAMILY_EVENTS_SAY_THANKS"), () => H(FL_I18N.L("WARD_YOU_PUT_IT_IN_YOUR"), { rel: 4 })],
        ],
      },
      {
        t: FL_I18N.L("FAMILY_EVENTS_COPYCAT"),
        ico: "1f465",
        who: "p",
        lead: (e) =>
          FL_I18N.L("WARD_HAS_STARTED_COPYING_EVERYTHING_YOU", { NAME: e.name }),
        ch: (e) => [
          [FL_I18N.L("FAMILY_EVENTS_LAUGH_ABOUT_IT"), () => H(FL_I18N.L("WARD_YOU_BOTH_CRACKED_UP_IT"), { rel: 8, h: 2 })],
          [FL_I18N.L("WARD_ASK_THEM_TO_STOP"), () => H(FL_I18N.L("WARD_STOPPED_LOOKED_HURT", { NAME: e.name, HE: e.He }), { rel: -6 })],
        ],
      },
      {
        t: FL_I18N.L("WARD_HALLWAY_SHOVE"),
        ico: "1f624",
        who: "p",
        lead: (e) => FL_I18N.L("WARD_SHOVES_YOU_IN_THE_HALLWAY", { NAME: e.name }),
        ch: (e) => [
          [
            FL_I18N.L("MILEV_GREENBERETS_WALK_AWAY"),
            () =>
              H(FL_I18N.L("WARD_YOU_WALKED_AWAY_A_NURSE"), {
                c: 6,
                p: 3,
              }),
          ],
          [
            FL_I18N.L("FAMILY_DRAMA_SHOVE_BACK"),
            () => H(FL_I18N.L("WARD_BOTH_OF_YOU_GOT_RESTRAINED"), { c: -15, ext: 4, hp: -2, rel: -15 }),
          ],
          [FL_I18N.L("WARD_GET_A_STAFF_MEMBER"), () => H(FL_I18N.L("WARD_GOT_MOVED_TO_ANOTHER_UNIT", { NAME: e.name }), { c: 3, rel: -15 })],
        ],
      },
      {
        t: FL_I18N.L("WARD_NEW_ARRIVAL"),
        ico: "1f97a",
        who: "p",
        lead: (e) => FL_I18N.L("WARD_A_NEW_PATIENT_ARRIVES_LOOKS", { NAME: e.name, HE: e.He }),
        ch: (e) => [
          [
            FL_I18N.L("WARD_SHOW_THEM_AROUND"),
            () =>
              H(FL_I18N.L("WARD_YOU_SHOWED_WHERE_EVERYTHING_IS", { NAME: e.name }), {
                rel: 15,
                m: 3,
                c: 3,
              }),
          ],
          [FL_I18N.L("WARD_LEAVE_THEM_BE"), () => H(FL_I18N.L("WARD_THEY_FIGURED_IT_OUT_EVENTUALLY"), {})],
        ],
      },
      {
        t: FL_I18N.L("MY_JOB_DISCHARGED"),
        ico: "1f3e0",
        who: "p",
        lead: (e) => FL_I18N.L("WARD_IS_BEING_DISCHARGED_TODAY_COMES", { NAME: e.name, HE: e.He }),
        ch: (e) => [
          [FL_I18N.L("WARD_HUG_THEM"), () => H(FL_I18N.L("WARD_YOU_LL_BE_NEXT_SAID", { NAME: e.name }), { h: 3, m: 2 })],
          [FL_I18N.L("WARD_WISH_THEM_LUCK"), () => H(FL_I18N.L("WARD_THEY_WAVED_FROM_THE_DOOR"), { m: 1 })],
          [FL_I18N.L("WARD_FEEL_JEALOUS"), () => H(FL_I18N.L("WARD_IT_STUNG_MORE_THAN_YOU"), { h: -3 })],
        ],
      },
      {
        t: FL_I18N.L("WARD_CONSPIRACY_HOUR"),
        ico: "1f575-fe0f",
        who: "p",
        lead: (e) => FL_I18N.L("WARD_EXPLAINS_IN_GREAT_DETAIL_WHY", { NAME: e.name }),
        ch: (e) => [
          [
            FL_I18N.L("SCHOOL_EVENTS_LISTEN"),
            () => H(FL_I18N.L("WARD_IT_WAS_A_WILD_STORY", { NAME: e.name }), { rel: 6 }),
          ],
          [FL_I18N.L("PARENT_EVENTS_ARGUE"), () => H(FL_I18N.L("WARD_TWO_HOURS_NOBODY_CHANGED_THEIR"), { rel: -3, h: -1 })],
        ],
      },
      {
        t: FL_I18N.L("KID_SOCIAL_CHESS_CHALLENGE"),
        ico: "265f-fe0f",
        who: "p",
        lead: (e) => FL_I18N.L("WARD_CHALLENGES_YOU_TO_CHESS_CLAIMS", { NAME: e.name, HE: e.He, HE_2: e.he }),
        ch: (e) => [
          [
            FL_I18N.L("MILEV_RANGERS_ACCEPT"),
            () =>
              chance(0.35)
                ? H(FL_I18N.L("WARD_YOU_BEAT_WANTS_A_REMATCH", { NAME: e.name, HE: e.He }), { rel: 8, h: 4, i: -1 })
                : H(FL_I18N.L("WARD_DESTROYED_YOU_IN_TWELVE_MOVES", { NAME: e.name }), { rel: 5, h: -1 }),
          ],
          [FL_I18N.L("MILEV_GREENBERETS_DECLINE"), () => H(FL_I18N.L("WARD_MAYBE_ANOTHER_TIME"), {})],
        ],
      },
      {
        t: FL_I18N.L("LIFE_STAGES_VISITING_DAY"),
        ico: "1f3e0",
        who: "fam",
        lead: (e) => FL_I18N.L("WARD_IT_S_VISITING_DAY_YOUR", { ROLE: e.role }),
        ch: (e) => [
          [
            FL_I18N.L("WARD_TELL_THEM_YOU_RE_GETTING"),
            () => H(FL_I18N.L("WARD_SQUEEZED_YOUR_HAND_THE_WHOLE", { NAME: e.name }), { h: 5, m: 3, c: 3 }),
          ],
          [FL_I18N.L("FAMILY_EVENTS_BEG_TO_GO_HOME"), () => H(FL_I18N.L("WARD_SOON_SAID_CRIED_IN_THE", { NAME: e.name, HE: e.He }), { h: -3 })],
          [FL_I18N.L("WARD_SIT_IN_SILENCE"), () => H(FL_I18N.L("WARD_YOU_SAT_TOGETHER_WITHOUT_SAYING"), { h: 1 })],
        ],
      },
      {
        t: FL_I18N.L("WARD_NOBODY_CAME"),
        ico: "1f622",
        who: null,
        lead: () => FL_I18N.L("WARD_IT_S_VISITING_DAY_EVERYONE"),
        ch: () => [
          [
            FL_I18N.L("WARD_TALK_TO_SOMEONE_ELSE_S"),
            () =>
              H(FL_I18N.L("WARD_ANOTHER_PATIENT_S_GRANDMA_TALKED"), {
                h: 3,
                m: 2,
              }),
          ],
          [FL_I18N.L("WARD_GO_BACK_TO_YOUR_ROOM"), () => H(FL_I18N.L("WARD_YOU_STARED_AT_THE_CEILING"), { h: -4, m: -2 })],
        ],
      },
      {
        t: FL_I18N.L("WARD_RAINY_WEEK"),
        ico: "1f327-fe0f",
        who: null,
        lead: () => FL_I18N.L("WARD_IT_S_RAINED_ALL_WEEK"),
        ch: () => [
          [FL_I18N.L("CRIME_AND_READ_A_BOOK"), () => H(FL_I18N.L("WARD_YOU_FINISHED_A_WHOLE_NOVEL"), { m: 2, s: 1 })],
          [
            FL_I18N.L("WARD_START_A_SING_ALONG"),
            () =>
              chance(0.6)
                ? H(FL_I18N.L("WARD_HALF_THE_WARD_JOINED_IN"), { h: 5, m: 2 })
                : H(FL_I18N.L("WARD_NOBODY_JOINED_IN_AWKWARD"), { h: -2 }),
          ],
          [FL_I18N.L("WARD_PACE_THE_HALLS"), () => H(FL_I18N.L("WARD_YOU_WALKED_ABOUT_TEN_MILES"), { hp: 1 })],
        ],
      },
      {
        t: FL_I18N.L("WORK_EVENTS_FIRE_DRILL"),
        ico: "1f6a8",
        who: null,
        lead: () => FL_I18N.L("WARD_THE_FIRE_ALARM_GOES_OFF"),
        ch: () => [
          [FL_I18N.L("WARD_LINE_UP_OUTSIDE"), () => H(FL_I18N.L("WARD_YOU_STOOD_IN_THE_COLD"), { c: 2 })],
          [FL_I18N.L("WARD_HIDE_UNDER_THE_BED"), () => H(FL_I18N.L("WARD_THEY_FOUND_YOU_IT_WENT"), { c: -5 })],
        ],
      },
      {
        t: FL_I18N.L("WARD_THERAPY_DOG"),
        ico: "1f415",
        who: null,
        lead: () => FL_I18N.L("WARD_A_GOLDEN_RETRIEVER_NAMED_BISCUIT"),
        ch: () => [
          [
            FL_I18N.L("WARD_PET_BISCUIT"),
            () => H(FL_I18N.L("WARD_BISCUIT_PUT_HIS_HEAD_ON"), { h: 6, m: 4, i: -2 }),
          ],
          [FL_I18N.L("MILEV_PARARESCUE_STAY_BACK"), () => H(FL_I18N.L("WARD_YOU_WATCHED_FROM_ACROSS_THE"), {})],
        ],
      },
      {
        t: FL_I18N.L("WARD_ART_SHOW"),
        ico: "1f3a8",
        who: null,
        lead: () => FL_I18N.L("WARD_THE_WARD_IS_HOSTING_A"),
        ch: () => [
          [
            FL_I18N.L("WARD_SHOW_YOUR_WORK"),
            () => H(FL_I18N.L("WARD_PEOPLE_STOPPED_AND_LOOKED_AT"), { h: 4, m: 3, p: 3 }),
          ],
          [FL_I18N.L("WARD_KEEP_IT_PRIVATE"), () => H(FL_I18N.L("WARD_YOUR_ART_STAYS_IN_YOUR"), {})],
        ],
      },
      {
        t: FL_I18N.L("WALMART_ROLE_POWER_OUTAGE"),
        ico: "1f56f-fe0f",
        who: null,
        lead: () => FL_I18N.L("WARD_A_STORM_KNOCKS_THE_POWER"),
        ch: () => [
          [FL_I18N.L("WALMART_ROLE_STAY_CALM"), () => H(FL_I18N.L("WARD_YOU_SAT_STILL_UNTIL_THE"), { c: 3 })],
          [
            FL_I18N.L("WARD_HELP_CALM_THE_OTHERS"),
            () => H(FL_I18N.L("WARD_YOU_TALKED_PEOPLE_DOWN_IN"), { c: 8, p: 4, m: 3 }),
          ],
          [FL_I18N.L("MILEV_RESCUESWIMMERS_PANIC"), () => H(FL_I18N.L("WARD_IT_TOOK_YOU_HOURS_TO"), { i: rint(2, 4), m: -3 })],
        ],
      },
      {
        t: FL_I18N.L("WARD_LETTER_FROM_OUTSIDE"),
        ico: "1f48c",
        who: null,
        lead: () => FL_I18N.L("WARD_YOU_GOT_A_LETTER_FROM"),
        ch: () => [
          [FL_I18N.L("WW_READ_IT_RIGHT_AWAY"), () => H(FL_I18N.L("WARD_THEY_MISS_YOU_THEY_RE"), { h: 5, m: 3 })],
          [FL_I18N.L("WARD_SAVE_IT_FOR_A_BAD"), () => H(FL_I18N.L("WARD_YOU_TUCKED_IT_UNDER_YOUR"), { m: 1 })],
        ],
      },
      {
        t: FL_I18N.L("WARD_NIGHTMARE"),
        ico: "1f631",
        who: null,
        lead: () => FL_I18N.L("WARD_YOU_WAKE_UP_FROM_A"),
        ch: () => [
          [
            FL_I18N.L("WARD_TALK_TO_THE_NIGHT_NURSE"),
            () => H(FL_I18N.L("WARD_JUST_SAYING_IT_OUT_LOUD"), { m: 2, i: -1 }),
          ],
          [FL_I18N.L("FAMILY_EVENTS_WRITE_IT_DOWN"), () => H(FL_I18N.L("WARD_YOU_FILLED_TWO_PAGES_YOU"), { p: 3 })],
          [FL_I18N.L("WARD_STAY_AWAKE_ALL_NIGHT"), () => H(FL_I18N.L("WARD_YOU_WERE_A_ZOMBIE_THE"), { hp: -2, m: -2 })],
        ],
      },
      {
        t: FL_I18N.L("MILEV_RAIDERS_MOVIE_NIGHT"),
        ico: "1f3ac",
        who: null,
        lead: () => FL_I18N.L("WARD_IT_S_MOVIE_NIGHT_AND"),
        ch: () => [
          [FL_I18N.L("WARD_A_COMEDY"), () => H(FL_I18N.L("WARD_THE_WHOLE_WARD_WAS_LAUGHING"), { h: 5, m: 2 })],
          [FL_I18N.L("WARD_A_HORROR_MOVIE"), () => H(FL_I18N.L("WARD_NOT_THE_BEST_CHOICE_FOR"), { h: -2, c: -3 })],
          [FL_I18N.L("MILEV_GENERAL_SKIP_IT"), () => H(FL_I18N.L("WARD_YOU_WENT_TO_BED_EARLY"), {})],
        ],
      },
      {
        t: FL_I18N.L("LIFE_STAGES_MYSTERY_MEAT"),
        ico: "1f37d-fe0f",
        who: null,
        lead: () => FL_I18N.L("WARD_DINNER_IS_A_GREY_MEAT"),
        ch: () => [
          [
            FL_I18N.L("MILEV_GENERAL_EAT_IT"),
            () => (chance(0.6) ? H(FL_I18N.L("WARD_IT_WAS_FINE"), {}) : H(FL_I18N.L("LIFE_STAGES_YOU_WERE_SICK_ALL_NIGHT"), { hp: -3 })),
          ],
          [FL_I18N.L("WARD_TRADE_IT_FOR_BREAD"), () => H(FL_I18N.L("WARD_BREAD_AND_BUTTER_CLASSIC"), { h: 1 })],
        ],
      },
      {
        t: FL_I18N.L("AVATAR_AND_SUNSET"),
        ico: "1f305",
        who: null,
        lead: () => FL_I18N.L("WARD_FROM_THE_COMMON_ROOM_WINDOW"),
        ch: () => [
          [
            FL_I18N.L("WARD_WATCH_THE_WHOLE_THING"),
            () => H(FL_I18N.L("WARD_FOR_A_FEW_MINUTES_EVERYTHING"), { m: 3, i: -2 }),
          ],
          [FL_I18N.L("MILEV_GENERAL_IGNORE_IT"), () => H(FL_I18N.L("LIFE_STAGES_JUST_ANOTHER_DAY"), {})],
        ],
      },
      {
        t: FL_I18N.L("WARD_CAN_T_SLEEP"),
        ico: "1f4a4",
        who: null,
        lead: () => FL_I18N.L("WARD_IT_S_4_A_M"),
        ch: () => [
          [FL_I18N.L("WARD_ASK_FOR_SOMETHING_TO_HELP"), () => H(FL_I18N.L("WARD_YOU_SLEPT_LIKE_A_ROCK"), { hp: 2, c: 1 })],
          [FL_I18N.L("WARD_COUNT_CEILING_TILES"), () => H(FL_I18N.L("WARD_THERE_ARE_148_YOU_CHECKED"), { m: -1 })],
        ],
      },
      {
        t: FL_I18N.L("WARD_BAD_WEEK"),
        ico: "1f622",
        who: null,
        lead: () => FL_I18N.L("WARD_SOME_WEEKS_ARE_WORSE_THAN"),
        ch: () => [
          [
            FL_I18N.L("WARD_TELL_A_STAFF_MEMBER"),
            () =>
              H(FL_I18N.L("WARD_THEY_SAT_WITH_YOU_AND"), {
                m: 2,
                c: 4,
                p: 3,
              }),
          ],
          [FL_I18N.L("WARD_KEEP_IT_TO_YOURSELF"), () => H(FL_I18N.L("WARD_YOU_GOT_THROUGH_IT_BARELY"), { m: -4, i: rint(1, 3) })],
        ],
      },
      {
        t: FL_I18N.L("WARD_GOOD_WEEK"),
        ico: "1f31f",
        who: null,
        lead: () => FL_I18N.L("WARD_FOR_THE_FIRST_TIME_IN"),
        ch: () => [
          [
            FL_I18N.L("WARD_TELL_YOUR_DOCTOR"),
            () =>
              H(FL_I18N.L("WARD_YOUR_DOCTOR_WAS_THRILLED_IT"), {
                p: 8,
                m: 3,
                c: 3,
              }),
          ],
          [FL_I18N.L("WARD_KEEP_THE_STREAK_GOING"), () => H(FL_I18N.L("WARD_YOU_KEPT_DOING_WHAT_WAS"), { m: 3, i: -2 })],
        ],
      },
    ];
  function D(e, t, o, a) {
    return x(a ? 0.05 : 0)
      ? H(e, { i: -rint(3, 7), m: rint(3, 7), p: o + rint(2, 6), c: 3 })
      : H(t, { m: -rint(1, 4), i: rint(0, 2) });
  }
  function L() {
    const o = t();
    if (!o || state.dead) return;
    const a = M.filter((e) => null == o.seen[e.t] || o.week - o.seen[e.t] >= 25),
      n = pickR(a.length ? a : M);
    o.seen[n.t] = o.week;
    let i = null,
      s = null;
    if ("p" === n.who) i = pickR(o.patients);
    else if ("s" === n.who) i = pickR(o.staff.slice(1));
    else if ("d" === n.who) i = o.staff[0];
    else if ("fam" === n.who) {
      const e = parentsAlive()[0];
      if (!e) return L();
      i = {
        first: e.first,
        last: SURNAME,
        g: e.gender,
        look: e.look,
        age: e.ageAtBirth + state.age,
        rel: e.rel,
        role: e.role.toLowerCase(),
        fam: e,
      };
    }
    const l = i ? { ...r(i.g), name: i.dr ? `Dr. ${i.last}` : i.first, role: i.role } : {};
    i &&
      (s = {
        name: `${i.dr ? "Dr. " : ""}${i.first} ${i.last}`,
        look: i.look,
        g: i.g,
        age: i.age,
        mood: (i.rel ?? 50) >= 50 ? "happy" : "sad",
      }),
      jCard({
        tag: o.name.length > 26 ? FL_I18N.L("WARD_FACILITY") : o.name,
        ...(s ? { person: s } : {}),
        iconSrc: e(n.ico),
        title: n.t,
        lead: `<b>${FL_I18N.L("WARD_WEEK", { WEEK: o.week })}</b> ` + n.lead(l),
        choices: n.ch(l).map(([e, o]) => [
          e,
          () => {
            const e = o();
            if (
              (e.s && (state.stats.Smarts = clamp(state.stats.Smarts + e.s)), Y(e, i && (i.fam || i)), e.esc)
            )
              return O(e.txt + FL_I18N.L("WARD_YOUR_FAMILY_IS_GOING_TO"), FL_I18N.L("MARKET_HORSES_ESCAPED"), !0);
            notice(
              n.t,
              e.txt + (e.ext ? `<br><br>${FL_I18N.L("WARD_YOUR_STAY_WAS_EXTENDED_BY", { EXT: e.ext })}` : ""),
              () => {
                t() && t().week >= t().len && N(!0);
              },
              !0,
            );
          },
        ]),
      });
  }
  const B = [
    [
      FL_I18N.L("WARD_WHY_DO_YOU_THINK_YOU"),
      [
        [FL_I18N.L("WARD_BECAUSE_I_WASN_T_OKAY"), 2],
        [FL_I18N.L("WARD_MY_FAMILY_OVERREACTED"), 0],
        [FL_I18N.L("WARD_I_M_NOT_SURE_BUT"), 1],
      ],
    ],
    [
      FL_I18N.L("WARD_HOW_HAVE_YOU_BEEN_SLEEPING"),
      [
        [FL_I18N.L("WARD_MUCH_BETTER_THAN_BEFORE"), 2],
        [FL_I18N.L("WARD_ON_AND_OFF"), 1],
        [FL_I18N.L("WARD_I_DON_T_REALLY_SLEEP"), 0],
      ],
    ],
    [
      FL_I18N.L("WARD_WHAT_WILL_YOU_DO_IF"),
      [
        [FL_I18N.L("WARD_CALL_MY_THERAPIST_OR_SOMEONE"), 2],
        [FL_I18N.L("WARD_JUST_PUSH_THROUGH_IT"), 0],
        [FL_I18N.L("WARD_GO_FOR_A_WALK_AND"), 1],
      ],
    ],
    [
      FL_I18N.L("WARD_WILL_YOU_KEEP_TAKING_YOUR"),
      [
        [FL_I18N.L("WARD_YES_EVERY_DAY"), 2],
        [FL_I18N.L("WARD_IF_I_REMEMBER"), 1],
        [FL_I18N.L("WARD_NO_I_DON_T_NEED"), 0],
      ],
    ],
    [
      FL_I18N.L("WARD_WHO_CAN_YOU_REACH_OUT"),
      [
        [FL_I18N.L("WARD_MY_FAMILY_AND_MY_DOCTOR"), 2],
        [FL_I18N.L("WARD_NO_ONE"), 0],
        [FL_I18N.L("WARD_A_FRIEND_MAYBE"), 1],
      ],
    ],
    [
      FL_I18N.L("WARD_DO_YOU_EVER_HEAR_OR"),
      [
        [FL_I18N.L("WARD_NOT_ANYMORE"), 2],
        [FL_I18N.L("WARD_SOMETIMES_BUT_I_KNOW_THEY"), 1],
        [FL_I18N.L("WARD_ALL_THE_TIME_AND_THEY"), 0],
      ],
    ],
    [
      FL_I18N.L("WARD_HOW_DO_YOU_GET_ALONG"),
      [
        [FL_I18N.L("WARD_PRETTY_WELL_I_MADE_A"), 2],
        [FL_I18N.L("WARD_I_KEEP_TO_MYSELF"), 1],
        [FL_I18N.L("WARD_I_CAN_T_STAND_ANY"), 0],
      ],
    ],
    [
      FL_I18N.L("WARD_WHAT_S_YOUR_PLAN_FOR"),
      [
        [FL_I18N.L("WARD_WEEKLY_THERAPY_AND_A_CHECK"), 2],
        [FL_I18N.L("WARD_I_LL_FIGURE_IT_OUT"), 0],
        [FL_I18N.L("WARD_MAYBE_THERAPY_ONCE_IN_A"), 1],
      ],
    ],
    [
      FL_I18N.L("WARD_IF_SOMEONE_UPSETS_YOU_WHAT"),
      [
        [FL_I18N.L("WARD_TAKE_A_BREATH_AND_WALK"), 2],
        [FL_I18N.L("WARD_YELL_UNTIL_THEY_STOP"), 0],
        [FL_I18N.L("WARD_STEW_ON_IT_FOR_A"), 1],
      ],
    ],
    [
      FL_I18N.L("WARD_DO_YOU_FEEL_SAFE_GOING"),
      [
        [FL_I18N.L("WARD_YES_I_DO"), 2],
        [FL_I18N.L("PRISON_EVENTS_I_THINK_SO"), 1],
        [FL_I18N.L("WAR_AND_NO"), 0],
      ],
    ],
    [
      FL_I18N.L("WARD_WHAT_HAVE_YOU_LEARNED_ABOUT"),
      [
        [FL_I18N.L("WARD_THAT_ASKING_FOR_HELP_ISN"), 2],
        [FL_I18N.L("ACCOUNT_MARKET_NOTHING"), 0],
        [FL_I18N.L("WARD_THAT_I_M_STRONGER_THAN"), 2],
      ],
    ],
    [
      FL_I18N.L("WARD_WHAT_WOULD_YOU_TELL_A"),
      [
        [FL_I18N.L("WARD_IT_GETS_BETTER_IF_YOU"), 2],
        [FL_I18N.L("WW_KEEP_YOUR_HEAD_DOWN"), 1],
        [FL_I18N.L("SCHOOL_EVENTS_RUN"), 0],
      ],
    ],
  ];
  function N(o) {
    const a = t();
    if (!a) return;
    o || (a.evalBlock = h());
    const n = [...B].sort(() => Math.random() - 0.5).slice(0, 5),
      r = a.staff[0];
    let i = 0,
      s = 0;
    const l = () => {
        const [t, a] = n[s];
        jCard({
          tag: FL_I18N.L("WARD_EVALUATION"),
          person: { name: `Dr. ${r.first} ${r.last}`, look: r.look, g: r.g, age: r.age, mood: "happy" },
          iconSrc: e("1f4cb"),
          title: FL_I18N.L("WARD_QUESTION_OF_5", { VALUE: s + 1 }),
          lead: `${0 === s ? (o ? `${FL_I18N.L("WARD_YOUR_YEAR_IS_UP_BEFORE")}<br><br>` : FL_I18N.L("WARD_YOU_ASKED_FOR_AN_EVALUATION") + r.last + ` ${FL_I18N.L("WARD_AND_TWO_STAFF_MEMBERS_SIT")}<br><br>`) : ""}"${t}"`,
          choices: [...a]
            .sort(() => Math.random() - 0.5)
            .map(([e, t]) => [
              e,
              () => {
                (i += t), s++, setTimeout(s < n.length ? l : d, 120);
              },
            ]),
        });
      },
      d = () => {
        const e = mindOf(),
          t = i + a.prog / 25 + (e.ins < 40 ? 2 : e.ins < 60 ? 1 : 0) + (a.coop >= 60 ? 1 : 0),
          n = o ? t >= 9 : t >= 12 && e.ins < 65;
        return (
          say(
            FL_I18N.L("WARD_I_HAD_A_PSYCHIATRIC_EVALUATION", { NAME: a.name, VALUE: n ? FL_I18N.L("WARD_THEY_CLEARED_ME_TO_GO") : FL_I18N.L("WARD_THEY_SAID_I_WASN_T") }),
          ),
          n
            ? O(
                FL_I18N.L("WARD_THE_REVIEW_BOARD_CLEARED_YOU") +
                  (o ? FL_I18N.L("WARD_YOUR_YEAR_IS_OVER") : FL_I18N.L("WARD_YOU_RE_GOING_HOME_AFTER", { WEEK: a.week })),
                FL_I18N.L("WARD_CLEARED_FOR_RELEASE"),
              )
            : o
              ? ((a.len += 10),
                notice(
                  FL_I18N.L("WARD_NOT_READY_YET"),
                  FL_I18N.L("WARD_THE_REVIEW_BOARD_DECIDED_YOU"),
                  v,
                  !0,
                ))
              : void notice(
                  FL_I18N.L("WARD_NOT_READY_YET"),
                  e.ins >= 65
                    ? FL_I18N.L("WARD_YOU_SAID_ALL_THE_RIGHT", { LAST: r.last })
                    : FL_I18N.L("WARD_DR_SAID_YOU_RE_MAKING", { LAST: r.last }),
                  v,
                  !0,
                )
        );
      };
    l();
  }
  function O(o, a, n) {
    const r = t(),
      i = mindOf(),
      s = r.week,
      h = r.start,
      d = i.ins <= h.ins - 10 || i.mh >= h.mh + 10,
      c = i.ins > h.ins + 3 && i.mh <= h.mh;
    (i.wardAt = state.age),
      (i.thY = state.age),
      i.mh >= 30 && (i.low = 0),
      (i.warned = !1),
      (state.wardHistory ||= []).push({
        name: r.name,
        age: h.age,
        weeks: s,
        escaped: !!n,
        mh: [h.mh, i.mh],
        ins: [h.ins, i.ins],
      }),
      (state.ward = null),
      w(),
      screen.classList.remove("open"),
      say(
        n
          ? FL_I18N.L("WARD_I_ESCAPED_FROM_AFTER_WEEKS", { NAME: r.name, S: s })
          : FL_I18N.L("WARD_I_WAS_DISCHARGED_FROM_AFTER", { NAME: r.name, S: s }),
      ),
      s < 52 && (state.weekNo = { age: state.age, n: Math.max(0, s % 52) }),
      jCard({
        tag: FL_I18N.L("WARD_FACILITY"),
        iconSrc: e(n ? "1f6aa" : "1f3e0"),
        title: a,
        lead: `${o}<br><br>${c ? FL_I18N.L("WARD_HONESTLY_THE_PLACE_MADE_THINGS") : d ? FL_I18N.L("WARD_YOU_LEAVE_IN_A_MUCH") : FL_I18N.L("WARD_YOU_RE_NOT_SURE_IF")}`,
        rows: [
          [FL_I18N.L("WARD_TIME_THERE"), FL_I18N.L("WARD_WEEKS", { S: s })],
          [FL_I18N.L("SETUP_AND_MENTAL_HEALTH"), `${h.mh}% → ${Math.round(i.mh)}%`],
          [FL_I18N.L("SETUP_AND_INSANITY"), `${h.ins}% → ${Math.round(i.ins)}%`],
        ],
        bars: [
          [FL_I18N.L("SETUP_AND_MENTAL_HEALTH"), i.mh],
          [FL_I18N.L("SETUP_AND_INSANITY"), i.ins, l],
        ],
        ok: () => {},
      }),
      renderStats();
  }
  a.addEventListener("click", () =>
    setTimeout(() => {
      t() ||
        (function () {
          if (t() || state.dead || state.prison || state.age < 8) return;
          const e = mindOf(),
            o = parentsAlive();
          if (!o.length || e.ins < 70 || e.mh > 30) return;
          if (null != e.thY && state.age - e.thY <= 1) return;
          if (null != e.wardAt && state.age - e.wardAt < 3) return;
          const a = o.slice().sort((e, t) => (t.rel ?? 50) - (e.rel ?? 50))[0],
            n = a.rel ?? 50;
          chance((state.age < 18 ? 0.6 : 0.4) * (0.15 + (0.85 * n) / 100)) && queuePopup(() => f(a));
        })();
    }, 0),
  ),
    setTimeout(w, 600),
    (window.WARD = {
      open: v,
      admit: () => {
        const e = parentsAlive()[0];
        e && f(e);
      },
      event: L,
      evaluate: () => N(!1),
    });
})();
