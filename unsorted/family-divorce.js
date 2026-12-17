/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
(() => {
  const e = () =>
      (state.pm ||= {
        status: "married",
        tension: rint(5, 30),
        history: [],
        affair: null,
        custody: null,
        divorcedAt: null,
      }),
    t = (e) => `${e.first} ${SURNAME}`,
    a = (e) => e.ageAtBirth + state.age,
    r = (e, r = "happy") => ({ name: t(e), look: e.look, g: e.gender, age: a(e), mood: r }),
    o = (e) => ("Mother" === e.role ? "mother" : "father"),
    s = (e) => ("Mother" === e.role ? "mom" : "dad"),
    i = (e) =>
      "f" === e
        ? { he: "she", him: "her", his: "her", He: FL_I18N.L("LIFE_EVENTS_SHE") }
        : { he: "he", him: "him", his: "his", He: "He" },
    n = () => state.parents.filter((e) => !e.dead),
    l = (e) => state.parents.find((t) => t.role === e),
    d = (e) =>
      ((e = ["stepparent"]) => state.family.filter((t) => e.includes(t.kind) && !t.dead))().find(
        (t) => t.of === e,
      ),
    h = (e) => jCard({ tag: FL_I18N.L("KID_EVENTS_FAMILY"), ...e }),
    f = (e, t) => {
      renderStats(), notice(e, t, null, !0);
    },
    c = () => {
      screen.classList.contains("open") && "RELATIONSHIPS" === sTitle.textContent && openRelationships();
    };
  function u(t) {
    const a = e();
    if ("married" !== a.status || n().length < 2) return;
    (a.status = "divorced"),
      (a.divorcedAt = state.age),
      a.history.push({ year: state.birthYear + state.age, yourAge: state.age, reason: t });
    for (let e = state.family.length - 1; e >= 0; e--)
      "sibling" === state.family[e].kind && relAge(state.family[e]) < 0 && state.family.splice(e, 1);
    const o = window.LifeEvents && LifeEvents.HAPPY_HIT,
      s = o
        ? Math.round(
            (state.age < 18 ? o.parentsDivorceKid : o.parentsDivorceAdult) * (0.8 + 0.2 * Math.random()),
          )
        : (i = state.age) < 6
          ? rint(5, 12)
          : i < 13
            ? rint(12, 30)
            : i < 18
              ? rint(10, 25)
              : i < 30
                ? rint(4, 15)
                : rint(0, 8);
    var i;
    state.stats.Happiness = clamp(state.stats.Happiness - s);
    const [d, f] = [l(FL_I18N.L("KID_SOCIAL_FATHER")), l(FL_I18N.L("KID_SOCIAL_MOTHER"))];
    say(
      L("FAMILY_DIVORCE_MY_PARENTS_HAVE_DIVORCED") +
        ("affair" === t
          ? FL_I18N.L("FAMILY_DIVORCE_MY_S_AFFAIR_ENDED_THEIR", { VALUE: "Father" === a.affair.by ? "father" : "mother" })
          : ""),
    ),
      queuePopup(() =>
        h({
          person: r(d, "sad"),
          iconSrc: "emoji/1f494.png",
          title: FL_I18N.L("RELATIONSHIPS_AND_DIVORCE"),
          lead:
            L("FAMILY_DIVORCE_YOUR_PARENTS_AND_HAVE_DIVORCED", { FIRST: d.first, FIRST_2: f.first, VALUE: "affair" === t ? `<br><br>${FL_I18N.L("FAMILY_DIVORCE_YOUR_S_AFFAIR_WAS_TOO", { VALUE: "Father" === a.affair.by ? "father" : "mother" })}` : "" }) +
            (state.age < 18 ? `<br><br>${FL_I18N.L("FAMILY_DIVORCE_THE_COURT_WILL_DECIDE_WHO")}` : ""),
          bars: [[L("FAMILY_DIVORCE_YOUR_HAPPINESS"), state.stats.Happiness]],
          ok: () => {
            renderStats(), c(), state.age < 18 && setTimeout(g, 300);
          },
        }),
      );
  }
  const m = [
    "money",
    L("FAMILY_DIVORCE_WHO_DOES_THE_CHORES"),
    L("FAMILY_DIVORCE_YOUR_FATHER_WORKING_LATE"),
    L("FAMILY_DIVORCE_YOUR_MOTHER_S_SPENDING"),
    L("FAMILY_DIVORCE_WHERE_TO_GO_ON_VACATION"),
    L("FAMILY_DIVORCE_THE_IN_LAWS"),
    L("FAMILY_DIVORCE_YOUR_GRADES"),
  ];
  function y() {
    const t = e(),
      a = l(FL_I18N.L("KID_SOCIAL_FATHER")),
      s = l(FL_I18N.L("KID_SOCIAL_MOTHER"));
    if (!a || !s || a.dead || s.dead) return;
    const n = t.affair && "sour" === t.affair.outcome ? L("FAMILY_DIVORCE_THE_AFFAIR") : pickR(m),
      d = pickR([a, s]),
      c = d === a ? s : a;
    h({
      person: r(d, "angry"),
      iconSrc: "emoji/1f4a2.png",
      title: L("FAMILY_DIVORCE_TROUBLE_AT_HOME"),
      lead: `${FL_I18N.L("FAMILY_DIVORCE_YOUR_PARENTS_HAVE_BEEN_ARGUING", { N: n, O: o(d), VALUE: "f" === d.gender ? "she" : "he" })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      bars: [[L("FAMILY_DIVORCE_FAMILY_TENSION"), t.tension, "#e2401f"]],
      choices: [
        [
          L("FAMILY_DIVORCE_COMFORT_MY", { O: o(c) }),
          () => {
            (c.rel = clamp(c.rel + rint(4, 9))),
              (t.tension = Math.max(0, t.tension - rint(3, 8))),
              say(L("FAMILY_DIVORCE_I_COMFORTED_MY_AFTER_MY", { O: o(c) })),
              f(L("FAMILY_DIVORCE_SHOULDER_TO_CRY_ON"), L("FAMILY_DIVORCE_YOU_COMFORTED_YOUR", { O: o(c) }));
          },
        ],
        [
          L("FAMILY_DIVORCE_TALK_TO_MY", { O: o(d) }),
          () => {
            const e = chance(0.5);
            (d.rel = clamp(d.rel + (e ? rint(3, 8) : -rint(2, 6)))),
              (t.tension = Math.max(0, t.tension + (e ? -rint(8, 15) : rint(2, 6)))),
              say(
                e
                  ? L("FAMILY_DIVORCE_I_TALKED_MY_OUT_OF", { O: o(d) })
                  : L("FAMILY_DIVORCE_I_TRIED_TO_TALK_TO", { O: o(d), HE: i(d.gender).he }),
              ),
              f(
                e ? FL_I18N.L("LIFE_AND_PEACEMAKER") : L("FAMILY_DIVORCE_NOT_LISTENING"),
                e
                  ? L("FAMILY_DIVORCE_YOUR_AGREED_TO_GIVE_THE", { O: o(d) })
                  : L("FAMILY_DIVORCE_YOUR_TOLD_YOU_TO_STAY", { O: o(d) }),
              );
          },
        ],
        [
          L("MILEV_GENERAL_STAY_OUT_OF_IT"),
          () => {
            (t.tension = Math.min(100, t.tension + rint(4, 10))),
              (state.stats.Happiness = clamp(state.stats.Happiness - 2)),
              say(L("FAMILY_DIVORCE_I_STAYED_OUT_OF_MY")),
              f(L("FAMILY_DIVORCE_NOT_MY_PROBLEM"), L("FAMILY_DIVORCE_YOU_PUT_ON_YOUR_HEADPHONES"));
          },
        ],
      ],
    });
  }
  function g() {
    const t = e(),
      r = l(FL_I18N.L("KID_SOCIAL_FATHER")),
      s = l(FL_I18N.L("KID_SOCIAL_MOTHER"));
    if (!r || !s || r.dead || s.dead || state.age >= 18) return;
    const i = FL_I18N.L("FAMILY_DIVORCE_JUDGE", { PICK_R: pickR([FL_I18N.L("FAMILY_DIVORCE_HALVORSEN"), FL_I18N.L("HEALTH_AND_OKAFOR"), FL_I18N.L("MAFIA_BRENNAN"), FL_I18N.L("FAMILY_DIVORCE_WHITLOCK"), FL_I18N.L("FAMILY_DIVORCE_CASTELLANOS"), FL_I18N.L("CHURCH_NAKAMURA"), FL_I18N.L("FAMILY_DIVORCE_PRUITT")]) }),
      n = (e) => {
        const o = "shared" === e ? chance(0.6) : chance(0.75),
          n = (e) => e.rel + moneyPct(profileOf(e, a(e)).money) / 3 + rint(0, 30),
          d = o ? e : "shared" === e ? (n(s) >= n(r) ? FL_I18N.L("KID_SOCIAL_MOTHER") : FL_I18N.L("KID_SOCIAL_FATHER")) : "shared";
        if (((t.custody = d), "shared" !== d)) {
          const e = l(d),
            t = e === r ? s : r;
          (e.rel = clamp(e.rel + rint(3, 8))), (t.rel = clamp(t.rel - rint(3, 10)));
        }
        const h =
          "shared" === d
            ? L("FAMILY_DIVORCE_SHARED_CUSTODY_YOU_LL_SPLIT")
            : FL_I18N.L("FAMILY_DIVORCE_CUSTODY_TO_YOUR") + ("Mother" === d ? "mother" : "father");
        say(
          "shared" === d
            ? L("FAMILY_DIVORCE_THE_COURT_GAVE_MY_PARENTS")
            : L("FAMILY_DIVORCE_THE_COURT_GAVE_MY_CUSTODY", { VALUE: "Mother" === d ? "mother" : "father" }),
        ),
          f(
            o ? L("FAMILY_DIVORCE_COURT_RULING") : FL_I18N.L("TIMBER_METALS_OVERRULED"),
            FL_I18N.L("FAMILY_DIVORCE_AWARDED", { I: i, L: o ? L("FAMILY_DIVORCE_AGREED_WITH_YOU_AND") : L("FAMILY_DIVORCE_DIDN_T_FOLLOW_YOUR_WISHES"), H: h }),
          ),
          c();
      };
    h({
      iconSrc: "emoji/2696-fe0f.png",
      title: L("FAMILY_DIVORCE_CUSTODY_HEARING"),
      lead: L("FAMILY_DIVORCE_BOTH_OF_YOUR_PARENTS_ARE", { I: i }),
      bars: [
        [FL_I18N.L("FAMILY_DIVORCE_YOUR", { O: o(s) }), s.rel],
        [FL_I18N.L("FAMILY_DIVORCE_YOUR", { O: o(r) }), r.rel],
      ],
      choices: [
        [L("FAMILY_DIVORCE_LIVE_WITH_MY_MOTHER"), () => n(FL_I18N.L("KID_SOCIAL_MOTHER"))],
        [L("FAMILY_DIVORCE_LIVE_WITH_MY_FATHER"), () => n(FL_I18N.L("KID_SOCIAL_FATHER"))],
        [L("FAMILY_DIVORCE_REQUEST_SHARED_CUSTODY"), () => n("shared")],
      ],
    });
  }
  const p = [
    FL_I18N.L("LIFE_AND_BALI"),
    FL_I18N.L("LIFE_AND_PARIS"),
    L("FAMILY_DIVORCE_THE_MALDIVES"),
    FL_I18N.L("RELATIONSHIPS_AND_HAWAII"),
    FL_I18N.L("LIFE_AND_SANTORINI"),
    "Cancún",
    FL_I18N.L("FAMILY_DIVORCE_VENICE"),
    FL_I18N.L("FAMILY_DIVORCE_FIJI"),
    L("LIFE_AND_LAS_VEGAS"),
    L("FAMILY_DIVORCE_BORA_BORA"),
    L("FAMILY_DIVORCE_THE_AMALFI_COAST"),
    FL_I18N.L("FAMILY_DIVORCE_TAHITI"),
  ];
  function $(t) {
    const s = "f" === t.gender ? "m" : "f",
      n = Math.max(25, a(t) + rint(-8, 8)),
      l = any(LAST),
      d = {
        kind: "stepparent",
        of: t.role,
        g: s,
        first: uname(s),
        last: l,
        ageOffset: n - state.age,
        look: randomLook(s, n),
        rel: 50,
        kindness: rint(5, 100),
        married: state.age,
      },
      u = profileOf(d, n),
      m = Array.from({ length: chance(0.75) ? rint(1, 3) : 0 }, () => {
        const e = chance(0.5) ? "m" : "f",
          a = Math.max(0, rint(state.age - 6, state.age + 6));
        return {
          kind: "stepsibling",
          of: t.role,
          g: e,
          first: uname(e),
          last: l,
          ageOffset: a - state.age,
          look: randomLook(e, a),
          rel: rint(10, 45),
        };
      });
    state.family.push(d, ...m);
    const y = pickR(p),
      g = "m" === d.g ? "stepfather" : "stepmother",
      $ = i(t.gender),
      w = m.length ? m.map((e) => `${e.first} (${Math.max(0, relAge(e))})`).join(", ") : FL_I18N.L("JOBS_NONE");
    say(
      L("FAMILY_DIVORCE_MY_MARRIED_AND_MY_NEW", { O: o(t), FIRST: t.first, FIRST_2: d.first, LAST: d.last, HE: $.He, G: g, Y: y }) +
        (m.length
          ? FL_I18N.L("FAMILY_DIVORCE_I_NOW_HAVE", { LENGTH: m.length, VALUE: m.length > 1 ? "stepsiblings" : "m" === m[0].g ? "stepbrother" : "stepsister" })
          : ""),
    ),
      queuePopup(() =>
        h({
          person: { name: `${d.first} ${d.last}`, look: d.look, g: d.g, age: n },
          iconSrc: "emoji/1f492.png",
          title: FL_I18N.L("FAMILY_DIVORCE_REMARRIAGE"),
          lead: L("FAMILY_DIVORCE_YOUR_HAS_REMARRIED_MARRIED_A", { O: o(t), FIRST: t.first, HE: $.He, FIRST_2: d.first, LAST: d.last, N: n, TO_LOWER_CASE: String(
            u.job,
          )
            .replace(/ at .*/, "")
            .toLowerCase(), Y: y }),
          rows: [
            [FL_I18N.L("WAR_AND_NAME"), `${d.first} ${d.last}`],
            [FL_I18N.L("GAME_HTML_AGE"), n],
            [FL_I18N.L("GAME_HTML_OCCUPATION"), u.job],
            [FL_I18N.L("FAMILY_DIVORCE_HONEYMOON"), y],
            [FL_I18N.L("RELATIONSHIPS_AND_CHILDREN"), w],
          ],
          bars: [
            [FL_I18N.L("HOUSING_CARS_KINDNESS"), d.kindness],
            [FL_I18N.L("RELATIONSHIPS_AND_MONEY_2"), moneyPct(u.money)],
          ],
          ok: () =>
            setTimeout(
              () =>
                (function (t, a) {
                  const s = "f" === t.g,
                    n = i(t.g),
                    l = s ? "stepmother" : "stepfather",
                    d = (s, n, d, u) => [
                      s,
                      () => {
                        (t.rel = clamp(t.rel + n + Math.round((t.kindness - 50) / 6))),
                          (t.calledAs = s),
                          say(L("FAMILY_DIVORCE_I_DECIDED_TO_CALL_MY", { L: l, FIRST: t.first, S: s })),
                          f(n >= 0 ? L("FAMILY_DIVORCE_NICE_TO_MEET_YOU") : L("FAMILY_DIVORCE_OFF_TO_A_BAD_START"), u),
                          state.age < 18 &&
                            (e().custody === a.role || "shared" === e().custody || !e().custody) &&
                            setTimeout(
                              () =>
                                (function (t, a) {
                                  const s = i(t.g),
                                    n = state.family.filter(
                                      (e) => "stepsibling" === e.kind && e.last === t.last && !e.dead,
                                    ),
                                    l = state.parents.find((e) => e !== a && !e.dead),
                                    d = n.length
                                      ? ` and ${s.his} ${n.length > 1 ? FL_I18N.L("FAMILY_DIVORCE_KIDS", { LENGTH: n.length }) : "m" === n[0].g ? "son" : "daughter"}`
                                      : "";
                                  h({
                                    person: r(a),
                                    iconSrc: "emoji/1f4e6.png",
                                    title: L("PARENT_EVENTS_MOVING_DAY"),
                                    lead: `${FL_I18N.L("FAMILY_DIVORCE_YOUR_WANTS_YOU_TO_MOVE", { O: o(a), FIRST: t.first, HIM: s.him, D: d })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
                                    choices: [
                                      [
                                        L("FAMILY_DIVORCE_WELCOME_MY_NEW_FAMILY"),
                                        () => {
                                          (t.rel = clamp(t.rel + rint(5, 12))),
                                            n.forEach((e) => (e.rel = clamp(e.rel + rint(5, 15)))),
                                            say(
                                              L("FAMILY_DIVORCE_I_MOVED_IN_WITH_MY", { VALUE: "f" === t.g ? "stepmother" : "stepfather", FIRST: t.first, VALUE_2: d ? FL_I18N.L("FAMILY_DIVORCE_AND_MY_STEPSIBLINGS") : "" }),
                                            ),
                                            f(
                                              L("FAMILY_DIVORCE_HOME_SWEET_HOME"),
                                              L("FAMILY_DIVORCE_YOU_MOVED_INTO_S_HOUSE", { FIRST: t.first }),
                                            );
                                        },
                                      ],
                                      [
                                        L("FAMILY_DIVORCE_REFUSE_TO_COOPERATE"),
                                        () => {
                                          (t.rel = clamp(t.rel - rint(8, 15))),
                                            (a.rel = clamp(a.rel - rint(4, 10))),
                                            n.forEach((e) => (e.rel = clamp(e.rel - rint(3, 8)))),
                                            say(L("FAMILY_DIVORCE_I_MADE_A_SCENE_ABOUT")),
                                            f(
                                              FL_I18N.L("SCHOOL_EVENTS_TANTRUM"),
                                              L("FAMILY_DIVORCE_YOU_SULKED_THE_WHOLE_WAY", { FIRST: t.first }),
                                            );
                                        },
                                      ],
                                      ...(l && "divorced" === e().status
                                        ? [
                                            [
                                              L("FAMILY_DIVORCE_ASK_TO_STAY_WITH_MY", { O: o(l) }),
                                              () => {
                                                if (chance(0.55))
                                                  return (
                                                    (e().custody = l.role),
                                                    (a.rel = clamp(a.rel - rint(5, 12))),
                                                    (l.rel = clamp(l.rel + rint(4, 8))),
                                                    say(
                                                      L("FAMILY_DIVORCE_I_MOVED_IN_WITH_MY_2", { O: o(l) }),
                                                    ),
                                                    c(),
                                                    f(
                                                      L("FAMILY_DIVORCE_CHANGE_OF_ADDRESS"),
                                                      L("FAMILY_DIVORCE_YOUR_AGREED_TO_TAKE_YOU", { O: o(l) }),
                                                    )
                                                  );
                                                say(
                                                  L("FAMILY_DIVORCE_I_ASKED_TO_LIVE_WITH", { O: o(l) }),
                                                ),
                                                  f(
                                                    L("MY_JOB_REQUEST_DENIED"),
                                                    L("FAMILY_DIVORCE_YOUR_PARENTS_DECIDED_YOU_RE", { FIRST: t.first }),
                                                  );
                                              },
                                            ],
                                          ]
                                        : []),
                                    ],
                                  });
                                })(t, a),
                              400,
                            );
                      },
                    ];
                  h({
                    person: { name: `${t.first} ${t.last}`, look: t.look, g: t.g, age: relAge(t) },
                    iconSrc: "emoji/1f914.png",
                    title: L("FAMILY_DIVORCE_NAME_GAME"),
                    lead: L("FAMILY_DIVORCE_WHAT_WOULD_YOU_LIKE_TO", { L: l }),
                    choices: [
                      d(
                        s ? FL_I18N.L("EMAIL_POOL_MOM") : FL_I18N.L("LIFE_STAGES_DAD"),
                        +rint(15, 30),
                        "",
                        L("FAMILY_DIVORCE_TEARED_UP_WHEN_YOU_CALLED", { FIRST: t.first, HIM: n.him, VALUE: s ? FL_I18N.L("EMAIL_POOL_MOM") : FL_I18N.L("LIFE_STAGES_DAD") }),
                      ),
                      d(t.first, +rint(5, 15), "", L("FAMILY_DIVORCE_SMILED_AND_SAID_THAT_WORKS", { FIRST: t.first })),
                      d(
                        `${s ? FL_I18N.L("DEATH_AND_MRS") : "Mr."} ${t.last}`,
                        chance(0.5) ? rint(0, 6) : -rint(10, 20),
                        "",
                        chance(0.5)
                          ? L("FAMILY_DIVORCE_THOUGHT_IT_WAS_A_BIT", { FIRST: t.first })
                          : L("FAMILY_DIVORCE_THOUGHT_YOU_WERE_BEING_SARCASTIC", { FIRST: t.first }),
                      ),
                      d(
                        s ? FL_I18N.L("MARKET_HORSES_LADY") : FL_I18N.L("FAMILY_DIVORCE_DUDE"),
                        -rint(25, 40),
                        "",
                        L("FAMILY_DIVORCE_WAS_OFFENDED_AND_TOLD_YOUR", { FIRST: t.first, O: o(a) }),
                      ),
                    ],
                  });
                })(d, t),
              250,
            ),
        }),
      );
  }
  const w = [
    (e) =>
      L("FAMILY_DIVORCE_YOUR_HANDED_YOU_A_BOX", { RL: e.rl, FIRST: e.first }),
    (e) =>
      L("FAMILY_DIVORCE_YOUR_SAYS_YOU_WON_T", { RL: e.rl, FIRST: e.first }),
    (e) =>
      L("FAMILY_DIVORCE_YOUR_HAS_BEEN_PRETENDING_YOU", { RL: e.rl, FIRST: e.first }),
    (e) => L("FAMILY_DIVORCE_YOUR_TOLD_YOUR_FRIENDS_THAT", { RL: e.rl, FIRST: e.first }),
    (e) => L("FAMILY_DIVORCE_YOUR_THREW_OUT_YOUR_FAVORITE", { RL: e.rl, FIRST: e.first }),
  ];
  function b(e) {
    const t = l(e.of);
    if (!t || t.dead) return;
    e.rl = "f" === e.g ? "stepmother" : "stepfather";
    const a = i(e.g),
      r = pickR(w)(e);
    h({
      person: { name: `${e.first} ${e.last}`, look: e.look, g: e.g, age: relAge(e), mood: "angry" },
      iconSrc: "emoji/1f621.png",
      title: FL_I18N.L("FAMILY_DIVORCE_EVIL") + ("f" === e.g ? FL_I18N.L("FAMILY_DIVORCE_STEPMOTHER") : FL_I18N.L("FAMILY_DIVORCE_STEPFATHER")),
      lead: `${r}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      choices: [
        [
          L("FAMILY_DIVORCE_TELL_MY", { S: s(t) }),
          () => {
            const a = rint(5, 100);
            (e.reports = (e.reports || 0) + (a >= 70 ? 1 : 0)),
              a >= 70 && (e.rel = clamp(e.rel - rint(3, 8))),
              say(L("FAMILY_DIVORCE_I_TOLD_MY_ABOUT_MY", { S: s(t), RL: e.rl, FIRST: e.first })),
              renderStats(),
              notice(
                FL_I18N.L("FAMILY_EVENTS_TATTLETALE"),
                L("FAMILY_DIVORCE_YOU_TOLD_YOUR_WHAT_DID", { S: s(t), FIRST: e.first }),
                null,
                !0,
                `<div class="ev-bars nb"><b>${FL_I18N.L("FAMILY_DIVORCE_CONCERN", { VALUE: "f" === t.gender ? FL_I18N.L("WAR_AND_HER") : FL_I18N.L("WAR_AND_HIS") })}</b><i><u style="width:${Math.max(a, 3)}%;background:${barCol(a)}"></u></i></div>`,
              );
          },
        ],
        [
          FL_I18N.L("BASKETBALL_CONFRONT", { HIM: a.him }),
          () => {
            const t = chance(0.45);
            (e.rel = clamp(e.rel + (t ? rint(2, 8) : -rint(5, 12)))),
              say(
                t
                  ? L("FAMILY_DIVORCE_I_CONFRONTED_MY_WHO_APOLOGIZED", { RL: e.rl, FIRST: e.first })
                  : L("FAMILY_DIVORCE_I_CONFRONTED_MY_AND_IT", { RL: e.rl, FIRST: e.first }),
              ),
              f(
                t ? L("ROYALTY_AND_APOLOGY_ACCEPTED") : L("FAMILY_DIVORCE_SCREAMING_MATCH"),
                t
                  ? L("FAMILY_DIVORCE_APOLOGIZED_AND_PROMISED_TO_DO", { FIRST: e.first })
                  : L("FAMILY_DIVORCE_TOLD_YOU_TO_WATCH_YOUR", { FIRST: e.first }),
              );
          },
        ],
        [
          FL_I18N.L("FAMILY_DIVORCE_FIGHT", { HIM: a.him }),
          () => {
            (e.rel = clamp(e.rel - rint(12, 25))),
              (t.rel = clamp(t.rel - rint(3, 8))),
              (state.stats.Health = clamp(state.stats.Health - rint(0, 6))),
              say(L("FAMILY_DIVORCE_I_GOT_INTO_A_FIGHT", { RL: e.rl, FIRST: e.first })),
              f(
                L("FAMILY_DIVORCE_FAMILY_FEUD"),
                L("FAMILY_DIVORCE_YOU_AND_GOT_INTO_A", { FIRST: e.first, S: s(t) }),
              );
          },
        ],
        [
          L("MILEV_GENERAL_IGNORE_IT"),
          () => {
            (state.stats.Happiness = clamp(state.stats.Happiness - rint(1, 4))),
              say(L("FAMILY_DIVORCE_I_IGNORED_MY", { RL: e.rl, FIRST: e.first })),
              f(L("FAMILY_DIVORCE_RISE_ABOVE"), L("FAMILY_DIVORCE_YOU_IGNORED", { FIRST: e.first }));
          },
        ],
      ],
    });
  }
  function v(e) {
    const t = l(e.of),
      a = "f" === e.g ? "stepmother" : "stepfather";
    (e.kind = "exstepparent"),
      (e.exAt = state.age),
      state.family
        .filter((t) => "stepsibling" === t.kind && t.of === e.of && t.last === e.last)
        .forEach((e) => (e.kind = "exstepsibling")),
      say(L("FAMILY_DIVORCE_MY_DIVORCED_MY", { O: o(t), FIRST: t.first, A: a, FIRST_2: e.first, LAST: e.last })),
      queuePopup(() =>
        notice(L("FAMILY_DIVORCE_ANOTHER_DIVORCE"), L("FAMILY_DIVORCE_YOUR_DIVORCED_YOUR", { O: o(t), FIRST: t.first, A: a, FIRST_2: e.first, LAST: e.last })),
      ),
      c();
  }
  ageBtnEl.addEventListener("click", () => {
    if (state.dead) return;
    const t = e(),
      r = 2 === n().length;
    if (
      ("married" === t.status &&
        (r
          ? t.affair && t.affair.due === state.age
            ? u("affair")
            : (void 0 === t.rocky && (t.rocky = chance(0.3)),
              t.rocky &&
              !state.prison &&
              state.age >= 4 &&
              state.age < 18 &&
              state.age - (t.lastTrouble ?? -99) >= 3 &&
              chance(0.15 + t.tension / 800)
                ? ((t.lastTrouble = state.age),
                  (t.tension = Math.min(100, t.tension + rint(3, 10))),
                  queuePopup(y))
                : t.rocky && state.age >= 1 && state.age < 30 && chance(0.008 + t.tension / 2500)
                  ? u("drift")
                  : (t.tension = Math.max(0, t.tension + rint(-3, 3))))
          : state.parents.some((e) => e.dead) && (t.status = "widowed")),
      "married" !== t.status)
    )
      for (const e of n()) {
        const r = d(e.role);
        if (!r && a(e) < 70 && state.age > (t.divorcedAt ?? -1) && chance(0.07)) $(e);
        else if (r && state.age > r.married)
          if (chance(0.025 + 0.06 * (r.reports || 0) + (r.kindness < 25 ? 0.02 : 0))) v(r);
          else if (!state.prison && state.age >= 4 && state.age < 18 && r.kindness < 45 && chance(0.22))
            queuePopup(() => b(r));
          else {
            const t = "f" === e.gender ? a(e) : relAge(r);
            if (t >= 20 && t <= 44 && chance(0.06) && state.family.length < 45) {
              const t = newBaby("halfsibling", "Father" === e.role ? SURNAME : r.last);
              (t.of = e.role),
                say(
                  L("FAMILY_DIVORCE_MY_AND_MY_HAD_A", { O: o(e), FIRST: e.first, VALUE: "f" === r.g ? "stepmother" : "stepfather", FIRST_2: r.first, VALUE_2: "m" === t.g ? "boy" : "girl", VALUE_3: "m" === t.g ? "half-brother" : "half-sister", FIRST_3: t.first }),
                );
            }
          }
      }
  }),
    (window.FAMILY_DIV = {
      affair: function (t, a) {
        const r = e();
        if ("married" !== r.status) return;
        const o = chance(0.15 + a / 500)
          ? chance(0.6)
            ? "next"
            : "later"
          : chance(0.55)
            ? "forgive"
            : "sour";
        (r.affair = {
          by: t.role,
          year: state.age,
          outcome: o,
          due: "next" === o ? state.age + 1 : "later" === o ? state.age + rint(2, 5) : null,
        }),
          (r.tension = Math.min(100, r.tension + ("forgive" === o ? 10 : 30)));
      },
      divorce: u,
      custodyHearing: g,
      remarry: $,
      troubleAtHome: y,
      evilStep: b,
      stepDivorce: v,
      PM: e,
    });
})();
