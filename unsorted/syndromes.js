/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
(() => {
  const e = [
      ["b", "A toddler at the park screamed and ran to {his} mom when {he} saw your furry face."],
      ["b", L("SYNDROMES_A_LADY_LEANED_INTO_YOUR")],
      ["b", L("SYNDROMES_ANOTHER_BABY_AT_DAYCARE_WOULDN")],
      ["b", L("SYNDROMES_A_KID_AT_THE_PLAYGROUND")],
      ["b", L("SYNDROMES_THE_PHOTOGRAPHER_AT_THE_MALL")],
      ["b", L("SYNDROMES_AT_YOUR_FIRST_BIRTHDAY_PARTY")],
      ["b", L("SYNDROMES_AN_OLD_MAN_IN_THE")],
      ["b", L("SYNDROMES_THE_KIDS_AT_DAYCARE_WOULDN")],
      ["k", L("SYNDROMES_A_KID_IN_YOUR_CLASS")],
      ["k", L("SYNDROMES_NOBODY_WOULD_SIT_NEXT_TO")],
      ["k", L("SYNDROMES_A_GIRL_AT_SCHOOL_TOLD")],
      ["k", L("SYNDROMES_AT_RECESS_A_GROUP_OF")],
      ["k", "A little kid at the supermarket burst into tears and hid behind {his} dad when you walked by."],
      ["k", L("SYNDROMES_YOUR_CLASS_PHOTO_CAME_BACK")],
      ["k", L("SYNDROMES_AT_A_SLEEPOVER_THE_OTHER")],
      ["k", L("SYNDROMES_KIDS_AT_SCHOOL_STARTED_A")],
      ["k", L("SYNDROMES_A_SUBSTITUTE_TEACHER_ASKED_YOU")],
      ["k", L("SYNDROMES_ON_HALLOWEEN_A_GROUP_OF")],
      ["k", L("SYNDROMES_A_KID_AT_THE_POOL")],
      ["k", L("SYNDROMES_NOBODY_PICKED_YOU_FOR_THEIR")],
      ["k", L("SYNDROMES_A_BOY_AT_SCHOOL_BARKED")],
      ["k", 'Your best friend stopped hanging out with you because {his} parents said you were "strange."'],
      ["t", L("SYNDROMES_SOMEONE_FILMED_YOU_AT_SCHOOL")],
      ["t", 'Your crush said you were sweet, but {he} could "never date someone hairier than {his} dad."'],
      ["t", L("SYNDROMES_A_GROUP_OF_KIDS_PUT")],
      ["t", L("SYNDROMES_AT_A_PARTY_SOMEONE_TRIED")],
      ["t", L("SYNDROMES_A_TEACHER_MADE_A_JOKE")],
      ["t", L("SYNDROMES_YOU_OVERHEARD_CLASSMATES_MAKING_BETS")],
      ["t", L("SYNDROMES_A_KID_AT_THE_MALL")],
      ["t", "Your prom date cancelled the night before. {He} didn't say why. You know why."],
      ["t", L("SYNDROMES_SOME_KIDS_LEFT_A_FULL")],
      ["t", L("SYNDROMES_A_NEW_KID_AT_SCHOOL")],
      ["a", "A child in the waiting room clung to {his} mother and wouldn't stop staring at you."],
      ["a", L("SYNDROMES_A_JOB_INTERVIEWER_KEPT_GLANCING")],
      ["a", L("SYNDROMES_SOMEONE_ON_A_DATING_APP")],
      ["a", L("SYNDROMES_A_CIRCUS_MANAGER_HANDED_YOU")],
      ["a", L("SYNDROMES_A_WOMAN_PULLED_HER_KIDS")],
      ["a", L("SYNDROMES_A_BARTENDER_REFUSED_TO_SERVE")],
      ["a", L("SYNDROMES_A_STRANGER_ON_THE_SUBWAY")],
      ["a", L("SYNDROMES_SOMEONE_POSTED_A_BLURRY_PHOTO")],
      ["a", "A kid trick-or-treating at your door dropped {his} candy bag and ran."],
      ["a", L("SYNDROMES_YOUR_NEIGHBORS_COMPLAINED_TO_THE")],
      ["a", L("SYNDROMES_A_COWORKER_ASKED_IF_YOU")],
      ["a", L("SYNDROMES_AT_A_WEDDING_THE_PHOTOGRAPHER")],
    ],
    t = {
      b: null,
      k: [
        [FL_I18N.L("KID_EVENTS_CRY"), -1],
        [L("SYNDROMES_GROWL_BACK"), 1],
        [L("MILEV_GREENBERETS_WALK_AWAY"), 0],
      ],
      t: [
        [L("MILEV_GENERAL_LAUGH_IT_OFF"), 0],
        [L("SYNDROMES_GET_ANGRY"), 1],
        [L("SYNDROMES_GO_SOMEWHERE_TO_BE_ALONE"), -1],
      ],
      a: [
        [L("MILEV_GENERAL_IGNORE_IT"), 0],
        [L("SYNDROMES_EXPLAIN_YOUR_CONDITION"), -1],
        [L("SYNDROMES_SNAP_AT_THEM"), 1],
      ],
    },
    o = [
      ["b", "scare", L("SYNDROMES_A_NURSE_DROPPED_A_TRAY")],
      ["b", "scare", L("SYNDROMES_A_TODDLER_AT_THE_PARK")],
      ["b", "scare", L("SYNDROMES_STRANGERS_KEPT_PEEKING_INTO_YOUR")],
      ["b", "scare", L("SYNDROMES_ANOTHER_BABY_AT_DAYCARE_CRIED")],
      ["b", "scare", L("SYNDROMES_YOUR_GRANDPARENTS_REFUSED_TO_HOLD")],
      ["b", "scare", L("SYNDROMES_A_MALL_SANTA_FROZE_THEN")],
      ["b", "scare", L("SYNDROMES_A_PASTOR_AT_YOUR_BAPTISM")],
      ["k", "scare", L("SYNDROMES_A_KID_AT_SCHOOL_FAINTED")],
      ["k", "scare", L("SYNDROMES_NOBODY_WOULD_TRADE_LUNCHES_WITH")],
      [
        "k",
        "scare",
        L("SYNDROMES_A_SUBSTITUTE_TEACHER_CALLED_THE"),
      ],
      ["k", "scare", L("SYNDROMES_KIDS_AT_SCHOOL_TOLD_EVERYONE")],
      ["k", "scare", L("SYNDROMES_A_YOUNGER_KID_AT_THE")],
      ["k", "scare", L("SYNDROMES_A_DOG_AT_THE_PARK")],
      [
        "k",
        "scare",
        L("SYNDROMES_YOUR_CLASS_FIELD_TRIP_TO"),
      ],
      ["k", "scare", L("SYNDROMES_AT_A_BIRTHDAY_PARTY_THE")],
      [
        "k",
        "scare",
        L("SYNDROMES_A_KID_ON_THE_BUS"),
      ],
      ["k", "scare", L("SYNDROMES_ON_PICTURE_DAY_THE_PHOTOGRAPHER")],
      ["k", "scare", "A neighbor kid's mom told {him} not to play with you anymore."],
      [
        "t",
        "scare",
        L("SYNDROMES_SOMEONE_AT_SCHOOL_MADE_A"),
      ],
      ["t", "scare", L("SYNDROMES_A_NEW_STUDENT_SCREAMED_IN")],
      ["t", "scare", 'Your date to the dance said {he}\'d go, but only if "the other one stays quiet."'],
      ["t", "scare", L("SYNDROMES_A_VIDEO_OF_YOU_EATING")],
      ["t", "scare", L("SYNDROMES_KIDS_AT_SCHOOL_DARED_EACH")],
      ["t", "scare", L("SYNDROMES_A_DRIVING_INSTRUCTOR_REFUSED_TO")],
      ["t", "scare", L("SYNDROMES_SOMEONE_LEFT_A_HORROR_MOVIE")],
      ["a", "scare", L("SYNDROMES_A_WOMAN_ON_THE_BUS")],
      ["a", "scare", L("SYNDROMES_A_JOB_INTERVIEWER_ASKED_WHICH")],
      ["a", "scare", L("SYNDROMES_A_WAITER_BROUGHT_TWO_MENUS")],
      [
        "a",
        "scare",
        L("SYNDROMES_KIDS_TRICK_OR_TREATING_AT"),
      ],
      ["a", "scare", L("SYNDROMES_A_HOTEL_CLERK_INSISTED_ON")],
      ["a", "scare", L("SYNDROMES_A_MAN_AT_THE_AIRPORT")],
      ["a", "scare", L("SYNDROMES_YOUR_NEW_NEIGHBORS_PUT_UP")],
      [
        "a",
        "scare",
        L("SYNDROMES_SOMEONE_CALLED_THE_POLICE_ON"),
      ],
      [
        "a",
        "scare",
        L("SYNDROMES_A_FORTUNE_TELLER_LOOKED_AT"),
      ],
      ["a", "scare", L("SYNDROMES_A_LITTLE_GIRL_IN_THE")],
      ["a", "scare", L("SYNDROMES_A_BARBER_CHARGED_YOU_DOUBLE")],
      ["", "scare", L("SYNDROMES_SOMEBODY_STARTED_A_RUMOR_THAT")],
      ["", "scare", L("SYNDROMES_A_STREET_PREACHER_POINTED_AT")],
      [
        "k",
        "fame",
        L("SYNDROMES_A_LOCAL_NEWS_STATION_WANTS"),
      ],
      ["k", "fame", L("SYNDROMES_A_KIDS_TV_SHOW_WANTS")],
      ["k", "fame", L("SYNDROMES_A_SCIENCE_MAGAZINE_WANTS_TO")],
      ["t", "fame", L("SYNDROMES_A_POPULAR_YOUTUBER_WANTS_TO")],
      ["t", "fame", L("SYNDROMES_A_DOCUMENTARY_CREW_WANTS_TO")],
      ["t", "fame", L("SYNDROMES_A_TEEN_MAGAZINE_WANTS_TO")],
      ["t", "fame", L("SYNDROMES_A_LATE_NIGHT_TALK_SHOW")],
      ["a", "fame", L("SYNDROMES_A_NATIONAL_NEWSPAPER_WANTS_TO")],
      ["a", "fame", L("SYNDROMES_A_PODCAST_HOST_WANTS_TO")],
      ["a", "fame", L("SYNDROMES_A_MORNING_TV_SHOW_WANTS")],
      [
        "a",
        "fame",
        L("SYNDROMES_A_STREAMING_SERVICE_WANTS_TO"),
      ],
      [
        "a",
        "fame",
        L("SYNDROMES_A_MEDICAL_UNIVERSITY_WANTS_YOU"),
      ],
      ["a", "fame", L("SYNDROMES_A_FAMOUS_INTERVIEWER_FLEW_IN")],
      ["a", "fame", L("SYNDROMES_A_GUINNESS_WORLD_RECORDS_OFFICIAL")],
      ["", "fame", L("SYNDROMES_A_REPORTER_SHOWED_UP_AT")],
      ["", "fame", L("SYNDROMES_A_MAGAZINE_WANTS_TO_PHOTOGRAPH")],
      ["b", "twin", "You wanted to sleep. {t} wanted to scream. Nobody in the house slept."],
      [
        "b",
        "twin",
        "{t} wanted the bottle first. You wanted it first. You both screamed until your mom got a second bottle.",
      ],
      ["b", "twin", "You tried to crawl left. {t} tried to crawl right. You went nowhere."],
      ["b", "twin", "{t} spat out the mashed peas. You liked the mashed peas."],
      ["b", "twin", '{t} learned to say "no" before you did. {T_he} says it a lot.'],
      ["k", "twin", "{t} wants to play outside. You want to play video games."],
      ["k", "twin", "{t} wants to wear the blue shirt. You want the red one."],
      ["k", "twin", "{t} told on you to your parents for something you both did."],
      ["k", "twin", "{t} wants to quit piano lessons. You love piano."],
      [
        "k",
        "twin",
        "You did your homework. {t} wrote silly answers on half of it while you weren't looking.",
      ],
      ["k", "twin", "{t} wants pizza for dinner. You want tacos."],
      ["k", "twin", "{t} laughed at the kid who was making fun of you. You didn't think it was funny."],
      ["k", "twin", "{t} wants to stay up late. You're exhausted."],
      ["k", "twin", "{t} keeps singing the same song over and over while you're trying to read."],
      ["k", "twin", "{t} wants to be friends with the kid you can't stand."],
      ["k", "twin", "{t} wants a puppy. You're scared of dogs."],
      ["t", "twin", "{t} has a crush on someone. You think they're awful."],
      ["t", "twin", "{t} wants to go to the party. You want to study for the test."],
      ["t", "twin", "{t} keeps texting people from your phone."],
      ["t", "twin", "{t} wants to dye your hair green. Your shared hair."],
      ["t", "twin", "{t} wants to try out for the football team. You want to join the chess club."],
      ["t", "twin", "{t} told your crush exactly what you think about {T_him}. Everything."],
      ["t", "twin", "{t} wants to sneak out. If {T_he} goes, you go too."],
      ["t", "twin", "{t} doesn't want to learn to drive. You do. You share one pair of hands."],
      ["t", "twin", "{t} wants to get a tattoo. On your arm."],
      ["t", "twin", "{t} picked a fight with the biggest kid at school. You had to run away with {T_him}."],
      ["t", "twin", "{t} wants to go vegetarian. That means you do too."],
      ["a", "twin", "{t} wants to move to a big city. You like where you live."],
      ["a", "twin", "{t} keeps falling asleep during your job interviews."],
      ["a", "twin", "{t} wants to go out drinking tonight. You have work in the morning."],
      ["a", "twin", "{t} doesn't like your partner. {T_He} says so, out loud, at dinner."],
      ["a", "twin", "{t} spent your shared savings on concert tickets."],
      ["a", "twin", "{t} wants kids. You're not sure."],
      ["a", "twin", "{t} wants to quit your job and travel the world."],
      ["a", "twin", "{t} keeps answering your phone calls in a fake accent."],
      ["a", "twin", "{t} wants to adopt a cat. You're allergic. Well, one of you is."],
      ["a", "twin", "{t} snores. Right next to your ear. Every night."],
      ["a", "twin", "{t} wants to vote for the other candidate."],
      ["a", "twin", "{t} ate an entire cake while you were trying to diet."],
      ["a", "twin", "{t} wants to go skydiving for your birthday. Your shared birthday."],
      ["a", "twin", "{t} insulted your boss, and your boss thinks it was you."],
      ["a", "twin", "{t} wants to repaint the whole house purple."],
      ["", "twin", "{t} won't stop humming during movies."],
      ["", "twin", "{t} says you never let {T_him} choose anything."],
      ["", "twin", "{t} had a nightmare and woke you both up screaming."],
      ["b", "doctor", L("SYNDROMES_A_TEAM_OF_DOCTORS_FROM")],
      ["b", "doctor", L("SYNDROMES_YOUR_PEDIATRICIAN_ASKED_IF_HE")],
      ["k", "doctor", L("SYNDROMES_A_MEDICAL_STUDENT_AT_THE")],
      [
        "k",
        "doctor",
        L("SYNDROMES_THE_SCHOOL_NURSE_CALLED_YOUR"),
      ],
      [
        "t",
        "doctor",
        "A surgeon offered to talk to your family about separating you. {t} said absolutely not.",
      ],
      ["t", "doctor", L("SYNDROMES_A_GENETICIST_WANTS_A_BLOOD")],
      ["a", "doctor", L("SYNDROMES_A_RESEARCH_LAB_IS_OFFERING")],
      ["a", "doctor", L("SYNDROMES_A_DOCTOR_ASKED_WHICH_OF")],
      ["a", "doctor", L("SYNDROMES_YOUR_INSURANCE_COMPANY_SENT_A")],
      ["", "doctor", L("SYNDROMES_A_DOCTOR_AT_A_CONFERENCE")],
    ],
    a = [
      ["Let {t} win", "let"],
      [L("MILEV_GENERAL_ARGUE_ABOUT_IT"), "argue"],
      [L("SYNDROMES_FIND_A_COMPROMISE"), "deal"],
    ],
    r = {
      let: [
        "{t} looked smug for the rest of the day.",
        '{t} said "thank you" for once.',
        "You did it {t}'s way. It wasn't that bad.",
      ],
      argue: [
        L("SYNDROMES_YOU_ARGUED_FOR_AN_HOUR"),
        L("SYNDROMES_YOU_BOTH_STOPPED_TALKING_TO"),
        L("SYNDROMES_THE_ARGUMENT_ENDED_WHEN_YOU"),
      ],
      deal: [
        L("SYNDROMES_YOU_AGREED_TO_TAKE_TURNS"),
        "{t} grumbled but agreed.",
        "You flipped a coin. {t} wanted best two out of three.",
      ],
    },
    n = [
      [L("SYNDROMES_WAVE_WITH_BOTH_HEADS"), 1],
      [L("MILEV_GENERAL_LOOK_AWAY"), -1],
      [L("SYNDROMES_EXPLAIN_YOUR_CONDITION"), 0],
    ],
    i = () => (state.age <= 3 ? "b" : state.age <= 12 ? "k" : state.age <= 17 ? "t" : "a"),
    s = (e) => (state.genes || []).includes(e),
    h = () =>
      "f" === PG()
        ? { he: "she", He: FL_I18N.L("LIFE_EVENTS_SHE"), him: "her", his: "her" }
        : { he: "he", He: "He", him: "him", his: "his" },
    d = () => (state.twinHead && state.twinHead.g) || PG(),
    u = () => (state.twinHead ||= { name: uname(PG()), g: PG(), rel: rint(40, 70) }),
    l = (e) => {
      const t = "f" === d() ? { he: "she", He: FL_I18N.L("LIFE_EVENTS_SHE"), him: "her" } : { he: "he", He: "He", him: "him" },
        o = h(),
        a = chance(0.5) ? o : h();
      return e
        .replace(/\{t\}/g, s("chimera") ? u().name : L("SYNDROMES_YOUR_OTHER_HEAD"))
        .replace(/\{T_he\}/g, t.he)
        .replace(/\{T_He\}/g, t.He)
        .replace(/\{T_him\}/g, t.him)
        .replace(/\{he\}/g, a.he)
        .replace(/\{He\}/g, a.He)
        .replace(/\{him\}/g, a.him)
        .replace(/\{his\}/g, a.his);
    },
    c = () => (state.synSeen ||= []),
    y = (e) => {
      let t = e.filter((e) => !c().includes(e.text));
      t.length || ((state.synSeen = c().filter((t) => !e.some((e) => e.text === t))), (t = e));
      const o = pickR(t);
      return c().push(o.text), o;
    },
    w = (e, t, o) => {
      (state.stats.Happiness = clamp(state.stats.Happiness + e)), mindBump(o, t), renderStats();
    },
    m = () => {
      const e = mindOf();
      return `<div class="ev-bars nb"><b>${FL_I18N.L("LIFE_EVENTS_HAPPINESS")}</b><i><u style="width:${Math.max(1, state.stats.Happiness)}%;background:${barCol(state.stats.Happiness)}"></u></i><b>${FL_I18N.L("SETUP_AND_MENTAL_HEALTH")}</b><i><u style="width:${Math.max(1, e.mh)}%;background:${barCol(e.mh)}"></u></i></div>`;
    },
    p = () => s("hypertrichosis") && state.stats.Looks < 40;
  function g() {
    const o = i(),
      a = y(e.filter((e) => e[0] === o).map((e) => ({ text: e[1] }))),
      r = p() ? 1 + (40 - state.stats.Looks) / 40 : 0.6,
      n = (e = 0) =>
        w(
          -Math.round(rint(3, 7) * r) + e,
          -Math.round(rint(2, 5) * r),
          Math.max(1, Math.round(rint(1, 3) * r)),
        ),
      s = l(a.text),
      h = t[o];
    if ((say(s.replace(/\byour\b/gi, "my").replace(/\byou\b/g, "me")), !h))
      return n(), notice(L("SETUP_AND_WEREWOLF_SYNDROME"), s, null, !0, m());
    jCard({
      tag: L("SETUP_AND_WEREWOLF_SYNDROME"),
      iconSrc: "genes/hypertrichosis.png",
      title: pickR([FL_I18N.L("SYNDROMES_STARES"), FL_I18N.L("SYNDROMES_SCARED"), FL_I18N.L("SYNDROMES_WHISPERS"), L("SYNDROMES_CRUEL_WORLD")]),
      surprise: !0,
      lead: `${s}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      choices: h.map(([e, t]) => [
        e,
        () => {
          n(1 === t ? 1 : -1 === t ? -2 : 0),
            setTimeout(
              () =>
                notice(
                  e,
                  1 === t
                    ? L("SYNDROMES_YOU_STOOD_YOUR_GROUND_IT")
                    : -1 === t
                      ? L("SYNDROMES_IT_STAYED_WITH_YOU_ALL")
                      : L("SYNDROMES_YOU_GOT_THROUGH_IT"),
                  null,
                  !0,
                  m(),
                ),
              60,
            );
        },
      ]),
    });
  }
  function f() {
    const e = i(),
      t = o.filter((t) => !t[0] || t[0] === e).map((e) => ({ kind: e[1], text: e[2] })),
      s = pickR(
        "b" === e
          ? ["scare", "twin", "doctor"]
          : ["scare", "scare", "twin", "twin", "twin", "fame", "doctor"],
      ),
      h = y(t.filter((e) => e.kind === s).length ? t.filter((e) => e.kind === s) : t),
      c = l(h.text),
      p = u();
    if ("b" === e || "doctor" === h.kind)
      return (
        "scare" === h.kind && w(-rint(1, 3), -rint(0, 2), rint(0, 1)),
        say(c.replace(/\byour\b/gi, "my").replace(/\byou\b/g, "me")),
        notice("twin" === h.kind ? p.name : FL_I18N.L("SYNDROMES_CHIMERA"), c, null, !0, m())
      );
    if ("scare" === h.kind)
      return jCard({
        tag: L("SETUP_AND_CHIMERA_BODY"),
        iconSrc: "genes/chimera.png",
        title: pickR([L("SYNDROMES_TWO_HEADS"), FL_I18N.L("SYNDROMES_STARES"), FL_I18N.L("SYNDROMES_FRIGHTENED")]),
        surprise: !0,
        lead: `${c}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        choices: n.map(([e, t]) => [
          e,
          () => {
            w(-rint(2, 5) + t, -rint(1, 4), rint(0, 2)),
              say(
                L("FAMILY_DRAMA_I_CHOSE_TO", { REPLACE: c.replace(/\byour\b/gi, "my").replace(/\byou\b/g, "me"), TO_LOWER_CASE: e.toLowerCase() }),
              ),
              setTimeout(
                () =>
                  notice(
                    e,
                    t > 0
                      ? L("SYNDROMES_BOTH_OF_YOUR_HEADS_SMILED")
                      : t < 0
                        ? L("SYNDROMES_YOU_WISHED_YOU_COULD_HIDE")
                        : L("SYNDROMES_SOME_PEOPLE_LISTENED_SOME_DIDN"),
                    null,
                    !0,
                    m(),
                  ),
                60,
              );
          },
        ]),
      });
    if ("fame" === h.kind)
      return jCard({
        tag: L("SETUP_AND_CHIMERA_BODY"),
        iconSrc: "emoji/1f3a4.png",
        title: L("SYNDROMES_INTERVIEW_REQUEST"),
        surprise: !0,
        lead: `${c}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        choices: [
          [
            L("ACCOUNT_SECURITY_DO_THE_INTERVIEW"),
            () => {
              const e = state.art;
              let t = L("SYNDROMES_PEOPLE_WERE_FASCINATED_BY_YOUR");
              if (e) {
                const o = rint(3, 8);
                (e.fameOn = !0),
                  (e.fame = clamp(Math.min(Math.max(e.fame || 0, 0) + o, Math.max(e.fame || 0, 25)))),
                  (t += FL_I18N.L("SYNDROMES_YOU_RE_A_LITTLE_BIT"));
              }
              w(rint(2, 6), rint(1, 3), 0),
                say(L("SYNDROMES_I_GAVE_AN_INTERVIEW_ABOUT")),
                setTimeout(() => notice(L("SYNDROMES_ON_THE_AIR"), t, null, !0), 60);
            },
          ],
          [
            L("SYNDROMES_LET_YOUR_TWIN_DO_THE"),
            () => {
              const e = state.art;
              e &&
                ((e.fameOn = !0),
                (e.fame = clamp(Math.min((e.fame || 0) + rint(2, 6), Math.max(e.fame || 0, 25))))),
                (p.rel = clamp(p.rel + rint(4, 9))),
                w(rint(0, 3), 0, 0),
                say(L("SYNDROMES_I_LET_DO_THE_INTERVIEW", { NAME: p.name })),
                setTimeout(
                  () =>
                    notice(
                      L("SYNDROMES_STAR_OF_THE_SHOW"),
                      L("SYNDROMES_LOVED_THE_SPOTLIGHT_THE_AUDIENCE", { NAME: p.name, NAME_2: p.name }),
                      null,
                      !0,
                    ),
                  60,
                );
            },
          ],
          [
            L("MILEV_RAIDERS_TURN_IT_DOWN"),
            () => {
              say(L("SYNDROMES_I_TURNED_DOWN_AN_INTERVIEW"));
            },
          ],
        ],
      });
    const g = "f" === d() ? "her" : "him";
    jCard({
      tag: L("SETUP_AND_CHIMERA_BODY"),
      iconSrc: "genes/chimera.png",
      title: FL_I18N.L("SYNDROMES_DISAGREES", { NAME: p.name }),
      surprise: !0,
      lead: `${c}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      bars: [[L("SYNDROMES_YOUR_OTHER_HEAD_2", { NAME: p.name }), p.rel]],
      choices: a.map(([e, t]) => [
        l(e),
        () => {
          "let" === t
            ? ((p.rel = clamp(p.rel + rint(4, 8))), w(-rint(1, 3), 0, 0))
            : "argue" === t
              ? ((p.rel = clamp(p.rel - rint(5, 10))), w(-rint(2, 5), -rint(1, 3), rint(0, 2)))
              : ((p.rel = clamp(p.rel + rint(1, 4))), w(rint(0, 2), 0, 0)),
            say(
              L("SYNDROMES_MY_OTHER_HEAD_AND_I", { NAME: p.name, VALUE: "let" === t ? L("SYNDROMES_I_LET_WIN", { G: g }) : "argue" === t ? L("SYNDROMES_WE_ARGUED") : L("SYNDROMES_WE_WORKED_IT_OUT") }),
            ),
            setTimeout(() => notice(e.replace("{t}", p.name), l(pickR(r[t])), null, !0), 60);
        },
      ]),
    });
  }
  (window.SYNDROME = {
    shun: () => p() && chance(0.25 + ((40 - state.stats.Looks) / 40) * 0.5),
    WOLF: e,
    CHIM: o,
  }),
    document.getElementById("ageBtn").addEventListener("click", () => {
      if (state.dead || state.age < 1 || state.prison) return;
      const e = [];
      s("hypertrichosis") && chance(p() ? 0.55 : 0.15) && e.push(g),
        s("chimera") && chance(0.6) && e.push(f),
        e.length && queueRoll(pickR(e));
    });
})();
