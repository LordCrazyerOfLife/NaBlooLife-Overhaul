/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
(() => {
  const e = FL_I18N.L("RELATIONSHIPS_AND_BASKETBALL"),
    t = FL_I18N.L("BASKETBALL_NABLOOLIFE_BASKETBALL_ASSOCIATION"),
    a = [
      FL_I18N.L("BASKETBALL_LOS_ANGELES_LICKERS"),
      FL_I18N.L("BASKETBALL_HOUSTON_BLASTERS"),
      FL_I18N.L("BASKETBALL_DETROIT_GEARHEADS"),
      FL_I18N.L("BASKETBALL_GOLDEN_STATE_FIGHTERS"),
      FL_I18N.L("BASKETBALL_MIAMI_TROPICS"),
      FL_I18N.L("BASKETBALL_UTAH_JIZZ"),
      FL_I18N.L("BASKETBALL_PHOENIX_NOVAS"),
      FL_I18N.L("BASKETBALL_PHILADELPHIA_CHEESESTEAKS"),
      FL_I18N.L("BASKETBALL_PORTLAND_ANGELS"),
      FL_I18N.L("BASKETBALL_BOSTON_BIRDS"),
      FL_I18N.L("BASKETBALL_ATLANTA_HAWKERS"),
      FL_I18N.L("BASKETBALL_BROOKLYN_NETTERS"),
      FL_I18N.L("BASKETBALL_CHARLOTTE_STINGERS"),
      FL_I18N.L("BASKETBALL_CLEVELAND_CAVEMEN"),
      FL_I18N.L("BASKETBALL_DALLAS_MOOVERICKS"),
      FL_I18N.L("BASKETBALL_DENVER_NUGGIES"),
      FL_I18N.L("BASKETBALL_INDIANA_RACERS"),
      FL_I18N.L("BASKETBALL_LOS_ANGELES_SNIPPERS"),
      FL_I18N.L("BASKETBALL_MEMPHIS_GRIZZLED"),
      FL_I18N.L("BASKETBALL_MILWAUKEE_BUCKTOOTHS"),
      FL_I18N.L("BASKETBALL_MINNESOTA_TIMBERPUPS"),
      FL_I18N.L("BASKETBALL_NEW_ORLEANS_PELICONS"),
      FL_I18N.L("BASKETBALL_NEW_YORK_KNICKERS"),
      FL_I18N.L("BASKETBALL_OKLAHOMA_CITY_THUNDERCLAPS"),
      FL_I18N.L("BASKETBALL_ORLANDO_MAGICIANS"),
      FL_I18N.L("BASKETBALL_SACRAMENTO_KINGPINS"),
      FL_I18N.L("BASKETBALL_SAN_ANTONIO_SPURTS"),
      FL_I18N.L("BASKETBALL_TORONTO_RAPTURES"),
      FL_I18N.L("BASKETBALL_CHICAGO_BULLIES"),
      FL_I18N.L("BASKETBALL_WASHINGTON_LIZARDS"),
    ],
    s = [FL_I18N.L("BASKETBALL_POINT_GUARD"), FL_I18N.L("BASKETBALL_SHOOTING_GUARD"), FL_I18N.L("BASKETBALL_SMALL_FORWARD"), FL_I18N.L("BASKETBALL_POWER_FORWARD"), FL_I18N.L("BASKETBALL_CENTER")],
    o = [FL_I18N.L("BASKETBALL_SHOOTING"), FL_I18N.L("BASKETBALL_DRIBBLING"), FL_I18N.L("BASKETBALL_PASSING"), FL_I18N.L("BASKETBALL_TRICKS"), FL_I18N.L("BASKETBALL_DEFENDING"), FL_I18N.L("BASKETBALL_REBOUNDING"), FL_I18N.L("BASKETBALL_CELEBRATIONS")],
    n = [FL_I18N.L("MONEY_AND_BALANCE_2"), FL_I18N.L("BASKETBALL_CARDIO"), FL_I18N.L("BASKETBALL_FLEXIBILITY"), FL_I18N.L("TIMBER_METALS_STRENGTH")],
    r = [
      [FL_I18N.L("BASKETBALL_A_SPRAINED_ANKLE"), 0],
      [FL_I18N.L("BASKETBALL_A_JAMMED_FINGER"), 0],
      [FL_I18N.L("BASKETBALL_A_STRAINED_HAMSTRING"), 0],
      ["tendinitis", 0],
      [FL_I18N.L("BASKETBALL_A_BRUISED_KNEE"), 0],
      ["a concussion", 0],
      [FL_I18N.L("BASKETBALL_A_TORN_ACL"), 1],
      [FL_I18N.L("BASKETBALL_A_STRESS_FRACTURE"), 1],
      [FL_I18N.L("BASKETBALL_A_DISLOCATED_SHOULDER"), 1],
      [FL_I18N.L("BASKETBALL_A_HERNIATED_DISC"), 1],
      [FL_I18N.L("BASKETBALL_A_TORN_ACHILLES_TENDON"), 1],
    ],
    i = (e) => `bball/${e}.png`,
    l = (e) => `bball/j${e}.png`,
    c = (e) => `bball/r${e}.png`,
    u = () => state.bball,
    d = () => !!(state.job && state.job.athlete && u()),
    h = (e) => (e >= 1e6 ? `${cur()}${(e / 1e6).toFixed(1).replace(/\.0$/, "")}M` : usd(e)),
    p = (e) => e + (e % 100 >= 11 && e % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][e % 10] || "th"),
    m = () => state.birthYear + state.age,
    y = () => athleticism(),
    f = (e) => e && "basketball" === e.id,
    g = () =>
      state.school && state.school.college
        ? "university"
        : state.school && "Middle School" === state.school.level
          ? FL_I18N.L("BASKETBALL_MIDDLE_SCHOOL")
          : FL_I18N.L("DEATH_AND_HIGH_SCHOOL");
  function b() {
    if (!state.bbLeague) {
      const e = a.map((e, t) => ({ i: t, name: e, str: rint(38, 95), champs: rint(0, 6), place: 0 }));
      [...e].sort((e, t) => t.str - e.str).forEach((e, t) => (e.place = t + 1)),
        (state.bbLeague = { teams: e });
    }
    return state.bbLeague;
  }
  const w = (e) => b().teams[e],
    k = (e) => (1 === e ? FL_I18N.L("BASKETBALL_CHAMPIONS") : 2 === e ? FL_I18N.L("BASKETBALL_RUNNERS_UP") : p(e)),
    $ = (e) => {
      new Audio(`sounds/${e}.wav`).play().catch(() => {});
    };
  function v({
    tag: e = FL_I18N.L("KID_EVENTS_SPORTS"),
    you: t,
    iconSrc: a,
    title: s,
    lead: o,
    rows: n = [],
    bars: r = [],
    select: i,
    buttons: l = [],
    close: c,
    surprise: u,
    tight: d,
    sound: h,
  }) {
    if (state.dead) return;
    h ? $(h) : u && !evWrap.classList.contains("open") && play("scenario");
    const p = t
      ? `<div class="ev-tag" style="margin-top:12px"><img class="ev-av" src="emoji/1f464.png"><span class="who">${document.getElementById("pname").textContent}</span><span class="kind">${FL_I18N.L("JOBS_AND_YOU")}</span></div>`
      : `<div class="jm-tag" style="margin-top:12px">${e}</div>`;
    ev.classList.remove("death18"),
      (ev.innerHTML = `<div class="jcw${d ? " tight" : ""}">${c ? `<div class="jm-x" id="bbX" style="left:-14px;top:-14px">${X_RED}</div>` : ""}${p}\n      <h4><img src="${a}" alt=""><span>${s}</span></h4>${o ? `<div class="lead">${o}</div>` : ""}\n      ${n.length ? `<table class="jc"><tbody>${n.map(([e, t]) => `<tr><td><b>${e}:</b> ${t}</td></tr>`).join("")}</tbody></table>` : ""}\n      ${r.length ? `<div class="ev-bars">${r.map(([e, t, a]) => `<b>${e}</b><i><u style="width:${Math.max(t, 2)}%;background:${a || barCol(t)}"></u></i>`).join("")}</div>` : ""}\n      ${i ? `<label class="hr-lab">${i[0]}</label><div class="hr-sel"><select id="bbSel">${i[1].map((e, t) => `<option value="${t}">${e}</option>`).join("")}</select></div>` : ""}\n      ${l.map((e, t) => `<button class="jm-apply ev-btn${"dark" === e[2] ? " dk" : "green" === e[2] ? " hr-green" : ""}" data-b="${t}">${e[0]}</button>`).join("")}\n      ${u ? `<div class="ev-surprise"><img src="emoji/1f3b2.png"><span>${FL_I18N.L("RELATIONSHIPS_AND_SURPRISE_ME")}</span></div>` : ""}</div>`),
      t && ev.querySelector(".ev-av").replaceWith(npcFace(state.look, PG(), state.age, "happy", "ev-av")),
      (ev.style.overflow = c ? "visible" : "");
    const m = () => {
        evWrap.classList.remove("open"), (ev.style.overflow = "");
      },
      y = (e) => {
        const t = (() => {
          const e = document.getElementById("bbSel");
          return e ? +e.value : 0;
        })();
        m(), l[e][1](t);
      };
    ev.querySelectorAll("[data-b]").forEach((e) => (e.onclick = () => y(+e.dataset.b)));
    const f = ev.querySelector(".ev-surprise");
    if (
      (f && (f.onclick = () => y(rint(0, l.length - 1))),
      c &&
        (document.getElementById("bbX").onclick = () => {
          play("dismiss"), m();
        }),
      evWrap.classList.add("open"),
      d)
    ) {
      const e = ev.querySelector(".jcw");
      // [no-zoom] (e.style.zoom = ""),
      // [no-zoom]   requestAnimationFrame(() => {
      // [no-zoom]     const t = ev.clientHeight / ev.scrollHeight;
      // [no-zoom]     t < 1 && (e.style.zoom = Math.max(0.55, t - 0.015).toFixed(3));
      // [no-zoom]   });
    }
  }
  const S = (e, t, a) => notice(e, t, a || null, !0),
    Y = (e) => e && clubBy(e.id) && "team" === clubBy(e.id)[3],
    T = (e) => {
      const t = state.school,
        a = t && t.club;
      if (!Y(a)) return;
      a.perf ??= rint(0, 8);
      const s = sList.querySelector(`[data-${e}="myclub"] .t`);
      s &&
        (s.querySelector("span") && s.querySelector("span").remove(),
        s.insertAdjacentHTML("beforeend", sBar(FL_I18N.L("JOBS_AND_PERFORMANCE"), a.perf)));
    },
    I = window.openSchool;
  window.openSchool = function () {
    const e = I.apply(this, arguments);
    return state.school && !state.school.college && T("s"), e;
  };
  const C = window.openCollege;
  window.openCollege = function () {
    const e = C.apply(this, arguments);
    return T("cs"), e;
  };
  const P = window.myClubCard;
  function j(e, t) {
    v({
      tag: FL_I18N.L("SPEND_EVENTS_EDUCATION"),
      iconSrc: `xc/${t[2]}.png`,
      title: t[1],
      surprise: !0,
      lead: `${FL_I18N.L("BASKETBALL_THE_COACH_OF_THE_TEAM", { TO_LOWER_CASE: t[1].replace(/ Team$/, "").toLowerCase(), G: g() })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      buttons: [
        [
          FL_I18N.L("BASKETBALL_AGREE_TO_BECOME_CAPTAIN"),
          () => {
            (e.captain = !0),
              (e.perf = clamp(e.perf + rint(2, 5))),
              (state.school.popularity = clamp(state.school.popularity + rint(3, 8))),
              say(FL_I18N.L("BASKETBALL_I_BECAME_CAPTAIN_OF_THE", { TO_LOWER_CASE: t[1].toLowerCase(), G: g() })),
              S(FL_I18N.L("JOBS_CAPTAIN"), FL_I18N.L("BASKETBALL_YOU_ARE_NOW_THE_CAPTAIN", { TO_LOWER_CASE: t[1].toLowerCase() }));
          },
        ],
        [
          FL_I18N.L("MILEV_RAIDERS_TURN_IT_DOWN"),
          () => {
            say(FL_I18N.L("BASKETBALL_I_TURNED_DOWN_THE_CHANCE", { TO_LOWER_CASE: t[1].toLowerCase() }));
          },
        ],
      ],
    });
  }
  window.myClubCard = function () {
    const e = state.school,
      t = e && e.club;
    if (!Y(t)) return P.apply(this, arguments);
    const a = clubBy(t.id);
    (t.perf ??= rint(0, 8)),
      v({
        you: !0,
        close: !0,
        iconSrc: `xc/${a[2]}.png`,
        title: a[1],
        rows: [
          [FL_I18N.L("MONEY_AND_ACTIVITY"), a[1]],
          [FL_I18N.L("MONEY_AND_STATUS_2"), t.captain ? FL_I18N.L("JOBS_CAPTAIN") : FL_I18N.L("DEATH_AND_MEMBER")],
          [FL_I18N.L("BASKETBALL_YEARS_ON_TEAM"), t.years],
          [FL_I18N.L("BASKETBALL_WEEKLY_HOURS"), t.hours],
        ],
        bars: [[FL_I18N.L("JOBS_AND_PERFORMANCE"), t.perf]],
        buttons: [
          [
            FL_I18N.L("LIFE_EVENTS_PRACTICE_HARDER"),
            () =>
              (function (e, t) {
                const a = e.practiced !== state.age;
                e.practiced = state.age;
                const s = a ? rint(6, 12) + Math.round(y() / 25) : rint(0, 2);
                (e.perf = clamp(e.perf + s)), a && (state.stats.Health = clamp(state.stats.Health + 1));
                renderStats(),
                  say(FL_I18N.L("BASKETBALL_I_PRACTICED_HARDER_WITH_THE", { TO_LOWER_CASE: t[1].toLowerCase() })),
                  screen.classList.remove("open"),
                  notice(
                    a ? FL_I18N.L("SPIRITS_AND_PRACTICE_MAKES_PERFECT") : FL_I18N.L("BASKETBALL_RUNNING_ON_EMPTY"),
                    a
                      ? FL_I18N.L("BASKETBALL_YOU_BEGAN_PRACTICING_HARDER_WITH", { TO_LOWER_CASE: t[1].toLowerCase() })
                      : FL_I18N.L("BASKETBALL_YOU_PRACTICED_AGAIN_BUT_YOU"),
                    null,
                    !0,
                    `<div class="ev-bars nb"><b>${FL_I18N.L("JOBS_AND_PERFORMANCE")}</b><i><u style="width:${Math.max(e.perf, 2)}%;background:${barCol(e.perf)}"></u></i></div>`,
                  );
              })(t, a),
          ],
          [
            FL_I18N.L("BASKETBALL_QUIT_THE_TEAM"),
            () =>
              iosConfirm(FL_I18N.L("JOBS_AND_CONFIRM"), FL_I18N.L("BASKETBALL_ARE_YOU_SURE_YOU_WANT", { A: a[1] }), () => {
                (e.club = null),
                  say(FL_I18N.L("BASKETBALL_I_QUIT_THE", { A: a[1] })),
                  screen.classList.remove("open"),
                  S(FL_I18N.L("DEATH_AND_QUITTER"), FL_I18N.L("BASKETBALL_YOU_QUIT_THE", { A: a[1] }));
              }),
          ],
        ],
      });
  };
  const M = [
    (e, t) => ({
      title: FL_I18N.L("BASKETBALL_SCOUT"),
      icon: "emoji/1f440.png",
      lead: `${FL_I18N.L("BASKETBALL_A_UNIVERSITY_SCOUT_IS_IN", { TO_LOWER_CASE: t[1].replace(/ Team$/, "").toLowerCase() })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      buttons: [
        [
          FL_I18N.L("BASKETBALL_GIVE_IT_YOUR_ALL"),
          () => {
            const t = chance(0.35 + e.perf / 200 + y() / 300);
            (e.perf = clamp(e.perf + (t ? rint(3, 7) : -rint(0, 3)))),
              t && (e.scouted = !0),
              say(
                t
                  ? FL_I18N.L("BASKETBALL_I_PLAYED_THE_GAME_OF")
                  : FL_I18N.L("BASKETBALL_I_TRIED_TO_IMPRESS_A"),
              ),
              S(
                t ? FL_I18N.L("SALON_SURGERY_TURNING_HEADS") : FL_I18N.L("BASKETBALL_OFF_NIGHT"),
                t
                  ? FL_I18N.L("BASKETBALL_THE_SCOUT_WAS_WRITING_NOTES")
                  : FL_I18N.L("BASKETBALL_YOU_TRIED_TOO_HARD_AND"),
              );
          },
        ],
        [
          FL_I18N.L("BASKETBALL_PLAY_LIKE_NORMAL"),
          () => {
            say(FL_I18N.L("BASKETBALL_I_PLAYED_MY_USUAL_GAME"));
          },
        ],
      ],
    }),
    (e, t) => ({
      title: FL_I18N.L("JOBS_AND_GRADES"),
      icon: "emoji/1f4da.png",
      lead: `${FL_I18N.L("BASKETBALL_YOUR_GRADES_ARE_SLIPPING_AND", { TO_LOWER_CASE: t[1].toLowerCase() })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      ok: () => state.school.grades < 45,
      buttons: [
        [
          FL_I18N.L("FAMILY_EVENTS_STUDY_HARDER"),
          () => {
            (state.school.grades = clamp(state.school.grades + rint(5, 10))),
              say(FL_I18N.L("BASKETBALL_I_PROMISED_THE_COACH_I")),
              S(FL_I18N.L("BASKETBALL_HITTING_THE_BOOKS"), FL_I18N.L("BASKETBALL_YOU_BUCKLED_DOWN_ON_YOUR"));
          },
        ],
        [
          FL_I18N.L("MILEV_GENERAL_IGNORE_IT"),
          () => {
            if (chance(0.4))
              return (
                (state.school.club = null),
                say(FL_I18N.L("BASKETBALL_I_WAS_KICKED_OFF_THE", { TO_LOWER_CASE: t[1].toLowerCase() })),
                S(FL_I18N.L("BASKETBALL_BENCHED"), FL_I18N.L("BASKETBALL_YOU_WERE_KICKED_OFF_THE", { TO_LOWER_CASE: t[1].toLowerCase() }))
              );
            say(FL_I18N.L("BASKETBALL_I_IGNORED_THE_COACH_S"));
          },
        ],
      ],
    }),
    (e, t) => {
      const a = person(state.age - 1, state.age + 1);
      return {
        title: FL_I18N.L("BASKETBALL_JEALOUS_TEAMMATE"),
        icon: i("jealous"),
        lead: `${FL_I18N.L("BASKETBALL_YOUR_TEAMMATE_IS_JEALOUS_OF", { FULL: a.full, TO_LOWER_CASE: t[1].toLowerCase() })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        buttons: [
          [
            FL_I18N.L("BASKETBALL_COMPLIMENT", { HIM: a.him }),
            () => {
              (state.school.popularity = clamp(state.school.popularity + rint(1, 4))),
                say(FL_I18N.L("BASKETBALL_I_COMPLIMENTED_MY_JEALOUS_TEAMMATE", { FULL: a.full })),
                S(FL_I18N.L("BOOTCAMP_TEAM_PLAYER"), FL_I18N.L("BASKETBALL_YOU_TOLD_THE_TEAM_COULDN", { FULL: a.full, HIM: a.him }));
            },
          ],
          [
            FL_I18N.L("LIFE_AND_INSULT_2", { HIM: a.him }),
            () => {
              (e.perf = clamp(e.perf - rint(1, 4))),
                say(FL_I18N.L("BASKETBALL_I_INSULTED_MY_TEAMMATE", { FULL: a.full })),
                S(FL_I18N.L("BASKETBALL_LOCKER_ROOM_DRAMA"), FL_I18N.L("BASKETBALL_YOU_AND_AREN_T_PASSING", { FULL: a.full }));
            },
          ],
          [
            FL_I18N.L("BASKETBALL_IGNORE", { HIM: a.him }),
            () => {
              say(FL_I18N.L("BASKETBALL_I_IGNORED_MY_JEALOUS_TEAMMATE", { FULL: a.full }));
            },
          ],
        ],
      };
    },
    (e, t) => ({
      title: FL_I18N.L("BASKETBALL_INJURY"),
      icon: "emoji/1f915.png",
      lead: `${FL_I18N.L("BASKETBALL_YOU_HURT_YOUR_DURING_PRACTICE", { PICK_R: pickR(["ankle", "knee", "wrist", "back"]), TO_LOWER_CASE: t[1].replace(/ Team$/, "").toLowerCase() })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      buttons: [
        [
          FL_I18N.L("BASKETBALL_SEEK_TREATMENT"),
          () => {
            (e.perf = clamp(e.perf - rint(0, 3))),
              say(FL_I18N.L("BASKETBALL_I_GOT_MY_PRACTICE_INJURY")),
              S(FL_I18N.L("22B_NIGHTLIFE_ON_THE_MEND"), FL_I18N.L("BASKETBALL_YOU_SAT_OUT_A_COUPLE"));
          },
        ],
        [
          FL_I18N.L("BASKETBALL_PLAY_THROUGH_THE_PAIN"),
          () => {
            if (chance(0.5))
              return (
                (e.perf = clamp(e.perf + rint(1, 3))),
                say(FL_I18N.L("BASKETBALL_I_PLAYED_THROUGH_THE_PAIN")),
                S(FL_I18N.L("BASKETBALL_TOUGH_AS_NAILS"), FL_I18N.L("BASKETBALL_YOU_PLAYED_THROUGH_THE_PAIN"))
              );
            (state.stats.Health = clamp(state.stats.Health - rint(4, 10))),
              (e.perf = clamp(e.perf - rint(3, 8))),
              renderStats(),
              say(FL_I18N.L("BASKETBALL_I_PLAYED_THROUGH_AN_INJURY")),
              S(FL_I18N.L("CRIME_AND_BAD_IDEA"), FL_I18N.L("BASKETBALL_PLAYING_HURT_MADE_YOUR_INJURY"));
          },
        ],
      ],
    }),
  ];
  document.addEventListener(
    "click",
    (e) => {
      if (!e.target.closest || !e.target.closest("#ageBtn") || state.dead) return;
      const t = state.school,
        a = t && t.club;
      if (!f(a)) return;
      const s = {
        perf: a.perf ?? 0,
        years: a.years,
        captain: !!a.captain,
        scouted: !!a.scouted,
        schol: !!a.schol,
      };
      t.college
        ? "uni" === t.prog && (state.bbUni = { ...s, school: t.name })
        : "High School" === t.level && (state.bbHS = s);
    },
    !0,
  ),
    ageBtnEl.addEventListener("click", () => {
      const e = state.school,
        t = e && e.club;
      if (state.dead || !Y(t)) return;
      const a = clubBy(t.id);
      if (
        ((t.perf ??= rint(0, 8)),
        (t.perf = clamp(
          t.perf +
            (t.practiced === state.age - 1 ? rint(0, 4) : -rint(2, 6)) +
            Math.round((y() - 50) / 25) +
            (state.stats.Health > 70 ? 1 : 0),
        )),
        !t.captain && t.years >= 1 && t.perf >= 60 && chance(0.35))
      )
        return queuePopup(() => j(t, a));
      if (f(t) && chance(0.3)) {
        const e = M[Be("school", M.length)](t, a);
        (e.ok && !e.ok()) ||
          queuePopup(() =>
            v({
              tag: FL_I18N.L("SPEND_EVENTS_EDUCATION"),
              iconSrc: e.icon,
              title: e.title,
              lead: e.lead,
              buttons: e.buttons,
              surprise: !0,
            }),
          );
      }
    });
  const L = window.graduationCard;
  function A(e) {
    v({
      tag: FL_I18N.L("SPEND_EVENTS_EDUCATION"),
      iconSrc: i("ball"),
      title: FL_I18N.L("BASKETBALL_ATHLETIC_SCHOLARSHIP"),
      surprise: !0,
      lead: `${FL_I18N.L("BASKETBALL_YOU_HAVE_RECEIVED_A_FULL")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      select: [FL_I18N.L("SCHOOL_AND_PICK_YOUR_MAJOR"), UNI_MAJORS],
      buttons: [
        [
          FL_I18N.L("BASKETBALL_ACCEPT_IT_AND_START_UNIVERSITY"),
          (t) => {
            const a = UNI_MAJORS[t];
            enrollCollege("uni", a, FL_I18N.L("BASKETBALL_YOU_ACCEPTED_A_FULL_ATHLETIC"));
            const s = state.school;
            (s.clubs ||= []).includes("basketball") || s.clubs.push("basketball"),
              (s.club = {
                id: "basketball",
                years: 0,
                hours: rint(15, 22),
                perf: clamp(Math.round(0.7 * e.perf) + rint(-5, 5)),
                schol: !0,
              }),
              (s.scholarship = !0),
              say(FL_I18N.L("BASKETBALL_I_ACCEPTED_AN_ATHLETIC_SCHOLARSHIP", { NAME: s.name })),
              achSeen.has("Full Ride") ||
                setTimeout(() => showAchievement(FL_I18N.L("BASKETBALL_FULL_RIDE"), FL_I18N.L("BASKETBALL_ACCEPT_AN_ATHLETIC_SCHOLARSHIP")), 600);
          },
        ],
        [
          FL_I18N.L("BASKETBALL_TURN_IT_DOWN_AND_TAKE"),
          () => {
            (state.stats.Happiness = clamp(state.stats.Happiness + rint(2, 6))),
              renderStats(),
              say(FL_I18N.L("BASKETBALL_I_TURNED_DOWN_AN_ATHLETIC")),
              S(FL_I18N.L("SCHOOL_AND_TIME_OFF"), FL_I18N.L("BASKETBALL_YOU_TURNED_DOWN_THE_SCHOLARSHIP"));
          },
        ],
        [
          FL_I18N.L("BASKETBALL_TURN_IT_DOWN_AND_LOOK"),
          () => {
            say(FL_I18N.L("BASKETBALL_I_TURNED_DOWN_AN_ATHLETIC_2")),
              screen.classList.add("open"),
              openOccupation();
          },
        ],
      ],
    });
  }
  const nbaOn = () => !!(state.nba && state.nba.active && !state.nba.retired); // nba.js runs its own draft card
  window.graduationCard = function () {
    const e = state.bbHS;
    if (e && !e.done && !state.uni && !state.dead && !state.prison) {
      e.done = !0;
      const t =
        e.perf < 50 || e.years < 1
          ? 0
          : 0.2 + (e.perf - 50) / 70 + (e.captain ? 0.2 : 0) + (e.scouted ? 0.15 : 0);
      if (e.perf >= 92 && e.captain && chance(0.2) && !nbaOn()) return O(!0);
      if (chance(Math.min(0.9, t))) return A(e);
    }
    return L.apply(this, arguments);
  };
  const H = window.collegeYear;
  window.collegeYear = function (e) {
    const t = e && e.club,
      a = H.apply(this, arguments);
    return (
      !(f(t) && "uni" === e.prog && state.school !== e && t.years >= 3) ||
        (u() && u().drafted) ||
        nbaOn() ||
        ((state.bbUni = { perf: t.perf ?? 0, years: t.years, captain: !!t.captain, school: e.name }),
        setTimeout(() => whenClear(() => queuePopup(() => O(!1))), 900)),
      a
    );
  };
  const x = () => {
      const e = state.bbUni || state.bbHS || { perf: 30 };
      return clamp(
        Math.round(0.55 * e.perf + 0.3 * y() + 0.15 * state.stats.Health + (e.captain ? 8 : 0) + rint(-6, 6)),
      );
    },
    R = () => (state.stats.Smarts >= 75 && chance(0.5) ? FL_I18N.L("BASKETBALL_POINT_GUARD") : pickR(s));
  function B(t) {
    if (window.FL_CAREERS && !window.FL_CAREERS.canStart(FL_I18N.L("JOBS_AND_PRO_ATHLETE"))) return;
    const a = clamp(0.6 * t + 0.3 * y() + rint(-6, 6));
    return (
      (state.bball = {
        sport: e,
        pos: R(),
        team: null,
        salary: 0,
        years: 0,
        left: 0,
        greatness: rint(2, 6),
        respect: rint(45, 60),
        fitness: clamp(0.6 * state.stats.Health + rint(0, 15)),
        skills: Object.fromEntries(o.map((e) => [e, clamp(Math.round(a + rint(-14, 14)))])),
        injury: null,
        seasons: [],
        champs: 0,
        awards: [],
        prac: {},
        trn: {},
        drafted: !1,
        tried: {},
      }),
      state.bball
    );
  }
  function O(a) {
    const s = x();
    v({
      iconSrc: i("ball"),
      title: FL_I18N.L("BASKETBALL_PRO_DRAFT"),
      surprise: !0,
      bars: [[FL_I18N.L("BASKETBALL_PROSPECT"), s]],
      lead: a
        ? `${FL_I18N.L("BASKETBALL_PRO_SCOUTS_HAVE_BEEN_WATCHING")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`
        : `${FL_I18N.L("BASKETBALL_YOU_HAVE_COMPLETED_FOUR_SEASONS")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      buttons: [
        [
          FL_I18N.L("BASKETBALL_I_M_ELIGIBLE_FOR_THE"),
          () =>
            (function (a) {
              const s = u() || B(a);
              if (
                ((s.drafted = !0),
                say(FL_I18N.L("BASKETBALL_I_DECLARED_MY_ELIGIBILITY_FOR")),
                !chance(Math.min(0.95, 0.08 + a / 105)))
              )
                return (
                  say(FL_I18N.L("BASKETBALL_I_WENT_UNDRAFTED_IN_THIS")),
                  (s.free = !0),
                  S(FL_I18N.L("BASKETBALL_IT_S_ALL_RIGGED"), FL_I18N.L("BASKETBALL_YOU_WENT_UNDRAFTED_IN_THIS"))
                );
              const o = [...b().teams].sort((e, t) => t.place - e.place),
                n = a >= 72 && chance(0.7) ? FL_I18N.L("BASKETBALL_FIRST_ROUND") : FL_I18N.L("BASKETBALL_SECOND_ROUND"),
                r = "First Round" === n ? pickR(o.slice(0, 12)) : pickR(o.slice(0, 22));
              say(FL_I18N.L("BASKETBALL_I_WAS_DRAFTED_IN_THE", { TO_LOWER_CASE: n.toLowerCase(), NAME: r.name })),
                v({
                  iconSrc: l(r.i),
                  title: FL_I18N.L("BASKETBALL_PRO_DRAFT"),
                  lead: FL_I18N.L("BASKETBALL_YOU_HAVE_BEEN_DRAFTED_IN", { TO_LOWER_CASE: n.toLowerCase(), NAME: r.name }),
                  rows: [
                    [FL_I18N.L("BASKETBALL_DRAFT"), n],
                    [FL_I18N.L("WAR_AND_TEAM"), r.name],
                    [FL_I18N.L("BASKETBALL_POSITION"), s.pos],
                    [FL_I18N.L("RELATIONSHIPS_AND_SPORT"), e],
                    [FL_I18N.L("CUSTOM_CONTENT_LEAGUE"), t],
                  ],
                  buttons: [["OK", () => F(r, "First Round" === n ? "first" : "second"), "green"]],
                });
            })(s),
          "dark",
        ],
        [
          FL_I18N.L("BASKETBALL_I_DON_T_WANT_TO"),
          () => {
            say(FL_I18N.L("BASKETBALL_I_DECIDED_NOT_TO_ENTER"));
          },
        ],
      ],
    });
  }
  function D(e) {
    const o = D0(e);
    return (o.per = 1e3 * Math.round((o.per * (typeof window.inflFx === "function" ? window.inflFx() : 1)) / 1e3)), o;
  }
  function D0(e) {
    const t = u();
    return "first" === e
      ? { per: 5e4 * rint(18, 80), years: rint(2, 4) }
      : "second" === e || "tryout" === e
        ? { per: 5e4 * rint(10, 22), years: 2 }
        : {
            per:
              5e4 * Math.round((9e5 + (t.greatness / 100) ** 2 * 42e6 * (0.8 + 0.4 * Math.random())) / 5e4),
            years: rint(1, 5),
          };
  }
  function F(a, s, o, n = 0, r) {
    const i = u();
    (o ||= D(s)),
      v({
        iconSrc: l(a.i),
        title: FL_I18N.L("ACTING_CONTRACT_OFFER"),
        surprise: !0,
        tight: !!r,
        lead: `${FL_I18N.L("BASKETBALL_YOU_HAVE_BEEN_OFFERED_A", { VALUE: r ? `${FL_I18N.L("BASKETBALL_YOUR_CONTRACT_WITH_THE_HAS", { NAME: r.name, NAME_2: a.name })}<br><br>` : "", NAME: a.name })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        rows: [
          [FL_I18N.L("BASKETBALL_CONTRACT_VALUE"), h(o.per * o.years)],
          [FL_I18N.L("BASKETBALL_CONTRACT_YEARS"), o.years],
          [FL_I18N.L("JOBS_AND_SALARY_2"), `${h(o.per)}/yr`],
          ...(r && i.salary ? [[FL_I18N.L("BASKETBALL_OLD_SALARY"), `${h(i.salary)}/yr`]] : []),
          [FL_I18N.L("BASKETBALL_POSITION"), i.pos],
          [FL_I18N.L("WAR_AND_TEAM"), a.name],
          [FL_I18N.L("RELATIONSHIPS_AND_SPORT"), e],
          [FL_I18N.L("CUSTOM_CONTENT_LEAGUE"), t],
        ],
        bars: [[FL_I18N.L("BASKETBALL_TEAM_STRENGTH"), a.str]],
        buttons: [
          [FL_I18N.L("MILEV_GENERAL_ACCEPT_IT"), () => q(a, o), "dark"],
          [
            FL_I18N.L("BASKETBALL_NEGOTIATE_FOR_MORE_MONEY"),
            () => {
              if (chance(n ? 0.3 : 0.55)) {
                const e = {
                  per: 5e4 * Math.round((o.per * (1.1 + 0.25 * Math.random())) / 5e4),
                  years: o.years,
                };
                return say(FL_I18N.L("BASKETBALL_I_NEGOTIATED_A_BETTER_CONTRACT", { NAME: a.name })), F(a, s, e, n + 1, r);
              }
              say(FL_I18N.L("BASKETBALL_THE_PULLED_THEIR_CONTRACT_OFFER", { NAME: a.name }));
              const e = E(a);
              S(
                FL_I18N.L("ACCOUNT_SECURITY_WALKED_AWAY"),
                FL_I18N.L("BASKETBALL_THE_WALKED_AWAY_FROM_THE", { NAME: a.name, VALUE: e ? " You are now a free agent." : "" }),
              );
            },
          ],
          [
            FL_I18N.L("MILEV_RAIDERS_TURN_IT_DOWN"),
            () => {
              say(FL_I18N.L("BASKETBALL_I_TURNED_DOWN_A_CONTRACT", { NAME: a.name }));
              const e = E(a);
              S(
                e ? FL_I18N.L("BASKETBALL_FREE_AGENT") : FL_I18N.L("KID_EVENTS_NO_THANKS"),
                FL_I18N.L("BASKETBALL_YOU_TURNED_DOWN_THE_S", { NAME: a.name, VALUE: e ? " You are now a free agent." : "" }),
              );
            },
          ],
        ],
      });
  }
  function E(e) {
    const t = u();
    return !(d() && !t.expired && t.team !== e.i) && ((t.free = !0), G(), !0);
  }
  function G() {
    (u().team = null), state.job && state.job.athlete && (state.job = null), renderAvatar();
  }
  function q(a, s) {
    const o = u(),
      n = !o.signedOnce;
    (o.team = a.i),
      (o.salary = s.per),
      (o.years = s.years),
      (o.left = s.years),
      (o.free = !1),
      (o.expired = !1),
      (o.signedOnce = !0),
      (o.retired = null),
      delete state.washedUp,
      (state.job = {
        t: FL_I18N.L("JOBS_PROFESSIONAL_ATHLETE"),
        c: FL_I18N.L("JOBS_PRO_SPORTS"),
        emp: a.name,
        pay: o.banUntil > state.age ? 0 : s.per,
        icon: i("ball"),
        athlete: !0,
        perf: o.greatness,
        yrs: 0,
        worked: !1,
        asked: !1,
      }),
      renderAvatar(),
      renderStats(),
      say(FL_I18N.L("BASKETBALL_I_SIGNED_A_YEAR_CONTRACT", { YEARS: s.years, H: h(s.per * s.years), NAME: a.name })),
      v({
        you: !0,
        iconSrc: l(a.i),
        title: a.name,
        lead: FL_I18N.L("BASKETBALL_YOU_HAVE_JOINED_THE_AS", { NAME: a.name, TO_LOWER_CASE: o.pos.toLowerCase() }),
        rows: [
          [FL_I18N.L("BASKETBALL_POSITION"), o.pos],
          [FL_I18N.L("WAR_AND_TEAM"), a.name],
          [FL_I18N.L("RELATIONSHIPS_AND_SPORT"), e],
          [FL_I18N.L("CUSTOM_CONTENT_LEAGUE"), t],
          [FL_I18N.L("MAFIA_CONTRACT"), FL_I18N.L("BASKETBALL_OVER_YEAR", { H: h(s.per * s.years), YEARS: s.years, VALUE: s.years > 1 ? "s" : "" })],
        ],
        buttons: [
          [
            FL_I18N.L("BASKETBALL_GET_TO_WORK"),
            () => {
              n && setTimeout(z, 150);
            },
            "green",
          ],
        ],
      });
  }
  function z() {
    const e = state.art;
    if (!e) return;
    const t = e.fameOn;
    (e.fameOn = !0),
      (e.fame = Math.max(e.fame || 0, rint(5, 10))),
      renderStats(),
      t ||
        (say(FL_I18N.L("BASKETBALL_I_BECAME_A_FAMOUS_ATHLETE")),
        v({
          tag: FL_I18N.L("SETUP_AND_FAME"),
          iconSrc: i("famous"),
          title: FL_I18N.L("FAMILY_TREE_FAMOUS"),
          lead: FL_I18N.L("BASKETBALL_YOU_ARE_OFFICIALLY_A_FAMOUS"),
          bars: [[FL_I18N.L("SETUP_AND_FAME"), e.fame, "#f3c13a"]],
          buttons: [["OK", () => {}, "green"]],
        }));
  }
  document.getElementById("ageBtn").addEventListener("click", () => {
    const e = state.art,
      t = state.washedUp;
    !t ||
      state.dead ||
      !e ||
      !e.fameOn ||
      t.faded === state.age ||
      state.age <= t.since ||
      ((t.faded = state.age),
      (e.fame = clamp(e.fame - rint(8, 18))),
      e.fame <= 0 &&
        ((e.fame = 0),
        (e.fameOn = !1),
        (state.stats.Happiness = clamp(state.stats.Happiness - rint(10, 20))),
        say(FL_I18N.L("BASKETBALL_I_M_NO_LONGER_FAMOUS")),
        queuePopup(() =>
          notice(
            FL_I18N.L("BASKETBALL_NO_LONGER_FAMOUS"),
            FL_I18N.L("BASKETBALL_YOU_RE_NO_LONGER_FAMOUS"),
            null,
            !0,
          ),
        )),
      renderStats());
  });
  const W = window.openOccupation;
  function N() {
    const e = u();
    (e.hours ??= 30),
      (e.stress ??= 30),
      v({
        iconSrc: i("schedule"),
        title: FL_I18N.L("JOBS_AND_SCHEDULE"),
        close: !0,
        lead: FL_I18N.L("BASKETBALL_HOW_HARD_DO_YOU_WANT"),
        rows: [[FL_I18N.L("BASKETBALL_WEEKLY_HOURS"), e.hours]],
        bars: [[FL_I18N.L("JOBS_AND_STRESS"), e.stress, e.stress > 60 ? "#b3261e" : "#2fa03b"]],
        select: [FL_I18N.L("BASKETBALL_PICK_YOUR_SCHEDULE"), [FL_I18N.L("BASKETBALL_LIGHT_20_HOURS"), FL_I18N.L("BASKETBALL_NORMAL_30_HOURS"), FL_I18N.L("BASKETBALL_INTENSE_45_HOURS")]],
        buttons: [
          [
            FL_I18N.L("BASKETBALL_SET_SCHEDULE"),
            (t) => {
              (e.hours = [20, 30, 45][t]),
                say(FL_I18N.L("BASKETBALL_I_SWITCHED_TO_A_TRAINING", { VALUE: ["light", "normal", "intense"][t] })),
                window.openOccupation();
            },
          ],
        ],
      });
  }
  window.openOccupation = function () {
    const e = W.apply(this, arguments);
    if (!d()) return e;
    const t = sList.querySelector('[data-go="myjob"]');
    if (!t) return e;
    const a = t.previousElementSibling;
    return (
      a && a.classList.contains("sec") && (a.textContent = FL_I18N.L("JOBS_AND_YOU")),
      (sSub.style.display = "none"),
      t.querySelector(".rel") && t.querySelector(".rel").remove(),
      t.querySelector(".t").insertAdjacentHTML("beforeend", sBar(FL_I18N.L("BASKETBALL_GREATNESS"), u().greatness)),
      t.insertAdjacentHTML(
        "afterend",
        `<div class="row" data-go="bbsched"><img src="${i("schedule")}"><div class="t"><b>${FL_I18N.L("JOBS_AND_SCHEDULE")}</b>${sBar(FL_I18N.L("JOBS_AND_STRESS"), u().stress ?? 30).replace(/background:[^"]+/, "background:" + ((u().stress ?? 30) > 60 ? "#b3261e" : "#2fa03b"))}</div>${DOTS}</div>`,
      ),
      (sList.querySelector('[data-go="bbsched"]').onclick = N),
      e
    );
  };
  const U = window.openJobScreen;
  function V() {
    const e = u(),
      t = w(e.team);
    syncProfile(),
      (sTitle.textContent = "JOB"),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = window.openOccupation);
    const a = (e, t, a, s, o = DOTS, n) =>
      `<div class="row${n ? " dis" : ""}" ${n ? "" : `data-bb="${e}"`}><img src="${t}"><div class="t"><b>${a}</b>${s}</div>${n ? "" : o}</div>`;
    (sList.innerHTML =
      a("me", i("ball"), FL_I18N.L("JOBS_PROFESSIONAL_ATHLETE"), sBar(FL_I18N.L("BASKETBALL_GREATNESS"), e.greatness)) +
      a("team", l(t.i), `${t.name} <em>(${t.place}/30)</em>`, sBar(FL_I18N.L("TIMBER_METALS_STRENGTH"), t.str)) +
      `<div class="sec">${FL_I18N.L("GAME_HTML_ACTIVITIES")}</div>` +
      a("league", i("league"), FL_I18N.L("CUSTOM_CONTENT_LEAGUE"), `<span>${FL_I18N.L("BASKETBALL_VIEW_THE_LEAGUE_STANDINGS")}</span>`, CHEV) +
      a("peds", i("peds"), FL_I18N.L("BASKETBALL_PERFORMANCE_ENHANCER"), `<span>${FL_I18N.L("BASKETBALL_GET_A_CHEMICAL_BOOST")}</span>`) +
      a("pt", i("pt"), FL_I18N.L("LIFE_STAGES_PHYSICAL_THERAPY"), `<span>${FL_I18N.L("BASKETBALL_SEEK_TREATMENT_FOR_AN_INJURY")}</span>`) +
      a("practice", i("practice"), FL_I18N.L("PARENT_EVENTS_PRACTICE"), `<span>${FL_I18N.L("MUSICIAN_WORK_ON_YOUR_SKILLS")}</span>`) +
      a("retire", i("retire"), FL_I18N.L("MILEV_RANGERS_RETIRE"), `<span>${FL_I18N.L("BASKETBALL_CALL_IT_QUITS")}</span>`) +
      a("stats", i("stats"), FL_I18N.L("ERA_ACTIVITIES_STATS"), `<span>${FL_I18N.L("BASKETBALL_VIEW_YOUR_HISTORICAL_STATS")}</span>`, DOTS, !e.seasons.length) +
      a("surgery", i("surgery"), FL_I18N.L("SALON_SURGERY_SURGERY"), `<span>${FL_I18N.L("BASKETBALL_UNDERGO_SURGERY_ON_AN_INJURY")}</span>`) +
      a("trade", i("trade"), FL_I18N.L("KID_EVENTS_TRADE"), `<span>${FL_I18N.L("BASKETBALL_REQUEST_A_TRADE")}</span>`) +
      a("train", i("train"), FL_I18N.L("CRIME_AND_TRAIN"), `<span>${FL_I18N.L("BASKETBALL_WORK_ON_YOUR_FITNESS")}</span>`) +
      a("cabinet", "trophies/nba-01-larry-obrien.png", FL_I18N.L("BASKETBALL_TROPHY_CASE"), `<span>${FL_I18N.L("BASKETBALL_YOUR_TITLES_AND_AWARDS")}</span>`)),
      sList.querySelectorAll("[data-bb]").forEach((e) => (e.onclick = () => K[e.dataset.bb]())),
      (sList.scrollTop = 0),
      screen.classList.add("open");
  }
  window.openJobScreen = function () {
    return d() ? V() : U.apply(this, arguments);
  };
  const NBA_ART = {
    "Most Valuable Player": "nba-03-mvp",
    "Championship MVP": "nba-02-finals-mvp",
    "Defensive Player of the Year": "nba-04-defensive-player",
    "Offensive Player of the Year": "nba-10-scoring-champion",
    "Sixth Man of the Year": "nba-06-sixth-man",
    "Rookie of the Year": "nba-05-rookie-of-the-year",
    "Most Improved Player": "nba-09-all-defensive-team",
  };
  function cabinetScreen() {
    const e = u();
    (sTitle.textContent = FL_I18N.L("BASKETBALL_TROPHY_CASE_2")), (sSub.style.display = "none"), (sBack.innerHTML = BACK_ICON), (sBack.onclick = () => V());
    const titles = (e.seasons || []).filter((s) => 1 === s.place);
    const awards = [];
    (e.seasons || []).forEach((s) => (s.awards || []).forEach((a) => awards.push([a, s.y, s.team])));
    const row = (img, t, sub) =>
      `<div class="row dis"><img src="trophies/${img}.png" style="object-fit:contain"><div class="t"><b>${t}</b><span>${sub}</span></div></div>`;
    sList.innerHTML =
      (titles.length
        ? `<div class="sec">${FL_I18N.L("BASKETBALL_CHAMPIONSHIPS", { LENGTH: titles.length })}</div>` + titles.map((s) => row("nba-01-larry-obrien", FL_I18N.L("BASKETBALL_CHAMPIONS_2", { Y: s.y }), s.team)).join("")
        : "") +
        (awards.length
          ? `<div class="sec">${FL_I18N.L("BASKETBALL_AWARDS", { LENGTH: awards.length })}</div>` +
            awards.sort((a, b) => String(b[1]).localeCompare(String(a[1]))).map(([n, y, team]) => row(NBA_ART[n] || "nba-08-all-star-mvp", n, `${y} · ${team}`)).join("")
          : "") ||
      `<div class="row dis"><img src="trophies/nba-01-larry-obrien.png" style="object-fit:contain"><div class="t"><b>${FL_I18N.L("MINING_AND_NOTHING_YET")}</b><span>${FL_I18N.L("BASKETBALL_WIN_A_TITLE_OR_AN")}</span></div></div>`;
    (sList.scrollTop = 0), screen.classList.add("open");
  }
  const J = () => {
      screen.classList.contains("open") && "JOB" === sTitle.textContent && V();
    },
    K = {
      cabinet() {
        cabinetScreen();
      },
      me() {
        const a = u(),
          s = w(a.team),
          n = a.seasons.length;
        v({
          you: !0,
          close: !0,
          tight: !0,
          iconSrc: i("ball"),
          title: FL_I18N.L("JOBS_PROFESSIONAL_ATHLETE"),
          rows: [
            [FL_I18N.L("GAME_HTML_AGE"), state.age],
            [FL_I18N.L("BASKETBALL_POSITION"), a.pos],
            [FL_I18N.L("WAR_AND_TEAM"), s.name],
            [FL_I18N.L("RELATIONSHIPS_AND_SPORT"), e],
            [FL_I18N.L("CUSTOM_CONTENT_LEAGUE"), t],
            [FL_I18N.L("BASKETBALL_CURRENT_CONTRACT"), FL_I18N.L("BASKETBALL_OVER_YEAR", { H: h(a.salary * a.years), YEARS: a.years, VALUE: 1 === a.years ? "" : "s" })],
            [FL_I18N.L("BANKING_AND_YEARS_LEFT"), a.left],
            [FL_I18N.L("BASKETBALL_CAREER_LENGTH"), FL_I18N.L("BASKETBALL_YEAR", { N: n, VALUE: 1 === n ? "" : "s" })],
            [FL_I18N.L("BASKETBALL_CAREER_EARNINGS"), usd(a.earnings || 0)],
            [FL_I18N.L("BASKETBALL_CAREER_CHAMPIONSHIPS"), a.champs],
            ...(a.injury ? [[FL_I18N.L("BASKETBALL_INJURY"), capFirst(a.injury[0].replace(/^an? /, ""))]] : []),
          ],
          bars: [
            [FL_I18N.L("SETUP_AND_RESPECT"), a.respect],
            [FL_I18N.L("SALON_SURGERY_CONFIDENCE"), a.conf ?? 50],
            [FL_I18N.L("RELATIONSHIPS_AND_FITNESS"), a.fitness],
            ...o.map((e) => [e, a.skills[e]]),
          ],
        });
      },
      team() {
        Z(w(u().team));
      },
      league() {
        X(V);
      },
      peds() {
        const e = u();
        v({
          iconSrc: i("peds"),
          title: FL_I18N.L("BASKETBALL_PERFORMANCE_ENHANCER"),
          close: !0,
          lead: `${FL_I18N.L("BASKETBALL_A_SHADY_TRAINER_AT_THE")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
          buttons: [
            [
              FL_I18N.L("MILEV_GREENBERETS_TAKE_IT"),
              () => {
                o.forEach((t) => (e.skills[t] = clamp(e.skills[t] + rint(1, 4)))),
                  (e.fitness = clamp(e.fitness + rint(5, 10))),
                  (e.peds = state.age),
                  (state.stats.Health = clamp(state.stats.Health - rint(2, 6))),
                  renderStats(),
                  say(FL_I18N.L("BASKETBALL_I_TOOK_A_PERFORMANCE_ENHANCER")),
                  S(FL_I18N.L("BASKETBALL_JUICED_UP"), FL_I18N.L("BASKETBALL_YOU_FEEL_STRONGER_AND_FASTER"), J);
              },
            ],
            [FL_I18N.L("SOCIAL_ACCOUNTS_NEVER_MIND"), () => {}],
          ],
        });
      },
      pt() {
        const e = u();
        if (!e.injury) return S(FL_I18N.L("LIFE_STAGES_PHYSICAL_THERAPY"), FL_I18N.L("BASKETBALL_YOU_DON_T_HAVE_ANY"));
        const [t, a] = e.injury;
        if (chance(a ? 0.25 : 0.8))
          return (
            (e.injury = null),
            say(FL_I18N.L("BASKETBALL_MY_PHYSICAL_THERAPIST_HELPED_ME", { T: t })),
            S(FL_I18N.L("HOUSING_CARS_GOOD_AS_NEW"), FL_I18N.L("BASKETBALL_PHYSICAL_THERAPY_HELPED_YOU_RECOVER", { T: t }), J)
          );
        say(FL_I18N.L("BASKETBALL_PHYSICAL_THERAPY_DIDN_T_FIX", { REPLACE: t.replace(/^an? /, "") })),
          S(
            FL_I18N.L("BASKETBALL_STILL_HURTING"),
            a
              ? FL_I18N.L("BASKETBALL_YOUR_PHYSICAL_THERAPIST_SAYS_PROBABLY", { T: t })
              : FL_I18N.L("BASKETBALL_PHYSICAL_THERAPY_HASN_T_FIXED", { T: t }),
          );
      },
      practice() {
        const e = u();
        v({
          iconSrc: i("ball"),
          title: FL_I18N.L("PARENT_EVENTS_PRACTICE"),
          close: !0,
          lead: FL_I18N.L("BASKETBALL_WORK_ON_YOUR_BASKETBALL_SKILLS"),
          bars: o.map((t) => [t, e.skills[t], e.skills[t] >= 50 ? "#2fa03b" : "#f5841f"]),
          select: [FL_I18N.L("BASKETBALL_PICK_YOUR_FOCUS"), o],
          buttons: [
            [
              FL_I18N.L("PARENT_EVENTS_PRACTICE"),
              (t) => {
                const a = o[t],
                  s = e.prac[a] !== state.age;
                e.prac[a] = state.age;
                const n = s ? rint(3, 8) : rint(0, 2);
                (e.skills[a] = clamp(e.skills[a] + n)),
                  (e.stress = clamp((e.stress ?? 30) + 2)),
                  say(FL_I18N.L("BASKETBALL_I_PRACTICED_MY", { TO_LOWER_CASE: a.toLowerCase() })),
                  _(0.04),
                  notice(
                    s ? pickR([FL_I18N.L("SPIRITS_AND_PRACTICE_MAKES_PERFECT"), FL_I18N.L("BASKETBALL_IN_THE_GYM"), FL_I18N.L("BASKETBALL_GRINDING")]) : FL_I18N.L("BASKETBALL_DIMINISHING_RETURNS"),
                    s
                      ? FL_I18N.L("BASKETBALL_YOU_PRACTICED_YOUR", { TO_LOWER_CASE: a.toLowerCase() })
                      : FL_I18N.L("BASKETBALL_YOU_PRACTICED_YOUR_AGAIN_BUT", { TO_LOWER_CASE: a.toLowerCase() }),
                    J,
                    !0,
                    `<div class="ev-bars nb"><b>${a}</b><i><u style="width:${Math.max(e.skills[a], 2)}%;background:${e.skills[a] >= 50 ? "#2fa03b" : "#f5841f"}"></u></i></div>`,
                  );
              },
            ],
          ],
        });
      },
      retire() {
        iosConfirm(FL_I18N.L("JOBS_AND_CONFIRM"), FL_I18N.L("BASKETBALL_ARE_YOU_SURE_YOU_WANT_2"), () => {
          const e = u(),
            t = w(e.team);
          (e.retired = state.age),
            (e.team = null),
            (state.job = null),
            (state.washedUp = { since: state.age }),
            renderAvatar(),
            renderStats(),
            say(
              FL_I18N.L("BASKETBALL_I_RETIRED_FROM_PROFESSIONAL_BASKETBALL", { LENGTH: e.seasons.length, VALUE: 1 === e.seasons.length ? "" : "s" }),
            ),
            screen.classList.remove("open"),
            S(
              FL_I18N.L("FAMILY_EVENTS_RETIRED"),
              FL_I18N.L("BASKETBALL_YOU_RETIRED_FROM_PROFESSIONAL_BASKETBALL", { LENGTH: e.seasons.length, VALUE: 1 === e.seasons.length ? "" : "s", VALUE_2: t ? ` with the ${t.name}` : "" }),
            );
        });
      },
      stats() {
        !(function () {
          const e = u();
          syncProfile(),
            (sTitle.textContent = FL_I18N.L("BASKETBALL_STATS")),
            (sSub.style.display = "none"),
            (sBack.innerHTML = BACK_ICON),
            (sBack.onclick = V);
          const t = (e) => e.ti ?? Math.max(0, a.indexOf(e.team));
          (sList.innerHTML =
            e.seasons
              .map(
                (e, a) =>
                  `<div class="row" data-sn="${a}"><img src="${l(t(e))}"><div class="t"><b>${FL_I18N.L("BASKETBALL_SEASON", { VALUE: a + 1 })} <em>(${e.team})</em></b>${sBar(FL_I18N.L("BASKETBALL_GREATNESS"), e.g ?? e.r ?? 0)}</div>${DOTS}</div>`,
              )
              .join("") ||
            `<div class="row dis"><div class="t"><b>${FL_I18N.L("BASKETBALL_NO_SEASONS_YET")}</b><span>${FL_I18N.L("BASKETBALL_PLAY_A_SEASON_FIRST")}</span></div></div>`),
            sList.querySelectorAll("[data-sn]").forEach(
              (e) =>
                (e.onclick = () =>
                  (function (e) {
                    const t = u().seasons[e],
                      s = t.ti ?? Math.max(0, a.indexOf(t.team));
                    v({
                      iconSrc: l(s),
                      title: FL_I18N.L("BASKETBALL_SEASON", { VALUE: e + 1 }),
                      close: !0,
                      tight: !0,
                      lead: FL_I18N.L("BASKETBALL_YOUR_SEASON_AS_A_PROFESSIONAL", { P: p(e + 1), Y: t.y }),
                      rows: [
                        [FL_I18N.L("WAR_AND_TEAM"), t.team],
                        ...(null != t.w ? [[FL_I18N.L("FAMILY_TREE_RECORD"), `${t.w}-${t.l}`]] : []),
                        [FL_I18N.L("BASKETBALL_LEAGUE_FINISH"), FL_I18N.L("BASKETBALL_OUT_OF_30", { P: p(t.place) })],
                        ...(t.status ? [[FL_I18N.L("MONEY_AND_STATUS_2"), t.status]] : []),
                        ...(t.pos ? [[FL_I18N.L("BASKETBALL_POSITION"), t.pos]] : []),
                        ...(null != t.gp ? [[FL_I18N.L("BASKETBALL_GAMES_PLAYED"), `${t.gp} of ${ae}`]] : []),
                        [FL_I18N.L("BASKETBALL_ASSISTS_PER_GAME"), t.apg],
                        ...(null != t.bpg ? [[FL_I18N.L("BASKETBALL_BLOCKS_PER_GAME"), t.bpg]] : []),
                        [FL_I18N.L("BASKETBALL_POINTS_PER_GAME"), t.ppg],
                        [FL_I18N.L("BASKETBALL_REBOUNDS_PER_GAME"), t.rpg],
                        ...(null != t.spg ? [[FL_I18N.L("BASKETBALL_STEALS_PER_GAME"), t.spg]] : []),
                        ...(t.awards && t.awards.length ? [[FL_I18N.L("WAR_AND_AWARDS"), t.awards.join(", ")]] : []),
                      ],
                      bars: [[FL_I18N.L("BASKETBALL_GREATNESS"), t.g ?? t.r ?? 0]],
                    });
                  })(+e.dataset.sn)),
            ),
            (sList.scrollTop = 0),
            screen.classList.add("open");
        })();
      },
      surgery() {
        const e = u();
        if (!e.injury) return S(FL_I18N.L("SALON_SURGERY_SURGERY"), FL_I18N.L("BASKETBALL_YOU_DON_T_HAVE_ANY_2"));
        const [t, a] = e.injury;
        if (!a) return S(FL_I18N.L("SALON_SURGERY_SURGERY"), FL_I18N.L("BASKETBALL_THE_TEAM_DOCTOR_SAYS_DOESN", { T: t }));
        iosConfirm(FL_I18N.L("JOBS_AND_CONFIRM"), FL_I18N.L("BASKETBALL_ARE_YOU_SURE_YOU_WANT_3", { T: t }), () =>
          chance(0.8)
            ? ((e.injury = null),
              (e.fitness = clamp(e.fitness - rint(3, 8))),
              say(FL_I18N.L("BASKETBALL_I_HAD_SUCCESSFUL_SURGERY_ON", { T: t })),
              S(FL_I18N.L("BASKETBALL_SUCCESSFUL_SURGERY"), FL_I18N.L("BASKETBALL_THE_SURGERY_ON_WAS_A", { T: t }), J))
            : chance(0.5)
              ? ((state.stats.Health = clamp(state.stats.Health - rint(5, 15))),
                renderStats(),
                say(FL_I18N.L("BASKETBALL_THERE_WERE_COMPLICATIONS_DURING_MY", { T: t })),
                S(
                  FL_I18N.L("BASKETBALL_COMPLICATIONS"),
                  FL_I18N.L("BASKETBALL_THERE_WERE_COMPLICATIONS_DURING_YOUR"),
                ))
              : (say(FL_I18N.L("BASKETBALL_MY_SURGERY_ON_DIDN_T", { T: t })),
                void S(FL_I18N.L("CHURCH_UNSUCCESSFUL"), FL_I18N.L("BASKETBALL_THE_SURGERY_DIDN_T_FIX", { T: t }))),
        );
      },
      trade() {
        const e = u();
        if (e.tradeAt === state.age) return S(FL_I18N.L("KID_EVENTS_TRADE"), FL_I18N.L("BASKETBALL_YOU_ALREADY_ASKED_FOR_A"));
        e.tradeAt = state.age;
        const a = w(e.team);
        if (chance(0.3 + e.respect / 300 + e.greatness / 400)) {
          const s = pickR(b().teams.filter((t) => t.i !== e.team));
          return (
            (e.team = s.i),
            (state.job.emp = s.name),
            say(FL_I18N.L("BASKETBALL_I_WAS_TRADED_FROM_THE", { NAME: a.name, NAME_2: s.name })),
            v({
              iconSrc: l(s.i),
              title: FL_I18N.L("ACCOUNT_MARKET_TRADED"),
              lead: FL_I18N.L("BASKETBALL_THE_TRADED_YOU_TO_THE", { NAME: a.name, NAME_2: s.name }),
              rows: [
                [FL_I18N.L("WAR_AND_TEAM"), s.name],
                [FL_I18N.L("BASKETBALL_POSITION"), e.pos],
                [FL_I18N.L("CUSTOM_CONTENT_LEAGUE"), t],
              ],
              bars: [[FL_I18N.L("BASKETBALL_TEAM_STRENGTH"), s.str]],
              buttons: [["OK", J, "green"]],
            })
          );
        }
        (e.respect = clamp(e.respect - rint(2, 5))),
          say(FL_I18N.L("BASKETBALL_THE_DENIED_MY_TRADE_REQUEST", { NAME: a.name })),
          S(FL_I18N.L("MY_JOB_REQUEST_DENIED"), FL_I18N.L("BASKETBALL_THE_DENIED_YOUR_TRADE_REQUEST", { NAME: a.name }));
      },
      train() {
        const t = u(),
          a = (window.state.ills || []).map((e) => e.name);
        v({
          iconSrc: i("train"),
          title: FL_I18N.L("CRIME_AND_TRAIN"),
          close: !0,
          lead: FL_I18N.L("BASKETBALL_WORK_ON_YOUR_PHYSICAL_FITNESS"),
          rows: [
            [FL_I18N.L("GAME_HTML_AGE"), state.age],
            [FL_I18N.L("BASKETBALL_DISEASES"), a.length ? a.join(", ") : FL_I18N.L("JOBS_NONE")],
            [FL_I18N.L("RELATIONSHIPS_AND_SPORT"), e],
            [FL_I18N.L("BASKETBALL_POSITION"), t.pos],
          ],
          bars: [[FL_I18N.L("RELATIONSHIPS_AND_FITNESS"), t.fitness, t.fitness >= 50 ? "#2fa03b" : "#f5841f"]],
          select: [FL_I18N.L("BASKETBALL_PICK_YOUR_FOCUS"), n],
          buttons: [
            [
              FL_I18N.L("CRIME_AND_TRAIN"),
              (e) => {
                const a = n[e],
                  s = t.trn[a] !== state.age;
                (t.trn[a] = state.age),
                  (t.fitness = clamp(t.fitness + (s ? rint(3, 7) : rint(0, 1)))),
                  s && (state.stats.Health = clamp(state.stats.Health + 1)),
                  renderStats(),
                  say(FL_I18N.L("BASKETBALL_I_WORKED_ON_MY_TRAINING", { TO_LOWER_CASE: a.toLowerCase() })),
                  _("Strength" === a ? 0.07 : 0.04),
                  notice(
                    s ? FL_I18N.L("SPIRITS_AND_FEEL_THE_BURN") : FL_I18N.L("BASKETBALL_OVERTRAINED"),
                    s
                      ? FL_I18N.L("BASKETBALL_YOU_DID_SOME_TRAINING", { TO_LOWER_CASE: a.toLowerCase() })
                      : FL_I18N.L("BASKETBALL_YOU_TRAINED_YOUR_AGAIN_BUT", { TO_LOWER_CASE: a.toLowerCase() }),
                    J,
                    !0,
                    `<div class="ev-bars nb"><b>${FL_I18N.L("RELATIONSHIPS_AND_FITNESS")}</b><i><u style="width:${Math.max(t.fitness, 2)}%;background:${t.fitness >= 50 ? "#2fa03b" : "#f5841f"}"></u></i></div>`,
                  );
              },
            ],
          ],
        });
      },
    };
  function _(e) {
    const t = u();
    !t.injury &&
      chance(e) &&
      ((t.injury = pickR(r)),
      say(FL_I18N.L("BASKETBALL_I_SUFFERED", { INJURY: t.injury[0] })),
      setTimeout(() => S(FL_I18N.L("BASKETBALL_INJURED"), FL_I18N.L("BASKETBALL_YOU_SUFFERED", { INJURY: t.injury[0] })), 50));
  }
  let Q = null;
  function X(e) {
    e && (Q = e);
    const t = b();
    syncProfile(),
      (sTitle.textContent = FL_I18N.L("BASKETBALL_LEAGUE")),
      (sSub.style.display = "none"),
      (sBack.innerHTML = BACK_ICON),
      (sBack.onclick = () => Q()),
      (sList.innerHTML = [...t.teams]
        .sort((e, t) => e.place - t.place)
        .map(
          (e) =>
            `<div class="row" data-t="${e.i}"><img src="${l(e.i)}"><div class="t"><b>${e.name} <em>(${k(e.place)})</em></b>${sBar(FL_I18N.L("TIMBER_METALS_STRENGTH"), e.str)}</div>${DOTS}</div>`,
        )
        .join("")),
      sList.querySelectorAll("[data-t]").forEach((e) => (e.onclick = () => Z(w(+e.dataset.t)))),
      (sList.scrollTop = 0),
      screen.classList.add("open");
  }
  function Z(e) {
    const a = u(),
      s = d() && a.team === e.i,
      o = !d() && state.age >= 18 && state.age <= 38,
      n = d() && !s;
    v({
      iconSrc: l(e.i),
      title: e.name,
      close: !0,
      rows: [
        [FL_I18N.L("MAFIA_STANDING"), k(e.place)],
        [FL_I18N.L("BASKETBALL_CHAMPIONSHIPS_2"), e.champs],
        [FL_I18N.L("CUSTOM_CONTENT_LEAGUE"), t],
        ...(s ? [[FL_I18N.L("BASKETBALL_YOUR_POSITION"), a.pos]] : []),
      ],
      bars: [[FL_I18N.L("TIMBER_METALS_STRENGTH"), e.str]],
      buttons: o
        ? [
            [
              FL_I18N.L("DEATH_AND_TRY_OUT_FOR_THE_TEAM_2"),
              () =>
                (function (e) {
                  const a = u() || B(Math.round(0.7 * y() + 0.3 * state.stats.Health - 25));
                  if (a.banned)
                    return S(
                      FL_I18N.L("RENTALS_BANNED_2"),
                      FL_I18N.L("BASKETBALL_YOU_ARE_BANNED_FOR_LIFE", { T: t }),
                    );
                  if (a.banUntil && a.banUntil > state.age)
                    return S(FL_I18N.L("DEATH_AND_SUSPENDED"), FL_I18N.L("BASKETBALL_YOU_ARE_SUSPENDED_FROM_THE", { T: t, BAN_UNTIL: a.banUntil }));
                  if (null != a.retired && state.age - a.retired < 1)
                    return S(
                      FL_I18N.L("BASKETBALL_TRYOUT"),
                      FL_I18N.L("BASKETBALL_YOU_ONLY_JUST_RETIRED_GIVE"),
                    );
                  if ((a.tried[e.i] || -1) === state.age)
                    return S(FL_I18N.L("BASKETBALL_TRYOUT"), FL_I18N.L("BASKETBALL_THE_ALREADY_TURNED_YOU_DOWN", { NAME: e.name }));
                  if (((a.tried[e.i] = state.age), state.stats.Health < 40))
                    return S(FL_I18N.L("BASKETBALL_TRYOUT"), FL_I18N.L("BASKETBALL_THE_WON_T_GIVE_YOU", { NAME: e.name }));
                  const s = te();
                  if (
                    (say(FL_I18N.L("BASKETBALL_I_TRIED_OUT_FOR_THE", { NAME: e.name })),
                    chance(Math.max(0.05, Math.min(0.92, (s - 0.6 * e.str + 15) / 50))))
                  )
                    return F(e, a.seasons.length ? "vet" : "tryout");
                  screen.classList.remove("open"),
                    S(FL_I18N.L("TIMBER_METALS_CUT"), FL_I18N.L("BASKETBALL_THE_DECIDED_NOT_TO_SIGN", { NAME: e.name }));
                })(e),
            ],
          ]
        : n
          ? [
              [
                FL_I18N.L("BASKETBALL_REQUEST_TO_JOIN_THE_TEAM"),
                () =>
                  (function (e) {
                    const a = u(),
                      s = w(a.team);
                    if (((a.asked ||= {}), a.asked[e.i] === state.age))
                      return S(FL_I18N.L("BASKETBALL_REQUEST"), FL_I18N.L("BASKETBALL_THE_ALREADY_TURNED_YOU_DOWN", { NAME: e.name }));
                    (a.asked[e.i] = state.age), say(FL_I18N.L("BASKETBALL_I_ASKED_THE_TO_TRADE", { NAME: e.name }));
                    const o = Math.max(
                      0.05,
                      Math.min(
                        0.9,
                        (te() - 0.7 * e.str + 15) / 60 + (a.respect - 50) / 200 + a.greatness / 300,
                      ),
                    );
                    if (!chance(o))
                      return (
                        ce(-2),
                        say(FL_I18N.L("BASKETBALL_THE_TURNED_DOWN_MY_REQUEST", { NAME: e.name })),
                        S(
                          FL_I18N.L("LIFE_EVENTS_REJECTED"),
                          FL_I18N.L("BASKETBALL_THE_AREN_T_INTERESTED_IN", { NAME: e.name }),
                        )
                      );
                    (a.team = e.i),
                      (state.job.emp = e.name),
                      say(FL_I18N.L("BASKETBALL_THE_ACCEPTED_MY_REQUEST_AND", { NAME: e.name, NAME_2: s.name })),
                      screen.classList.remove("open"),
                      v({
                        iconSrc: l(e.i),
                        title: e.name,
                        lead: FL_I18N.L("BASKETBALL_THE_ACCEPTED_YOUR_REQUEST_THEY", { NAME: e.name, NAME_2: s.name }),
                        rows: [
                          [FL_I18N.L("WAR_AND_TEAM"), e.name],
                          [FL_I18N.L("BASKETBALL_POSITION"), a.pos],
                          [FL_I18N.L("MAFIA_CONTRACT"), FL_I18N.L("BASKETBALL_YR_YEAR_LEFT", { H: h(a.salary), LEFT: a.left, VALUE: 1 === a.left ? "" : "s" })],
                          [FL_I18N.L("CUSTOM_CONTENT_LEAGUE"), t],
                        ],
                        bars: [[FL_I18N.L("BASKETBALL_TEAM_STRENGTH"), e.str]],
                        buttons: [[FL_I18N.L("BASKETBALL_GET_TO_WORK"), () => {}, "green"]],
                      });
                  })(e),
              ],
            ]
          : [],
    });
  }
  const ee = window.openJob;
  window.openJob = function (e) {
    return e && /Basketball Player/.test(e.t)
      ? d()
        ? S(FL_I18N.L("BASKETBALL_PRO_BASKETBALL"), FL_I18N.L("BASKETBALL_YOU_ALREADY_PLAY_FOR_THE", { NAME: w(u().team).name }))
        : state.age < 18
          ? S(FL_I18N.L("BASKETBALL_PRO_BASKETBALL"), FL_I18N.L("BASKETBALL_YOU_MUST_BE_AT_LEAST"))
          : X(() => {
              window.openOccupation(), window.openJobs("special");
            })
      : ee.apply(this, arguments);
  };
  const te = () => {
      const e = u(),
        t = o.reduce((t, a) => t + e.skills[a], 0) / o.length;
      return clamp(
        Math.round(
          0.6 * t +
            0.25 * e.fitness +
            0.08 * state.stats.Health +
            0.07 * y() -
            (e.injury ? (e.injury[1] ? 25 : 10) : 0),
        ),
      );
    },
    ae = 82;
  function se(e, t, a) {
    const s = b();
    s.teams.forEach(
      (s) => (s.eff = (e && s.i === e.i ? 0.78 * s.str + 0.22 * t * (1 - a / ae) : s.str) + rint(-10, 10)),
    );
    const o = [...s.teams].sort((e, t) => t.eff - e.eff),
      n = o
        .map((e) =>
          Math.round(
            Math.max(0.12, Math.min(0.89, 0.5 + (e.eff - 66) / 70 + 0.08 * (Math.random() - 0.5))) * ae,
          ),
        )
        .sort((e, t) => t - e);
    return (
      o.forEach((e, t) => {
        (e.place = t + 1), (e.w = n[t]), (e.l = ae - n[t]);
      }),
      o[0].champs++,
      o[0]
    );
  }
  function oe() {
    const e = u();
    if (!d() || state.dead) return void se(null);
    if (e.banUntil && e.banUntil > state.age)
      return se(null), void say(FL_I18N.L("BASKETBALL_I_WAS_SUSPENDED_FOR_THE"));
    !e.injury &&
      chance(0.08 + ((e.hours ?? 30) > 40 ? 0.05 : 0)) &&
      ((e.injury = pickR(r)), (e.missed += e.injury[1] ? rint(20, 50) : rint(3, 10))),
      (e.missed = Math.min(ae, e.missed));
    const a = w(e.team),
      s = clamp(
        te() +
          rint(-8, 8) +
          ((e.hours ?? 30) - 30) / 5 -
          6 * (e.thrown || 0) +
          Math.max(-8, Math.min(10, 1.5 * (e.form || 0))) +
          ((e.conf ?? 50) - 50) / 10,
      ),
      n = 1 - e.missed / ae;
    (e.thrown = 0), (e.form = 0);
    se(a, s, e.missed);
    const l = e.skills,
      c = e.pos,
      h = (e) => Math.max(0, e).toFixed(1),
      y = 0.55 + 0.45 * n,
      f = h((s / 4 + l.Shooting / 12 + l.Dribbling / 30 - 9 + rint(-3, 3)) * y),
      g = h(
        (l.Passing / 14 +
          l.Dribbling / 40 +
          ("Point Guard" === c ? 3 : "Shooting Guard" === c ? 1.2 : 0) +
          rint(-10, 10) / 10) *
          y,
      ),
      b = h(
        (l.Rebounding / 10 +
          l.Defending / 40 +
          ("Center" === c ? 4 : "Power Forward" === c ? 3 : "Small Forward" === c ? 1 : 0) +
          rint(-15, 15) / 10) *
          y,
      ),
      k = h((l.Defending / 80 + l.Dribbling / 150 + e.fitness / 200 + rint(-3, 3) / 10) * y),
      $ = h(
        (l.Defending / 90 + ("Center" === c ? 1.8 : "Power Forward" === c ? 1 : 0) + rint(-3, 3) / 10) * y,
      ),
      S = s >= 68 ? FL_I18N.L("DEATH_AND_STARTER") : s >= 55 ? FL_I18N.L("BASKETBALL_SIXTH_MAN") : FL_I18N.L("BASKETBALL_BENCH_PLAYER"),
      Y =
        1 === a.place
          ? FL_I18N.L("BASKETBALL_LEAGUE_CHAMPIONS")
          : 2 === a.place
            ? FL_I18N.L("BASKETBALL_RUNNERS_UP")
            : e.missed >= 41
              ? FL_I18N.L("BASKETBALL_INJURED_RESERVE")
              : S,
      T = e.seasons[e.seasons.length - 1];
    e.seasons.push({
      y: m(),
      team: a.name,
      ti: a.i,
      place: a.place,
      w: a.w,
      l: a.l,
      gp: ae - e.missed,
      pos: e.pos,
      ppg: f,
      rpg: b,
      apg: g,
      spg: k,
      bpg: $,
      r: s,
      status: Y,
    }),
      (e.earnings = (e.earnings || 0) + (state.job.pay || 0));
    const I = e.seasons.length;
    say(
      FL_I18N.L("BASKETBALL_I_FINISHED_MY_SEASON_AS", { P: p(I), F: f, B: b, G: g, NAME: a.name, W: a.w, L: a.l, P_2: p(a.place), T: t }),
    );
    const C = [];
    1 === I && s >= 58 && chance(0.5) && C.push(FL_I18N.L("BASKETBALL_ROOKIE_OF_THE_YEAR")),
      s >= 80 &&
        n > 0.7 &&
        chance(Math.min(0.7, (s - 78) / 25 + (a.place <= 4 ? 0.1 : 0))) &&
        C.push(FL_I18N.L("BASKETBALL_MOST_VALUABLE_PLAYER")),
      (l.Shooting + l.Dribbling) / 2 >= 82 &&
        s >= 72 &&
        chance(0.2) &&
        C.push(FL_I18N.L("BASKETBALL_OFFENSIVE_PLAYER_OF_THE_YEAR")),
      (l.Defending + l.Rebounding) / 2 >= 82 &&
        s >= 72 &&
        chance(0.2) &&
        C.push(FL_I18N.L("BASKETBALL_DEFENSIVE_PLAYER_OF_THE_YEAR")),
      "Sixth Man" === S && s >= 60 && chance(0.3) && C.push(FL_I18N.L("BASKETBALL_SIXTH_MAN_OF_THE_YEAR")),
      T && s - T.r >= 10 && chance(0.5) && C.push(FL_I18N.L("BASKETBALL_MOST_IMPROVED_PLAYER")),
      1 === a.place && s >= 70 && chance(0.4) && C.push(FL_I18N.L("BASKETBALL_CHAMPIONSHIP_MVP")),
      C.forEach((a) => {
        e.awards.push([a, m()]), say(FL_I18N.L("BASKETBALL_I_WAS_NAMED_THE_S", { T: t, A: a }));
      });
    const P = s >= 40 ? Math.max(1, 2 + (s - 50) / 7) * n : (s - 40) / 5;
    (e.greatness = clamp(
      Math.round(e.greatness + P + 3 * C.length + (1 === a.place ? 6 : a.place <= 4 ? 2 : 0)),
    )),
      Object.assign(e.seasons[e.seasons.length - 1], { g: e.greatness, awards: C.slice() }),
      (e.respect = clamp(e.respect + rint(-2, 2) + (1 === a.place ? 3 : 0))),
      (state.job.perf = e.greatness);
    const j = state.art;
    j &&
      j.fameOn &&
      (j.fame = clamp(
        j.fame + Math.round(e.greatness / 25) + 2 * C.length + (1 === a.place ? 3 : 0) - (s < 40 ? 2 : 0),
      )),
      1 === a.place && (e.champs++, (e.rings = (e.rings || 0) + 1)),
      renderStats(),
      v({
        iconSrc: i("league"),
        title: 1 === I ? FL_I18N.L("BASKETBALL_ROOKIE_SEASON") : FL_I18N.L("BASKETBALL_SEASON_2", { I: I }),
        tight: !0,
        sound: "bb-season",
        lead:
          1 === I
            ? FL_I18N.L("BASKETBALL_YOU_JUST_FINISHED_YOUR_FIRST")
            : FL_I18N.L("BASKETBALL_YOU_JUST_FINISHED_YOUR_SEASON", { P: p(I) }),
        rows: [
          [FL_I18N.L("WAR_AND_TEAM"), a.name],
          [FL_I18N.L("FAMILY_TREE_RECORD"), `${a.w}-${a.l}`],
          [FL_I18N.L("BASKETBALL_LEAGUE_FINISH"), FL_I18N.L("BASKETBALL_OUT_OF_30", { P: p(a.place) })],
          [FL_I18N.L("MONEY_AND_STATUS_2"), Y],
          [FL_I18N.L("BASKETBALL_POSITION"), e.pos],
          [FL_I18N.L("BASKETBALL_GAMES_PLAYED"), `${ae - e.missed} of ${ae}`],
          [FL_I18N.L("BASKETBALL_ASSISTS_PER_GAME"), g],
          [FL_I18N.L("BASKETBALL_BLOCKS_PER_GAME"), $],
          [FL_I18N.L("BASKETBALL_POINTS_PER_GAME"), f],
          [FL_I18N.L("BASKETBALL_REBOUNDS_PER_GAME"), b],
          [FL_I18N.L("BASKETBALL_STEALS_PER_GAME"), k],
        ],
        bars: [[FL_I18N.L("SETUP_AND_RESPECT"), e.respect], [FL_I18N.L("RELATIONSHIPS_AND_FITNESS"), e.fitness], ...[...o].sort().map((t) => [t, e.skills[t]])],
        buttons: [["OK", () => ne(a, s, C), "green"]],
      });
  }
  function ne(e, a, s) {
    const o = u();
    if (
      (s.forEach((e) =>
        queuePopup(() =>
          v({
            iconSrc: i("medal"),
            title: e,
            sound: "bb-award",
            lead: FL_I18N.L("BASKETBALL_YOU_WERE_NAMED_THE_S", { T: t, E: e, M: m() }),
            bars: [[FL_I18N.L("BASKETBALL_GREATNESS"), o.greatness]],
            buttons: [["OK", () => {}, "green"]],
          }),
        ),
      ),
      1 === e.place &&
        queuePopup(() =>
          v({
            iconSrc: c(e.i),
            title: FL_I18N.L("BASKETBALL_CHAMPIONSHIP"),
            sound: "bb-champion",
            lead: `${FL_I18N.L("BASKETBALL_YOU_HELPED_GUIDE_THE_TO", { NAME: e.name, T: t })}<br><br>${FL_I18N.L("BASKETBALL_YOU_HAVE_BEEN_AWARDED_WITH")}`,
            rows: [[FL_I18N.L("BASKETBALL_CAREER_CHAMPIONSHIPS"), o.champs]],
            bars: [[FL_I18N.L("BASKETBALL_YOUR_CONTRIBUTION"), clamp(Math.round(0.9 * a * (1 - o.missed / ae) + rint(-8, 8)))]],
            buttons: [["OK", () => setTimeout(() => ve(e), 200), "green"]],
          }),
        ),
      o.injury &&
        queuePopup(() =>
          S(FL_I18N.L("BASKETBALL_INJURED"), FL_I18N.L("BASKETBALL_YOU_FINISHED_THE_SEASON_WITH", { INJURY: o.injury[0] })),
        ),
      o.left--,
      o.left <= 0)
    ) {
      o.expired = !0;
      const t = o.seasons.slice(-2),
        a = te() + (o.injury ? (o.injury[1] ? 25 : 10) : 0),
        s = t.length ? t.reduce((e, t) => e + t.r, 0) / t.length : a,
        n = Math.round(0.6 * a + 0.3 * s + 0.1 * o.greatness),
        r = b()
          .teams.filter((t) => t.i !== e.i)
          .sort((e, t) => t.str - e.str);
      if (n < 38 || state.age > 37)
        queuePopup(() => {
          say(FL_I18N.L("BASKETBALL_MY_CONTRACT_WITH_THE_EXPIRED", { NAME: e.name })),
            (o.free = !0),
            G(),
            S(
              FL_I18N.L("CRIME_AND_RELEASED"),
              FL_I18N.L("BASKETBALL_YOUR_CONTRACT_WITH_THE_EXPIRED", { NAME: e.name }),
            );
        });
      else {
        const t = n >= 70 ? r.slice(0, 6) : n >= 55 ? r.slice(4, 16) : r.slice(14),
          a = pickR(t),
          s = D("vet"),
          i =
            n >= 70
              ? 1.35 + 0.65 * Math.random()
              : n >= 55
                ? 1.1 + 0.3 * Math.random()
                : 0.7 + 0.25 * Math.random();
        (s.per = 5e4 * Math.round(Math.max(n >= 55 ? s.per : 0, (o.salary || 9e5) * i, 75e4) / 5e4)),
          queuePopup(() => {
            say(FL_I18N.L("BASKETBALL_MY_CONTRACT_WITH_THE_EXPIRED_2", { NAME: e.name, NAME_2: a.name })),
              F(a, "vet", s, 0, e);
          });
      }
    }
  }
  function re() {
    const e = u();
    if (!d()) return;
    const t = null != e.peds && state.age - e.peds <= 1;
    v({
      iconSrc: i("peds"),
      title: FL_I18N.L("BASKETBALL_DRUG_TEST"),
      surprise: !0,
      lead: `${FL_I18N.L("BASKETBALL_DRUG_TESTING_OFFICIALS_FROM_THE")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      buttons: [
        [
          FL_I18N.L("HOUSING_CARS_TAKE_THE_TEST"),
          () => {
            if (t) return ie(5, FL_I18N.L("BASKETBALL_YOU_TESTED_POSITIVE_FOR_A"));
            (e.respect = clamp(e.respect + 2)),
              say(FL_I18N.L("BASKETBALL_I_PASSED_A_LEAGUE_DRUG")),
              S(FL_I18N.L("22B_NIGHTLIFE_CLEAN"), FL_I18N.L("BASKETBALL_YOU_PASSED_THE_DRUG_TEST"));
          },
        ],
        [
          FL_I18N.L("BASKETBALL_SUBSTITUTE_A_SAMPLE"),
          () => {
            if (chance(t ? 0.45 : 0.7))
              return (
                say(FL_I18N.L("BASKETBALL_I_SWAPPED_MY_DRUG_TEST")),
                S(FL_I18N.L("BASKETBALL_SWITCHEROO"), FL_I18N.L("BASKETBALL_YOU_SWAPPED_IN_A_CLEAN"))
              );
            ie(5, FL_I18N.L("BASKETBALL_YOU_WERE_CAUGHT_SUBSTITUTING_YOUR"));
          },
        ],
        [FL_I18N.L("BASKETBALL_REFUSE_THE_TEST"), () => ie(3, FL_I18N.L("BASKETBALL_YOU_REFUSED_TO_TAKE_A"))],
      ],
    });
  }
  function ie(e, a) {
    const s = u();
    (s.banUntil = state.age + e),
      (s.missed = ae),
      (s.respect = clamp(s.respect - 20)),
      (s.greatness = clamp(s.greatness - 8)),
      (state.job.pay = 0);
    const o = state.art;
    o && o.fameOn && (o.fame = clamp(o.fame - 5)),
      renderStats(),
      say(FL_I18N.L("BASKETBALL_AND_WAS_SUSPENDED_FROM_THE", { REPLACE: a.replace(/^You/, "I"), T: t, E: e })),
      S(FL_I18N.L("DEATH_AND_SUSPENDED"), FL_I18N.L("BASKETBALL_THE_HAS_SUSPENDED_YOU_FOR", { A: a, T: t, E: e }));
  }
  function le() {
    const t = u();
    v({
      iconSrc: i("hof"),
      title: FL_I18N.L("BASKETBALL_HALL_OF_FAME"),
      surprise: !0,
      sound: "bb-hof",
      lead: `${FL_I18N.L("BASKETBALL_YOU_HAVE_BEEN_INDUCTED_INTO", { E: e })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      rows: [
        [FL_I18N.L("BASKETBALL_SEASONS"), t.seasons.length],
        [FL_I18N.L("BASKETBALL_CHAMPIONSHIPS_2"), t.champs],
        [FL_I18N.L("WAR_AND_AWARDS"), t.awards.length],
      ],
      buttons: [
        [
          FL_I18N.L("BASKETBALL_ATTEND_THE_CEREMONY"),
          () => {
            state.stats.Happiness = clamp(state.stats.Happiness + 10);
            const t = state.art;
            t && t.fameOn && (t.fame = clamp(t.fame + 5)),
              renderStats(),
              say(FL_I18N.L("BASKETBALL_I_ATTENDED_MY_INDUCTION_INTO", { E: e })),
              S(FL_I18N.L("MUSICIAN_LEGEND"), FL_I18N.L("BASKETBALL_YOU_GAVE_A_TEARFUL_SPEECH"));
          },
        ],
        [
          FL_I18N.L("BASKETBALL_SKIP_THE_CEREMONY"),
          () => {
            say(FL_I18N.L("BASKETBALL_I_SKIPPED_MY_HALL_OF", { E: e })),
              S(FL_I18N.L("BASKETBALL_NO_SHOW"), FL_I18N.L("BASKETBALL_YOU_SKIPPED_YOUR_HALL_OF"));
          },
        ],
      ],
    });
  }
  ageBtnEl.addEventListener("click", () => {
    if (state.dead) return;
    const e = u();
    if (!e) return;
    if (
      (b().teams.forEach((e) => (e.str = Math.max(30, Math.min(98, e.str + rint(-6, 6))))),
      null != e.retired &&
        !e.hof &&
        state.age - e.retired >= 3 &&
        (e.greatness >= 75 || e.champs >= 2 || e.awards.some((e) => "Most Valuable Player" === e[0])) &&
        chance(0.5) &&
        ((e.hof = !0), queuePopup(le)),
      d())
    ) {
      if (e.banUntil && e.banUntil > state.age)
        return (
          (state.job.pay = 0), se(null), void say(FL_I18N.L("BASKETBALL_I_SAT_OUT_THE_SEASON"))
        );
      e.banUntil && e.banUntil <= state.age && ((e.banUntil = 0), (state.job.pay = e.salary)),
        state.age > 30 &&
          (o.forEach((t) => (e.skills[t] = clamp(e.skills[t] - rint(0, state.age > 34 ? 4 : 2)))),
          (e.fitness = clamp(e.fitness - rint(1, state.age > 34 ? 6 : 3)))),
        (e.stress = clamp((e.stress ?? 30) + ((e.hours ?? 30) - 30) / 2 + rint(-8, 4))),
        (e.missed = 0),
        (null != e.peds && state.age - e.peds <= 1 && chance(0.45)) || chance(0.05)
          ? queuePopup(re)
          : chance(0.6) &&
            queuePopup(() => {
              d() && pe[Be("ev", pe.length)]();
            }),
        (e.form = 0),
        chance(0.85) && queuePopup(() => Re()),
        chance(0.35) && queuePopup(() => Re()),
        queuePopup(oe);
    } else se(null);
  });
  const ce = (e) => {
      const t = u();
      t.respect = clamp(t.respect + e);
    },
    ue = (e) => {
      const t = state.art;
      t && t.fameOn && (t.fame = clamp(t.fame + e)), renderStats();
    },
    de = (e, t, a, s) =>
      v({ iconSrc: e, title: t, lead: `${a}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`, surprise: !0, buttons: s }),
    he = () => {
      let e = person(21, 34);
      for (let t = 0; t < 12 && e.g !== PG(); t++) e = person(21, 34);
      return (e.his = "f" === e.g ? "her" : "his"), e;
    },
    pe = [
      () => {
        const e = he();
        de(
          "emoji/1f624.png",
          FL_I18N.L("BASKETBALL_TRASH_TALK"),
          FL_I18N.L("BASKETBALL_A_PLAYER_ON_THE_OPPOSING", { FULL: e.full }),
          [
            [
              FL_I18N.L("BASKETBALL_TRASH_TALK_BACK"),
              () => {
                ce(-3),
                  say(FL_I18N.L("BASKETBALL_I_TRADED_TRASH_TALK_WITH", { FULL: e.full })),
                  S(FL_I18N.L("BASKETBALL_WAR_OF_WORDS"), FL_I18N.L("BASKETBALL_YOU_AND_WENT_BACK_AND", { FULL: e.full }));
              },
            ],
            [
              FL_I18N.L("MILEV_GREENBERETS_WALK_AWAY"),
              () => {
                ce(4),
                  say(FL_I18N.L("BASKETBALL_I_WALKED_AWAY_FROM_S", { FULL: e.full })),
                  S(FL_I18N.L("POLICE_EVENTS_BIGGER_PERSON"), FL_I18N.L("BASKETBALL_YOU_WALKED_AWAY_THE_FANS"));
              },
            ],
            [
              FL_I18N.L("BASKETBALL_BLOW_A_KISS"),
              () => {
                ce(1),
                  ue(1),
                  say(FL_I18N.L("BASKETBALL_I_BLEW_A_KISS", { FULL: e.full })),
                  S(FL_I18N.L("BASKETBALL_MWAH"), FL_I18N.L("BASKETBALL_YOU_BLEW_A_KISS_THE", { FULL: e.full }));
              },
            ],
            [
              FL_I18N.L("BASKETBALL_SHOVE", { HIM: e.him }),
              () => {
                if ((ce(-13), chance(0.4)))
                  return (
                    (u().missed += rint(2, 5)),
                    say(FL_I18N.L("BASKETBALL_I_SHOVED_AND_WAS_SUSPENDED", { FULL: e.full })),
                    S(FL_I18N.L("DEATH_AND_SUSPENDED"), FL_I18N.L("BASKETBALL_YOU_SHOVED_AND_THE_LEAGUE", { FULL: e.full }))
                  );
                say(FL_I18N.L("BASKETBALL_I_SHOVED_AND_WAS_EJECTED", { FULL: e.full })),
                  S(FL_I18N.L("BASKETBALL_EJECTED"), FL_I18N.L("BASKETBALL_YOU_SHOVED_AND_WERE_EJECTED", { FULL: e.full }));
              },
            ],
          ],
        );
      },
      () =>
        de("emoji/1f620.png", FL_I18N.L("BASKETBALL_COACH_CRITICISM"), FL_I18N.L("BASKETBALL_YOUR_COACH_ACCUSES_YOU_OF"), [
          [
            FL_I18N.L("FIGHT_EVENTS_APOLOGIZE"),
            () => {
              ce(5);
              const e = u();
              (e.skills.Defending = clamp(e.skills.Defending + rint(1, 3))),
                say(FL_I18N.L("BASKETBALL_I_APOLOGIZED_TO_MY_COACH")),
                S(FL_I18N.L("ROYALTY_AND_LESSON_LEARNED"), FL_I18N.L("BASKETBALL_YOU_APOLOGIZED_AND_SPENT_EXTRA"));
            },
          ],
          [
            FL_I18N.L("BASKETBALL_ARGUE_WITH_THE_COACH"),
            () => {
              ce(-9),
                say(FL_I18N.L("BASKETBALL_I_ARGUED_WITH_MY_COACH")),
                S(FL_I18N.L("BASKETBALL_LOCKER_ROOM_DRAMA"), FL_I18N.L("BASKETBALL_YOUR_SHOUTING_MATCH_WITH_THE"));
            },
          ],
          [
            FL_I18N.L("MILEV_GENERAL_IGNORE_IT"),
            () => {
              ce(-2), say(FL_I18N.L("BASKETBALL_I_IGNORED_MY_COACH_S"));
            },
          ],
        ]),
      () =>
        de(
          "emoji/1f92c.png",
          FL_I18N.L("BASKETBALL_COURTSIDE_HECKLER"),
          FL_I18N.L("BASKETBALL_A_FAN_SITTING_COURTSIDE_SCREAMS"),
          [
            [
              FL_I18N.L("KID_EVENTS_IGNORE_THEM"),
              () => {
                ce(3), say(FL_I18N.L("BASKETBALL_I_IGNORED_A_COURTSIDE_HECKLER"));
              },
            ],
            [
              FL_I18N.L("SOCIAL_ACCOUNTS_INSULT_THEM"),
              () => {
                ce(-9),
                  say(FL_I18N.L("BASKETBALL_I_INSULTED_A_HECKLER")),
                  S(FL_I18N.L("BASKETBALL_MIC_DROP"), FL_I18N.L("BASKETBALL_YOUR_COMEBACK_WENT_VIRAL_BUT"));
              },
            ],
            [
              FL_I18N.L("BASKETBALL_GESTURE_BACK"),
              () => {
                ce(-5),
                  (state.money = Math.max(0, state.money - 1e3 * rint(5, 25))),
                  renderStats(),
                  say(FL_I18N.L("BASKETBALL_I_MADE_A_RUDE_GESTURE")),
                  S(FL_I18N.L("BASKETBALL_FINED"), FL_I18N.L("BASKETBALL_THE_LEAGUE_FINED_YOU_FOR"));
              },
            ],
            [
              FL_I18N.L("BASKETBALL_ATTACK_THEM"),
              () => {
                if (
                  (ce(-28),
                  (u().missed += rint(5, 15)),
                  say(FL_I18N.L("BASKETBALL_I_WENT_INTO_THE_STANDS")),
                  "function" == typeof arrest && chance(0.35))
                )
                  return arrest("assault");
                S(FL_I18N.L("BASKETBALL_INTO_THE_STANDS"), FL_I18N.L("BASKETBALL_YOU_ATTACKED_A_FAN_THE"));
              },
            ],
          ],
        ),
      () =>
        de(i("pt"), FL_I18N.L("BASKETBALL_ANKLE_INJURY"), FL_I18N.L("BASKETBALL_YOU_LAND_AWKWARDLY_AFTER_A"), [
          [
            FL_I18N.L("BASKETBALL_REST_IT"),
            () => {
              (u().missed += rint(8, 15)),
                say(FL_I18N.L("BASKETBALL_I_RESTED_MY_INJURED_ANKLE")),
                S(FL_I18N.L("BASKETBALL_RESTING_UP"), FL_I18N.L("BASKETBALL_YOU_SAT_OUT_A_FEW"));
            },
          ],
          [
            FL_I18N.L("BASKETBALL_VISIT_THE_TEAM_PHYSICIAN"),
            () => {
              const e = u();
              (e.missed += rint(3, 8)),
                chance(0.15) && (e.injury = [FL_I18N.L("BASKETBALL_A_SPRAINED_ANKLE"), 0]),
                say(FL_I18N.L("BASKETBALL_I_HAD_THE_TEAM_PHYSICIAN")),
                S(FL_I18N.L("BASKETBALL_TAPED_UP"), FL_I18N.L("BASKETBALL_THE_TEAM_PHYSICIAN_PATCHED_YOU"));
            },
          ],
          [
            FL_I18N.L("BASKETBALL_PLAY_THROUGH_THE_PAIN"),
            () => {
              const e = u();
              if (chance(0.5))
                return (
                  ce(3),
                  say(FL_I18N.L("BASKETBALL_I_PLAYED_THROUGH_AN_ANKLE")),
                  S(FL_I18N.L("BASKETBALL_TOUGH_AS_NAILS"), FL_I18N.L("BASKETBALL_YOU_PLAYED_THROUGH_THE_PAIN_2"))
                );
              (e.injury = [FL_I18N.L("BASKETBALL_A_TORN_LIGAMENT_IN_THE"), 1]),
                (e.missed += rint(20, 40)),
                (e.fitness = clamp(e.fitness - rint(5, 12))),
                say(FL_I18N.L("BASKETBALL_I_PLAYED_THROUGH_AN_ANKLE_2")),
                S(
                  FL_I18N.L("CRIME_AND_BAD_IDEA"),
                  FL_I18N.L("BASKETBALL_PLAYING_ON_IT_TURNED_A"),
                );
            },
          ],
        ]),
      () =>
        de(
          "emoji/1f3a4.png",
          FL_I18N.L("BASKETBALL_POSTGAME_INTERVIEW"),
          FL_I18N.L("BASKETBALL_A_REPORTER_ASKS_WHETHER_YOUR"),
          [
            [
              FL_I18N.L("BASKETBALL_PRAISE_MY_TEAMMATES"),
              () => {
                ce(5), say(FL_I18N.L("BASKETBALL_I_PRAISED_MY_TEAMMATES_IN"));
              },
            ],
            [
              FL_I18N.L("BASKETBALL_BOAST_ABOUT_MYSELF"),
              () => {
                ce(-6),
                  ue(2),
                  say(FL_I18N.L("BASKETBALL_I_BOASTED_ABOUT_MYSELF_IN")),
                  S(FL_I18N.L("BASKETBALL_BIG_TALK"), FL_I18N.L("BASKETBALL_YOUR_BOASTING_IS_THE_TOP"));
              },
            ],
            [
              FL_I18N.L("CHURCH_DECLINE_TO_COMMENT"),
              () => {
                ce(-1), say(FL_I18N.L("BASKETBALL_I_DECLINED_TO_COMMENT_IN"));
              },
            ],
          ],
        ),
      () => {
        const e = person(7, 12);
        de(
          "emoji/270d-fe0f.png",
          FL_I18N.L("BASKETBALL_AUTOGRAPH_SEEKER"),
          FL_I18N.L("BASKETBALL_A_YOUNG_FAN_NAMED_APPROACHES", { FIRST: e.first }),
          [
            [
              FL_I18N.L("MILEV_GENERAL_SIGN_IT"),
              () => {
                ce(5), say(FL_I18N.L("BASKETBALL_I_SIGNED_AN_AUTOGRAPH_FOR", { FIRST: e.first }));
              },
            ],
            [
              FL_I18N.L("BASKETBALL_TAKE_A_PHOTO_WITH_THEM"),
              () => {
                ce(7),
                  ue(1),
                  say(FL_I18N.L("BASKETBALL_I_TOOK_A_PHOTO_WITH", { FIRST: e.first })),
                  S(FL_I18N.L("BASKETBALL_FAN_FAVORITE"), FL_I18N.L("BASKETBALL_WILL_NEVER_FORGET_IT", { FIRST: e.first }));
              },
            ],
            [
              FL_I18N.L("MILEV_GREENBERETS_WALK_AWAY"),
              () => {
                ce(-5),
                  say(FL_I18N.L("BASKETBALL_I_WALKED_AWAY_FROM_A")),
                  S(FL_I18N.L("CRIME_FAMILY_COLD"), FL_I18N.L("BASKETBALL_A_VIDEO_OF_YOU_WALKING"));
              },
            ],
          ],
        );
      },
      () => {
        const e = he();
        de(
          i("peds"),
          FL_I18N.L("BASKETBALL_TEAMMATE_DOPING"),
          FL_I18N.L("BASKETBALL_YOU_CAUGHT_YOUR_TEAMMATE_USING", { FULL: e.full }),
          [
            [
              FL_I18N.L("BASKETBALL_CONFRONT", { HIM: e.him }),
              () => {
                ce(2),
                  say(FL_I18N.L("BASKETBALL_I_CONFRONTED_MY_TEAMMATE_ABOUT", { FULL: e.full })),
                  S(FL_I18N.L("MAFIA_HEART_TO_HEART"), FL_I18N.L("BASKETBALL_PROMISED_TO_STOP", { FULL: e.full }));
              },
            ],
            [
              FL_I18N.L("BASKETBALL_REPORT", { HIM: e.him }),
              () => {
                ce(chance(0.5) ? 4 : -4),
                  say(FL_I18N.L("BASKETBALL_I_REPORTED_MY_TEAMMATE_FOR", { FULL: e.full })),
                  S(FL_I18N.L("BASKETBALL_WHISTLEBLOWER"), FL_I18N.L("BASKETBALL_WAS_SUSPENDED_SOME_TEAMMATES_THINK", { FULL: e.full }));
              },
            ],
            [
              FL_I18N.L("BASKETBALL_ASK_TO_SHARE"),
              () => {
                const t = u();
                (t.peds = state.age),
                  o.forEach((e) => (t.skills[e] = clamp(t.skills[e] + rint(0, 3)))),
                  (t.fitness = clamp(t.fitness + 5)),
                  say(FL_I18N.L("BASKETBALL_I_ASKED_MY_TEAMMATE_TO", { FULL: e.full, HIS: e.his })),
                  S(FL_I18N.L("BASKETBALL_PARTNERS_IN_CRIME"), FL_I18N.L("BASKETBALL_GAVE_YOU_SOME_HOPEFULLY_NOBODY", { FULL: e.full }));
              },
            ],
            [
              FL_I18N.L("MILEV_GENERAL_IGNORE_IT"),
              () => {
                say(FL_I18N.L("BASKETBALL_I_IGNORED_MY_TEAMMATE_DOPING", { FULL: e.full }));
              },
            ],
          ],
        );
      },
      () => {
        const e = he();
        de(
          "emoji/1f37a.png",
          FL_I18N.L("MILEV_DELTA_TEAMMATE_S_DRINKING"),
          FL_I18N.L("BASKETBALL_YOUR_TEAMMATE_HAS_BEEN_SHOWING", { FULL: e.full }),
          [
            [
              FL_I18N.L("BASKETBALL_TALK_TO", { HIM: e.him }),
              () => {
                ce(3),
                  say(FL_I18N.L("BASKETBALL_I_TALKED_TO_MY_TEAMMATE", { FULL: e.full, HIS: e.his })),
                  S(FL_I18N.L("BASKETBALL_GOOD_TEAMMATE"), FL_I18N.L("BASKETBALL_AGREED_TO_GET_HELP", { FULL: e.full }));
              },
            ],
            [
              FL_I18N.L("BASKETBALL_TELL_THE_COACH"),
              () => {
                ce(1), say(FL_I18N.L("BASKETBALL_I_TOLD_THE_COACH_ABOUT", { FULL: e.full }));
              },
            ],
            [
              FL_I18N.L("MILEV_GENERAL_IGNORE_IT"),
              () => {
                say(FL_I18N.L("BASKETBALL_I_IGNORED_MY_TEAMMATE_S"));
              },
            ],
            [
              FL_I18N.L("BASKETBALL_JOIN", { HIM: e.him }),
              () => {
                ce(-4),
                  (u().fitness = clamp(u().fitness - rint(3, 8))),
                  (state.stats.Happiness = clamp(state.stats.Happiness + 4)),
                  renderStats(),
                  say(FL_I18N.L("BASKETBALL_I_WENT_DRINKING_WITH_MY", { FULL: e.full })),
                  S(FL_I18N.L("BASKETBALL_HUNGOVER"), FL_I18N.L("BASKETBALL_YOU_SHOWED_UP_TO_THE"));
              },
            ],
          ],
        );
      },
      () => {
        const e = he();
        de(
          "emoji/1f389.png",
          FL_I18N.L("BASKETBALL_TEAM_PARTY"),
          FL_I18N.L("BASKETBALL_YOUR_TEAMMATE_IS_THROWING_A", { FULL: e.full, HIS: e.his }),
          [
            [
              FL_I18N.L("SALON_SURGERY_GO_TO_THE_PARTY"),
              () => {
                if (
                  ((state.stats.Happiness = clamp(state.stats.Happiness + rint(3, 7))),
                  renderStats(),
                  chance(0.25))
                )
                  return (
                    ce(-4),
                    say(FL_I18N.L("BASKETBALL_I_WENT_TO_S_PARTY", { FULL: e.full })),
                    S(FL_I18N.L("ARTTHEFT_CAUGHT_ON_CAMERA"), FL_I18N.L("BASKETBALL_EMBARRASSING_PICTURES_OF_YOU_FROM"))
                  );
                ce(2),
                  say(FL_I18N.L("BASKETBALL_I_WENT_TO_MY_TEAMMATE", { FULL: e.full })),
                  S(FL_I18N.L("BASKETBALL_TEAM_BONDING"), FL_I18N.L("BASKETBALL_YOU_HAD_A_GREAT_TIME"));
              },
            ],
            [
              FL_I18N.L("MILEV_GREENBERETS_DECLINE"),
              () => {
                ce(1), say(FL_I18N.L("BASKETBALL_I_SKIPPED_MY_TEAMMATE_S", { FULL: e.full }));
              },
            ],
          ],
        );
      },
      () => me(),
      () => {
        const e = u(),
          t = pickR(b().teams.filter((t) => t.i !== e.team));
        v({
          iconSrc: l(t.i),
          title: t.name,
          surprise: !0,
          lead: `${FL_I18N.L("BASKETBALL_THE_ARE_INTERESTED_IN_SIGNING", { NAME: t.name })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
          bars: [[FL_I18N.L("BASKETBALL_TEAM_STRENGTH"), t.str]],
          buttons: [
            [FL_I18N.L("BASKETBALL_HEAR_THEM_OUT"), () => F(t, "vet")],
            [
              FL_I18N.L("MILEV_GREENBERETS_DECLINE"),
              () => {
                say(FL_I18N.L("BASKETBALL_I_TURNED_DOWN_INTEREST_FROM", { NAME: t.name }));
              },
            ],
          ],
        });
      },
      () => {
        const e = u();
        de(i("trade"), FL_I18N.L("ACTING_AGENT"), FL_I18N.L("BASKETBALL_YOUR_AGENT_THINKS_YOU_SHOULD"), [
          [
            FL_I18N.L("BASKETBALL_REQUEST_A_TRADE"),
            () => {
              (e.tradeAt = -1), K.trade();
            },
          ],
          [
            FL_I18N.L("BASKETBALL_STAY_WITH_MY_TEAM"),
            () => {
              ce(2), say(FL_I18N.L("BASKETBALL_I_STAYED_LOYAL_TO_MY"));
            },
          ],
        ]);
      },
    ];
  function me() {
    const e = u();
    if (!d()) return;
    const t =
      5e4 * Math.round(Math.max(25e4, Math.min(5e6, (e.salary || 1e6) * (0.3 + 0.9 * Math.random()))) / 5e4);
    v({
      iconSrc: "emoji/1f4b0.png",
      title: FL_I18N.L("BASKETBALL_MATCH_FIXING"),
      surprise: !0,
      lead: `${FL_I18N.L("BASKETBALL_A_SUSPICIOUS_MAN_CLAIMING_TO")}<br><br>${FL_I18N.L("BASKETBALL_HE_IS_OFFERING_YOU_TO", { H: h(t) })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      buttons: [
        [
          FL_I18N.L("BASKETBALL_ACCEPT_THE", { H: h(t) }),
          () => {
            (state.money += t),
              renderStats(),
              (e.bribes = (e.bribes || 0) + 1),
              (e.thrown = (e.thrown || 0) + 1),
              (e.greatness = clamp(e.greatness - 2)),
              say(FL_I18N.L("BASKETBALL_I_ACCEPTED_FROM_AN_ORGANIZED", { H: h(t) }));
            const a = chance(Math.min(0.85, 0.35 + 0.12 * (e.bribes - 1) + 0.08 * (e.suspicion || 0)));
            notice(
              FL_I18N.L("BASKETBALL_POINT_SHAVING"),
              FL_I18N.L("BASKETBALL_YOU_POCKETED_AND_MISSED_EVERY", { H: h(t) }),
              a ? () => setTimeout(() => fe(t), 250) : null,
              !0,
            );
          },
        ],
        [
          FL_I18N.L("BASKETBALL_DECLINE_THE_OFFER"),
          () => {
            say(FL_I18N.L("BASKETBALL_I_TURNED_DOWN_A_BRIBE")),
              S(
                FL_I18N.L("ACCOUNT_SECURITY_NOT_FOR_SALE"),
                FL_I18N.L("BASKETBALL_YOU_TOLD_THE_MAN_YOU"),
              );
          },
        ],
        [FL_I18N.L("BASKETBALL_DECLINE_AND_REPORT_TO_THE"), () => ye(t)],
      ],
    });
  }
  function ye(e) {
    const t = u(),
      a = Math.random();
    return (
      say(FL_I18N.L("BASKETBALL_I_REPORTED_AN_ATTEMPT_TO", { H: h(e) })),
      a < 0.45
        ? (ce(10),
          S(
            FL_I18N.L("WAR_AND_REPORTED"),
            FL_I18N.L("BASKETBALL_YOU_REPORTED_THE_SUSPICIOUS_MAN"),
          ))
        : a < 0.9
          ? ((state.stats.Health = clamp(state.stats.Health - 35)),
            (state.stats.Happiness = clamp(state.stats.Happiness - 12)),
            (t.injury ||= [FL_I18N.L("BASKETBALL_BROKEN_RIBS"), 1]),
            (t.missed = (t.missed || 0) + rint(6, 18)),
            renderStats(),
            say(FL_I18N.L("BASKETBALL_MEMBERS_OF_THE_CRIME_SYNDICATE")),
            S(
              FL_I18N.L("BASKETBALL_RETALIATION"),
              FL_I18N.L("BASKETBALL_AFTER_LEAVING_BASKETBALL_PRACTICE_YOU"),
            ))
          : state.stats.Health >= 70 && chance(0.3)
            ? ((state.stats.Health = clamp(state.stats.Health - 60)),
              (t.injury = [FL_I18N.L("DANGER_EVENTS_A_GUNSHOT_WOUND"), 1]),
              (t.missed = (t.missed || 0) + rint(30, 60)),
              renderStats(),
              say(FL_I18N.L("BASKETBALL_A_MEMBER_OF_THE_CRIME")),
              S(
                FL_I18N.L("BASKETBALL_SHOT"),
                FL_I18N.L("BASKETBALL_A_MEMBER_OF_THE_CRIMINAL"),
              ))
            : (say(FL_I18N.L("BASKETBALL_A_MEMBER_OF_THE_CRIME_2")),
              void notice(
                FL_I18N.L("BASKETBALL_SHOT"),
                FL_I18N.L("BASKETBALL_A_MEMBER_OF_THE_CRIMINAL_2"),
                () => die(FL_I18N.L("BASKETBALL_GUNSHOT_WOUNDS")),
                !0,
              ))
    );
  }
  function fe(e) {
    const t = u().bribes || 1,
      a = chance(0.25 + 0.15 * t) ? FL_I18N.L("BASKETBALL_OVERWHELMING") : chance(0.5) ? FL_I18N.L("WEB_AND_STRONG") : FL_I18N.L("BASKETBALL_CIRCUMSTANTIAL");
    v({
      iconSrc: "emoji/1f6a8.png",
      title: FL_I18N.L("BASKETBALL_MATCH_FIXING_INVESTIGATION"),
      lead: `${FL_I18N.L("BASKETBALL_LEAGUE_OFFICIALS_HAVE_DISCOVERED_SUSPICIOUS")}<br><br>${FL_I18N.L("BASKETBALL_INVESTIGATORS_BELIEVE_THAT_YOU_ACCEPTED")}`,
      rows: [
        [FL_I18N.L("MAFIA_EVIDENCE"), a],
        [FL_I18N.L("CRIME_AND_BRIBE_ACCEPTED"), h(e)],
        ...(t > 1 ? [[FL_I18N.L("BASKETBALL_BRIBES_ON_RECORD"), t]] : []),
        [FL_I18N.L("MILEV_RANGERS_INVESTIGATION"), FL_I18N.L("BASKETBALL_ACTIVE")],
      ],
      buttons: [[FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE"), () => ge(a, e)]],
    });
  }
  function ge(e, a) {
    const s = u(),
      o = w(s.team),
      n = { Overwhelming: 2, Strong: 1, Circumstantial: 0 }[e],
      r = Math.random() + 0.18 * n + 0.1 * ((s.bribes || 1) - 1);
    if (r < 0.35)
      return (
        (s.suspicion = (s.suspicion || 0) + 1),
        ce(-3),
        say(FL_I18N.L("BASKETBALL_THE_LEAGUE_DROPPED_ITS_MATCH")),
        S(
          FL_I18N.L("TIMBER_METALS_CASE_CLOSED"),
          FL_I18N.L("BASKETBALL_THE_LEAGUE_DROPPED_ITS_INVESTIGATION"),
          chance(0.3) ? () => be(!0) : null,
        )
      );
    if (r < 0.7) {
      const e = rint(2, 5);
      return (
        (s.banUntil = state.age + e),
        (s.missed = ae),
        (s.respect = clamp(s.respect - 20)),
        (s.greatness = clamp(s.greatness - 10)),
        (state.job.pay = 0),
        ue(-5),
        say(FL_I18N.L("BASKETBALL_I_WAS_SUSPENDED_FROM_THE", { T: t, E: e })),
        S(FL_I18N.L("DEATH_AND_SUSPENDED"), FL_I18N.L("BASKETBALL_THE_HAS_SUSPENDED_YOU_FOR_2", { T: t, E: e }), () => be())
      );
    }
    (s.banned = !0),
      (s.free = !1),
      (s.respect = clamp(s.respect - 30)),
      (s.greatness = clamp(s.greatness - 20)),
      ue(-8),
      say(FL_I18N.L("BASKETBALL_THE_TERMINATED_MY_CONTRACT_AND", { NAME: o.name, T: t })),
      G(),
      screen.classList.remove("open");
    const i = r >= 0.95 || ("Overwhelming" === e && chance(0.5));
    S(
      FL_I18N.L("BASKETBALL_BANNED_FOR_LIFE"),
      FL_I18N.L("BASKETBALL_THE_TERMINATED_YOUR_CONTRACT_AND", { NAME: o.name, T: t }),
      () => {
        if (i)
          return (
            say(FL_I18N.L("BASKETBALL_PROSECUTORS_CHARGED_ME_WITH_MATCH")),
            notice(
              FL_I18N.L("ARTTHEFT_CRIMINAL_CHARGES"),
              FL_I18N.L("BASKETBALL_PROSECUTORS_HAVE_CHARGED_YOU_WITH"),
              () => arrest(FL_I18N.L("BASKETBALL_MATCH_FIXING_2")),
              !0,
            )
          );
        be();
      },
    );
  }
  function be(e) {
    const t = u();
    v({
      iconSrc: "emoji/1f92c.png",
      title: FL_I18N.L("ROYALTY_AND_PUBLIC_OUTRAGE"),
      surprise: !0,
      lead: e
        ? `${FL_I18N.L("BASKETBALL_RUMORS_THAT_YOU_TOOK_A")}<br><br>${FL_I18N.L("BASKETBALL_HOW_WILL_YOU_RESPOND_TO")}`
        : `${FL_I18N.L("BASKETBALL_BASKETBALL_FANS_ACROSS_THE_COUNTRY")}<br><br>${FL_I18N.L("BASKETBALL_SPORTS_ANALYSTS_ARE_CALLING_FOR")}<br><br>${FL_I18N.L("BASKETBALL_HOW_WILL_YOU_RESPOND_TO")}`,
      buttons: [
        [
          FL_I18N.L("BASKETBALL_APOLOGIZE_TO_THE_PUBLIC"),
          () => {
            if (chance(0.7))
              return (
                ce(8),
                ue(-3),
                say(FL_I18N.L("BASKETBALL_I_PUBLICLY_APOLOGIZED_FOR_THE")),
                S(FL_I18N.L("ROYALTY_AND_APOLOGY_ACCEPTED"), FL_I18N.L("BASKETBALL_SOME_FANS_APPRECIATED_YOUR_APOLOGY"))
              );
            ce(2),
              ue(-3),
              say(FL_I18N.L("BASKETBALL_I_PUBLICLY_APOLOGIZED_FOR_THE_2")),
              S(FL_I18N.L("ROYALTY_AND_TOO_LITTLE_TOO_LATE"), FL_I18N.L("BASKETBALL_MOST_FANS_DIDN_T_BUY"));
          },
        ],
        [
          FL_I18N.L("ROYALTY_AND_DENOUNCE_THE_CRITICISM"),
          () => {
            if (
              (ce(-15),
              ue(2),
              say(FL_I18N.L("BASKETBALL_I_PUBLICLY_DENOUNCED_THE_PEOPLE")),
              !chance(0.6))
            )
              return S(FL_I18N.L("BASKETBALL_DEFIANT"), FL_I18N.L("BASKETBALL_YOU_PUBLICLY_DENOUNCED_YOUR_CRITICS"));
            S(FL_I18N.L("BASKETBALL_DEFIANT"), FL_I18N.L("BASKETBALL_YOU_PUBLICLY_DENOUNCED_YOUR_CRITICS"), () =>
              v({
                iconSrc: "emoji/1f621.png",
                title: FL_I18N.L("BASKETBALL_MORE_BACKLASH"),
                lead: `${FL_I18N.L("BASKETBALL_YOUR_DECISION_TO_PUBLICLY_CRITICIZE")}<br><br>${FL_I18N.L("BASKETBALL_SEVERAL_SPONSORS_HAVE_CUT_TIES")}`,
                buttons: [
                  [
                    "OK",
                    () => {
                      ce(-12),
                        (state.stats.Happiness = clamp(state.stats.Happiness - 8)),
                        renderStats(),
                        say(FL_I18N.L("BASKETBALL_SPONSORS_DROPPED_ME_AFTER_I"));
                    },
                    "green",
                  ],
                ],
              }),
            );
          },
        ],
        [
          FL_I18N.L("LIFE_AND_REMAIN_SILENT"),
          () => {
            ce(-4),
              (t.scandal = state.age),
              say(FL_I18N.L("BASKETBALL_I_STAYED_SILENT_ABOUT_THE")),
              S(FL_I18N.L("MILEV_PARARESCUE_NO_COMMENT"), FL_I18N.L("BASKETBALL_YOU_REFUSED_TO_COMMENT_THE"));
          },
        ],
      ],
    });
  }
  ageBtnEl.addEventListener("click", () => {
    const e = u();
    e &&
      !state.dead &&
      e.scandal === state.age - 1 &&
      chance(0.5) &&
      ((e.scandal = null), queuePopup(() => be()));
  });
  const we = [
      FL_I18N.L("BASKETBALL_A_SPORTS_MEMORABILIA_COLLECTOR"),
      FL_I18N.L("BASKETBALL_A_WEALTHY_SUPERFAN"),
      FL_I18N.L("BASKETBALL_AN_AUCTION_HOUSE"),
      FL_I18N.L("BASKETBALL_A_SPORTS_MUSEUM"),
      FL_I18N.L("BASKETBALL_A_HEDGE_FUND_MANAGER_WHO"),
      FL_I18N.L("BASKETBALL_A_RIVAL_TEAM_S_OWNER"),
    ],
    ke = () => (u().ringList ||= []),
    $e = (e) =>
      100 *
      Math.round(
        (e.base *
          (1 + 0.04 * Math.max(0, state.age - e.age)) *
          (u().hof ? 2 : 1) *
          (1 + (state.art && state.art.fameOn ? state.art.fame : 0) / 200)) /
          100,
      );
  function ve(e) {
    const a = u(),
      s = {
        y: m(),
        ti: e.i,
        team: e.name,
        age: state.age,
        no: a.champs,
        base: 15e3 + 2500 * a.greatness + (1 === a.champs ? 2e4 : 0) + 1e3 * rint(0, 10),
      };
    v({
      iconSrc: c(e.i),
      title: FL_I18N.L("BASKETBALL_CHAMPIONSHIP_RING"),
      surprise: !0,
      lead: `${FL_I18N.L("BASKETBALL_THE_ARE_PRESENTING_EACH_PLAYER", { NAME: e.name, T: t })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      rows: [
        [FL_I18N.L("WAR_AND_TEAM"), e.name],
        [FL_I18N.L("ACTING_SEASON"), s.y],
        [FL_I18N.L("BASKETBALL_CHAMPIONSHIP"), p(s.no)],
        [FL_I18N.L("WAR_AND_ESTIMATED_VALUE"), usd($e(s))],
      ],
      buttons: [
        [
          FL_I18N.L("BASKETBALL_ACCEPT_THE_RING"),
          () => {
            ke().push(s),
              say(FL_I18N.L("BASKETBALL_I_RECEIVED_MY_CHAMPIONSHIP_RING", { P: p(s.no), NAME: e.name })),
              S(FL_I18N.L("BASKETBALL_BLING"), FL_I18N.L("BASKETBALL_YOU_SLIPPED_YOUR_CHAMPIONSHIP_RING", { Y: s.y }));
          },
        ],
        [
          FL_I18N.L("BASKETBALL_REFUSE_THE_RING"),
          () => {
            ce(-3),
              say(FL_I18N.L("BASKETBALL_I_REFUSED_MY_CHAMPIONSHIP_RING", { NAME: e.name })),
              S(FL_I18N.L("KID_EVENTS_NO_THANKS"), FL_I18N.L("BASKETBALL_YOU_REFUSED_YOUR_CHAMPIONSHIP_RING"));
          },
        ],
        [
          FL_I18N.L("BASKETBALL_PAWN_IT_RIGHT_AWAY"),
          () => {
            const e = 100 * Math.round(($e(s) * (0.3 + 0.15 * Math.random())) / 100);
            (state.money += e),
              ce(-5),
              renderStats(),
              say(FL_I18N.L("BASKETBALL_I_PAWNED_MY_CHAMPIONSHIP_RING", { Y: s.y, USD: usd(e) })),
              S(FL_I18N.L("WAR_AND_PAWNED"), FL_I18N.L("BASKETBALL_YOU_PAWNED_YOUR_CHAMPIONSHIP_RING", { USD: usd(e) }));
          },
        ],
      ],
    });
  }
  function Se(a) {
    const s = ke()[a];
    s &&
      v({
        iconSrc: c(s.ti),
        title: FL_I18N.L("BASKETBALL_CHAMPIONSHIP_RING"),
        close: !0,
        tight: !0,
        lead: FL_I18N.L("BASKETBALL_YOUR_CHAMPIONSHIP_RING_FROM_THE", { Y: s.y, T: t, TEAM: s.team }),
        rows: [
          [FL_I18N.L("WAR_AND_TEAM"), s.team],
          [FL_I18N.L("ACTING_SEASON"), s.y],
          [FL_I18N.L("BASKETBALL_CHAMPIONSHIP"), FL_I18N.L("BASKETBALL_YOUR", { P: p(Math.max(1, s.no)) })],
          [FL_I18N.L("WAR_AND_ESTIMATED_VALUE"), usd($e(s))],
        ],
        buttons: [
          [FL_I18N.L("ACTING_SELL_IT_TO_A_COLLECTOR"), () => setTimeout(() => Ye(a), 60)],
          [
            FL_I18N.L("WAR_AND_PAWN_IT"),
            () =>
              iosConfirm(FL_I18N.L("JOBS_AND_CONFIRM"), FL_I18N.L("BASKETBALL_ARE_YOU_SURE_YOU_WANT_4", { Y: s.y }), () => {
                const e = 100 * Math.round(($e(s) * (0.3 + 0.15 * Math.random())) / 100);
                ke().splice(a, 1),
                  (state.money += e),
                  ce(-3),
                  renderStats(),
                  say(FL_I18N.L("BASKETBALL_I_PAWNED_MY_CHAMPIONSHIP_RING", { Y: s.y, USD: usd(e) })),
                  S(FL_I18N.L("WAR_AND_PAWNED"), FL_I18N.L("BASKETBALL_THE_PAWN_SHOP_GAVE_YOU", { USD: usd(e) }), () =>
                    window.openAssets(),
                  );
              }),
          ],
          [
            FL_I18N.L("BASKETBALL_DONATE_IT_TO_THE_HALL"),
            () =>
              iosConfirm(
                FL_I18N.L("JOBS_AND_CONFIRM"),
                FL_I18N.L("BASKETBALL_ARE_YOU_SURE_YOU_WANT_5", { Y: s.y, E: e }),
                () => {
                  ke().splice(a, 1),
                    ce(5),
                    ue(1),
                    say(FL_I18N.L("BASKETBALL_I_DONATED_MY_CHAMPIONSHIP_RING", { Y: s.y, E: e })),
                    S(
                      FL_I18N.L("RELATIONSHIPS_AND_GENEROUS"),
                      FL_I18N.L("BASKETBALL_YOUR_CHAMPIONSHIP_RING_IS_NOW", { Y: s.y, E: e }),
                      () => window.openAssets(),
                    );
                },
              ),
          ],
          [
            FL_I18N.L("ACTING_WEAR_IT"),
            () => {
              (state.stats.Happiness = clamp(state.stats.Happiness + 2)),
                renderStats(),
                say(FL_I18N.L("BASKETBALL_I_WORE_MY_CHAMPIONSHIP_RING", { Y: s.y })),
                S(FL_I18N.L("BASKETBALL_FLEX"), FL_I18N.L("BASKETBALL_YOU_WORE_YOUR_CHAMPIONSHIP_RING"));
            },
          ],
        ],
      });
  }
  function Ye(e) {
    const t = ke()[e];
    if (!t) return;
    const a = $e(t),
      s = [0.7, 0.8, 0.9, 1, 1.1, 1.25, 1.5, 2],
      o = s.map((e) => 100 * Math.round((a * e) / 100));
    v({
      iconSrc: c(t.ti),
      title: FL_I18N.L("BASKETBALL_SELL_RING"),
      close: !0,
      lead: FL_I18N.L("BASKETBALL_TRY_TO_SELL_YOUR_CHAMPIONSHIP", { Y: t.y }),
      rows: [[FL_I18N.L("WAR_AND_ESTIMATED_VALUE"), usd(a)]],
      select: [FL_I18N.L("BASKETBALL_PICK_YOUR_ASKING_PRICE"), o.map((e, t) => `${usd(e)}${1 === s[t] ? " (value)" : ""}`)],
      buttons: [
        [
          FL_I18N.L("HEALTH_AND_PUT_IT_UP_FOR_AUCTION"),
          (a) => {
            const n = s[a],
              r = pickR(we);
            if (!chance(Math.max(0.08, Math.min(0.95, 1.15 - 0.45 * n))))
              return (
                say(FL_I18N.L("BASKETBALL_NOBODY_BID_ON_MY_CHAMPIONSHIP", { USD: usd(o[a]) })),
                S(FL_I18N.L("JOBS_AND_NO_TAKERS"), FL_I18N.L("BASKETBALL_NOBODY_BID_ON_YOUR_CHAMPIONSHIP", { USD: usd(o[a]) }))
              );
            ke().splice(e, 1),
              (state.money += o[a]),
              ce(-2),
              renderStats(),
              say(FL_I18N.L("BASKETBALL_I_SOLD_MY_CHAMPIONSHIP_RING", { Y: t.y, R: r, USD: usd(o[a]) })),
              S(FL_I18N.L("ACCOUNT_SECURITY_SOLD"), FL_I18N.L("BASKETBALL_YOU_SOLD_YOUR_CHAMPIONSHIP_RING", { Y: t.y, R: r, USD: usd(o[a]) }), () =>
                window.openAssets(),
              );
          },
        ],
      ],
    });
  }
  const Te = window.openAssets;
  window.openAssets = function () {
    const e = Te.apply(this, arguments);
    if (!u() || !ke().length || !sList) return e;
    const t = [...sList.querySelectorAll(".sec")].find((e) => "Misc." === e.textContent),
      a =
        `<div class="sec">${FL_I18N.L("BASKETBALL_CHAMPIONSHIP_RINGS")}</div>` +
        ke()
          .map(
            (e, t) =>
              `<div class="row" data-ring="${t}"><img src="${c(e.ti)}"><div class="t"><b>${FL_I18N.L("BASKETBALL_CHAMPIONSHIP_RING_2", { Y: e.y })} <em>(${e.team})</em></b><span>${FL_I18N.L("BASKETBALL_VALUE", { USD: usd($e(e)) })}</span></div>${DOTS}</div>`,
          )
          .join("");
    return (
      t ? t.insertAdjacentHTML("beforebegin", a) : sList.insertAdjacentHTML("beforeend", a),
      sList.querySelectorAll("[data-ring]").forEach((e) => (e.onclick = () => Se(+e.dataset.ring))),
      e
    );
  };
  const Ie = () => (u().conf ??= 50),
    Ce = (e) => u().skills[e],
    Pe = () => (rint(15, 69) / 10).toFixed(1),
    je = () => pickR(b().teams.filter((e) => e.i !== u().team)).name,
    Me = [
      (e) => ({
        lead: FL_I18N.L("BASKETBALL_YOU_HAVE_THE_BALL_AT", { PE: Pe(), E: e }),
        opts: [
          [
            FL_I18N.L("BASKETBALL_GO_FOR_THE_DUNK"),
            FL_I18N.L("BASKETBALL_DRIBBLING"),
            -0.05,
            [FL_I18N.L("BASKETBALL_GAME_WINNER"), FL_I18N.L("BASKETBALL_YOU_SPLIT_THE_DEFENSE_AND")],
            [FL_I18N.L("BASKETBALL_STUFFED"), FL_I18N.L("BASKETBALL_YOU_WENT_FOR_THE_DUNK")],
            1,
          ],
          [
            FL_I18N.L("BASKETBALL_PASS_TO_AN_OPEN_PLAYER"),
            FL_I18N.L("BASKETBALL_PASSING"),
            0.05,
            [FL_I18N.L("BASKETBALL_ASSIST"), FL_I18N.L("BASKETBALL_YOU_FOUND_AN_OPEN_TEAMMATE")],
            [FL_I18N.L("BASKETBALL_TURNOVER"), FL_I18N.L("BASKETBALL_YOUR_PASS_WAS_PICKED_OFF")],
          ],
          [
            FL_I18N.L("BASKETBALL_RUN_A_PICK_AND_ROLL"),
            FL_I18N.L("BASKETBALL_PASSING"),
            0,
            [
              FL_I18N.L("BASKETBALL_PERFECT_EXECUTION"),
              FL_I18N.L("BASKETBALL_THE_PICK_AND_ROLL_WORKED"),
            ],
            [FL_I18N.L("BASKETBALL_BLOWN_UP"), FL_I18N.L("BASKETBALL_THE_DEFENSE_BLEW_UP_THE")],
          ],
          [
            FL_I18N.L("BASKETBALL_TRY_THE_ALLEY_OOP"),
            FL_I18N.L("BASKETBALL_TRICKS"),
            -0.1,
            ["Alley-Oop!", FL_I18N.L("BASKETBALL_YOU_LOBBED_IT_UP_AND")],
            [FL_I18N.L("BASKETBALL_OFF_THE_RIM"), FL_I18N.L("BASKETBALL_THE_ALLEY_OOP_LOB_SAILED")],
            1,
          ],
        ],
      }),
      (e) => ({
        lead: FL_I18N.L("BASKETBALL_YOU_HAVE_POSSESSION_OF_THE", { PE: Pe(), E: e }),
        opts: [
          [
            FL_I18N.L("BASKETBALL_FADEAWAY"),
            FL_I18N.L("BASKETBALL_SHOOTING"),
            -0.05,
            [FL_I18N.L("BASKETBALL_NOTHING_BUT_NET"), FL_I18N.L("BASKETBALL_YOUR_FADEAWAY_JUMPER_WAS_PURE")],
            [FL_I18N.L("BASKETBALL_SHORT"), FL_I18N.L("BASKETBALL_YOUR_FADEAWAY_CAME_UP_JUST")],
          ],
          [
            FL_I18N.L("BASKETBALL_DROP_STEP"),
            FL_I18N.L("BASKETBALL_REBOUNDING"),
            0,
            [FL_I18N.L("BASKETBALL_AND_ONE"), FL_I18N.L("BASKETBALL_YOU_DROPPED_STEP_SCORED_THE")],
            [FL_I18N.L("ACCOUNT_SECURITY_SWATTED"), FL_I18N.L("BASKETBALL_THE_DEFENDER_READ_YOUR_DROP")],
          ],
          [
            "Up-and-under",
            FL_I18N.L("BASKETBALL_TRICKS"),
            0,
            [FL_I18N.L("BASKETBALL_FOOLED_HIM"), FL_I18N.L("BASKETBALL_YOUR_UP_AND_UNDER_FOOLED")],
            [FL_I18N.L("BASKETBALL_TRAVELED"), FL_I18N.L("BASKETBALL_THE_REFEREE_CALLED_YOU_FOR")],
          ],
          [
            FL_I18N.L("BASKETBALL_QUICK_SPIN"),
            FL_I18N.L("BASKETBALL_DRIBBLING"),
            0.02,
            [FL_I18N.L("BASKETBALL_SPIN_TO_WIN"), FL_I18N.L("BASKETBALL_YOUR_QUICK_SPIN_LEFT_YOUR")],
            [FL_I18N.L("ARTTHEFT_CHARGE"), FL_I18N.L("BASKETBALL_YOU_SPUN_RIGHT_INTO_A")],
          ],
        ],
      }),
      (e) => ({
        lead: FL_I18N.L("BASKETBALL_YOUR_TEAM_IS_DOWN_ONE", { PE: Pe(), E: e }),
        opts: [
          [
            FL_I18N.L("BASKETBALL_SPIN_MOVE"),
            FL_I18N.L("BASKETBALL_DRIBBLING"),
            0.05,
            [FL_I18N.L("BASKETBALL_BUZZER_BEATER"), FL_I18N.L("BASKETBALL_YOUR_SPIN_MOVE_FROZE_THE")],
            [FL_I18N.L("SPIRITS_AND_LOST_IT"), FL_I18N.L("BASKETBALL_YOU_LOST_THE_HANDLE_ON")],
          ],
          [
            FL_I18N.L("BASKETBALL_PULL_UP_JUMPER"),
            FL_I18N.L("BASKETBALL_SHOOTING"),
            0,
            [FL_I18N.L("BASKETBALL_CLUTCH"), FL_I18N.L("BASKETBALL_YOU_PULLED_UP_AND_BURIED")],
            [FL_I18N.L("BASKETBALL_CLANK"), FL_I18N.L("BASKETBALL_YOUR_PULL_UP_JUMPER_CLANKED")],
          ],
          [
            FL_I18N.L("BASKETBALL_BEHIND_THE_BACK_DRIBBLE"),
            FL_I18N.L("BASKETBALL_TRICKS"),
            -0.08,
            [
              FL_I18N.L("BASKETBALL_ANKLES_BROKEN"),
              FL_I18N.L("BASKETBALL_YOUR_BEHIND_THE_BACK_DRIBBLE"),
            ],
            [FL_I18N.L("BASKETBALL_PICKED"), FL_I18N.L("BASKETBALL_THE_DEFENDER_PICKED_YOUR_POCKET")],
            1,
          ],
          [
            FL_I18N.L("BASKETBALL_KICK_IT_TO_A_TRAILING"),
            FL_I18N.L("BASKETBALL_PASSING"),
            0.02,
            [FL_I18N.L("BOOTCAMP_TEAM_PLAYER"), FL_I18N.L("BASKETBALL_YOUR_TRAILING_TEAMMATE_HIT_THE")],
            [FL_I18N.L("BASKETBALL_MISSED"), FL_I18N.L("BASKETBALL_YOUR_TEAMMATE_MISSED_THE_OPEN")],
          ],
        ],
      }),
      (e) => ({
        lead: FL_I18N.L("BASKETBALL_YOUR_TEAM_IS_UP_ONE", { PE: Pe(), E: e }),
        opts: [
          [
            FL_I18N.L("BASKETBALL_GO_FOR_THE_BLOCK"),
            FL_I18N.L("BASKETBALL_DEFENDING"),
            -0.05,
            [FL_I18N.L("CLIQUES_REJECTED"), FL_I18N.L("BASKETBALL_YOU_SENT_HIS_SHOT_INTO")],
            [FL_I18N.L("BASKETBALL_FOUL"), FL_I18N.L("BASKETBALL_YOU_FOULED_HIM_ON_THE")],
            1,
          ],
          [
            FL_I18N.L("BASKETBALL_TAKE_A_CHARGE"),
            FL_I18N.L("BASKETBALL_DEFENDING"),
            0,
            [FL_I18N.L("BASKETBALL_CHARGE"), FL_I18N.L("BASKETBALL_YOU_PLANTED_YOUR_FEET_AND")],
            [
              FL_I18N.L("BASKETBALL_BLOCKING_FOUL"),
              FL_I18N.L("BASKETBALL_THE_REFEREE_CALLED_A_BLOCKING"),
            ],
          ],
          [
            FL_I18N.L("BASKETBALL_PLAY_STRAIGHT_UP_DEFENSE"),
            FL_I18N.L("BASKETBALL_DEFENDING"),
            0.08,
            [FL_I18N.L("BASKETBALL_LOCKDOWN"), FL_I18N.L("BASKETBALL_YOU_STAYED_IN_FRONT_OF")],
            [FL_I18N.L("BASKETBALL_TOO_QUICK"), FL_I18N.L("BASKETBALL_HE_BLEW_PAST_YOU_FOR")],
          ],
          [
            FL_I18N.L("BASKETBALL_FOUL_HIM"),
            FL_I18N.L("BASKETBALL_REBOUNDING"),
            -0.02,
            [FL_I18N.L("BASKETBALL_BRICKED"), FL_I18N.L("BASKETBALL_YOU_FOULED_HIM_AND_HE")],
            [FL_I18N.L("BASKETBALL_ICE_COLD"), FL_I18N.L("BASKETBALL_YOU_FOULED_HIM_AND_HE_2")],
          ],
        ],
      }),
      (e) => ({
        lead: FL_I18N.L("BASKETBALL_THE_GAME_AGAINST_THE_IS", { E: e, PE: Pe() }),
        opts: [
          [
            FL_I18N.L("BASKETBALL_GO_FOR_THE_DUNK"),
            FL_I18N.L("BASKETBALL_DRIBBLING"),
            -0.1,
            [FL_I18N.L("BASKETBALL_POSTERIZED"), FL_I18N.L("BASKETBALL_YOU_ROSE_OVER_THE_DOUBLE")],
            [FL_I18N.L("BASKETBALL_TRAPPED"), FL_I18N.L("BASKETBALL_THE_DOUBLE_TEAM_TRAPPED_YOU")],
            1,
          ],
          [
            FL_I18N.L("BASKETBALL_PASS_TO_AN_OPEN_PLAYER"),
            FL_I18N.L("BASKETBALL_PASSING"),
            0.08,
            [FL_I18N.L("BASKETBALL_SMART_PLAY"), FL_I18N.L("BASKETBALL_YOU_FOUND_THE_OPEN_MAN")],
            [FL_I18N.L("BASKETBALL_OFF_TARGET"), FL_I18N.L("BASKETBALL_YOUR_PASS_SAILED_OUT_OF")],
          ],
          [
            FL_I18N.L("BASKETBALL_SHOOT_OVER_THEM"),
            FL_I18N.L("BASKETBALL_SHOOTING"),
            -0.05,
            [FL_I18N.L("BASKETBALL_SPLASH"), FL_I18N.L("BASKETBALL_YOU_ROSE_UP_OVER_BOTH")],
            [FL_I18N.L("BASKETBALL_AIRBALL"), FL_I18N.L("BASKETBALL_YOUR_CONTESTED_SHOT_WAS_AN")],
          ],
          [
            FL_I18N.L("BASKETBALL_SPLIT_THE_DOUBLE_TEAM"),
            FL_I18N.L("BASKETBALL_TRICKS"),
            -0.05,
            [FL_I18N.L("BASKETBALL_THROUGH_THE_GAP"), FL_I18N.L("BASKETBALL_YOU_SPLIT_THE_DOUBLE_TEAM")],
            [FL_I18N.L("BASKETBALL_STRIPPED"), FL_I18N.L("BASKETBALL_YOU_TRIED_TO_SPLIT_THE")],
            1,
          ],
        ],
      }),
      (e) => ({
        lead: FL_I18N.L("BASKETBALL_YOU_RE_AT_THE_FREE", { E: e }),
        opts: [
          [
            FL_I18N.L("BASKETBALL_TAKE_YOUR_TIME"),
            FL_I18N.L("BASKETBALL_SHOOTING"),
            0.08,
            [FL_I18N.L("BASKETBALL_ICE_IN_YOUR_VEINS"), FL_I18N.L("BASKETBALL_YOU_CALMLY_SANK_BOTH_FREE")],
            [FL_I18N.L("BASKETBALL_RIMMED_OUT"), FL_I18N.L("BASKETBALL_YOU_MADE_THE_FIRST_BUT")],
          ],
          [
            FL_I18N.L("BASKETBALL_SHOOT_THEM_QUICKLY"),
            FL_I18N.L("BASKETBALL_SHOOTING"),
            0,
            [FL_I18N.L("BASKETBALL_SWISH_SWISH"), FL_I18N.L("BASKETBALL_YOU_KNOCKED_DOWN_BOTH_FREE")],
            [FL_I18N.L("BASKETBALL_RUSHED"), FL_I18N.L("BASKETBALL_YOU_RUSHED_THE_SHOTS_AND")],
          ],
          [
            FL_I18N.L("BASKETBALL_TRY_A_TRICK_SHOT"),
            FL_I18N.L("BASKETBALL_TRICKS"),
            -0.25,
            [FL_I18N.L("MUSICIAN_LEGENDARY"), FL_I18N.L("BASKETBALL_YOU_HIT_BOTH_FREE_THROWS")],
            [FL_I18N.L("JOBS_CLOWN"), FL_I18N.L("BASKETBALL_YOU_MISSED_BOTH_TRICK_SHOT")],
            1,
          ],
        ],
      }),
    ],
    Le = {
      fastbreak: (e) => ({
        title: FL_I18N.L("BASKETBALL_FAST_BREAK"),
        lead: FL_I18N.L("BASKETBALL_YOU_RE_ON_A_FAST", { E: e }),
        opts: [
          [
            FL_I18N.L("BASKETBALL_DUNK_IT"),
            FL_I18N.L("BASKETBALL_DRIBBLING"),
            0.12,
            [FL_I18N.L("BASKETBALL_DUNK"), FL_I18N.L("BASKETBALL_YOU_THREW_DOWN_A_POWERFUL", { E: e })],
            [FL_I18N.L("BASKETBALL_BLOCKED"), FL_I18N.L("BASKETBALL_CHASED_YOU_DOWN_AND_BLOCKED", { E: e })],
          ],
          [
            FL_I18N.L("BASKETBALL_DO_A_360_DUNK"),
            FL_I18N.L("BASKETBALL_TRICKS"),
            -0.15,
            ["360 Slam!", FL_I18N.L("BASKETBALL_YOU_SPUN_360_DEGREES_AND")],
            [FL_I18N.L("ERA_ACTIVITIES_MISSED"), FL_I18N.L("BASKETBALL_YOU_WENT_FOR_A_360")],
            1,
          ],
          [
            FL_I18N.L("BASKETBALL_DO_A_BETWEEN_THE_LEGS"),
            FL_I18N.L("BASKETBALL_TRICKS"),
            -0.25,
            [
              FL_I18N.L("BASKETBALL_UNREAL"),
              FL_I18N.L("BASKETBALL_YOU_WENT_BETWEEN_THE_LEGS"),
            ],
            [FL_I18N.L("FAMILY_DRAMA_EMBARRASSING"), FL_I18N.L("BASKETBALL_YOU_LOST_THE_BALL_BETWEEN")],
            1,
          ],
          [
            FL_I18N.L("BASKETBALL_LAY_IT_UP"),
            FL_I18N.L("BASKETBALL_DRIBBLING"),
            0.25,
            [FL_I18N.L("BASKETBALL_EASY_TWO"), FL_I18N.L("BASKETBALL_YOU_LAID_IT_IN_FOR")],
            [FL_I18N.L("BASKETBALL_ROLLED_OUT"), FL_I18N.L("BASKETBALL_SOMEHOW_YOUR_WIDE_OPEN_LAYUP")],
          ],
          [
            FL_I18N.L("BASKETBALL_PASS_IT"),
            FL_I18N.L("BASKETBALL_PASSING"),
            0.15,
            [FL_I18N.L("BASKETBALL_UNSELFISH"), FL_I18N.L("BASKETBALL_YOU_DISHED_IT_TO_A")],
            [FL_I18N.L("BASKETBALL_STOLEN"), FL_I18N.L("BASKETBALL_READ_YOUR_PASS_AND_STOLE", { E: e })],
          ],
        ],
      }),
      iso: (e) => ({
        title: FL_I18N.L("BASKETBALL_ISOLATION"),
        lead: FL_I18N.L("BASKETBALL_YOU_HAVE_THE_BALL_AND", { E: e }),
        opts: [
          [
            FL_I18N.L("BASKETBALL_DRIVE_TO_THE_BASKET"),
            FL_I18N.L("BASKETBALL_DRIBBLING"),
            0.05,
            [FL_I18N.L("BASKETBALL_AND_ONE"), FL_I18N.L("BASKETBALL_YOU_DROVE_RIGHT_PAST_AND", { E: e })],
            [FL_I18N.L("BASKETBALL_WALLED_UP"), FL_I18N.L("BASKETBALL_WALLED_UP_AND_FORCED_A", { E: e })],
          ],
          [
            FL_I18N.L("BASKETBALL_PULL_UP_FOR_A_JUMPER"),
            FL_I18N.L("BASKETBALL_SHOOTING"),
            0.03,
            [FL_I18N.L("GAME_HTML_CASH"), FL_I18N.L("BASKETBALL_YOU_PULLED_UP_IN_S", { E: e })],
            [FL_I18N.L("BASKETBALL_BRICK"), FL_I18N.L("BASKETBALL_YOUR_JUMPER_CLANKED_OFF_THE")],
          ],
          [
            FL_I18N.L("BASKETBALL_TRY_A_CROSSOVER"),
            FL_I18N.L("BASKETBALL_TRICKS"),
            -0.08,
            [FL_I18N.L("BASKETBALL_ANKLE_BREAKER"), FL_I18N.L("BASKETBALL_YOUR_CROSSOVER_SENT_TO_THE", { E: e })],
            [FL_I18N.L("BASKETBALL_PICKED_OFF"), FL_I18N.L("BASKETBALL_POKED_THE_BALL_AWAY_FROM", { E: e })],
            1,
          ],
          [
            FL_I18N.L("BASKETBALL_PASS_THE_BALL"),
            FL_I18N.L("BASKETBALL_PASSING"),
            0.12,
            [FL_I18N.L("BASKETBALL_HOCKEY_ASSIST"), FL_I18N.L("BASKETBALL_YOU_MOVED_THE_BALL_AND")],
            [FL_I18N.L("BASKETBALL_TURNOVER"), FL_I18N.L("BASKETBALL_YOUR_PASS_WAS_DEFLECTED_OUT")],
          ],
        ],
      }),
      lastline: (e) => ({
        title: FL_I18N.L("BASKETBALL_IN_GAME_MOMENT"),
        lead: FL_I18N.L("BASKETBALL_IS_DRIVING_TO_THE_BASKET", { E: e }),
        opts: [
          [
            FL_I18N.L("BASKETBALL_ATTEMPT_A_BLOCK"),
            FL_I18N.L("BASKETBALL_DEFENDING"),
            -0.05,
            [FL_I18N.L("BASKETBALL_DENIED"), FL_I18N.L("BASKETBALL_YOU_PINNED_S_LAYUP_AGAINST", { E: e })],
            [FL_I18N.L("BASKETBALL_DUNKED_ON"), FL_I18N.L("BASKETBALL_THREW_DOWN_A_POWERFUL_DUNK", { E: e })],
            1,
          ],
          [
            FL_I18N.L("BASKETBALL_TRY_TO_STEAL_THE_BALL"),
            FL_I18N.L("BASKETBALL_DEFENDING"),
            -0.08,
            [FL_I18N.L("CRIME_AND_PICKPOCKET"), FL_I18N.L("BASKETBALL_YOU_STRIPPED_CLEAN_AND_TOOK", { E: e })],
            [FL_I18N.L("BASKETBALL_BLOWN_BY"), FL_I18N.L("BASKETBALL_WENT_RIGHT_AROUND_YOU_FOR", { E: e })],
          ],
          [
            FL_I18N.L("BASKETBALL_PLAY_TIGHT_DEFENSE"),
            FL_I18N.L("BASKETBALL_DEFENDING"),
            0.08,
            [FL_I18N.L("BASKETBALL_FORCED_A_MISS"), FL_I18N.L("BASKETBALL_YOU_STAYED_WITH_AND_FORCED", { E: e })],
            [FL_I18N.L("BASKETBALL_TOO_STRONG"), FL_I18N.L("BASKETBALL_BACKED_YOU_DOWN_AND_SCORED", { E: e })],
          ],
          [
            FL_I18N.L("ACCOUNT_MARKET_BACK_OFF"),
            FL_I18N.L("BASKETBALL_REBOUNDING"),
            0.2,
            [FL_I18N.L("BASKETBALL_REBOUND"), FL_I18N.L("BASKETBALL_MISSED_AND_YOU_GRABBED_THE", { E: e })],
            [FL_I18N.L("BASKETBALL_EASY_BUCKET"), FL_I18N.L("BASKETBALL_YOU_BACKED_OFF_AND_SCORED", { E: e })],
          ],
        ],
      }),
      lob: (e) => ({
        title: "Alley-Oop",
        lead: FL_I18N.L("BASKETBALL_YOUR_POINT_GUARD_THROWS_A", { E: e }),
        opts: [
          [
            FL_I18N.L("BASKETBALL_CATCH_IT_AND_SLAM_IT"),
            FL_I18N.L("BASKETBALL_REBOUNDING"),
            0.08,
            [FL_I18N.L("BASKETBALL_OOP"), FL_I18N.L("BASKETBALL_YOU_CAUGHT_THE_LOB_OVER", { E: e })],
            [FL_I18N.L("BASKETBALL_FUMBLED"), FL_I18N.L("BASKETBALL_THE_LOB_SLIPPED_RIGHT_THROUGH")],
          ],
          [
            FL_I18N.L("BASKETBALL_REVERSE_ALLEY_OOP"),
            FL_I18N.L("BASKETBALL_TRICKS"),
            -0.15,
            [FL_I18N.L("BASKETBALL_POSTER"), FL_I18N.L("BASKETBALL_YOU_CAUGHT_IT_AND_FINISHED")],
            [FL_I18N.L("BASKETBALL_MISTIMED"), FL_I18N.L("BASKETBALL_YOU_MISTIMED_THE_REVERSE_AND")],
            1,
          ],
          [
            FL_I18N.L("BASKETBALL_LAY_IT_IN_SOFTLY"),
            FL_I18N.L("BASKETBALL_SHOOTING"),
            0.15,
            [FL_I18N.L("CRIME_AND_SMOOTH"), FL_I18N.L("BASKETBALL_YOU_CAUGHT_IT_AND_LAID")],
            [FL_I18N.L("BASKETBALL_TOO_SOFT"), FL_I18N.L("BASKETBALL_YOUR_SOFT_FINISH_ROLLED_OFF")],
          ],
        ],
      }),
      three: (e) => ({
        title: FL_I18N.L("BASKETBALL_OPEN_THREE"),
        lead: FL_I18N.L("BASKETBALL_LEFT_YOU_WIDE_OPEN_BEHIND", { E: e }),
        opts: [
          [
            FL_I18N.L("BASKETBALL_SHOOT_IT"),
            FL_I18N.L("BASKETBALL_SHOOTING"),
            0.1,
            [FL_I18N.L("BASKETBALL_SPLASH"), FL_I18N.L("BASKETBALL_YOU_DRAINED_THE_OPEN_THREE")],
            [FL_I18N.L("BASKETBALL_AIRBALL"), FL_I18N.L("BASKETBALL_YOU_SHOT_AN_AIRBALL_THE")],
          ],
          [
            FL_I18N.L("BASKETBALL_PUMP_FAKE_AND_DRIVE"),
            FL_I18N.L("BASKETBALL_DRIBBLING"),
            0,
            [FL_I18N.L("BASKETBALL_GOT_HIM"), FL_I18N.L("BASKETBALL_FLEW_BY_ON_THE_PUMP", { E: e })],
            [FL_I18N.L("BASKETBALL_FOOLED_NOBODY"), FL_I18N.L("BASKETBALL_NOBODY_BIT_ON_YOUR_PUMP")],
          ],
          [
            FL_I18N.L("BASKETBALL_STEP_BACK_THREE"),
            FL_I18N.L("BASKETBALL_TRICKS"),
            -0.12,
            [
              "Cold-blooded",
              FL_I18N.L("BASKETBALL_YOU_STEPPED_BACK_EVEN_FURTHER"),
            ],
            [FL_I18N.L("BASKETBALL_WAY_OFF"), FL_I18N.L("BASKETBALL_YOUR_STEP_BACK_THREE_MISSED")],
            1,
          ],
          [
            FL_I18N.L("BASKETBALL_SWING_IT_TO_A_TEAMMATE"),
            FL_I18N.L("BASKETBALL_PASSING"),
            0.12,
            [FL_I18N.L("BASKETBALL_EXTRA_PASS"), FL_I18N.L("BASKETBALL_YOU_MADE_THE_EXTRA_PASS")],
            [FL_I18N.L("BASKETBALL_BAD_PASS"), FL_I18N.L("BASKETBALL_YOUR_SWING_PASS_WENT_OUT")],
          ],
        ],
      }),
      loose: (e) => ({
        title: FL_I18N.L("BASKETBALL_LOOSE_BALL"),
        lead: FL_I18N.L("BASKETBALL_A_LOOSE_BALL_IS_ROLLING", { E: e }),
        opts: [
          [
            FL_I18N.L("BASKETBALL_DIVE_FOR_IT"),
            FL_I18N.L("BASKETBALL_DEFENDING"),
            0.05,
            [FL_I18N.L("BASKETBALL_HUSTLE_PLAY"), FL_I18N.L("BASKETBALL_YOU_DOVE_ONTO_THE_FLOOR")],
            [FL_I18N.L("RELATIONSHIPS_AND_OUCH"), FL_I18N.L("BASKETBALL_YOU_DOVE_INTO_THE_SCORER")],
          ],
          [
            FL_I18N.L("BASKETBALL_TAP_IT_TO_A_TEAMMATE"),
            FL_I18N.L("BASKETBALL_PASSING"),
            0,
            [FL_I18N.L("BASKETBALL_SAVED_IT"), FL_I18N.L("BASKETBALL_YOU_TAPPED_IT_BACK_IN")],
            [FL_I18N.L("BASKETBALL_OUT_OF_BOUNDS"), FL_I18N.L("BASKETBALL_YOU_TAPPED_IT_RIGHT_OUT")],
          ],
          [
            FL_I18N.L("MILEV_GENERAL_LET_IT_GO"),
            FL_I18N.L("BASKETBALL_REBOUNDING"),
            0.3,
            [FL_I18N.L("BASKETBALL_PLAYED_IT_SAFE"), FL_I18N.L("BASKETBALL_YOU_LET_IT_ROLL_OUT")],
            [FL_I18N.L("CEMETERY_LAZY"), FL_I18N.L("BASKETBALL_YOUR_COACH_YELLED_AT_YOU")],
          ],
        ],
      }),
    },
    Ae = (e) => `<br><br>${FL_I18N.L("BASKETBALL_YOUR_REPUTATION_WENT", { VALUE: e ? "up" : "down" })}`;
  function He(e, t, a = 0, s, o) {
    v({
      tag: t,
      iconSrc: i("ball"),
      title: e.title || FL_I18N.L("BASKETBALL_PIVOTAL_MOMENT"),
      lead: `${e.lead}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      surprise: !0,
      buttons: e.opts.map(([e, t, n, r, l, c]) => [
        e,
        () => {
          const d = u(),
            h = Math.max(
              0.05,
              Math.min(0.95, 0.05 + Ce(t) / 140 + (Ie() - 50) / 250 + n + a + (c && o ? 0.08 : 0)),
            ),
            p = chance(h),
            m = [];
          p
            ? ((d.conf = clamp(Ie() + rint(4, 9))),
              (d.form = (d.form || 0) + (s ? rint(3, 5) : rint(1, 3))),
              m.push("+ CONFIDENCE"),
              (c || s) && (ue(c ? rint(2, 4) : 1), m.unshift("+ FAME")),
              s &&
                (ce(rint(2, 4)),
                (d.greatness = clamp(d.greatness + rint(1, 2))),
                m.push("+ RESPECT"),
                (d.clutch = (d.clutch || 0) + 1)),
              (d.skills[t] = clamp(d.skills[t] + rint(0, 1))),
              say(
                s
                  ? FL_I18N.L("BASKETBALL_I_CAME_UP_CLUTCH_WITH", { TO_LOWER_CASE: e.toLowerCase() })
                  : FL_I18N.L("BASKETBALL_I_CHOSE_TO_IN_A", { REPLACE: r[0].replace(/!$/, ""), TO_LOWER_CASE: e.toLowerCase() }),
              ),
              $("bb-award"))
            : ((d.conf = clamp(Ie() - rint(3, 8))),
              (d.form = (d.form || 0) - rint(1, 2)),
              m.push("- CONFIDENCE"),
              c && (ue(-rint(1, 2)), ce(-rint(1, 3)), m.push("- FANS")),
              s && (ce(-rint(1, 3)), m.push("- MORALE")),
              "Dive for it" === e && (d.missed = (d.missed || 0) + rint(1, 3)),
              say(
                s
                  ? FL_I18N.L("BASKETBALL_I_CAME_UP_SHORT_IN")
                  : FL_I18N.L("BASKETBALL_I_CHOSE_TO_IN_A", { REPLACE: l[0].replace(/!$/, ""), TO_LOWER_CASE: e.toLowerCase() }),
              ),
              play("buzzer"));
          const [y, f] = p ? r : l;
          v({
            tag: FL_I18N.L("BASKETBALL_RESULT"),
            iconSrc: i("ball"),
            title: y,
            lead: f + Ae(p),
            bars: [[FL_I18N.L("SALON_SURGERY_CONFIDENCE"), d.conf, d.conf >= 50 ? "#2fa03b" : d.conf >= 25 ? "#f5841f" : "#d62828"]],
            buttons: [
              [
                p ? pickR([FL_I18N.L("BASKETBALL_GREAT"), FL_I18N.L("WORK_EVENTS_AWESOME"), FL_I18N.L("LIFE_AND_LET_S_GO")]) : pickR(["Damn...", "Ugh...", FL_I18N.L("BASKETBALL_NEXT_TIME")]),
                () => {
                  p &&
                    c &&
                    chance(0.4) &&
                    v({
                      tag: FL_I18N.L("BASKETBALL_IN_GAME_MOMENT"),
                      iconSrc: i("ball"),
                      title: FL_I18N.L("BASKETBALL_CELEBRATION"),
                      lead: `${FL_I18N.L("BASKETBALL_THE_CROWD_IS_GOING_CRAZY")}<br><br>${FL_I18N.L("BASKETBALL_HOW_WILL_YOU_CELEBRATE")}`,
                      surprise: !0,
                      buttons: [
                        FL_I18N.L("BASKETBALL_FLEX_ON_THE_CROWD"),
                        FL_I18N.L("BASKETBALL_HIT_MY_SIGNATURE_DANCE"),
                        FL_I18N.L("BASKETBALL_STARE_DOWN_THEIR_BENCH"),
                        FL_I18N.L("MILEV_GENERAL_STAY_HUMBLE"),
                      ].map((e, t) => [
                        e,
                        () => {
                          const a = u();
                          return 3 === t
                            ? (ce(2),
                              say(FL_I18N.L("BASKETBALL_I_STAYED_HUMBLE_AFTER_A")),
                              S(
                                FL_I18N.L("WAR_AND_HUMBLE"),
                                FL_I18N.L("BASKETBALL_YOU_JOGGED_BACK_ON_DEFENSE"),
                              ))
                            : chance(0.2 + Ce(FL_I18N.L("BASKETBALL_CELEBRATIONS")) / 110 - (2 === t ? 0.2 : 0))
                              ? (ue(rint(1, 3)),
                                (a.skills.Celebrations = clamp(a.skills.Celebrations + 1)),
                                say(FL_I18N.L("BASKETBALL_I_CELEBRATED_A_HIGHLIGHT_PLAY", { TO_LOWER_CASE: e.toLowerCase() })),
                                S(
                                  pickR([FL_I18N.L("BASKETBALL_ICONIC"), FL_I18N.L("BASKETBALL_VIRAL_MOMENT"), FL_I18N.L("BASKETBALL_THE_CROWD_LOVED_IT")]),
                                  FL_I18N.L("BASKETBALL_YOUR_CELEBRATION_IS_ALL_OVER"),
                                ))
                              : (ce(-3),
                                (a.conf = clamp(Ie() - 3)),
                                say(FL_I18N.L("BASKETBALL_I_GOT_A_TECHNICAL_FOUL")),
                                void S(
                                  FL_I18N.L("BASKETBALL_TECHNICAL_FOUL"),
                                  FL_I18N.L("BASKETBALL_THE_REFEREE_GAVE_YOU_A"),
                                ));
                        },
                      ]),
                    });
                },
                "green",
              ],
            ],
          });
        },
      ]),
    });
  }
  function xe() {
    const e = u();
    if (!d()) return;
    const t = pickR(b().teams.filter((t) => t.i !== e.team)),
      a = he(),
      s = a.full;
    v({
      tag: FL_I18N.L("BASKETBALL_GAME"),
      iconSrc: l(t.i),
      title: FL_I18N.L("BASKETBALL_BIG_MATCHUP"),
      surprise: !0,
      lead: `${FL_I18N.L("BASKETBALL_YOU_RE_FACING_OFF_AGAINST", { S: s, NAME: t.name })}<br><br>${FL_I18N.L("BASKETBALL_HOW_DO_YOU_WANT_TO")}`,
      buttons: [
        [FL_I18N.L("BASKETBALL_GUARD_HIM_CLOSELY"), () => He(Le.lastline(s), FL_I18N.L("BASKETBALL_IN_GAME_MOMENT"), 0.1)],
        [FL_I18N.L("BASKETBALL_FOCUS_ON_MY_OWN_GAME"), () => He(pickR([Le.iso, Le.three])(s), FL_I18N.L("BASKETBALL_IN_GAME_MOMENT"), 0.06)],
        [
          FL_I18N.L("BASKETBALL_TRASH_TALK_HIM"),
          () => {
            ce(-1);
            const t = chance(0.5);
            (e.conf = clamp(Ie() + (t ? 4 : -4))),
              He(pickR([Le.iso, Le.lastline])(s), FL_I18N.L("BASKETBALL_IN_GAME_MOMENT"), t ? 0.12 : -0.12);
          },
        ],
        [FL_I18N.L("BASKETBALL_TRY_TO_IMPRESS_HIM"), () => He(pickR([Le.fastbreak, Le.lob])(s), FL_I18N.L("BASKETBALL_IN_GAME_MOMENT"), 0, !1, !0)],
      ].map(([e, t]) => [e.replace("him", a.him), t]),
    });
  }
  function Re() {
    if (!d()) return;
    const e = ["piv", "piv", "match", "play", "play", "play"][Be("kind", 6)],
      t = je();
    if ("piv" === e) return He(Me[Be("piv", Me.length)](t), FL_I18N.L("BASKETBALL_PIVOTAL_MOMENT"), 0, !0);
    if ("match" === e) return xe();
    const a = he().full,
      s = Object.keys(Le)[Be("play", Object.keys(Le).length)];
    return He(Le[s](a), FL_I18N.L("BASKETBALL_IN_GAME_MOMENT"));
  }
  function Be(e, t) {
    const a = (state.bags ||= {});
    let s = a[e];
    if (!s || !s.left || !s.left.length || s.n !== t) {
      const o = [...Array(t).keys()].sort(() => Math.random() - 0.5);
      s && o.length > 1 && o[o.length - 1] === s.last && o.unshift(o.pop()),
        (s = a[e] = { n: t, left: o, last: s && s.last });
    }
    const o = s.left.pop();
    return (s.last = o), o;
  }
  window.BBALL = {
    gameMoment: Re,
    matchup: xe,
    runPlay: He,
    PIVOTAL: Me,
    PLAYS: Le,
    ringCard: ve,
    ownedRingCard: Se,
    sellRingCard: Ye,
    matchFixing: me,
    investigation: fe,
    verdict: ge,
    sportsOutrage: be,
    reportFixer: ye,
    playSeason: oe,
    afterSeason: ne,
    league: b,
    team: w,
    draftCard: O,
    scholarshipCard: A,
    contractOffer: F,
    signWith: q,
    famousCard: z,
    openAthlete: V,
    openLeague: X,
    newCareer: B,
    hallOfFame: le,
    drugTest: re,
    captainCard: j,
    PRO_EVENTS: pe,
    ACT: K,
    TEAMS: a,
  };
})();
