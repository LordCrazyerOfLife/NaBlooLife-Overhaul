/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
(() => {
  const e = (e) => `cliques/${e}.png`,
    t = () => state.school,
    o = () => {
      const e = t();
      return !(!e || e.college || !/Middle School|High School/.test(e.level));
    },
    a = () => t().popularity ?? 50,
    i = () => t().grades ?? 50,
    s = (e) => e.stats,
    n = () => t().club && t().club.id,
    l = [
      [
        "artsy",
        L("HEALTH_AND_ARTSY_KIDS"),
        L("CLIQUES_AN_ARTSY_CLIQUE"),
        L("CLIQUES_YOU_MUST_HAVE_AN_ARTISTIC"),
        45,
        () =>
          "art" === n() || (mods.painting && (state.paintings || []).length)
            ? null
            : L("CLIQUES_THE_ARTSY_KIDS_ASKED_WHAT"),
      ],
      [
        "band",
        L("HEALTH_AND_BAND_GEEKS"),
        L("CLIQUES_A_GEEKY_CLIQUE"),
        L("CLIQUES_YOU_MUST_PLAY_AN_INSTRUMENT"),
        30,
        () =>
          Object.values((state.mb && state.mb.instr) || {}).some((e) => e >= 15)
            ? null
            : L("CLIQUES_THE_BAND_GEEKS_ASKED_WHY"),
      ],
      [
        "brainy",
        L("CLIQUES_BRAINY_KIDS"),
        L("CLIQUES_A_HIGH_FUNCTIONING_CLIQUE"),
        L("CLIQUES_YOU_MUST_HAVE_HIGH_SMARTS"),
        12,
        () =>
          s(state).Smarts < 85
            ? L("CLIQUES_THE_BRAINY_KIDS_TOLD_YOU")
            : i() < 80
              ? L("CLIQUES_THE_LEADER_REFUSED_BECAUSE_YOUR")
              : null,
      ],
      [
        "drama",
        L("CLIQUES_DRAMA_KIDS"),
        L("CLIQUES_A_THESPIAN_CLIQUE"),
        L("CLIQUES_YOU_MUST_LOVE_THE_STAGE"),
        60,
        () =>
          "drama" === n() || "dance" === n()
            ? null
            : L("CLIQUES_THE_DRAMA_KIDS_SAID_THEY"),
      ],
      [
        "gamers",
        FL_I18N.L("HEALTH_AND_GAMERS"),
        L("CLIQUES_A_GAMER_CLIQUE"),
        L("CLIQUES_YOU_MUST_LIVE_AND_BREATHE"),
        30,
        () =>
          "cs" === n() || (state.mb && state.mb.did && state.mb.did.games)
            ? null
            : L("CLIQUES_THE_GAMERS_QUIZZED_YOU_ON"),
      ],
      [
        "goths",
        FL_I18N.L("HEALTH_AND_GOTHS"),
        L("CLIQUES_A_GOTHIC_CLIQUE"),
        L("CLIQUES_YOU_MUST_EMBRACE_THE_DARKNESS"),
        22,
        () =>
          s(state).Happiness > 35
            ? L("CLIQUES_THE_GOTHS_TOLD_YOU_THAT")
            : a() > 35
              ? L("CLIQUES_THE_GOTHS_SAID_YOU_WERE")
              : null,
      ],
      [
        "hipsters",
        FL_I18N.L("CLIQUES_HIPSTERS"),
        L("CLIQUES_A_HIPSTER_CLIQUE"),
        L("CLIQUES_YOU_MUST_BE_INTO_THINGS"),
        55,
        () =>
          a() < 35
            ? L("CLIQUES_THE_LEADER_SAID_NOBODY_AT")
            : a() >= 85
              ? L("CLIQUES_THE_HIPSTERS_SAID_YOU_SEEMED")
              : null,
      ],
      [
        "jocks",
        FL_I18N.L("HEALTH_AND_JOCKS"),
        L("CLIQUES_AN_ATHLETIC_CLIQUE"),
        L("CLIQUES_YOU_MUST_BE_A_STAR"),
        88,
        () =>
          "m" !== PG()
            ? L("CLIQUES_THE_JOCKS_TOLD_YOU_THEIR")
            : "team" !== (n() && (clubBy(n()) || [])[3]) || athleticism() < 70
              ? L("CLIQUES_THE_JOCKS_LAUGHED_WHEN_THEY")
              : null,
      ],
      [
        "loners",
        FL_I18N.L("HEALTH_AND_LONERS"),
        L("CLIQUES_AN_UNDESIRABLE_CLIQUE"),
        L("CLIQUES_YOU_MUST_BE_A_TRUE"),
        5,
        () =>
          a() > 20 || s(state).Happiness > 40
            ? L("CLIQUES_THE_LONERS_TOLD_YOU_THAT")
            : null,
      ],
      [
        "meangirls",
        L("HEALTH_AND_MEAN_GIRLS"),
        L("CLIQUES_AN_ELITE_FEMALE_CLIQUE"),
        L("CLIQUES_YOU_MUST_ENGAGE_IN_GOSSIP"),
        93,
        () =>
          "f" !== PG()
            ? L("CLIQUES_THE_MEAN_GIRLS_ROLLED_THEIR")
            : a() < 85
              ? L("CLIQUES_THEIR_LEADER_LAUGHED_AT_YOU")
              : s(state).Looks < 75
                ? L("CLIQUES_THE_MEAN_GIRLS_LOOKED_YOU")
                : null,
      ],
      [
        "nerds",
        FL_I18N.L("HEALTH_AND_NERDS"),
        L("CLIQUES_AN_INTELLECTUAL_CLIQUE"),
        L("CLIQUES_YOU_MUST_LOVE_LEARNING_TO"),
        20,
        () =>
          a() > 60
            ? L("CLIQUES_THE_NERDS_SAID_YOU_WERE")
            : ["cs", "astronomy", "tutoring", "language"].includes(n()) || s(state).Smarts >= 70
              ? null
              : L("CLIQUES_THE_NERDS_TOLD_YOU_TO"),
      ],
      [
        "normals",
        FL_I18N.L("CLIQUES_NORMALS"),
        L("CLIQUES_A_NON_CLIQUE_CLIQUE"),
        L("CLIQUES_YOU_MUST_BE_TOTALLY_AVERAGE"),
        50,
        () =>
          a() < 25
            ? L("CLIQUES_THE_LEADER_SAID_THEY_DON")
            : a() > 75
              ? L("CLIQUES_THE_NORMALS_SAID_YOU_RE")
              : null,
      ],
      [
        "popular",
        L("HEALTH_AND_POPULAR_KIDS"),
        L("CLIQUES_A_POPULAR_CLIQUE"),
        L("CLIQUES_YOU_MUST_BE_ONE_OF"),
        96,
        () =>
          a() < 85
            ? L("CLIQUES_THEIR_LEADER_LAUGHED_AT_YOU")
            : null,
      ],
      [
        "skaters",
        FL_I18N.L("HEALTH_AND_SKATERS"),
        L("CLIQUES_A_SKATEBOARDING_CLIQUE"),
        L("CLIQUES_YOU_MUST_SHRED_ON_A"),
        55,
        () => ("skate" === n() ? null : L("CLIQUES_THE_SKATERS_LAUGHED_WHEN_YOU")),
      ],
      [
        "floaters",
        L("CLIQUES_SOCIAL_FLOATERS"),
        L("CLIQUES_A_CHAMELEON_CLIQUE"),
        L("CLIQUES_YOU_MUST_DEMONSTRATE_AN_UNCANNY"),
        80,
        () => (a() < 65 ? L("CLIQUES_THE_LEADER_SAID_NOBODY_AT") : null),
      ],
      [
        "talented",
        L("CLIQUES_TALENTED_KIDS"),
        L("CLIQUES_A_MULTI_TALENTED_CLIQUE"),
        L("CLIQUES_YOU_MUST_EXCEL_IN_CLASS"),
        75,
        () =>
          i() < 75
            ? L("CLIQUES_THE_LEADER_REFUSED_BECAUSE_YOUR")
            : n()
              ? null
              : L("CLIQUES_THE_TALENTED_KIDS_ASKED_WHAT"),
      ],
      [
        "troublemakers",
        FL_I18N.L("CLIQUES_TROUBLEMAKERS"),
        L("CLIQUES_AN_INSTIGATOR_CLIQUE"),
        L("CLIQUES_YOU_MUST_HAVE_A_REBELLIOUS"),
        50,
        () =>
          Math.min(100, 25 * (t().trouble || 0) + 20 * (state.record || 0) + 10 * (t().skipped || 0)) < 65
            ? L("CLIQUES_THE_TROUBLEMAKERS_CALLED_YOU_A")
            : null,
      ],
      [
        "weebs",
        FL_I18N.L("CLIQUES_WEEBS"),
        L("CLIQUES_A_WEEB_CLIQUE"),
        L("CLIQUES_YOU_MUST_BE_OBSESSED_WITH"),
        15,
        () => ("language" === n() ? null : L("CLIQUES_THE_WEEBS_ASKED_YOU_TO")),
      ],
    ],
    r = (e) => l.find((t) => t[0] === e),
    u = () => t() && t().clique && r(t().clique.id);
  function c() {
    if (!o()) return openSchool();
    (sTitle.textContent = FL_I18N.L("CLIQUES_CLIQUES")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = openSchool),
      (sList.innerHTML = l
        .map(
          ([t, o, a]) =>
            `<div class="row" data-cq="${t}"><img src="${e(t)}" style="object-fit:contain"><div class="t"><b>${o}</b><span>${a}</span></div>${DOTS}</div>`,
        )
        .join("")),
      sList.querySelectorAll("[data-cq]").forEach(
        (e) =>
          (e.onclick = () => {
            const t = r(e.dataset.cq);
            u() === t ? h() : d(t);
          }),
      ),
      (sList.scrollTop = 0),
      screen.classList.add("open");
  }
  function d(o) {
    const [a, i, , n, l] = o;
    jCard({
      tag: FL_I18N.L("SPEND_EVENTS_EDUCATION"),
      iconSrc: e(a),
      title: i,
      close: !0,
      lead: `${FL_I18N.L("CLIQUES_INTERACT_WITH_THE_AT_YOUR", { TO_LOWER_CASE: i.toLowerCase(), REPLACE: t().level.toLowerCase().replace("high school", "secondary school").replace("middle school", "middle school") })}<br><br>${n}`,
      bars: [[FL_I18N.L("WAR_AND_POPULARITY"), l]],
      choices: [
        [L("CLIQUES_ASK_FOR_PERMISSION_TO_JOIN"), () => y(o, "ask")],
        [L("CLIQUES_START_HANGING_OUT_WITH_THEM"), () => y(o, "hang")],
        [
          L("CLIQUES_COMPLIMENT_THEIR_LEADER"),
          () =>
            (function (e) {
              const t = e[5]();
              if (!/only/.test(t || "") && chance(t ? 0.15 : 0.45))
                return m(
                  e,
                  FL_I18N.L("CLIQUES_INVITED"),
                  L("CLIQUES_YOU_COMPLIMENTED_THE_LEADER_OF", { E: e[1] }),
                );
              screen.classList.remove("open"),
                say(L("CLIQUES_I_COMPLIMENTED_THE_LEADER_OF", { E: e[1] })),
                notice(
                  FL_I18N.L("ACCOUNT_SECURITY_IGNORED"),
                  L("CLIQUES_YOU_COMPLIMENTED_THE_LEADER_OF_2", { E: e[1] }),
                  null,
                  !0,
                );
            })(o),
        ],
        [
          L("CLIQUES_INSULT_THEIR_LEADER"),
          () =>
            (function (e) {
              screen.classList.remove("open");
              const o = Math.random();
              if (o < 0.35)
                return (
                  say(L("CLIQUES_I_INSULTED_THE_LEADER_OF", { E: e[1] })),
                  notice(
                    FL_I18N.L("ACCOUNT_SECURITY_IGNORED"),
                    L("CLIQUES_YOU_INSULTED_THE_LEADER_OF", { E: e[1] }),
                    null,
                    !0,
                  )
                );
              if (o < 0.75) {
                const t = rint(5, 15);
                return (
                  (s(state).Happiness = clamp(s(state).Happiness - t)),
                  renderStats(),
                  say(L("CLIQUES_I_INSULTED_THE_LEADER_OF_2", { E: e[1] })),
                  notice(
                    FL_I18N.L("CLIQUES_BURNED"),
                    L("CLIQUES_YOU_INSULTED_THE_LEADER_OF_2", { E: e[1] }),
                    null,
                    !0,
                  )
                );
              }
              const a = rint(5, 15);
              (s(state).Health = clamp(s(state).Health - a)), u() === e && (t().clique = null);
              hurt(),
                renderStats(),
                say(L("CLIQUES_I_INSULTED_THE_LEADER_OF_3", { E: e[1] })),
                notice(
                  FL_I18N.L("CRIME_AND_JUMPED"),
                  L("CLIQUES_YOU_INSULTED_THE_LEADER_OF_3", { E: e[1] }),
                  null,
                  !0,
                );
            })(o),
        ],
      ],
    });
  }
  function h() {
    const o = u();
    if (!o) return c();
    const a = Math.max(0, state.age - t().clique.since);
    jCard({
      tag: FL_I18N.L("JOBS_SCHOOL"),
      iconSrc: e(o[0]),
      title: o[1],
      close: !0,
      rows: [
        [FL_I18N.L("HEALTH_AND_CLIQUE"), o[1]],
        [L("CLIQUES_YEARS_IN_CLIQUE"), a],
      ],
      choices: [
        [
          L("CLIQUES_LEAVE_THE_CLIQUE"),
          () => {
            (t().clique = null),
              say(L("CLIQUES_I_LEFT_THE", { O: o[1] })),
              screen.classList.remove("open"),
              notice(L("CLIQUES_GOING_SOLO"), L("CLIQUES_YOU_LEFT_THE", { O: o[1] }), null, !0);
          },
        ],
      ],
    });
  }
  function m(e, o, i) {
    const s = u();
    s && s !== e && say(L("CLIQUES_I_LEFT_THE_2", { S: s[1] })),
      (t().clique = { id: e[0], since: state.age }),
      (t().popularity = clamp(a() + Math.round((e[4] - 50) / 10))),
      say(L("CLIQUES_I_JOINED_THE", { E: e[1] })),
      renderStats(),
      screen.classList.remove("open"),
      notice(o, i, null, !0);
  }
  function y(e, o) {
    if (u() === e) return h();
    const i = e[5]();
    if (!i && chance("ask" === o ? 0.8 : 0.65))
      return "ask" === o
        ? m(
            e,
            FL_I18N.L("SCHOOL_AND_ACCEPTED"),
            `${FL_I18N.L("CLIQUES_YOU_ASKED_THE_LEADER_OF", { E: e[1] })}<br><br>${FL_I18N.L("CLIQUES_THE_LEADER_WELCOMED_YOU_INTO")}`,
          )
        : m(
            e,
            L("CLIQUES_BY_ASSOCIATION"),
            L("CLIQUES_YOU_STARTED_HANGING_OUT_WITH", { E: e[1] }),
          );
    !(function (e, o, i) {
      const n = (t().cqNo ||= {})[e[0]] === state.age;
      t().cqNo[e[0]] = state.age;
      const l = rint(25, 35),
        r = e[4] >= 75 ? rint(8, 15) : 0;
      (s(state).Happiness = clamp(s(state).Happiness - l)),
        r && (t().popularity = clamp(a() - r)),
        renderStats(),
        screen.classList.remove("open"),
        say(
          L("CLIQUES_I_THE_BUT_THEY_REJECTED", { VALUE: "hang" === i ? L("CLIQUES_TRIED_TO_HANG_OUT_WITH") : L("CLIQUES_ASKED_TO_JOIN"), E: e[1] }),
        ),
        notice(
          L("CLIQUES_REJECTED"),
          `${"hang" === i ? L("CLIQUES_YOU_TRIED_TO_START_HANGING", { E: e[1] }) : L("CLIQUES_YOU_ASKED_THE_IF_YOU", { E: e[1] })}<br><br>${n ? L("CLIQUES_THE_LEADER_REMINDED_YOU_THAT") : o}`,
          null,
          !0,
        );
    })(
      e,
      i ||
        pickR([
          L("CLIQUES_THE_LEADER_SAID_THEY_AREN"),
          L("CLIQUES_THE_GROUP_REFUSED_BECAUSE_YOU"),
          L("CLIQUES_THE_LEADER_REFUSED_BECAUSE_OF"),
        ]),
      o,
    );
  }
  const p = window.openSchool;
  (window.openSchool = function () {
    const t = p.apply(this, arguments);
    if (!o() || "SCHOOL" !== sTitle.textContent) return t;
    const a = sList.querySelector('[data-s="clubs"]') || sList.querySelector('[data-s="change"]');
    a &&
      a.insertAdjacentHTML(
        "afterend",
        `<div class="row" data-s="cliques"><img src="${e("nerds")}" style="object-fit:contain"><div class="t"><b>${FL_I18N.L("CLIQUES_CLIQUES_2")}</b><span>${FL_I18N.L("CLIQUES_JOIN_A_SCHOOL_CLIQUE")}</span></div>${CHEV}</div>`,
      );
    const i = u(),
      s = sList.querySelector('[data-s="myclub"]') || sList.querySelector('[data-s="info"]');
    i &&
      s &&
      s.insertAdjacentHTML(
        "afterend",
        `<div class="row" data-s="myclique"><img src="${e(i[0])}" style="object-fit:contain"><div class="t"><b>${i[1]}</b><span>${FL_I18N.L("CLIQUES_VIEW_YOUR_CLIQUE")}</span></div>${DOTS}</div>`,
      );
    const n = (e, t) => {
      const o = sList.querySelector(`[data-s="${e}"]`);
      o &&
        (o.onclick = () => {
          play("choice"), t();
        });
    };
    return n("cliques", c), n("myclique", h), t;
  }),
    (window.CLIQUES = { list: l, openCliques: c, cliqueCard: d, memberCard: h });
})();
