/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
!(function (e) {
  const t = (e, t = 0, i = 100) => Math.max(t, Math.min(i, e));
  function i(e, t = Math.random) {
    const i = e.filter((e) => e.weight > 0),
      n = i.reduce((e, t) => e + t.weight, 0);
    if (!n) throw new Error(L("LIFE_EVENTS_AN_EVENT_NEEDS_AT_LEAST"));
    let s = t() * n;
    for (const e of i) if (((s -= e.weight), s < 0)) return e;
    return i[i.length - 1];
  }
  const n = (e, i, n = 0) => t(e + 0.003 * (i.rel ?? 50) + 0.003 * (i.receptiveness ?? 50) - n, 0.08, 0.9),
    s = (e) => (e.mind ||= { confidence: 55, stress: 20 }),
    o = { happiness: FL_I18N.L("LIFE_EVENTS_HAPPINESS"), health: FL_I18N.L("KID_EVENTS_HEALTH"), smarts: FL_I18N.L("LIFE_EVENTS_SMARTS"), looks: FL_I18N.L("LIFE_EVENTS_LOOKS") };
  function a(e, i = {}, n = null) {
    const a = {};
    for (const [r, h] of Object.entries(i))
      if (Number.isFinite(h) && h)
        if (o[r]) {
          const i = o[r],
            n = e.stats[i];
          (e.stats[i] = t(n + h)), (a[r] = e.stats[i] - n);
        } else if ("confidence" === r || "stress" === r) {
          const i = s(e),
            n = i[r];
          (i[r] = t(n + h)), (a[r] = i[r] - n);
        } else if ("relationship" === r && n) {
          const e = n.rel ?? 50;
          (n.rel = t(e + h)), (a.relationship = n.rel - e);
        } else if ("perf" === r && e.job) {
          const i = e.job.perf ?? 50;
          (e.job.perf = t(i + h)), (a.perf = e.job.perf - i);
        } else if ("money" === r) {
          const t = e.money;
          (e.money = Math.max(0, t + h)), (a.money = e.money - t);
        }
    return a;
  }
  function r(e, t) {
    const i = (e.conditions ||= []),
      n = i.find((e) => e.id === t.id && e.source === t.source);
    return n
      ? ((n.remainingYears = Math.max(n.remainingYears, t.remainingYears)), n)
      : (i.push({ ...t, since: e.age }), t);
  }
  const h = (e, t, i) => {
      e.conditions = (e.conditions || []).filter((e) => !(e.id === t && (!i || e.source === i)));
    },
    c = (e) =>
      "f" === e.g
        ? { he: "she", him: "her", his: "her", He: FL_I18N.L("LIFE_EVENTS_SHE") }
        : { he: "he", him: "him", his: "his", He: "He" },
    p = [
      {
        id: "private_screenshot",
        title: FL_I18N.L("NAME_FAMILY_SCREENSHOT"),
        icon: "emoji/1f4f1.png",
        minAge: 13,
        cooldown: 8,
        who: (e) => e.friend(),
        text: (e) =>
          L("LIFE_EVENTS_YOUR_FRIEND_POSTED_A_PRIVATE", { FIRST: e.first }),
        onEnter: { happiness: -3, confidence: -2 },
        choices: (e) => [
          [
            L("LIFE_EVENTS_TELL_TO_DELETE_IT", { HIM: c(e).him }),
            () => [
              {
                weight: n(0.35, e),
                text: L("LIFE_EVENTS_APOLOGIZED_AND_DELETED_THE_SCREENSHOT", { FIRST: e.first }),
                effects: { happiness: 3, relationship: 2 },
              },
              {
                weight: 1 - n(0.35, e),
                text: L("LIFE_EVENTS_ROLLED_EYES_AND_LEFT_IT", { FIRST: e.first, HIS: c(e).his }),
                effects: { happiness: -4, relationship: -8 },
              },
            ],
          ],
          [
            L("LIFE_EVENTS_EXPLAIN_WHY_IT_HURT"),
            () => [
              {
                weight: n(0.4, e),
                text: L("LIFE_EVENTS_APOLOGIZED_AND_DELETED_IT_YOU", { FIRST: e.first }),
                effects: { happiness: 4, relationship: 3 },
              },
              {
                weight: 1 - n(0.4, e),
                text: L("LIFE_EVENTS_SAID_YOU_WERE_OVERREACTING_YOU", { FIRST: e.first }),
                effects: { happiness: -6, relationship: -8 },
              },
            ],
          ],
          [
            L("PARENT_EVENTS_LAUGH_ALONG"),
            () => [
              {
                weight: 1,
                text: L("LIFE_EVENTS_YOU_LAUGHED_IT_OFF_BUT"),
                effects: { happiness: -2, confidence: -2 },
              },
            ],
          ],
          [
            L("LIFE_EVENTS_SHARE_SOMETHING_EMBARRASSING_ABOUT", { HIM: c(e).him }),
            () => [
              {
                weight: 0.5,
                text: L("LIFE_EVENTS_THE_GROUP_CHAT_TURNED_ON", { FIRST: e.first }),
                effects: { happiness: 2, relationship: -15 },
              },
              {
                weight: 0.5,
                text: L("LIFE_EVENTS_IT_TURNED_INTO_A_HUGE"),
                effects: { happiness: -5, relationship: -20, stress: 6 },
                condition: {
                  id: "group_chat_feud",
                  remainingYears: 1,
                  annual: { happiness: -2 },
                  yearText: L("LIFE_EVENTS_THINGS_ARE_STILL_WEIRD_IN"),
                  endText: L("LIFE_EVENTS_THE_GROUP_CHAT_DRAMA_FINALLY"),
                },
              },
            ],
          ],
        ],
      },
      {
        id: "partner_criticizes",
        title: FL_I18N.L("LIFE_EVENTS_CRITICISM"),
        icon: "xc/grimace.png",
        minAge: 15,
        cooldown: 6,
        who: (e) => e.partner(),
        text: (e) => L("LIFE_EVENTS_YOUR_MADE_A_NASTY_COMMENT", { TITLE: e.title, FIRST: e.first }),
        onEnter: { happiness: -4, confidence: -4 },
        choices: (e) => [
          [
            L("LIFE_EVENTS_SET_A_BOUNDARY"),
            () => [
              {
                weight: n(0.3, e),
                text: L("LIFE_EVENTS_APOLOGIZED_AND_PROMISED_IT_WON", { FIRST: e.first }),
                effects: { happiness: 3, confidence: 3, relationship: 2 },
              },
              {
                weight: 1 - n(0.3, e),
                text: L("LIFE_EVENTS_SAID_YOU_RE_TOO_SENSITIVE", { FIRST: e.first }),
                effects: { happiness: -5, confidence: -2, relationship: -8 },
              },
            ],
          ],
          [
            L("LIFE_EVENTS_TALK_IT_THROUGH"),
            () => [
              {
                weight: n(0.4, e),
                text: L("LIFE_EVENTS_YOU_HAD_A_REAL_TALK", { FIRST: e.first, HE: c(e).he }),
                effects: { happiness: 4, confidence: 2, relationship: 5 },
              },
              {
                weight: 1 - n(0.4, e),
                text: L("LIFE_EVENTS_THE_TALK_WENT_NOWHERE"),
                effects: { happiness: -3, relationship: -4 },
              },
            ],
          ],
          [
            L("MILEV_PARARESCUE_BRUSH_IT_OFF"),
            () => [
              {
                weight: 1,
                text: L("LIFE_EVENTS_YOU_BRUSHED_IT_OFF_BUT"),
                effects: { happiness: -2, confidence: -3 },
                condition: {
                  id: "partner_criticism",
                  remainingYears: 2,
                  annual: { happiness: -2 },
                  yearText: L("LIFE_EVENTS_S_COMMENTS_ABOUT_YOUR_LOOKS", { FIRST: e.first }),
                  endText: L("LIFE_EVENTS_FINALLY_STOPPED_PICKING_ON_YOUR", { FIRST: e.first }),
                },
              },
            ],
          ],
          [
            L("LIFE_EVENTS_INSULT_BACK", { HIM: c(e).him }),
            () => [
              {
                weight: 0.65,
                text: L("LIFE_EVENTS_IT_TURNED_INTO_A_SCREAMING"),
                effects: { happiness: -4, relationship: -12, stress: 5 },
              },
              {
                weight: 0.35,
                text: L("LIFE_EVENTS_STORMED_OUT_AND_DIDN_T", { FIRST: e.first }),
                effects: { happiness: -6, relationship: -18, stress: 6 },
              },
            ],
          ],
        ],
      },
      {
        id: "haircut_mocked",
        title: L("LIFE_EVENTS_BAD_HAIR_DAY"),
        icon: "salon/scissors.png",
        minAge: 8,
        maxAge: 18,
        cooldown: 4,
        who: (e) => e.classmate(),
        text: (e) => L("LIFE_EVENTS_YOUR_CLASSMATE_KEEPS_MAKING_FUN", { FIRST: e.first }),
        onEnter: { happiness: -2, confidence: -2 },
        choices: (e) => [
          [
            L("MILEV_GENERAL_IGNORE_IT"),
            () => [
              {
                weight: 1,
                text: L("LIFE_EVENTS_YOU_IGNORED_BUT_THE_JOKES", { FIRST: e.first }),
                effects: { happiness: -2 },
                condition: {
                  id: "teasing",
                  remainingYears: 1,
                  annual: { happiness: -2, confidence: -2 },
                  yearText: L("LIFE_EVENTS_IS_STILL_TEASING_YOU_AT", { FIRST: e.first }),
                  endText: L("LIFE_EVENTS_FINALLY_GOT_BORED_OF_TEASING", { FIRST: e.first }),
                },
              },
            ],
          ],
          [
            L("LIFE_EVENTS_JOKE_ABOUT_IT"),
            () => [
              {
                weight: 0.55,
                text: L("LIFE_EVENTS_EVERYONE_LAUGHED_WITH_YOU_INSTEAD"),
                effects: { happiness: 3, confidence: 3 },
              },
              {
                weight: 0.45,
                text: L("LIFE_EVENTS_YOUR_JOKE_FELL_FLAT_AND", { FIRST: e.first }),
                effects: { happiness: -3, confidence: -2 },
              },
            ],
          ],
          [
            L("LIFE_EVENTS_ASK_TO_STOP", { HIM: c(e).him }),
            () => [
              {
                weight: n(0.25, e),
                text: L("LIFE_EVENTS_SHRUGGED_AND_DROPPED_IT", { FIRST: e.first }),
                effects: { happiness: 2, relationship: 2 },
              },
              {
                weight: 1 - n(0.25, e),
                text: L("LIFE_EVENTS_MOCKED_YOU_FOR_ASKING", { FIRST: e.first }),
                effects: { happiness: -4, relationship: -6 },
              },
            ],
          ],
          [
            L("LIFE_EVENTS_REPORT_IT_TO_A_TEACHER"),
            () => [
              {
                weight: 0.6,
                text: L("LIFE_EVENTS_A_TEACHER_HAD_A_WORD", { FIRST: e.first }),
                effects: { happiness: 3, relationship: -6 },
                endCondition: "teasing",
              },
              {
                weight: 0.4,
                text: L("LIFE_EVENTS_THE_TEACHER_DID_NOTHING_AND", { FIRST: e.first }),
                effects: { happiness: -4, relationship: -10 },
              },
            ],
          ],
        ],
      },
      {
        id: "boss_more_hours",
        title: FL_I18N.L("LIFE_EVENTS_OVERTIME"),
        icon: "occ/job-hours.png",
        minAge: 16,
        cooldown: 4,
        who: (e) => e.boss(),
        text: (e) => L("LIFE_EVENTS_YOUR_BOSS_WANTS_YOU_TO", { FIRST: e.first, EMP: e.emp }),
        choices: (e) => [
          [
            FL_I18N.L("MILEV_RANGERS_ACCEPT"),
            () => [
              {
                weight: 1,
                text: L("LIFE_EVENTS_YOU_AGREED_TO_THE_EXTRA"),
                effects: { perf: 8, stress: 10, happiness: -2 },
              },
            ],
          ],
          [
            FL_I18N.L("MILEV_GREENBERETS_NEGOTIATE"),
            () => [
              {
                weight: n(0.3, e),
                text: L("LIFE_EVENTS_YOUR_BOSS_AGREED_TO_PAY"),
                effects: { perf: 3, happiness: 4, stress: 5 },
                raise: 0.05,
              },
              {
                weight: 1 - n(0.3, e),
                text: L("LIFE_EVENTS_YOUR_BOSS_DIDN_T_LIKE"),
                effects: { perf: -4, happiness: -2, relationship: -5 },
              },
            ],
          ],
          [
            L("MILEV_DELTA_DECLINE_POLITELY"),
            () => [
              { weight: n(0.45, e), text: L("LIFE_EVENTS_YOUR_BOSS_SAID_THAT_WAS"), effects: { happiness: 1 } },
              {
                weight: 1 - n(0.45, e),
                text: L("LIFE_EVENTS_YOUR_BOSS_SEEMED_DISAPPOINTED_IN"),
                effects: { perf: -5, relationship: -4 },
              },
            ],
          ],
          [
            L("LIFE_EVENTS_RESPOND_ANGRILY"),
            () => [
              {
                weight: 0.75,
                text: L("LIFE_EVENTS_YOU_SNAPPED_AT_YOUR_BOSS"),
                effects: { perf: -15, relationship: -15, stress: 6 },
              },
              {
                weight: 0.25,
                text: L("LIFE_EVENTS_YOU_SNAPPED_AT_YOUR_BOSS_2"),
                effects: { perf: -25, relationship: -20, happiness: -4 },
              },
            ],
          ],
        ],
      },
      {
        id: "audition_rejected",
        title: FL_I18N.L("LIFE_EVENTS_REJECTED"),
        icon: "emoji/1f3ad.png",
        minAge: 14,
        cooldown: 6,
        who: (e) => e.casting(),
        text: (e) => L("LIFE_EVENTS_YOU_AUDITIONED_FOR_AND_DIDN", { ROLE: e.role }),
        onEnter: { happiness: -6, confidence: -3 },
        choices: (e) => [
          [
            L("LIFE_EVENTS_ASK_FOR_FEEDBACK"),
            () => [
              {
                weight: 0.6,
                text: L("LIFE_EVENTS_THE_CASTING_DIRECTOR_GAVE_YOU"),
                effects: { happiness: 2, confidence: 2 },
                practice: 1,
              },
              { weight: 0.4, text: L("LIFE_EVENTS_THE_CASTING_DIRECTOR_NEVER_REPLIED"), effects: { happiness: -2 } },
            ],
          ],
          [
            L("LIFE_EVENTS_PRACTICE_HARDER"),
            () => [
              {
                weight: 1,
                text: L("LIFE_EVENTS_YOU_THREW_YOURSELF_INTO_PRACTICE"),
                effects: { happiness: 1, confidence: 3, stress: 3 },
                practice: 2,
              },
            ],
          ],
          [
            L("LIFE_EVENTS_BLAME_THE_PANEL"),
            () => [
              {
                weight: 1,
                text: L("LIFE_EVENTS_YOU_COMPLAINED_ABOUT_THE_PANEL"),
                effects: { happiness: -1 },
              },
            ],
          ],
          [
            L("KID_EVENTS_GIVE_UP"),
            () => [
              {
                weight: 1,
                text: L("LIFE_EVENTS_YOU_DECIDED_ACTING_ISN_T"),
                effects: { happiness: -3, confidence: -4 },
              },
            ],
          ],
        ],
      },
      {
        id: "friend_cancels",
        title: L("LIFE_EVENTS_CANCELLED_PLANS"),
        icon: "emoji/1f4c5.png",
        minAge: 10,
        cooldown: 6,
        who: (e) => e.friend(),
        text: (e) =>
          L("LIFE_EVENTS_YOUR_FRIEND_CANCELLED_PLANS_WITH", { FIRST: e.first }),
        onEnter: { happiness: -2 },
        choices: (e) => [
          [
            L("LIFE_EVENTS_ASK_WHAT_S_WRONG"),
            () => [
              {
                weight: n(0.45, e),
                text: L("LIFE_EVENTS_ADMITTED_S_BEEN_GOING_THROUGH", { FIRST: e.first, HE: c(e).he }),
                effects: { happiness: 3, relationship: 8 },
              },
              {
                weight: 1 - n(0.45, e),
                text: L("LIFE_EVENTS_SAID_NOTHING_WAS_WRONG_AND", { FIRST: e.first }),
                effects: { happiness: -2, relationship: -2 },
              },
            ],
          ],
          [
            L("LIFE_EVENTS_OFFER_ANOTHER_DATE"),
            () => [
              {
                weight: n(0.4, e),
                text: L("LIFE_EVENTS_SHOWED_UP_THIS_TIME_AND", { FIRST: e.first }),
                effects: { happiness: 4, relationship: 5 },
              },
              {
                weight: 1 - n(0.4, e),
                text: L("LIFE_EVENTS_CANCELLED_AGAIN", { FIRST: e.first }),
                effects: { happiness: -4, relationship: -5 },
              },
            ],
          ],
          [
            L("LIFE_EVENTS_STOP_REACHING_OUT"),
            () => [
              {
                weight: 1,
                text: L("LIFE_EVENTS_YOU_STOPPED_TEXTING_YOU_DRIFTED", { FIRST: e.first }),
                effects: { happiness: -2, relationship: -15 },
              },
            ],
          ],
          [
            L("LIFE_EVENTS_ACCUSE_OF_AVOIDING_YOU", { HIM: c(e).him }),
            () => [
              {
                weight: 0.5,
                text: L("LIFE_EVENTS_GOT_DEFENSIVE_AND_IT_TURNED", { FIRST: e.first }),
                effects: { happiness: -5, relationship: -12 },
              },
              {
                weight: 0.5,
                text: L("LIFE_EVENTS_APOLOGIZED_AND_PROMISED_TO_MAKE", { FIRST: e.first }),
                effects: { happiness: 2, relationship: 2 },
              },
            ],
          ],
        ],
      },
      {
        id: "forgot_occasion",
        title: FL_I18N.L("LIFE_EVENTS_FORGOTTEN"),
        icon: "emoji/1f382.png",
        minAge: 16,
        cooldown: 5,
        who: (e) => e.partner(),
        text: (e) =>
          L("LIFE_EVENTS_YOUR_COMPLETELY_FORGOT_YOUR", { TITLE: e.title, FIRST: e.first, VALUE: ["birthday", "anniversary", L("LIFE_EVENTS_BIG_PROMOTION_PARTY")][Math.floor(3 * Math.random())] }),
        onEnter: { happiness: -4 },
        choices: (e) => [
          [
            L("LIFE_EVENTS_EXPLAIN_HOW_YOU_FEEL"),
            () => [
              {
                weight: n(0.4, e),
                text: L("LIFE_EVENTS_FELT_TERRIBLE_AND_MADE_IT", { FIRST: e.first }),
                effects: { happiness: 4, relationship: 4 },
              },
              {
                weight: 1 - n(0.4, e),
                text: L("LIFE_EVENTS_SAID_IT_WAS_NO_BIG", { FIRST: e.first }),
                effects: { happiness: -5, relationship: -6 },
              },
            ],
          ],
          [
            L("LIFE_EVENTS_PLAN_SOMETHING_TOGETHER"),
            () => [
              {
                weight: 1,
                text: L("LIFE_EVENTS_YOU_PLANNED_A_NIGHT_OUT"),
                effects: { happiness: 3, relationship: 5 },
              },
            ],
          ],
          [
            L("MILEV_RANGERS_SAY_NOTHING"),
            () => [
              {
                weight: 1,
                text: L("LIFE_EVENTS_YOU_SAID_NOTHING_BUT_IT"),
                effects: { happiness: -2 },
                condition: {
                  id: "resentment",
                  remainingYears: 2,
                  annual: { happiness: -2 },
                  yearText: L("LIFE_EVENTS_YOU_STILL_RESENT_FOR_FORGETTING", { FIRST: e.first }),
                  endText: L("LIFE_EVENTS_YOU_FINALLY_LET_GO_OF", { FIRST: e.first }),
                },
              },
            ],
          ],
          [
            L("LIFE_EVENTS_START_AN_ARGUMENT"),
            () => [
              {
                weight: 0.6,
                text: L("LIFE_EVENTS_IT_TURNED_INTO_A_HUGE_2"),
                effects: { happiness: -5, relationship: -12, stress: 5 },
              },
              {
                weight: 0.4,
                text: L("LIFE_EVENTS_APOLOGIZED_AFTER_THE_ARGUMENT_COOLED", { FIRST: e.first }),
                effects: { happiness: -1, relationship: -3 },
              },
            ],
          ],
        ],
      },
      {
        id: "appearance_insult",
        title: FL_I18N.L("LIFE_EVENTS_INSULTED"),
        icon: "emoji/1f620.png",
        minAge: 12,
        cooldown: 5,
        who: (e) => e.anyone(),
        text: (e) => L("LIFE_EVENTS_MADE_A_CRUEL_COMMENT_ABOUT", { FIRST: e.first }),
        onEnter: { happiness: -4, confidence: -3 },
        choices: (e) => [
          [
            L("LIFE_EVENTS_TELL_THEM_THAT_WASN_T"),
            () => [
              {
                weight: n(0.15, e),
                text: L("LIFE_EVENTS_APOLOGIZED_FOR_THE_COMMENT", { FIRST: e.first }),
                effects: { happiness: 3, confidence: 2, relationship: 2 },
              },
              {
                weight: 1 - n(0.15, e),
                text: L("LIFE_EVENTS_DISMISSED_YOUR_FEELINGS", { FIRST: e.first }),
                effects: { happiness: -5, confidence: -2, relationship: -8 },
              },
            ],
          ],
          [
            L("MILEV_GREENBERETS_WALK_AWAY"),
            () => [
              {
                weight: 1,
                text: L("LIFE_EVENTS_YOU_WALKED_AWAY_BUT_THE"),
                effects: { happiness: -1, relationship: -3 },
              },
            ],
          ],
          [
            L("LIFE_EVENTS_INSULT_THEM_BACK"),
            () => [
              {
                weight: 0.65,
                text: L("LIFE_EVENTS_THE_EXCHANGE_TURNED_INTO_AN"),
                effects: { happiness: -4, stress: 5, relationship: -12 },
              },
              {
                weight: 0.35,
                text: L("LIFE_EVENTS_SHOVED_YOU_AND_IT_GOT", { FIRST: e.first }),
                effects: { happiness: -10, health: -5, stress: 10, relationship: -20 },
              },
            ],
          ],
        ],
      },
    ];
  function f(e, t) {
    const i = (e.lifeEv ||= {});
    return p.filter(
      (t) =>
        e.age >= t.minAge && e.age <= (t.maxAge ?? 200) && (null == i[t.id] || e.age - i[t.id] >= t.cooldown),
    );
  }
  const d = {
    HAPPY_HIT: {
      awkward: 2,
      embarrassment: 4,
      conflict: 6,
      partTimeRejection: 8,
      drivingTestFail: 8,
      fullTimeRejection: 16,
      enemies: 16,
      breakup: 30,
      unfriended: 30,
      parentsDivorceAdult: 30,
      parentsDivorceKid: 50,
      spouseDeath: 50,
      cheatedOn: 50,
      childDeath: 100,
    },
    clamp: t,
    pickWeighted: i,
    reactChance: n,
    applyEffects: a,
    addCondition: r,
    tickConditions: function (e, t, i) {
      const n = (e.conditions ||= []),
        s = [];
      for (const o of n)
        o.lastTick !== t &&
          o.since !== e.age &&
          ((o.lastTick = t),
          a(e, o.annual || {}),
          --o.remainingYears <= 0 ? (s.push(o), o.endText && i(o.endText)) : o.yearText && i(o.yearText));
      e.conditions = n.filter((e) => !s.includes(e));
    },
    endCondition: h,
    EVENTS: p,
    eligibleEvents: f,
    begin: function (e, t, i = Math.random, n) {
      const s = f(e).filter((e) => !n || e.id === n);
      for (const n of [...s].sort(() => i() - 0.5)) {
        const s = n.who(t);
        if (!s) continue;
        (s.receptiveness ??= Math.floor(101 * i())), (e.lifeEv[n.id] = e.age);
        return { event: n, npc: s, enter: a(e, n.onEnter || {}, s), instance: `${n.id}:${e.age}`, done: !1 };
      }
      return null;
    },
    choose: function (e, t, n, s = Math.random) {
      if (t.done) return null;
      t.done = !0;
      const [o, c] = t.event.choices(t.npc)[n],
        p = i(c(), s),
        f = a(e, p.effects, t.npc);
      return (
        p.condition && r(e, { ...p.condition, source: t.npc.first }),
        p.endCondition && h(e, p.endCondition),
        p.practice && (e.auditionPractice = (e.auditionPractice || 0) + p.practice),
        p.raise && e.job && (e.job.pay = Math.round(e.job.pay * (1 + p.raise))),
        (e.journal ||= []).push({
          age: e.age,
          event: t.event.id,
          instance: t.instance,
          choice: o,
          text: p.text,
          changes: f,
        }),
        e.journal.length > 200 && e.journal.shift(),
        { label: o, text: p.text, changes: f }
      );
    },
    mind: s,
  };
  "undefined" != typeof module && module.exports && (module.exports = d), (e.LifeEvents = d);
})("undefined" != typeof window ? window : globalThis);
