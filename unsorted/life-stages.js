/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
(() => {
  const e = [
      [
        5,
        9,
        FL_I18N.L("KID_SOCIAL_PLAYDATE"),
        "1f3e0",
        "{n} came over for a playdate and wants to build a blanket fort.",
        [
          [
            L("LIFE_STAGES_BUILD_THE_BIGGEST_FORT_EVER"),
            { r: [4, 8], h: 4 },
            L("LIFE_STAGES_THE_FORT_COLLAPSED_TWICE_IT"),
          ],
          [L("PARENT_EVENTS_PLAY_VIDEO_GAMES_INSTEAD"), { r: [0, 3], h: 2 }, "{n} beat you at every game."],
          [L("LIFE_STAGES_SAY_YOU_WANT_TO_PLAY"), { r: [-8, -4], h: -1 }, "{n} went home early, sad."],
        ],
      ],
      [
        5,
        9,
        L("KID_EVENTS_LOST_TOOTH"),
        "1f9b7",
        "{n} lost a tooth at lunch and showed it to everyone.",
        [
          [
            L("LIFE_STAGES_SAY_THE_TOOTH_FAIRY_PAYS"),
            { r: [3, 6], h: 2 },
            "{n} believed you completely.",
          ],
          ["Show {him} your wobbly tooth too", { r: [2, 5], h: 3 }, L("LIFE_STAGES_YOU_STARTED_A_TOOTH_WIGGLING")],
          [L("LIFE_STAGES_SAY_EW"), { r: [-6, -2] }, "{n} put the tooth away, embarrassed."],
        ],
      ],
      [
        5,
        9,
        L("LIFE_STAGES_RECESS_RACE"),
        "1f3c3",
        "{n} challenged you to a race across the playground.",
        [
          [
            "Race {him}",
            { r: [2, 5], h: 4, hp: 1 },
            L("LIFE_STAGES_YOU_WON_BY_A_NOSE"),
            0.5,
            { r: [1, 3], h: -1 },
            "{n} won. {He} did a victory dance.",
          ],
          ["Let {him} win", { r: [4, 7], h: 1 }, "{n} was so proud. You were a good friend."],
          [L("LIFE_STAGES_SAY_RACING_IS_FOR_BABIES"), { r: [-7, -3] }, "{n} raced someone else."],
        ],
      ],
      [
        5,
        9,
        L("LIFE_STAGES_SHARING_SNACKS"),
        "1f96a",
        "{n} forgot {his} lunch and is staring at your sandwich.",
        [
          ["Give {him} half", { r: [5, 9], h: 2 }, "{n} said you're {his} best friend forever."],
          ["Trade for {his} juice box", { r: [1, 4], h: 1 }, L("LIFE_STAGES_A_FAIR_DEAL")],
          ["Eat it all in front of {him}", { r: [-9, -5], h: 1 }, "{n} told the teacher."],
        ],
      ],
      [
        5,
        9,
        L("FAMILY_EVENTS_IMAGINARY_FRIEND"),
        "1f47b",
        "{n} told you {he} has an imaginary friend named Mr. Wiggles.",
        [
          [L("LIFE_STAGES_ASK_TO_MEET_MR_WIGGLES"), { r: [4, 7], h: 3 }, L("LIFE_STAGES_MR_WIGGLES_IS_NOW_YOUR")],
          [L("LIFE_STAGES_SAY_IMAGINARY_FRIENDS_ARE_FAKE"), { r: [-6, -3] }, "{n} said Mr. Wiggles never liked you anyway."],
          [L("LIFE_STAGES_MAKE_UP_YOUR_OWN_IMAGINARY"), { r: [3, 6], h: 3 }, L("LIFE_STAGES_THE_IMAGINARY_FRIENDS_ARE_NOW")],
        ],
      ],
      [
        5,
        9,
        FL_I18N.L("KID_EVENTS_SLEEPOVER"),
        "1f6cf-fe0f",
        "{n} invited you to {his} first sleepover.",
        [
          [
            L("LIFE_STAGES_GO"),
            { r: [5, 9], h: 5 },
            L("LIFE_STAGES_YOU_STAYED_UP_UNTIL_10PM"),
            0.75,
            { r: [0, 2], h: -3 },
            L("LIFE_STAGES_YOU_GOT_HOMESICK_AND_CALLED"),
          ],
          [L("LIFE_STAGES_SAY_YOUR_PARENTS_WON_T"), { r: [-2, 0] }, "{n} understood."],
          ["Invite {him} to your house instead", { r: [3, 6], h: 3 }, L("LIFE_STAGES_YOU_BOTH_ATE_WAY_TOO")],
        ],
      ],
      [
        5,
        9,
        L("KID_EVENTS_FINGER_PAINTING"),
        "1f3a8",
        "{n} accidentally got paint all over your art project.",
        [
          [L("LIFE_STAGES_TURN_IT_INTO_A_NEW"), { r: [4, 8], h: 3, s: 1 }, L("LIFE_STAGES_THE_TEACHER_HUNG_IT_ON")],
          [FL_I18N.L("KID_EVENTS_CRY"), { r: [-1, 1], h: -3 }, "{n} said sorry and gave you {his} best sticker."],
          ["Paint on {his} project too", { r: [-5, 2], h: 2 }, L("LIFE_STAGES_YOU_BOTH_GOT_IN_TROUBLE")],
        ],
      ],
      [
        5,
        9,
        L("LIFE_STAGES_PET_ROCK"),
        "1f48e",
        "{n} gave you a pet rock named Steve.",
        [
          [L("LIFE_STAGES_TREASURE_STEVE_FOREVER"), { r: [4, 7], h: 3 }, L("LIFE_STAGES_STEVE_NOW_LIVES_ON_YOUR")],
          [L("LIFE_STAGES_THROW_STEVE_IN_THE_POND"), { r: [-8, -4], h: -1 }, "{n} cried for Steve."],
          ["Give {him} a rock back", { r: [3, 6], h: 2 }, L("LIFE_STAGES_YOUR_ROCKS_ARE_BEST_FRIENDS")],
        ],
      ],
      [
        5,
        9,
        L("LIFE_STAGES_BUG_HUNT"),
        "1f41b",
        "{n} found a giant beetle and wants you to hold it.",
        [
          [
            L("WORK_EVENTS_HOLD_IT"),
            { r: [3, 6], h: 3 },
            L("LIFE_STAGES_THE_BEETLE_TICKLED_YOUR_HAND"),
            0.7,
            { r: [1, 3], h: -2 },
            "It pinched you. {n} laughed for an hour.",
          ],
          [L("PARENT_EVENTS_RUN_AWAY_SCREAMING"), { r: [-1, 2], h: -1 }, "{n} chased you with it."],
          [L("LIFE_STAGES_NAME_THE_BEETLE"), { r: [3, 5], h: 2, s: 1 }, L("LIFE_STAGES_YOU_NAMED_IT_SIR_CRUNCH")],
        ],
      ],
      [
        10,
        14,
        L("LIFE_STAGES_SECRET_CLUB"),
        "1f92b",
        "{n} wants to start a secret club with a password and everything.",
        [
          [
            L("LIFE_STAGES_JOIN_AND_MAKE_THE_PASSWORD"),
            { r: [4, 8], h: 4 },
            L("LIFE_STAGES_THE_PASSWORD_IS_BANANA_PUDDING"),
          ],
          [L("LIFE_STAGES_SAY_CLUBS_ARE_LAME"), { r: [-6, -2] }, "{n} started the club without you."],
          [
            L("LIFE_STAGES_RUN_FOR_CLUB_PRESIDENT"),
            { r: [2, 5], h: 4 },
            L("LIFE_STAGES_YOU_WON_THE_ELECTION_2"),
            0.5,
            { r: [-3, 0], h: -1 },
            "{n} declared {him}self president for life.",
          ],
        ],
      ],
      [
        10,
        14,
        L("KID_SOCIAL_HIGH_SCORE"),
        "1f3ae",
        "{n} beat your high score and won't stop bragging.",
        [
          [L("LIFE_STAGES_PRACTICE_ALL_WEEKEND_AND_BEAT"), { r: [1, 4], h: 3 }, L("LIFE_STAGES_YOU_TOOK_BACK_THE_CROWN")],
          ["Accuse {him} of cheating", { r: [-6, -2] }, "{n} sent you a video proving {he} didn't."],
          ["Congratulate {him}", { r: [4, 7], h: 1 }, "{n} offered to teach you {his} tricks."],
        ],
      ],
      [
        10,
        14,
        L("LIFE_STAGES_CRUSH_SECRET"),
        "1f48c",
        "{n} told you {his} crush's name and swore you to secrecy.",
        [
          [L("LIFE_STAGES_KEEP_THE_SECRET_FOREVER"), { r: [5, 9] }, "{n} trusts you with anything now."],
          [L("LIFE_STAGES_TELL_JUST_ONE_PERSON"), { r: [-12, -6], h: 1 }, "By lunch, the whole grade knew. {n} is furious."],
          [
            "Help {him} write a note",
            { r: [5, 9], h: 3 },
            'The crush wrote back "maybe." {n} is ecstatic.',
            0.5,
            { r: [1, 4], h: -1 },
            L("LIFE_STAGES_THE_CRUSH_SHOWED_THE_NOTE"),
          ],
        ],
      ],
      [
        10,
        14,
        L("LIFE_STAGES_BIKE_ADVENTURE"),
        "1f6b2",
        "{n} wants to bike to the edge of town without telling your parents.",
        [
          [
            L("LIFE_STAGES_GO_ON_THE_ADVENTURE"),
            { r: [5, 8], h: 5, hp: 1 },
            L("LIFE_STAGES_YOU_FOUND_A_CREEK_AND"),
            0.7,
            { r: [3, 5], h: -3, hp: -4 },
            L("LIFE_STAGES_YOU_CRASHED_INTO_A_DITCH"),
          ],
          [L("KID_EVENTS_SAY_NO_2"), { r: [-3, 0] }, "{n} went with someone else."],
          [L("FAMILY_DRAMA_TELL_YOUR_PARENTS"), { r: [-8, -4] }, "{n} called you a snitch."],
        ],
      ],
      [
        10,
        14,
        L("KID_EVENTS_SCIENCE_FAIR"),
        "1f52c",
        "{n} wants to be your partner for the science fair.",
        [
          [L("KID_EVENTS_BUILD_A_VOLCANO"), { r: [3, 6], h: 2, s: 2 }, L("LIFE_STAGES_IT_ERUPTED_PERFECTLY_THIRD_PLACE")],
          [
            L("LIFE_STAGES_BUILD_A_ROBOT"),
            { r: [5, 8], h: 5, s: 3 },
            L("LIFE_STAGES_YOU_WON_FIRST_PLACE"),
            0.4,
            { r: [1, 3], h: -2, s: 2 },
            L("LIFE_STAGES_THE_ROBOT_CAUGHT_FIRE_SMALL"),
          ],
          ["Let {him} do all the work", { r: [-7, -3] }, "{n} did it all and got an A. Without you."],
        ],
      ],
      [
        10,
        14,
        L("CRIME_AND_PRANK_CALL"),
        "1f4de",
        "{n} wants to prank call the pizza place.",
        [
          [
            L("MILEV_RANGERS_DO_IT"),
            { r: [4, 7], h: 4 },
            L("LIFE_STAGES_YOU_ORDERED_40_PIZZAS_TO"),
            0.6,
            { r: [2, 4], h: -3 },
            L("LIFE_STAGES_THEY_HAD_CALLER_ID_YOUR"),
          ],
          [L("KID_SOCIAL_CHICKEN_OUT"), { r: [-3, 0] }, "{n} made chicken noises at you all week."],
          [L("LIFE_STAGES_ORDER_A_REAL_PIZZA_INSTEAD"), { r: [2, 5], h: 3 }, L("LIFE_STAGES_HONESTLY_THE_BETTER_CHOICE")],
        ],
      ],
      [
        10,
        14,
        FL_I18N.L("LIFE_STAGES_BRACES"),
        "1f62c",
        "{n} just got braces and is embarrassed to smile.",
        [
          ["Tell {him} {he} looks great", { r: [5, 8] }, "{n} smiled for the first time all week."],
          [L("LIFE_STAGES_MAKE_A_METAL_MOUTH_JOKE"), { r: [-9, -5], h: 1 }, "{n} didn't talk to you for days."],
          [L("LIFE_STAGES_SAY_YOU_WANT_BRACES_TOO"), { r: [3, 6] }, '{n} laughed. "You\'re so weird."'],
        ],
      ],
      [
        10,
        14,
        L("KID_SOCIAL_TALENT_SHOW_DUET"),
        "1f3a4",
        "{n} wants you to do a duet with {him} at the talent show.",
        [
          [
            L("LIFE_STAGES_SING_YOUR_HEART_OUT"),
            { r: [4, 7], h: 5, l: 1 },
            L("LIFE_STAGES_THE_CROWD_WENT_WILD"),
            0.5,
            { r: [3, 6], h: -4 },
            "Your voice cracked. {n} kept singing to cover for you.",
          ],
          [L("LIFE_STAGES_DO_A_DANCE_INSTEAD"), { r: [2, 5], h: 3 }, L("LIFE_STAGES_YOU_DID_THE_ROBOT_PEOPLE")],
          [L("LIFE_STAGES_GET_STAGE_FRIGHT_AND_BAIL"), { r: [-6, -3], h: -2 }, "{n} performed alone."],
        ],
      ],
      [
        10,
        14,
        L("LIFE_STAGES_FIELD_TRIP_PLOT"),
        "1f912",
        "{n} wants you both to fake sick and skip the field trip.",
        [
          [
            L("LIFE_STAGES_FAKE_SICK"),
            { r: [3, 6], h: 3 },
            L("LIFE_STAGES_YOU_SPENT_THE_DAY_PLAYING"),
            0.5,
            { r: [1, 3], h: -2 },
            L("LIFE_STAGES_THE_SCHOOL_NURSE_SAW_RIGHT"),
          ],
          [L("LIFE_STAGES_GO_ON_THE_TRIP"), { r: [-2, 0], h: 2, s: 1 }, L("LIFE_STAGES_THE_MUSEUM_WAS_ACTUALLY_COOL")],
          ["Convince {him} to come", { r: [2, 5], h: 3 }, L("LIFE_STAGES_YOU_BOTH_GOT_LOST_IN")],
        ],
      ],
      [
        15,
        19,
        L("FAMILY_EVENTS_HOUSE_PARTY"),
        "1f389",
        "{n} wants you to come to a party at an older kid's house.",
        [
          [
            L("MILEV_RANGERS_GO"),
            { r: [4, 7], h: 6 },
            L("LIFE_STAGES_BEST_NIGHT_OF_THE_YEAR"),
            0.65,
            { r: [1, 3], h: -4, hp: -2 },
            L("LIFE_STAGES_THE_COPS_SHOWED_UP_YOU"),
          ],
          [L("KID_EVENTS_STAY_HOME"), { r: [-3, 0], h: -1 }, "{n} posted pictures all night."],
          [L("MILEV_RAIDERS_GO_BUT_LEAVE_EARLY"), { r: [1, 3], h: 2 }, L("LIFE_STAGES_YOU_LEFT_RIGHT_BEFORE_THINGS")],
        ],
      ],
      [
        15,
        19,
        L("LIFE_STAGES_NEW_DRIVER"),
        "1f697",
        "{n} just got {his} license and wants to take you for a drive.",
        [
          [
            L("LIFE_STAGES_GET_IN"),
            { r: [4, 7], h: 4 },
            L("LIFE_STAGES_WINDOWS_DOWN_MUSIC_UP_PERFECT"),
            0.8,
            { r: [2, 5], h: -3, hp: -6 },
            "{n} hit a mailbox. You're both fine. The mailbox is not.",
          ],
          ["Make {him} drive slow", { r: [1, 3], h: 1 }, L("LIFE_STAGES_YOU_GOT_PASSED_BY_A")],
          [L("LIFE_STAGES_SAY_NO_WAY"), { r: [-5, -2] }, "{n} was offended."],
        ],
      ],
      [
        15,
        19,
        FL_I18N.L("RELATIONSHIPS_AND_HEARTBREAK"),
        "1f494",
        "{n} just got dumped and showed up at your door crying.",
        [
          [L("LIFE_STAGES_ICE_CREAM_AND_SAD_MOVIES"), { r: [6, 10], h: 1 }, "{n} said you're the only one who gets {him}."],
          [
            "Help {him} plan revenge",
            { r: [3, 7], h: 3 },
            L("LIFE_STAGES_GLITTER_BOMB_DELIVERED_NO_REGRETS"),
            0.5,
            { r: [1, 3], h: -2 },
            L("LIFE_STAGES_THE_REVENGE_BACKFIRED_SPECTACULARLY"),
          ],
          [L("LIFE_STAGES_SAY_THE_EX_WAS_RIGHT"), { r: [-14, -8] }, "{n} left and blocked you."],
        ],
      ],
      [
        15,
        19,
        L("LIFE_STAGES_FAKE_ID"),
        "1f4b3",
        "{n} got a fake ID and wants to get you one too.",
        [
          [
            L("KID_EVENTS_GET_ONE"),
            { r: [3, 5], h: 3 },
            L("LIFE_STAGES_IT_WORKED_YOU_FELT_LIKE"),
            0.5,
            { r: [1, 3], h: -5 },
            L("LIFE_STAGES_THE_BOUNCER_TOOK_IT_IMMEDIATELY"),
          ],
          [L("KID_EVENTS_SAY_NO_2"), { r: [-2, 1] }, "{n} said you're no fun."],
          ["Tell {him} it's a bad idea", { r: [-4, 2] }, "{n} rolled {his} eyes but thought about it."],
        ],
      ],
      [
        15,
        19,
        FL_I18N.L("LIFE_STAGES_HOMEWORK"),
        "1f4dd",
        "{n} wants to copy your homework. Again.",
        [
          ["Let {him}", { r: [3, 6] }, "{n} owes you one. Again."],
          ["Help {him} understand it", { r: [4, 7], s: 1 }, "{n} actually got it. {He} was shocked."],
          [L("KID_EVENTS_SAY_NO_2"), { r: [-6, -2] }, "{n} copied someone else's and got caught."],
        ],
      ],
      [
        15,
        19,
        L("KID_SOCIAL_PROM_GROUP"),
        "1f483",
        "{n} wants to go to prom as a group of friends.",
        [
          [L("LIFE_STAGES_GO_WITH_THE_GROUP"), { r: [5, 8], h: 5 }, L("LIFE_STAGES_YOU_DANCED_ALL_NIGHT_BEST")],
          [L("LIFE_STAGES_GO_WITH_A_DATE_INSTEAD"), { r: [-4, -1], h: 3 }, "{n} felt a little left out."],
          [L("SPEND_EVENTS_SKIP_PROM"), { r: [-2, 0], h: -2 }, L("LIFE_STAGES_YOU_STAYED_HOME_AND_WATCHED")],
        ],
      ],
      [
        15,
        19,
        L("KID_EVENTS_ROAD_TRIP"),
        "1f699",
        "{n} wants to take a road trip after graduation.",
        [
          [
            L("LIFE_STAGES_PLAN_THE_WHOLE_THING"),
            { r: [6, 10], h: 7 },
            L("LIFE_STAGES_THREE_STATES_TWO_FLAT_TIRES"),
            0.75,
            { r: [2, 5], h: -2, $: 300 },
            L("LIFE_STAGES_THE_CAR_BROKE_DOWN_HALFWAY"),
          ],
          [L("LIFE_STAGES_SAY_YOU_CAN_T_AFFORD"), { r: [-2, 0] }, "{n} sent you postcards."],
          [L("LIFE_STAGES_TURN_IT_INTO_A_CAMPING"), { r: [4, 7], h: 4, hp: 2 }, L("LIFE_STAGES_YOU_SAW_A_BEAR_FROM")],
        ],
      ],
      [
        15,
        19,
        L("LIFE_STAGES_RUMOR_MILL"),
        "1f5e3-fe0f",
        "Someone started a rumor that you and {n} secretly hate each other.",
        [
          [L("LIFE_STAGES_POST_A_SELFIE_TOGETHER"), { r: [4, 7], h: 2 }, L("LIFE_STAGES_RUMOR_DESTROYED")],
          [
            L("LIFE_STAGES_FIND_OUT_WHO_STARTED_IT"),
            { r: [3, 6], h: 3 },
            L("LIFE_STAGES_IT_WAS_THE_CLASS_GOSSIP"),
            0.5,
            { r: [0, 2], h: -2 },
            L("LIFE_STAGES_YOU_ACCUSED_THE_WRONG_PERSON"),
          ],
          [L("MILEV_GENERAL_IGNORE_IT"), { r: [-2, 1] }, L("LIFE_STAGES_IT_FADED_EVENTUALLY")],
        ],
      ],
      [
        15,
        19,
        L("LIFE_STAGES_COLLEGE_PACT"),
        "1f393",
        "{n} wants to apply to the same college as you.",
        [
          [L("LIFE_STAGES_MAKE_A_PACT_TO_GO"), { r: [6, 9], h: 3 }, L("LIFE_STAGES_YOU_PINKY_SWORE_IT_S")],
          [L("LIFE_STAGES_SAY_YOU_NEED_YOUR_OWN"), { r: [-4, 0], s: 1 }, "{n} understood, sort of."],
          ["Help {him} with {his} essay", { r: [4, 7], s: 2 }, "{n} said {his} essay is way better now."],
        ],
      ],
      [
        20,
        34,
        L("PARENT_EVENTS_MOVING_DAY"),
        "1f4e6",
        "{n} is moving and needs help carrying a couch up four flights of stairs.",
        [
          [FL_I18N.L("COWORKER_EVENTS_HELP"), { r: [5, 9], hp: -1 }, L("LIFE_STAGES_PIVOT_PIVOT_IT_FIT_BARELY")],
          [L("SCHOOL_EVENTS_SAY_YOU_RE_BUSY"), { r: [-6, -3] }, "{n} will remember this."],
          ["Pay movers for {him}", { r: [8, 12], $: 300 }, "{n} called you a legend."],
        ],
      ],
      [
        20,
        34,
        L("LIFE_STAGES_WEDDING_PARTY"),
        "1f492",
        "{n} asked you to be in {his} wedding party.",
        [
          [
            L("LIFE_STAGES_ACCEPT_AND_GIVE_A_SPEECH"),
            { r: [6, 10], h: 5 },
            L("LIFE_STAGES_YOUR_SPEECH_MADE_EVERYONE_CRY"),
            0.6,
            { r: [2, 5], h: -3 },
            L("LIFE_STAGES_YOUR_SPEECH_MADE_EVERYONE_CRY_2"),
          ],
          [L("LIFE_STAGES_ACCEPT_BUT_SKIP_THE_SPEECH"), { r: [3, 6], h: 2 }, L("LIFE_STAGES_YOU_TORE_UP_THE_DANCE")],
          [FL_I18N.L("MILEV_GREENBERETS_DECLINE"), { r: [-12, -6] }, "{n} was really hurt."],
        ],
      ],
      [
        20,
        34,
        L("LIFE_STAGES_STARTUP_PITCH"),
        "1f4a1",
        "{n} wants you to invest in {his} startup: an app where dogs rate their walks.",
        [
          [
            FL_I18N.L("FAMILY_EVENTS_INVEST"),
            { r: [6, 10], h: 6, $: -5e3 },
            L("LIFE_STAGES_A_BIG_COMPANY_BOUGHT_THE"),
            0.2,
            { r: [1, 4], h: -3, $: 2e3 },
            L("LIFE_STAGES_THE_APP_FLOPPED_YOUR_MONEY"),
          ],
          [L("LIFE_STAGES_GIVE_ADVICE_INSTEAD"), { r: [2, 5], s: 1 }, "{n} actually listened."],
          [L("LIFE_STAGES_LAUGH_AT_THE_IDEA"), { r: [-8, -4] }, "{n} said you'll regret it."],
        ],
      ],
      [
        20,
        34,
        L("LIFE_STAGES_UNTIL_PAYDAY"),
        "1f4b5",
        "{n} asked to borrow money until payday.",
        [
          [
            L("FAMILY_EVENTS_LEND_IT"),
            { r: [4, 7], h: 1 },
            "{n} paid you back on time.",
            0.6,
            { r: [-6, -2], $: 500 },
            "{n} never paid you back.",
          ],
          [L("KID_EVENTS_SAY_NO_2"), { r: [-5, -2] }, "{n} said {he} understood. {He} didn't."],
          [L("LIFE_AND_GIVE_IT_AS_A_GIFT"), { r: [8, 12], $: 500 }, "{n} hugged you for a really long time."],
        ],
      ],
      [
        20,
        34,
        L("FAMILY_EVENTS_GAME_NIGHT"),
        "1f3b2",
        "{n} invited you to a board game night.",
        [
          [
            L("LIFE_STAGES_PLAY_TO_WIN"),
            { r: [2, 5], h: 4 },
            L("LIFE_STAGES_YOU_WON_MONOPOLY_FRIENDSHIPS_WERE"),
            0.5,
            { r: [-3, 0], h: -2 },
            L("LIFE_STAGES_YOU_FLIPPED_THE_BOARD_NOT"),
          ],
          [L("LIFE_STAGES_PLAY_NICE"), { r: [4, 7], h: 3 }, L("LIFE_STAGES_EVERYONE_WANTS_YOU_BACK_NEXT")],
          [L("MILEV_GENERAL_SKIP_IT"), { r: [-3, -1] }, L("LIFE_STAGES_THEY_PLAYED_WITHOUT_YOU")],
        ],
      ],
      [
        20,
        34,
        FL_I18N.L("LIFE_STAGES_ROOMMATES"),
        "1f3e2",
        "{n} wants to be your roommate.",
        [
          [
            L("FAMILY_EVENTS_MOVE_IN_TOGETHER"),
            { r: [6, 10], h: 4 },
            L("LIFE_STAGES_BEST_ROOMMATES_EVER"),
            0.5,
            { r: [-10, -5], h: -4 },
            "{n} never did the dishes. Not once.",
          ],
          [L("LIFE_STAGES_SAY_YOU_LIKE_LIVING_ALONE"), { r: [-3, 0] }, "{n} found someone else."],
          [L("LIFE_STAGES_TRY_IT_FOR_A_MONTH"), { r: [2, 5], h: 1 }, L("LIFE_STAGES_IT_WAS_FINE_YOU_STAYED")],
        ],
      ],
      [
        20,
        34,
        L("FAMILY_EVENTS_CONCERT_TICKETS"),
        "1f3b8",
        "{n} scored two tickets to a sold-out concert.",
        [
          [L("MILEV_RANGERS_GO"), { r: [5, 8], h: 6 }, L("LIFE_STAGES_YOU_LOST_YOUR_VOICE_FROM")],
          ["Go and pay {him} back for the ticket", { r: [6, 9], h: 5, $: 150 }, "{n} said you're the best."],
          [L("LIFE_STAGES_SAY_YOU_HAVE_WORK"), { r: [-4, -1], h: -2 }, "{n} took someone else."],
        ],
      ],
      [
        20,
        34,
        L("LIFE_STAGES_RADIO_SILENCE"),
        "1f4f1",
        "{n} hasn't texted back in three weeks.",
        [
          [
            "Check on {him}",
            { r: [6, 10] },
            "{n} was going through a hard time and was grateful you reached out.",
            0.7,
            { r: [-2, 1], h: -2 },
            '{n} said {he}\'s "just been busy."',
          ],
          ["Ghost {him} back", { r: [-8, -4] }, L("LIFE_STAGES_THE_FRIENDSHIP_FADED")],
          ["Show up at {his} door with tacos", { r: [7, 11], h: 2, $: 30 }, L("LIFE_STAGES_TACOS_FIX_EVERYTHING")],
        ],
      ],
      [
        20,
        34,
        L("NAME_FAMILY_GYM_BUDDY"),
        "1f3cb-fe0f",
        "{n} wants you to be {his} gym buddy.",
        [
          [L("LIFE_STAGES_GO_EVERY_DAY"), { r: [4, 7], hp: 4, l: 2 }, L("LIFE_STAGES_YOU_BOTH_GOT_STRONGER")],
          [L("LIFE_STAGES_GO_ONCE"), { r: [0, 2], hp: 1 }, L("LIFE_STAGES_YOU_WERE_SORE_FOR_A")],
          [L("LIFE_STAGES_SUGGEST_BRUNCH_INSTEAD"), { r: [2, 5], h: 3, hp: -1 }, L("LIFE_STAGES_BRUNCH_IS_CARDIO_IF_YOU")],
        ],
      ],
      [
        35,
        64,
        L("FAMILY_EVENTS_MIDLIFE_CRISIS"),
        "1f3ce-fe0f",
        "{n} just bought a red sports car and wants to take you for a ride.",
        [
          [
            L("LIFE_AND_RIDE_ALONG"),
            { r: [4, 7], h: 4 },
            L("LIFE_STAGES_YOU_BOTH_FELT_TWENTY_AGAIN"),
            0.8,
            { r: [1, 3], hp: -5 },
            L("LIFE_STAGES_IT_WAS_WAY_TOO_FAST"),
          ],
          [L("LIFE_STAGES_CALL_IT_A_MIDLIFE_CRISIS"), { r: [-6, -2] }, "{n} sped away. Alone."],
          [L("LIFE_STAGES_ASK_TO_DRIVE"), { r: [2, 5], h: 5 }, L("LIFE_STAGES_YOU_UNDERSTOOD_THE_CRISIS_NOW")],
        ],
      ],
      [
        35,
        64,
        L("KID_SOCIAL_PIANO_RECITAL"),
        "1f3b9",
        "{n} invited you to {his} kid's piano recital.",
        [
          [L("LIFE_STAGES_GO_AND_CHEER_LOUDLY"), { r: [5, 8], h: 1 }, "{n}'s kid waved at you from the stage."],
          [L("LIFE_STAGES_GO_AND_FALL_ASLEEP"), { r: [-3, 0] }, L("LIFE_STAGES_YOU_SNORED_DURING_THE_MOZART")],
          [L("FAMILY_EVENTS_SEND_FLOWERS"), { r: [3, 5], $: 50 }, L("LIFE_STAGES_VERY_CLASSY")],
        ],
      ],
      [
        35,
        64,
        L("LIFE_STAGES_CLASS_REUNION"),
        "1f3eb",
        "{n} wants to go to your high school reunion together.",
        [
          [
            L("MILEV_RANGERS_GO"),
            { r: [5, 8], h: 5 },
            L("LIFE_STAGES_EVERYONE_LOOKED_OLDER_YOU_LOOKED"),
            0.6,
            { r: [3, 5], h: -3 },
            L("LIFE_STAGES_YOUR_OLD_BULLY_IS_A"),
          ],
          [L("MILEV_GENERAL_SKIP_IT"), { r: [-2, 0] }, "{n} gave you all the gossip afterward."],
          [L("LIFE_STAGES_GO_AND_LIVE_AT_THE"), { r: [2, 4], h: 2 }, L("LIFE_STAGES_THE_MOZZARELLA_STICKS_WERE_EXCELLENT")],
        ],
      ],
      [
        35,
        64,
        FL_I18N.L("RELATIONSHIPS_AND_DIVORCE"),
        "1f494",
        "{n} is going through a divorce and needs a place to stay.",
        [
          [
            "Let {him} stay with you",
            { r: [8, 12], h: -2 },
            "{n} stayed three months. You became even closer.",
          ],
          ["Help {him} find an apartment", { r: [4, 7] }, "{n} found a nice place."],
          [L("LIFE_STAGES_SAY_IT_S_NOT_A"), { r: [-9, -5] }, "{n} stayed at a motel."],
        ],
      ],
      [
        35,
        64,
        L("LIFE_STAGES_GOLF_LESSONS"),
        "1f3cc-fe0f",
        "{n} wants you to take golf lessons together.",
        [
          [L("LIFE_AND_TAKE_LESSONS"), { r: [4, 7], h: 2, hp: 1, $: 200 }, L("LIFE_STAGES_YOU_HIT_ONE_GOOD_SHOT")],
          [L("PARENT_EVENTS_SAY_GOLF_IS_BORING"), { r: [-3, 0] }, "{n} found a new golf buddy."],
          [L("LIFE_STAGES_JUST_DRIVE_THE_GOLF_CART"), { r: [3, 5], h: 4 }, L("LIFE_STAGES_DRIFTING_A_GOLF_CART_IS")],
        ],
      ],
      [
        35,
        64,
        L("FAMILY_EVENTS_HEALTH_SCARE"),
        "1f3e5",
        "{n} had a health scare and asked you to come to {his} appointment.",
        [
          [
            "Go with {him}",
            { r: [8, 12] },
            "It was nothing serious. {n} cried with relief.",
            0.75,
            { r: [8, 12], h: -4 },
            "It's serious. {n} is so grateful you were there.",
          ],
          [L("FAMILY_EVENTS_SEND_A_TEXT"), { r: [-2, 1] }, "{n} said thanks."],
          ["Bake {him} a casserole", { r: [5, 8] }, L("LIFE_STAGES_THE_CASSEROLE_WAS_MOSTLY_EDIBLE")],
        ],
      ],
      [
        35,
        64,
        L("LIFE_STAGES_RESTAURANT_DREAM"),
        "1f37d-fe0f",
        "{n} wants to open a restaurant with you.",
        [
          [
            L("LIFE_STAGES_PARTNER_UP"),
            { r: [6, 10], h: 5, $: -8e3 },
            L("LIFE_STAGES_THE_RESTAURANT_IS_A_HIT"),
            0.35,
            { r: [-6, -2], h: -5, $: 6e3 },
            L("LIFE_STAGES_THE_RESTAURANT_CLOSED_AFTER_A"),
          ],
          [
            L("LIFE_STAGES_BE_A_SILENT_INVESTOR"),
            { r: [3, 5], $: -2e3 },
            L("LIFE_STAGES_YOU_MADE_A_LITTLE_MONEY"),
            0.5,
            { r: [1, 3], $: 2e3 },
            L("LIFE_STAGES_YOU_LOST_A_LITTLE_MONEY"),
          ],
          [FL_I18N.L("MILEV_GREENBERETS_PASS"), { r: [-3, 0] }, "{n} found another partner."],
        ],
      ],
      [
        35,
        64,
        L("LIFE_STAGES_BUCKET_LIST"),
        "2708-fe0f",
        "{n} made a bucket list. Item one: skydiving, with you.",
        [
          [
            FL_I18N.L("MILEV_PARARESCUE_JUMP"),
            { r: [6, 10], h: 8 },
            L("LIFE_STAGES_YOU_SCREAMED_THE_WHOLE_WAY"),
            0.9,
            { r: [4, 6], h: -3, hp: -8 },
            L("LIFE_STAGES_ROUGH_LANDING_YOU_SPRAINED_YOUR"),
          ],
          [L("LIFE_STAGES_WATCH_FROM_THE_GROUND"), { r: [2, 4], h: 2 }, L("LIFE_STAGES_YOU_FILMED_IT_GREAT_FOOTAGE")],
          [L("22B_NIGHTLIFE_ABSOLUTELY_NOT"), { r: [-2, 0] }, "{n} went without you."],
        ],
      ],
      [
        35,
        64,
        L("LIFE_STAGES_EMPTY_NEST"),
        "1f3e1",
        "{n}'s kids just moved out and {he} is lonely.",
        [
          [L("LIFE_STAGES_START_A_WEEKLY_DINNER"), { r: [7, 10], h: 3 }, L("LIFE_STAGES_TUESDAY_DINNERS_ARE_NOW_SACRED")],
          ["Get {him} a puppy", { r: [6, 9], h: 2, $: 400 }, "{n} named the puppy after you."],
          [L("LIFE_STAGES_SAY_ENJOY_THE_QUIET"), { r: [-3, 1] }, '{n} said, "Yeah, I guess."'],
        ],
      ],
      [
        65,
        120,
        L("LIFE_STAGES_EARLY_BIRD_SPECIAL"),
        "1f37d-fe0f",
        "{n} wants to hit the 4pm early bird special at the diner.",
        [
          [L("MILEV_RANGERS_GO"), { r: [4, 7], h: 3 }, L("LIFE_STAGES_TWO_MEALS_FOR_ONE_PRICE")],
          [L("LIFE_STAGES_SAY_4PM_IS_TOO_LATE"), { r: [3, 5], h: 2 }, L("LIFE_STAGES_YOU_BOTH_WENT_AT_3")],
          [L("KID_EVENTS_STAY_HOME"), { r: [-2, 0] }, "{n} brought you leftovers."],
        ],
      ],
      [
        65,
        120,
        L("LIFE_STAGES_PICKLEBALL_LEAGUE"),
        "26bd",
        "{n} signed you both up for the senior pickleball league.",
        [
          [
            L("SCHOOL_EVENTS_PLAY_HARD"),
            { r: [4, 7], h: 4, hp: 2 },
            L("LIFE_STAGES_YOU_RE_THE_PICKLEBALL_CHAMPIONS"),
            0.7,
            { r: [2, 4], hp: -6 },
            L("LIFE_STAGES_YOU_PULLED_A_HAMSTRING_YOU"),
          ],
          [L("LIFE_STAGES_KEEP_SCORE"), { r: [2, 4], h: 2 }, L("LIFE_STAGES_YOU_WERE_A_VERY_FAIR")],
          [L("LIFE_STAGES_SAY_PICKLEBALL_IS_MADE_UP"), { r: [-4, -1] }, "{n} gasped."],
        ],
      ],
      [
        65,
        120,
        L("LIFE_STAGES_BINGO_NIGHT"),
        "1f3b2",
        "{n} is convinced the bingo caller is rigging the games.",
        [
          [
            FL_I18N.L("MILEV_GENERAL_INVESTIGATE"),
            { r: [4, 7], h: 5 },
            L("LIFE_STAGES_YOU_WERE_RIGHT_SHIRLEY_WAS"),
            0.5,
            { r: [2, 4], h: -2 },
            L("LIFE_STAGES_YOU_GOT_BANNED_FROM_BINGO"),
          ],
          [
            L("LIFE_STAGES_JUST_PLAY"),
            { r: [2, 4], h: 5, $: -100 },
            L("LIFE_STAGES_YOU_WON_THE_JACKPOT"),
            0.3,
            { r: [2, 4], h: 1 },
            L("LIFE_STAGES_NO_WINS_BUT_GOOD_SNACKS"),
          ],
          [L("MILEV_GENERAL_LET_IT_GO"), { r: [-1, 1] }, "{n} is still suspicious."],
        ],
      ],
      [
        65,
        120,
        L("LIFE_STAGES_GRANDKID_PHOTOS"),
        "1f4f8",
        "{n} wants to show you 400 photos of {his} grandkids.",
        [
          [L("LIFE_STAGES_LOOK_AT_EVERY_SINGLE_ONE"), { r: [6, 9], h: 1 }, L("LIFE_STAGES_THEY_RE_CUTE_ALL_400")],
          [L("LIFE_STAGES_SHOW_YOURS_BACK"), { r: [3, 6], h: 3 }, L("LIFE_STAGES_IT_TURNED_INTO_A_GRANDKID")],
          [L("MILEV_DELTA_FAKE_A_PHONE_CALL"), { r: [-5, -2] }, "{n} noticed your phone wasn't ringing."],
        ],
      ],
      [
        65,
        120,
        L("LIFE_STAGES_SENIOR_CRUISE"),
        "1f6f3-fe0f",
        "{n} wants to go on a senior cruise together.",
        [
          [
            L("LIFE_STAGES_BOOK_IT"),
            { r: [6, 10], h: 7, $: 2e3 },
            L("LIFE_STAGES_ALL_YOU_CAN_EAT_BUFFET"),
            0.8,
            { r: [4, 6], h: -3, hp: -3, $: 2e3 },
            L("LIFE_STAGES_HALF_THE_SHIP_GOT_FOOD"),
          ],
          [L("LIFE_STAGES_SAY_IT_S_TOO_EXPENSIVE"), { r: [-2, 0] }, "{n} sent you a postcard."],
          [
            L("LIFE_STAGES_SUGGEST_A_DAY_TRIP_INSTEAD"),
            { r: [3, 5], h: 3, $: 100 },
            L("LIFE_STAGES_YOU_SAW_THE_WORLD_S"),
          ],
        ],
      ],
      [
        65,
        120,
        L("SPEND_EVENTS_HEARING_AIDS"),
        "1f9bb",
        '{n} keeps saying "WHAT?" and refuses to get hearing aids.',
        [
          [
            L("LIFE_STAGES_GENTLY_SUGGEST_THEM"),
            { r: [3, 6] },
            "{n} got them. {He} can hear birds again.",
            0.5,
            { r: [-3, 0] },
            '"I CAN HEAR FINE," {n} shouted.',
          ],
          [L("LIFE_STAGES_JUST_TALK_LOUDER"), { r: [2, 4] }, "Your throat hurts, but {n} is happy."],
          [L("LIFE_STAGES_WRITE_EVERYTHING_ON_A_NOTEPAD"), { r: [1, 3], h: 1 }, L("LIFE_STAGES_YOU_BOTH_FOUND_IT_HILARIOUS")],
        ],
      ],
      [
        65,
        120,
        L("LIFE_STAGES_OLD_FRIEND_S_FUNERAL"),
        "1f56f-fe0f",
        "{n} asked you to come with {him} to an old friend's funeral.",
        [
          [
            L("LIFE_STAGES_GO_AND_SHARE_A_STORY"),
            { r: [6, 9], h: -2 },
            L("LIFE_STAGES_EVERYONE_LAUGHED_AT_YOUR_STORY"),
          ],
          [L("FAMILY_EVENTS_SEND_FLOWERS"), { r: [1, 3], h: -1, $: 80 }, L("LIFE_STAGES_THEY_WERE_BEAUTIFUL")],
          [L("LIFE_STAGES_SAY_THERE_HAVE_BEEN_TOO"), { r: [-3, 0], h: -3 }, "{n} understood."],
        ],
      ],
      [
        65,
        120,
        L("LIFE_STAGES_MOVING_TO_FLORIDA"),
        "1f334",
        "{n} is moving to Florida and wants you to come too.",
        [
          ["Visit {him} every winter", { r: [6, 9], h: 4, $: 500 }, L("LIFE_STAGES_YOU_GOT_A_GREAT_TAN")],
          ["Wish {him} well", { r: [-1, 2], h: -2 }, "{n} calls you every Sunday."],
          [L("LIFE_STAGES_SAY_FLORIDA_IS_TOO_HUMID"), { r: [-3, 0] }, "{n} sent you a picture of a flamingo."],
        ],
      ],
      [
        65,
        120,
        L("LIFE_STAGES_VIDEO_CALLS"),
        "1f4f1",
        "{n} wants you to teach {him} how to video call {his} grandkids.",
        [
          [
            "Teach {him}",
            { r: [5, 8], s: 1 },
            "It worked! {n} saw {his} grandkids and cried.",
            0.6,
            { r: [2, 4], h: -1 },
            "{n} only saw {his} own forehead the whole call.",
          ],
          [L("LIFE_STAGES_ASK_A_GRANDKID_TO_HELP"), { r: [3, 5] }, L("LIFE_STAGES_THE_GRANDKID_SET_IT_UP")],
          [L("LIFE_STAGES_SAY_TECHNOLOGY_IS_A_FAD"), { r: [0, 2] }, "{n} agreed completely."],
        ],
      ],
    ],
    t = [
      [
        5,
        9,
        L("LIFE_AND_SNOWBALL_FIGHT"),
        "freelife/apple/2603-fe0f.png",
        "{n} built a snow fort and declared war on you.",
        [
          [
            L("LIFE_STAGES_BUILD_YOUR_OWN_FORT"),
            { r: [3, 6], h: 4, hp: 1 },
            "You hit {n} square in the ear!",
            0.5,
            { r: [1, 3], h: -1 },
            "{n} buried you in a snowdrift.",
          ],
          ["Join {his} side", { r: [4, 7], h: 3 }, L("LIFE_STAGES_TOGETHER_YOU_DEFEATED_THE_WHOLE")],
          [L("LIFE_STAGES_GO_INSIDE_TO_WARM_UP"), { r: [-4, -1] }, "{n} called you a mitten-wearing baby."],
        ],
      ],
      [
        5,
        9,
        L("LIFE_STAGES_LOST_KITTEN"),
        "freelife/apple/1f408.png",
        "{n} found a kitten crying in the woodpile and wants to keep it secret.",
        [
          [L("LIFE_STAGES_HELP_HIDE_IT_IN_THE"), { r: [4, 8], h: 4 }, L("LIFE_STAGES_YOU_NAMED_IT_BISCUIT_IT")],
          [L("LIFE_STAGES_BRING_IT_MILK_FROM_THE"), { r: [3, 6], h: 2 }, L("LIFE_STAGES_THE_KITTEN_DRANK_EVERY_DROP")],
          ["Tell {his} mother", { r: [-7, -3] }, "{n} had to give the kitten away."],
        ],
      ],
      [
        5,
        9,
        L("LIFE_AND_PENNY_CANDY"),
        "freelife/apple/1f36c.png",
        "{n} found a penny in the road and wants to go to the general store.",
        [
          ["Go with {him}", { r: [4, 7], h: 4 }, "{n} shared {his} horehound drops with you."],
          [
            L("LIFE_STAGES_ADD_A_PENNY_OF_YOUR"),
            { r: [5, 8], h: 4, $: 1 },
            L("LIFE_STAGES_YOU_BOUGHT_A_WHOLE_BAG"),
          ],
          [L("LIFE_STAGES_SAY_IT_BELONGS_TO_SOMEONE"), { r: [-4, -1], s: 1 }, "{n} grumbled and pocketed it anyway."],
        ],
      ],
      [
        5,
        9,
        L("LIFE_AND_KITE_FLYING"),
        "freelife/apple/1fa81.png",
        "{n} made a kite from newspaper and string and wants to fly it on the hill.",
        [
          [
            L("LIFE_STAGES_RUN_WITH_IT"),
            { r: [3, 6], h: 4, hp: 1 },
            L("LIFE_STAGES_THE_KITE_CLIMBED_HIGHER_THAN"),
            0.6,
            { r: [1, 3], h: -2 },
            L("LIFE_STAGES_THE_KITE_GOT_STUCK_IN"),
          ],
          [L("LIFE_STAGES_HOLD_THE_STRING"), { r: [2, 5], h: 3 }, "{n} let you fly it all afternoon."],
          [L("LIFE_STAGES_SAY_IT_WILL_NEVER_FLY"), { r: [-5, -2] }, "It flew. {n} has not let you forget it."],
        ],
      ],
      [
        10,
        14,
        L("SALON_SURGERY_HAUNTED_HOUSE"),
        "freelife/apple/1f47b.png",
        "{n} dares you to go inside the old abandoned house on the hill after dark.",
        [
          [
            L("LIFE_STAGES_GO_IN_WITH_A_LANTERN"),
            { r: [4, 8], h: 4 },
            L("LIFE_STAGES_YOU_FOUND_NOTHING_BUT_BATS"),
            0.7,
            { r: [2, 4], h: -3 },
            L("LIFE_STAGES_SOMETHING_MOANED_UPSTAIRS_YOU_BOTH"),
          ],
          [L("LIFE_STAGES_WAIT_BY_THE_GATE"), { r: [1, 3], h: 1 }, "{n} came out white as a sheet."],
          [L("LIFE_STAGES_REFUSE_THE_DARE"), { r: [-5, -2] }, "{n} told the whole school you were scared."],
        ],
      ],
      [
        10,
        14,
        L("LIFE_STAGES_INKWELL_PRANK"),
        "freelife/apple/1f58b-fe0f.png",
        "{n} wants to put a frog in the schoolmaster's desk.",
        [
          [
            "Help {him}",
            { r: [4, 7], h: 4 },
            L("LIFE_STAGES_THE_SCHOOLMASTER_LEAPT_CLEAN_OUT"),
            0.5,
            { r: [1, 3], h: -4 },
            L("LIFE_STAGES_YOU_WERE_BOTH_CAUGHT_AND"),
          ],
          [L("LIFE_STAGES_KEEP_LOOKOUT"), { r: [2, 5], h: 2 }, L("LIFE_STAGES_THE_WHOLE_CLASS_LAUGHED_FOR")],
          [L("LIFE_STAGES_WARN_THE_SCHOOLMASTER"), { r: [-10, -6] }, "{n} got the cane. {He} knows it was you."],
        ],
      ],
      [
        10,
        14,
        L("LIFE_STAGES_RUNAWAY_CALF"),
        "freelife/apple/1f402.png",
        "{n}'s family calf got loose and {he} needs help catching it before dark.",
        [
          [
            L("LIFE_AND_CHASE_IT_DOWN"),
            { r: [5, 8], h: 2, hp: 1 },
            L("LIFE_STAGES_YOU_CAUGHT_IT_BY_THE"),
            0.6,
            { r: [2, 4], hp: -2 },
            L("LIFE_STAGES_THE_CALF_DRAGGED_YOU_THROUGH"),
          ],
          [L("LIFE_STAGES_LURE_IT_WITH_A_BUCKET"), { r: [4, 7], s: 1 }, L("LIFE_STAGES_THE_CALF_FOLLOWED_YOU_HOME")],
          [L("LIFE_STAGES_SAY_YOU_HAVE_CHORES"), { r: [-5, -2] }, "{n} was out searching until midnight."],
        ],
      ],
      [
        10,
        14,
        FL_I18N.L("LIFE_AND_WHITTLING"),
        "freelife/apple/1f52a.png",
        "{n} wants to sit on the fence and whittle with {his} new pocketknife.",
        [
          [L("LIFE_STAGES_CARVE_A_LITTLE_HORSE"), { r: [3, 6], h: 3 }, "It looked more like a dog, but {n} admired it."],
          [
            L("LIFE_STAGES_CARVE_YOUR_INITIALS_TOGETHER"),
            { r: [5, 8], h: 3 },
            L("LIFE_STAGES_YOUR_NAMES_ARE_ON_THAT"),
          ],
          [L("LIFE_STAGES_SAY_WHITTLING_IS_BORING"), { r: [-4, -1] }, "{n} whittled alone."],
        ],
      ],
      [
        15,
        19,
        L("LIFE_AND_LOVE_LETTER"),
        "freelife/apple/1f48c.png",
        "{n} wants your help writing a love letter to {his} sweetheart.",
        [
          [
            "Write a poem for {him}",
            { r: [5, 8], h: 3, s: 1 },
            L("LIFE_STAGES_THE_SWEETHEART_SAID_YES_TO"),
            0.6,
            { r: [1, 3], h: -1 },
            L("LIFE_STAGES_THE_SWEETHEART_LAUGHED_AT_THE"),
          ],
          [L("LIFE_STAGES_DELIVER_IT_YOURSELF"), { r: [3, 6], h: 2 }, "You blushed more than {n} did."],
          [L("LIFE_STAGES_READ_IT_ALOUD_TO_EVERYONE"), { r: [-10, -6], h: 2 }, "{n} wanted to crawl under the floorboards."],
        ],
      ],
      [
        15,
        19,
        FL_I18N.L("LIFE_STAGES_ENLISTING"),
        "freelife/apple/1f396-fe0f.png",
        "{n} wants to lie about {his} age and join the army.",
        [
          ["Talk {him} out of it", { r: [3, 7] }, "{n} stayed home. Your talk may have saved {his} life."],
          [L("LIFE_STAGES_PROMISE_TO_WRITE_EVERY_WEEK"), { r: [5, 8], h: -2 }, "{n} hugged you before marching off."],
          ["Call {him} a fool", { r: [-6, -3] }, "{n} left without saying goodbye."],
        ],
      ],
      [
        15,
        19,
        FL_I18N.L("SCHOOL_AND_APPRENTICESHIP_2"),
        "freelife/apple/1f528.png",
        "{n} was taken on as a blacksmith's apprentice and wants to show you the forge.",
        [
          [L("LIFE_STAGES_GO_AND_WATCH"), { r: [4, 7], h: 3 }, "{n} made you a horseshoe for luck."],
          [
            L("LIFE_STAGES_TRY_THE_HAMMER_YOURSELF"),
            { r: [3, 6], h: 2, hp: 1 },
            L("LIFE_STAGES_YOU_NEARLY_FLATTENED_YOUR_THUMB"),
            0.7,
            { r: [1, 3], hp: -2 },
            L("LIFE_STAGES_YOU_BURNED_YOUR_HAND_ON"),
          ],
          [L("LIFE_STAGES_SAY_IT_S_DIRTY_WORK"), { r: [-6, -3] }, "{n} said honest work is nothing to sneer at."],
        ],
      ],
      [
        15,
        19,
        L("LIFE_STAGES_DIME_NOVEL"),
        "freelife/apple/1f4da.png",
        "{n} got hold of a dime novel about outlaws and wants to read it with you in the loft.",
        [
          [L("KID_SOCIAL_READ_IT_TOGETHER"), { r: [4, 7], h: 4 }, L("LIFE_STAGES_YOU_READ_IT_TWICE_BEFORE")],
          [L("LIFE_STAGES_ACT_OUT_THE_SHOOTOUT"), { r: [3, 6], h: 4 }, L("LIFE_STAGES_YOU_KNOCKED_OVER_A_MILK")],
          [L("LIFE_STAGES_SAY_IT_WILL_ROT_YOUR"), { r: [-4, -1] }, "{n} read it alone."],
        ],
      ],
      [
        20,
        34,
        L("LIFE_AND_GOLD_FEVER"),
        "freelife/apple/26cf-fe0f.png",
        "{n} heard there is gold in the hills and wants you to buy a pick and pan with {him}.",
        [
          [
            L("LIFE_STAGES_GO_HALVES_ON_THE_GEAR"),
            { r: [5, 8], $: 15 },
            L("LIFE_STAGES_YOU_FOUND_A_FEW_FLAKES"),
            0.3,
            { r: [3, 6], h: 2 },
            L("LIFE_STAGES_YOU_FOUND_A_NUGGET_THE"),
          ],
          ["Wish {him} luck", { r: [1, 3] }, "{n} promised to bring you back a nugget."],
          [L("LIFE_STAGES_CALL_IT_A_FOOL_S"), { r: [-5, -2] }, "{n} went anyway."],
        ],
      ],
      [
        20,
        34,
        L("LIFE_STAGES_AFFAIR_OF_HONOR"),
        "freelife/apple/2694-fe0f.png",
        "{n} was insulted by a gentleman and wants you to act as {his} second in a duel.",
        [
          [L("LIFE_STAGES_TALK_THEM_INTO_SHAKING_HANDS"), { r: [4, 8], s: 1 }, "Nobody fired a shot. {n} is still alive."],
          [
            "Stand as {his} second",
            { r: [5, 9], h: -3 },
            L("LIFE_STAGES_BOTH_MEN_FIRED_INTO_THE"),
            0.7,
            { r: [2, 4], h: -6 },
            "{n} took a ball in the shoulder. {He} will live.",
          ],
          [L("LIFE_STAGES_REFUSE_TO_BE_INVOLVED"), { r: [-6, -3] }, "{n} found another second."],
        ],
      ],
      [
        20,
        34,
        FL_I18N.L("LIFE_STAGES_CHRISTENING"),
        "freelife/apple/1f37c.png",
        "{n} asked you to be godparent to {his} newborn baby.",
        [
          [
            L("LIFE_STAGES_ACCEPT_PROUDLY"),
            { r: [7, 11], h: 4, $: 3 },
            L("LIFE_STAGES_THE_BABY_CRIED_ALL_THROUGH"),
          ],
          [
            L("LIFE_STAGES_BRING_A_SILVER_SPOON"),
            { r: [5, 8], h: 2, $: 5 },
            "{n} said it would be treasured for generations.",
          ],
          [FL_I18N.L("MILEV_GREENBERETS_DECLINE"), { r: [-10, -5] }, "{n} asked someone else."],
        ],
      ],
      [
        20,
        34,
        L("LIFE_STAGES_TAVERN_BRAWL"),
        "freelife/apple/1f37a.png",
        "{n} picked a fight with a burly drover at the tavern.",
        [
          [
            "Back {him} up",
            { r: [5, 9], hp: -3, h: 1 },
            L("LIFE_STAGES_YOU_BOTH_WALKED_OUT_WITH"),
            0.5,
            { r: [2, 4], hp: -6, h: -3 },
            L("LIFE_STAGES_YOU_WERE_THROWN_INTO_THE"),
          ],
          ["Pull {him} out the door", { r: [2, 5] }, "{n} was furious, but unbruised."],
          ["Pretend you don't know {him}", { r: [-10, -6] }, "{n} took a beating alone."],
        ],
      ],
      [
        35,
        64,
        L("DANGER_EVENTS_HOUSE_FIRE"),
        "freelife/apple/1f525.png",
        "{n}'s house caught fire in the night.",
        [
          [
            L("LIFE_STAGES_JOIN_THE_BUCKET_BRIGADE"),
            { r: [8, 12], hp: -2 },
            L("LIFE_STAGES_THE_HOUSE_WAS_SAVED_THOUGH"),
          ],
          ["Take in {his} family", { r: [7, 10], h: -1 }, L("LIFE_STAGES_THEY_STAYED_WITH_YOU_FOR")],
          [L("LIFE_STAGES_WATCH_FROM_YOUR_WINDOW"), { r: [-12, -7] }, "{n} saw you there. {He} will not forget."],
        ],
      ],
      [
        35,
        64,
        L("LIFE_STAGES_RAILROAD_SHARES"),
        "freelife/apple/1f682.png",
        "{n} says the new railroad line will make you both rich if you buy shares now.",
        [
          [L("LIFE_STAGES_BUY_A_FEW_SHARES"), { r: [4, 7], $: 100 }, "{n} clapped you on the back. Full steam ahead."],
          [L("LIFE_STAGES_ASK_TO_SEE_THE_PROSPECTUS"), { r: [1, 3], s: 1 }, "The numbers looked shakier than {n} admitted."],
          [L("LIFE_STAGES_SAY_IT_S_A_SWINDLE"), { r: [-6, -3] }, "{n} invested without you."],
        ],
      ],
      [
        35,
        64,
        L("LIFE_STAGES_LETTER_FROM_THE_FRONT"),
        "freelife/apple/2709-fe0f.png",
        "{n} cannot read and asked you to read a letter from {his} son at war.",
        [
          [L("LIFE_STAGES_READ_IT_GENTLY"), { r: [7, 11], h: -1 }, "The boy is alive and well. {n} wept with relief."],
          ["Write a reply for {him}", { r: [6, 9], s: 1 }, "{n} told you every word to say."],
          [L("LIFE_STAGES_SAY_YOU_RE_TOO_BUSY"), { r: [-10, -6] }, "{n} walked away clutching the letter."],
        ],
      ],
      [
        35,
        64,
        L("LIFE_AND_ELECTION_DAY"),
        "freelife/apple/1f5f3-fe0f.png",
        "{n} wants you to ride into town with {him} on election day.",
        [
          [
            L("LIFE_STAGES_RIDE_IN_TOGETHER"),
            { r: [4, 7], h: 2 },
            L("LIFE_STAGES_THE_TORCHLIGHT_PARADE_WAS_LOUD"),
          ],
          [L("LIFE_STAGES_ARGUE_POLITICS_THE_WHOLE_WAY"), { r: [-2, 3], h: 1 }, L("LIFE_STAGES_NEITHER_OF_YOU_CHANGED_YOUR")],
          [L("KID_EVENTS_STAY_HOME"), { r: [-3, -1] }, "{n} said you will have no right to complain."],
        ],
      ],
      [
        65,
        120,
        L("LIFE_STAGES_MANTEL_CLOCK"),
        "freelife/apple/1f570-fe0f.png",
        "{n}'s old mantel clock has stopped and {he} insists you know how to fix it.",
        [
          [
            L("BUSINESSES_AND_TINKER_WITH_IT"),
            { r: [4, 7], s: 1 },
            "It ticked again! {n} called you a genius.",
            0.5,
            { r: [1, 3], h: -1 },
            L("LIFE_STAGES_YOU_NOW_HAVE_A_PILE"),
          ],
          [L("LIFE_STAGES_TAKE_IT_TO_THE_CLOCKMAKER"), { r: [3, 6], $: 2 }, L("LIFE_STAGES_IT_CHIMES_BETTER_THAN_EVER")],
          [L("LIFE_STAGES_SAY_TIME_DOESN_T_MATTER"), { r: [-1, 2], h: 2 }, "{n} laughed until {he} wheezed."],
        ],
      ],
      [
        65,
        120,
        L("LIFE_STAGES_CHESS_BY_THE_STOVE"),
        "freelife/apple/265f-fe0f.png",
        "{n} wants a game of chess by the stove at the general store.",
        [
          [
            L("LIFE_STAGES_PLAY_TO_WIN"),
            { r: [3, 6], h: 3, s: 1 },
            "You won in twenty moves. {n} demanded a rematch.",
            0.5,
            { r: [2, 4], h: 1 },
            "{n} beat you soundly and gloated.",
          ],
          ["Let {him} win", { r: [5, 8], h: 2 }, "{n} has not been this cheerful in years."],
          [L("LIFE_STAGES_FALL_ASLEEP_MID_GAME"), { r: [-2, 1], h: 1 }, "{n} moved some of your pieces while you napped."],
        ],
      ],
      [
        65,
        120,
        L("LIFE_STAGES_LAST_WILL"),
        "freelife/apple/1f4dd.png",
        "{n} wants you to witness {his} last will and testament.",
        [
          [L("LIFE_STAGES_SIGN_AS_WITNESS"), { r: [6, 9], h: -1 }, "{n} said there was nobody {he} trusted more."],
          ["Ask what {he} left you", { r: [-3, 1], h: 1 }, "{n} said you will just have to wait and see."],
          [L("LIFE_STAGES_SAY_YOU_DON_T_WANT"), { r: [-2, 1], h: -2 }, "{n} found another witness."],
        ],
      ],
      [
        65,
        120,
        FL_I18N.L("SPIRITS_AND_SPECTACLES"),
        "freelife/apple/1f453.png",
        "{n} lost {his} spectacles and is sure you took them.",
        [
          [L("LIFE_STAGES_HELP_SEARCH_THE_HOUSE"), { r: [4, 7] }, "They were on top of {his} head the whole time."],
          ["Lend {him} yours", { r: [3, 6], h: 1 }, "{n} said everything looks blurry and bigger."],
          [L("LIFE_STAGES_TAKE_OFFENSE"), { r: [-5, -2], h: -1 }, "{n} found them on {his} head and never apologized."],
        ],
      ],
      [
        5,
        9,
        L("LIFE_AND_HOOP_ROLLING"),
        "freelife/apple/1f3a1.png",
        "{n} wants to race wooden hoops down the lane with sticks.",
        [
          [
            "Race {him}",
            { r: [3, 6], h: 4, hp: 1 },
            L("LIFE_STAGES_YOUR_HOOP_ROLLED_ALL_THE"),
            0.5,
            { r: [1, 3], h: -1 },
            "Your hoop wobbled into a ditch. {n} won.",
          ],
          ["Let {him} borrow your hoop", { r: [4, 7], h: 2 }, "{n} rolled it until supper."],
          [L("LIFE_STAGES_SAY_HOOPS_ARE_FOR_BABIES"), { r: [-7, -3] }, "{n} played with someone else."],
        ],
      ],
      [
        5,
        9,
        FL_I18N.L("LIFE_STAGES_MARBLES"),
        "freelife/apple/1f535.png",
        "{n} challenged you to a game of marbles in the schoolyard.",
        [
          [
            L("LIFE_AND_PLAY_FOR_KEEPS"),
            { r: [1, 4], h: 3 },
            "You won {his} best glass marble!",
            0.5,
            { r: [0, 2], h: -3 },
            "{n} won your favorite marble.",
          ],
          [L("LIFE_STAGES_PLAY_JUST_FOR_FUN"), { r: [3, 6], h: 3 }, L("LIFE_STAGES_YOU_PLAYED_UNTIL_THE_SCHOOL")],
          [L("LIFE_STAGES_REFUSE_TO_PLAY"), { r: [-5, -2] }, "{n} called you a spoilsport."],
        ],
      ],
      [
        5,
        9,
        L("LIFE_STAGES_SHARING_LUNCH"),
        "freelife/apple/1f35e.png",
        "{n} forgot {his} lunch pail and is staring at your bread and cheese.",
        [
          ["Give {him} half", { r: [5, 9], h: 2 }, "{n} said you're {his} best friend forever."],
          ["Trade for {his} apple", { r: [1, 4], h: 1 }, L("LIFE_STAGES_A_FAIR_DEAL")],
          ["Eat it all in front of {him}", { r: [-9, -5], h: 1 }, "{n} told the schoolmistress."],
        ],
      ],
      [
        5,
        9,
        L("LIFE_AND_RAG_DOLL"),
        "freelife/apple/1fa86.png",
        "{n} made a rag doll out of scraps and wants you to name it.",
        [
          [L("LIFE_STAGES_NAME_IT_AFTER_THE_QUEEN"), { r: [3, 6], h: 3 }, L("LIFE_STAGES_THE_DOLL_IS_NOW_ROYALTY")],
          [L("LIFE_STAGES_SEW_IT_A_LITTLE_COAT"), { r: [4, 7], h: 3, s: 1 }, "{n} said it was the finest coat in town."],
          [L("LIFE_STAGES_SAY_IT_LOOKS_LIKE_A"), { r: [-6, -3] }, "{n} hid the doll from you."],
        ],
      ],
      [
        5,
        9,
        L("LIFE_STAGES_CREEK_FROGS"),
        "freelife/apple/1f438.png",
        "{n} wants to catch frogs down at the creek.",
        [
          [
            L("LIFE_STAGES_CATCH_THE_BIGGEST_FROG"),
            { r: [3, 6], h: 4 },
            L("LIFE_STAGES_YOU_CAUGHT_A_BULLFROG_THE"),
            0.7,
            { r: [1, 3], h: -2 },
            "You slipped and fell in the creek. {n} laughed all the way home.",
          ],
          [L("LIFE_STAGES_WATCH_FROM_THE_BANK"), { r: [1, 3], h: 1 }, "{n} caught three frogs and named them all."],
          [
            "Tell on {him} for skipping chores",
            { r: [-8, -4] },
            "{n} got a switching. {He} won't forget it.",
          ],
        ],
      ],
      [
        10,
        14,
        L("LIFE_STAGES_SECRET_CLUB"),
        "freelife/apple/1f92b.png",
        "{n} wants to start a secret club with a password that meets in the hayloft.",
        [
          [FL_I18N.L("KID_EVENTS_JOIN"), { r: [4, 8], h: 4 }, L("LIFE_STAGES_THE_PASSWORD_IS_TURNIP_TELL")],
          [L("LIFE_STAGES_START_A_RIVAL_CLUB"), { r: [-4, 0], h: 3 }, L("LIFE_STAGES_THE_GREAT_HAYLOFT_WAR_HAS")],
          [L("LIFE_STAGES_SAY_CLUBS_ARE_CHILDISH"), { r: [-6, -3] }, "{n} started the club without you."],
        ],
      ],
      [
        10,
        14,
        L("LIFE_STAGES_APPLE_ORCHARD"),
        "freelife/apple/1f34e.png",
        "{n} wants to sneak into old farmer Brown's orchard and steal apples.",
        [
          [
            L("LIFE_AND_CLIMB_THE_FENCE"),
            { r: [4, 7], h: 4 },
            L("LIFE_STAGES_YOU_FILLED_YOUR_POCKETS_WITH"),
            0.6,
            { r: [0, 3], h: -4, hp: -2 },
            L("LIFE_STAGES_THE_FARMER_S_DOG_CHASED"),
          ],
          [L("LIFE_STAGES_KEEP_WATCH"), { r: [2, 5], h: 2 }, "{n} came back with an armful of apples."],
          [FL_I18N.L("MILEV_GENERAL_REFUSE"), { r: [-4, -1] }, "{n} called you yellow-bellied."],
        ],
      ],
      [
        10,
        14,
        L("SCHOOL_EVENTS_SPELLING_BEE"),
        "freelife/apple/1f4d6.png",
        "{n} wants to study with you for the schoolhouse spelling bee.",
        [
          [L("KID_SOCIAL_STUDY_TOGETHER"), { r: [4, 7], h: 2, s: 2 }, L("LIFE_STAGES_YOU_BOTH_LEARNED_TO_SPELL")],
          ["Quiz {him} on hard words", { r: [2, 5], s: 1 }, '{n} misspelled "pneumonia" four times.'],
          ["Say you'll beat {him}", { r: [-3, 1], h: 2 }, L("LIFE_STAGES_THE_RIVALRY_IS_ON")],
        ],
      ],
      [
        10,
        14,
        L("LIFE_AND_SWIMMING_HOLE"),
        "freelife/apple/1f30a.png",
        "{n} wants to jump off the rocks into the old swimming hole.",
        [
          [
            FL_I18N.L("MILEV_PARARESCUE_JUMP"),
            { r: [3, 6], h: 5, hp: 1 },
            L("LIFE_STAGES_THE_WATER_WAS_FREEZING_IT"),
            0.8,
            { r: [1, 3], hp: -5, h: -2 },
            L("LIFE_STAGES_YOU_SCRAPED_YOUR_LEG_ON"),
          ],
          [L("LIFE_STAGES_WADE_IN_SLOWLY"), { r: [1, 3], h: 2 }, "{n} splashed you anyway."],
          [L("KID_EVENTS_STAY_HOME"), { r: [-3, -1] }, "{n} went with the other children."],
        ],
      ],
      [
        10,
        14,
        L("LIFE_AND_BARN_DANCE"),
        "freelife/apple/1f3bb.png",
        "{n} wants you to go with {him} to the barn dance on Saturday.",
        [
          [L("LIFE_STAGES_GO_AND_DANCE_A_REEL"), { r: [4, 8], h: 5 }, L("LIFE_STAGES_YOU_DANCED_UNTIL_THE_FIDDLER")],
          [L("LIFE_STAGES_GO_BUT_STAND_BY_THE"), { r: [1, 3], h: 1 }, "{n} dragged you onto the floor anyway."],
          [L("LIFE_STAGES_SAY_DANCING_IS_SILLY"), { r: [-5, -2] }, "{n} went with someone else."],
        ],
      ],
      [
        15,
        19,
        FL_I18N.L("LIFE_AND_HAYRIDE"),
        "freelife/apple/1f33e.png",
        "{n} wants you to come on a moonlit hayride with the other young folks.",
        [
          [L("MILEV_RANGERS_GO"), { r: [4, 8], h: 5 }, L("LIFE_STAGES_YOU_SANG_SONGS_UNDER_THE")],
          [L("LIFE_STAGES_GO_AND_SIT_WITH_YOUR"), { r: [2, 5], h: 6 }, "{n} teased you the whole ride."],
          [L("LIFE_AND_STAY_HOME_AND_DO_CHORES"), { r: [-3, -1], h: -1 }, L("LIFE_STAGES_YOUR_MOTHER_WAS_PLEASED_AT")],
        ],
      ],
      [
        15,
        19,
        FL_I18N.L("RELATIONSHIPS_AND_HEARTBREAK"),
        "freelife/apple/1f494.png",
        "{n} was jilted by {his} sweetheart and showed up at your door weeping.",
        [
          [
            "Comfort {him} all evening",
            { r: [6, 10], h: -1 },
            "{n} said you're the only true friend {he} has.",
          ],
          [
            L("LIFE_STAGES_WRITE_A_NASTY_LETTER_TO"),
            { r: [3, 6], h: 2 },
            L("LIFE_STAGES_THE_LETTER_WAS_THE_TALK"),
          ],
          [L("LIFE_STAGES_SAY_THERE_ARE_OTHER_FISH"), { r: [-2, 2] }, "{n} didn't want to hear it."],
        ],
      ],
      [
        15,
        19,
        FL_I18N.L("22B_NIGHTLIFE_MOONSHINE"),
        "freelife/apple/1f943.png",
        "{n} found a jug of moonshine behind the barn and wants you to try it.",
        [
          [
            L("SPIRITS_AND_TAKE_A_SWIG"),
            { r: [3, 6], h: 3, hp: -2 },
            L("LIFE_STAGES_IT_BURNED_ALL_THE_WAY"),
            0.7,
            { r: [1, 3], h: -4, hp: -4 },
            L("LIFE_STAGES_YOU_WERE_SICK_BEHIND_THE"),
          ],
          [L("SPIRITS_AND_POUR_IT_OUT"), { r: [-4, -1] }, "{n} said you're no fun."],
          ["Tell {his} father", { r: [-10, -6] }, "{n} got the strap. {He} knows it was you."],
        ],
      ],
      [
        15,
        19,
        L("LIFE_STAGES_COPYING_LESSONS"),
        "freelife/apple/1f4dc.png",
        "{n} wants to copy your lessons for the schoolmaster. Again.",
        [
          [
            "Let {him}",
            { r: [3, 6] },
            L("LIFE_STAGES_THE_SCHOOLMASTER_DIDN_T_NOTICE"),
            0.7,
            { r: [-2, 0], h: -3 },
            L("LIFE_STAGES_THE_SCHOOLMASTER_CANED_YOU_BOTH"),
          ],
          ["Help {him} learn it instead", { r: [2, 5], s: 1 }, "{n} actually understood it."],
          [L("KID_EVENTS_SAY_NO_2"), { r: [-5, -2] }, "{n} sat elsewhere at school."],
        ],
      ],
      [
        15,
        19,
        L("LIFE_STAGES_GOING_WEST"),
        "freelife/apple/1f40e.png",
        "{n} wants to run off and seek {his} fortune out West.",
        [
          ["Promise to go with {him} someday", { r: [5, 8], h: 3 }, L("LIFE_STAGES_YOU_SHOOK_ON_IT")],
          ["Talk {him} out of it", { r: [-2, 3] }, "{n} grumbled but stayed put."],
          ["Wish {him} luck", { r: [1, 4], h: -2 }, "{n} promised to write."],
        ],
      ],
      [
        20,
        34,
        L("LIFE_AND_BARN_RAISING"),
        "freelife/apple/1f3e0.png",
        "{n} is raising a new barn and needs every pair of hands.",
        [
          [
            L("LIFE_STAGES_SPEND_THE_DAY_HAMMERING"),
            { r: [6, 10], h: 3, hp: -1 },
            L("LIFE_STAGES_THE_BARN_WENT_UP_BY"),
          ],
          [
            L("LIFE_STAGES_BRING_FOOD_FOR_THE_WORKERS"),
            { r: [4, 7], h: 2, $: 2 },
            L("LIFE_STAGES_EVERYONE_SAID_IT_WAS_THE"),
          ],
          [L("FAMILY_EVENTS_MAKE_AN_EXCUSE"), { r: [-8, -4] }, "{n} raised the barn without you."],
        ],
      ],
      [
        20,
        34,
        FL_I18N.L("SPEND_EVENTS_WEDDING"),
        "freelife/apple/1f492.png",
        "{n} asked you to stand up for {him} at {his} wedding.",
        [
          [L("LIFE_STAGES_SAY_YES"), { r: [6, 10], h: 5, $: 5 }, L("LIFE_STAGES_YOU_GAVE_A_TOAST_THAT")],
          [L("LIFE_STAGES_SAY_YES_BUT_SKIP_THE"), { r: [2, 5], h: 2 }, "{n} was just happy you came."],
          [L("KID_EVENTS_SAY_NO_2"), { r: [-12, -6], h: -2 }, "{n} asked someone else."],
        ],
      ],
      [
        20,
        34,
        L("LIFE_STAGES_A_LOAN"),
        "freelife/apple/1f4b0.png",
        "{n} asked to borrow money until the harvest comes in.",
        [
          [L("FAMILY_EVENTS_LEND_IT"), { r: [5, 8], $: 60 }, "{n} promised to pay you back after harvest."],
          [L("LIFE_STAGES_LEND_HALF"), { r: [1, 4], $: 30 }, "{n} said thanks, a bit coldly."],
          [FL_I18N.L("MILEV_GENERAL_REFUSE"), { r: [-7, -3] }, "{n} found the money elsewhere."],
        ],
      ],
      [
        20,
        34,
        L("FAMILY_EVENTS_CARD_GAME"),
        "freelife/apple/1f0cf.png",
        "{n} invited you to a game of whist by the fire.",
        [
          [
            FL_I18N.L("KID_EVENTS_PLAY"),
            { r: [3, 6], h: 4 },
            L("LIFE_STAGES_YOU_WON_THREE_HANDS_IN"),
            0.5,
            { r: [2, 4], h: 1 },
            L("LIFE_STAGES_YOU_LOST_BUT_IT_WAS"),
          ],
          [L("LIFE_AND_BRING_A_PIE"), { r: [4, 7], h: 3 }, L("LIFE_STAGES_THE_PIE_WAS_GONE_IN")],
          [FL_I18N.L("MILEV_GREENBERETS_DECLINE"), { r: [-3, -1] }, "{n} found another fourth."],
        ],
      ],
      [
        20,
        34,
        L("LIFE_STAGES_TRAVELING_SHOW"),
        "freelife/apple/1f3aa.png",
        "{n} has two tickets to the traveling show when it comes through town.",
        [
          [L("MILEV_RANGERS_GO"), { r: [5, 8], h: 6, $: 1 }, L("LIFE_STAGES_YOU_SAW_A_SWORD_SWALLOWER")],
          [L("LIFE_STAGES_PAY_YOUR_OWN_WAY"), { r: [3, 6], h: 5, $: 2 }, "{n} said you didn't have to, but thanked you."],
          [L("LIFE_STAGES_SAY_YOU_RE_TOO_BUSY"), { r: [-5, -2] }, "{n} went with someone else."],
        ],
      ],
      [
        35,
        64,
        L("LIFE_AND_HUNTING_TRIP"),
        "freelife/apple/1f98c.png",
        "{n} wants you to come hunting deer with {him} in the hills.",
        [
          [
            L("MILEV_RANGERS_GO"),
            { r: [5, 8], h: 4, hp: 1 },
            L("LIFE_STAGES_YOU_BROUGHT_HOME_A_FINE"),
            0.6,
            { r: [3, 5], h: 1 },
            L("LIFE_STAGES_YOU_CAME_HOME_EMPTY_HANDED"),
          ],
          [L("LIFE_STAGES_GO_BUT_JUST_CARRY_THE"), { r: [3, 5], h: 2 }, "{n} did all the shooting."],
          [FL_I18N.L("MILEV_GREENBERETS_DECLINE"), { r: [-4, -1] }, "{n} went alone."],
        ],
      ],
      [
        35,
        64,
        L("LIFE_STAGES_SICK_CHILD"),
        "freelife/apple/1f912.png",
        "{n}'s child has a terrible fever and {he} begged you to fetch the doctor.",
        [
          [
            L("LIFE_STAGES_RIDE_FOR_THE_DOCTOR"),
            { r: [8, 12], hp: -1 },
            L("LIFE_STAGES_THE_DOCTOR_CAME_IN_TIME"),
          ],
          [L("LIFE_STAGES_SIT_UP_WITH_THE_FAMILY"), { r: [6, 10], h: -2 }, "{n} said {he} will never forget it."],
          [L("LIFE_STAGES_SAY_IT_S_PROBABLY_NOTHING"), { r: [-10, -6] }, "{n} hasn't spoken to you since."],
        ],
      ],
      [
        35,
        64,
        L("LIFE_AND_CHURCH_SOCIAL"),
        "freelife/apple/26ea.png",
        "{n} wants you to bring a pie to the church social.",
        [
          [
            L("LIFE_STAGES_BAKE_YOUR_BEST_PIE"),
            { r: [4, 7], h: 4 },
            L("LIFE_STAGES_YOUR_PIE_WON_FIRST_PRIZE"),
            0.4,
            { r: [2, 4], h: 1 },
            L("LIFE_STAGES_YOUR_PIE_WAS_EDIBLE_MOSTLY"),
          ],
          [L("LIFE_STAGES_BUY_A_PIE_AT_THE"), { r: [2, 4], $: 1 }, L("LIFE_STAGES_NOBODY_COULD_TELL_PROBABLY")],
          [L("MILEV_GENERAL_SKIP_IT"), { r: [-4, -1] }, "{n} noticed you weren't there."],
        ],
      ],
      [
        35,
        64,
        L("LIFE_STAGES_BUSINESS_VENTURE"),
        "freelife/apple/1f4b0.png",
        "{n} wants you to go halves with {him} on a new dry goods store.",
        [
          [FL_I18N.L("FAMILY_EVENTS_INVEST"), { r: [5, 8], $: 200 }, "{n} shook your hand and promised you a share of the profits."],
          [L("LIFE_STAGES_GIVE_ADVICE_INSTEAD"), { r: [2, 4], s: 1 }, "{n} took notes."],
          [L("LIFE_STAGES_SAY_IT_WILL_FAIL"), { r: [-6, -3] }, "{n} found another partner."],
        ],
      ],
      [
        35,
        64,
        L("LIFE_AND_HARD_WINTER"),
        "freelife/apple/2744-fe0f.png",
        "{n}'s family ran out of firewood in a hard winter.",
        [
          [
            L("LIFE_STAGES_BRING_THEM_A_WAGONLOAD_OF"),
            { r: [8, 12], hp: -1 },
            "{n}'s children were warm again that night.",
          ],
          [L("LIFE_STAGES_INVITE_THEM_TO_STAY_WITH"), { r: [7, 10], h: -1 }, L("LIFE_STAGES_THE_HOUSE_WAS_CROWDED_BUT")],
          [L("KID_EVENTS_DO_NOTHING"), { r: [-10, -6] }, "{n} remembered who helped and who didn't."],
        ],
      ],
      [
        65,
        120,
        L("LIFE_STAGES_PORCH_SITTING"),
        "freelife/apple/1fa91.png",
        "{n} wants to sit on the porch and watch the world go by.",
        [
          [L("LIFE_STAGES_SIT_AND_TELL_OLD_STORIES"), { r: [5, 8], h: 4 }, L("LIFE_STAGES_YOU_BOTH_LAUGHED_ABOUT_THE")],
          [L("LIFE_STAGES_PLAY_CHECKERS"), { r: [3, 6], h: 3, s: 1 }, "You won. {n} demanded a rematch."],
          [L("LIFE_STAGES_SAY_YOU_RE_TOO_TIRED"), { r: [-3, -1] }, "{n} sat alone."],
        ],
      ],
      [
        65,
        120,
        L("LIFE_STAGES_OLD_FRIEND_S_FUNERAL"),
        "freelife/apple/1f56f-fe0f.png",
        "{n} asked you to come with {him} to an old friend's funeral.",
        [
          ["Go and hold {his} arm", { r: [6, 9], h: -2 }, L("LIFE_STAGES_YOU_BOTH_SHED_A_FEW")],
          [L("FAMILY_EVENTS_SEND_FLOWERS"), { r: [2, 4], $: 1 }, "{n} said it was kind."],
          [L("LIFE_STAGES_SAY_THERE_HAVE_BEEN_TOO"), { r: [-3, 0], h: -3 }, "{n} understood."],
        ],
      ],
      [
        65,
        120,
        L("LIFE_AND_EAR_TRUMPET"),
        "freelife/apple/1f442.png",
        '{n} keeps shouting "WHAT?" and refuses to use an ear trumpet.',
        [
          [L("LIFE_STAGES_SHOUT_LOUDER"), { r: [1, 4], h: 2 }, L("LIFE_STAGES_THE_WHOLE_STREET_HEARD_YOUR")],
          ["Buy {him} an ear trumpet", { r: [5, 8], $: 2 }, "{n} grumbled but uses it now."],
          [
            L("LIFE_STAGES_GIVE_UP_AND_NOD_ALONG"),
            { r: [0, 2], h: 1 },
            "{n} thinks you agreed to something. You're not sure what.",
          ],
        ],
      ],
      [
        65,
        120,
        FL_I18N.L("LIFE_STAGES_GRANDCHILDREN"),
        "freelife/apple/1f476.png",
        "{n} wants to tell you every story about {his} grandchildren.",
        [
          [L("LIFE_STAGES_LISTEN_TO_EVERY_ONE"), { r: [5, 8], h: 1 }, L("LIFE_STAGES_THERE_WERE_A_GREAT_MANY")],
          [
            "Tell {him} about yours",
            { r: [3, 6], h: 3 },
            L("LIFE_STAGES_YOU_BOTH_AGREED_YOUR_GRANDCHILDREN"),
          ],
          [L("LIFE_AND_DOZE_OFF"), { r: [-4, -1], h: 1 }, "{n} poked you awake."],
        ],
      ],
      [
        65,
        120,
        FL_I18N.L("LIFE_STAGES_REMEDIES"),
        "freelife/apple/1f33f.png",
        "{n} swears by a new patent tonic for {his} aching joints.",
        [
          [
            L("LIFE_STAGES_TRY_A_SPOONFUL"),
            { r: [3, 5], h: 1 },
            L("LIFE_STAGES_IT_TASTED_LIKE_TURPENTINE"),
            0.5,
            { r: [1, 3], hp: -2 },
            L("LIFE_STAGES_IT_MADE_YOU_DIZZY_FOR"),
          ],
          [L("LIFE_STAGES_SAY_IT_S_SNAKE_OIL"), { r: [-3, 0], s: 1 }, "{n} sulked, but you may be right."],
          [L("LIFE_STAGES_SHARE_YOUR_OWN_REMEDY"), { r: [4, 6] }, "{n} wrote it down carefully."],
        ],
      ],
    ],
    o = [
      [
        L("LIFE_STAGES_BINGO_HUSTLER"),
        "1f3b2",
        "{n} has won bingo nine weeks in a row. You suspect foul play.",
        [
          [
            "Accuse {him}",
            { h: 5 },
            "You found extra cards in {his} cardigan!",
            0.5,
            { h: -3 },
            "The staff took {his} side.",
          ],
          ["Team up with {him}", { h: 4, fr: 1 }, L("LIFE_STAGES_YOU_NOW_SPLIT_THE_WINNINGS")],
          [L("LIFE_STAGES_JUST_PLAY"), { h: 2 }, L("LIFE_STAGES_YOU_WON_A_COUPON_FOR")],
        ],
      ],
      [
        L("LIFE_STAGES_PUDDING_WARS"),
        "1f370",
        "There's only one chocolate pudding left and {n} is reaching for it.",
        [
          [
            L("KID_SOCIAL_GRAB_IT_FIRST"),
            { h: 4 },
            L("LIFE_STAGES_VICTORY_TASTES_LIKE_CHOCOLATE"),
            0.6,
            { h: -2, hp: -2 },
            L("LIFE_STAGES_YOU_BOTH_GRABBED_IT_IT"),
          ],
          ["Let {him} have it", { h: 1, fr: 1 }, "{n} saved you {his} pudding the next day."],
          [L("LIFE_STAGES_SPLIT_IT"), { h: 3, fr: 1 }, L("LIFE_STAGES_A_PEACE_TREATY_WAS_SIGNED")],
        ],
      ],
      [
        L("LIFE_STAGES_GREAT_ESCAPE"),
        "1f3c3",
        "{n} has a plan to escape the nursing home and wants you in.",
        [
          [
            "Escape with {him}",
            { h: 8, out: 1 },
            L("LIFE_STAGES_YOU_MADE_IT_OUT_AND"),
            0.25,
            { h: -4, hp: -3 },
            L("LIFE_STAGES_YOU_GOT_AS_FAR_AS"),
          ],
          [
            L("SCHOOL_EVENTS_BE_THE_LOOKOUT"),
            { h: 4 },
            "{n} made it to the gas station and back with snacks.",
            0.5,
            { h: -1 },
            L("LIFE_STAGES_A_NURSE_CAUGHT_YOU_BOTH"),
          ],
          ["Rat {him} out", { h: -2 }, "{n} will never forgive you."],
        ],
      ],
      [
        L("LIFE_STAGES_CHAIR_YOGA"),
        "1f9d8",
        L("LIFE_STAGES_THERE_S_A_CHAIR_YOGA"),
        [
          [FL_I18N.L("KID_EVENTS_JOIN"), { hp: 3, h: 2 }, L("LIFE_STAGES_YOU_TOUCHED_YOUR_TOES_WELL")],
          [L("LIFE_STAGES_HECKLE_FROM_THE_BACK"), { h: 3 }, L("LIFE_STAGES_THE_INSTRUCTOR_DID_NOT_APPRECIATE")],
          [L("LIFE_STAGES_NAP_INSTEAD"), { h: 1, hp: -1 }, L("LIFE_STAGES_A_GREAT_NAP")],
        ],
      ],
      [
        L("LIFE_STAGES_SNORING_ROOMMATE"),
        "1f634",
        "Your new roommate, {n}, snores like a chainsaw.",
        [
          [L("LIFE_STAGES_BUY_EARPLUGS"), { h: 1, $: 20 }, L("LIFE_STAGES_YOU_CAN_FINALLY_SLEEP")],
          [L("LIFE_STAGES_SNORE_LOUDER"), { h: 3 }, L("LIFE_STAGES_A_SNORING_WAR_BEGAN")],
          [
            L("LIFE_STAGES_REQUEST_A_ROOM_CHANGE"),
            { h: 3 },
            L("LIFE_STAGES_YOU_GOT_A_ROOM_WITH"),
            0.5,
            { h: -2 },
            L("LIFE_STAGES_REQUEST_DENIED"),
          ],
        ],
      ],
      [
        L("KID_EVENTS_TALENT_SHOW"),
        "1f3a4",
        L("LIFE_STAGES_THE_NURSING_HOME_IS_HAVING"),
        [
          [
            L("LIFE_STAGES_SING_AN_OLD_CLASSIC"),
            { h: 6 },
            L("LIFE_STAGES_STANDING_OVATION_WELL_SITTING_OVATION"),
            0.6,
            { h: -2 },
            L("LIFE_STAGES_YOU_FORGOT_THE_WORDS_BUT"),
          ],
          [
            L("LIFE_STAGES_TELL_JOKES"),
            { h: 5 },
            L("LIFE_STAGES_YOU_KILLED_NOT_LITERALLY"),
            0.5,
            { h: -2 },
            L("LIFE_STAGES_TOUGH_CROWD_HALF_OF_THEM"),
          ],
          [L("KID_EVENTS_JUST_WATCH"), { h: 2 }, "{n} did a magic trick with {his} dentures."],
        ],
      ],
      [
        L("LIFE_STAGES_DINNER_WINK"),
        "1f60a",
        "{n} keeps saving you a seat at dinner and winking.",
        [
          [
            L("LIFE_STAGES_WINK_BACK"),
            { h: 7, fr: 1 },
            "You and {n} are the talk of the nursing home.",
            0.6,
            { h: -1 },
            "It was just something in {his} eye.",
          ],
          [L("WALMART_ROLE_PRETEND_NOT_TO_NOTICE"), {}, "{n} moved on to someone else."],
          ["Bring {him} flowers from the garden", { h: 5, fr: 1 }, "{n} blushed."],
        ],
      ],
      [
        L("LIFE_STAGES_VISITING_DAY"),
        "1f6aa",
        L("LIFE_STAGES_IT_S_VISITING_DAY_BUT"),
        [
          [
            L("LIFE_STAGES_CALL_YOUR_KIDS"),
            { h: 5 },
            L("LIFE_STAGES_YOUR_KID_CAME_AN_HOUR"),
            0.5,
            { h: -5 },
            FL_I18N.L("LIFE_STAGES_VOICEMAIL"),
          ],
          [
            "Play cards with {n}",
            { h: 3, fr: 1 },
            "{n}'s family didn't come either. You kept each other company.",
          ],
          [L("LIFE_STAGES_WATCH_THE_DOOR"), { h: -4 }, L("LIFE_STAGES_NOBODY_CAME")],
        ],
      ],
      [
        L("LIFE_STAGES_MYSTERY_MEAT"),
        "1f356",
        L("LIFE_STAGES_DINNER_TONIGHT_IS_LABELED_MEAT"),
        [
          [L("MILEV_GENERAL_EAT_IT"), {}, L("LIFE_STAGES_IT_WAS_FINE"), 0.7, { hp: -5, h: -2 }, L("LIFE_STAGES_YOU_WERE_SICK_ALL_NIGHT")],
          [L("LIFE_STAGES_COMPLAIN_TO_THE_KITCHEN"), { h: 2 }, L("LIFE_STAGES_THEY_GAVE_YOU_EXTRA_JELL")],
          [L("LIFE_STAGES_ORDER_A_PIZZA"), { h: 4, $: 25 }, L("LIFE_STAGES_YOU_SHARED_IT_WITH_THE")],
        ],
      ],
      [
        L("LIFE_STAGES_REMOTE_HOG"),
        "1f4fa",
        "{n} has hogged the TV remote for three days.",
        [
          [
            "Steal it while {he} naps",
            { h: 4 },
            L("LIFE_STAGES_YOU_WATCHED_YOUR_SHOW_IN"),
            0.6,
            { h: -2 },
            "{n} woke up and chased you with {his} walker.",
          ],
          [FL_I18N.L("MILEV_GREENBERETS_NEGOTIATE"), { h: 2, fr: 1 }, L("LIFE_STAGES_YOU_NOW_HAVE_A_TV")],
          ["Watch {his} shows", { h: 1 }, "You're hooked on {his} soap opera now."],
        ],
      ],
      [
        L("LIFE_AND_MALL_TRIP"),
        "1f6cd-fe0f",
        L("LIFE_STAGES_THE_NURSING_HOME_IS_TAKING"),
        [
          [L("MILEV_RANGERS_GO"), { h: 4, hp: 1 }, L("LIFE_STAGES_YOU_WALKED_THREE_LAPS_AND")],
          [
            "Race {n} with your walkers",
            { h: 6 },
            L("LIFE_STAGES_YOU_WON"),
            0.5,
            { h: -1, hp: -3 },
            L("LIFE_STAGES_YOU_TRIPPED_YOU_RE_OKAY"),
          ],
          [L("LIFE_STAGES_STAY_BEHIND"), { h: -1 }, L("LIFE_STAGES_IT_WAS_VERY_QUIET")],
        ],
      ],
      [
        L("KID_EVENTS_BIRTHDAY_PARTY"),
        "1f382",
        L("LIFE_STAGES_THE_STAFF_THREW_YOU_A"),
        [
          [L("LIFE_STAGES_BLOW_OUT_THE_CANDLES"), { h: 5 }, L("LIFE_STAGES_IT_TOOK_FOUR_TRIES")],
          [L("LIFE_AND_MAKE_A_SPEECH"), { h: 4 }, L("LIFE_STAGES_YOU_TALKED_FOR_40_MINUTES")],
          [L("LIFE_STAGES_ASK_HOW_OLD_YOU_ARE"), { h: 2 }, L("LIFE_STAGES_THEY_HAD_TO_CHECK_YOUR")],
        ],
      ],
      [
        L("LIFE_STAGES_WHEELCHAIR_RACE"),
        "1f3ce-fe0f",
        "{n} challenged you to a wheelchair race down the hallway.",
        [
          [
            FL_I18N.L("KID_EVENTS_RACE"),
            { h: 6 },
            L("LIFE_STAGES_YOU_WON_BY_A_FOOTREST"),
            0.5,
            { h: -2, hp: -4 },
            L("LIFE_STAGES_YOU_CRASHED_INTO_THE_MEDICINE"),
          ],
          [L("LIFE_STAGES_BE_THE_REFEREE"), { h: 3 }, L("LIFE_STAGES_YOU_WAVED_A_NAPKIN_AS")],
          [FL_I18N.L("MILEV_GREENBERETS_DECLINE"), {}, "{n} raced the janitor instead."],
        ],
      ],
      [
        L("LIFE_STAGES_GOSSIP_CIRCLE"),
        "1f5e3-fe0f",
        "The ladies in the lounge are gossiping about {n}.",
        [
          [L("KID_EVENTS_JOIN_IN"), { h: 3 }, L("LIFE_STAGES_YOU_LEARNED_WAY_TOO_MUCH")],
          ["Defend {n}", { h: 2, fr: 1 }, "{n} heard about it and thanked you."],
          [L("MILEV_GREENBERETS_WALK_AWAY"), {}, L("LIFE_STAGES_PROBABLY_FOR_THE_BEST")],
        ],
      ],
      [
        L("LIFE_STAGES_KNITTING_CLUB"),
        "1f9f6",
        L("LIFE_STAGES_THE_KNITTING_CLUB_WANTS_YOU"),
        [
          [FL_I18N.L("KID_EVENTS_JOIN"), { h: 3, s: 1 }, L("LIFE_STAGES_YOU_KNITTED_A_VERY_LUMPY")],
          [L("LIFE_STAGES_TEACH_THEM_A_NEW_PATTERN"), { h: 4, s: 1 }, L("LIFE_STAGES_YOU_RE_CLUB_PRESIDENT_NOW")],
          [FL_I18N.L("MILEV_GREENBERETS_PASS"), {}, L("LIFE_STAGES_THEY_KNITTED_YOU_A_SCARF")],
        ],
      ],
      [
        L("LIFE_STAGES_PHYSICAL_THERAPY"),
        "1f9d3",
        L("LIFE_STAGES_YOUR_PHYSICAL_THERAPIST_WANTS_YOU"),
        [
          [
            FL_I18N.L("LIFE_STAGES_TRY"),
            { hp: 5, h: 4 },
            L("LIFE_STAGES_YOU_MADE_IT_ALL_THE"),
            0.6,
            { hp: -3, h: -2 },
            L("LIFE_STAGES_YOU_WOBBLED_AND_HAD_TO"),
          ],
          [FL_I18N.L("MILEV_GENERAL_REFUSE"), { hp: -1 }, L("LIFE_STAGES_THE_CANE_STAYS")],
          [L("LIFE_STAGES_BRIBE_THE_THERAPIST_WITH_CANDY"), { h: 2 }, L("LIFE_STAGES_SESSION_SHORTENED_CANDY_ACCEPTED")],
        ],
      ],
      [
        L("LIFE_STAGES_LOST_DENTURES"),
        "1f9b7",
        L("LIFE_STAGES_YOUR_DENTURES_ARE_MISSING"),
        [
          [L("LIFE_STAGES_SEARCH_THE_CAFETERIA"), { h: 3 }, L("LIFE_STAGES_FOUND_THEM_IN_THE_JELL"), 0.5, { h: -3 }, L("LIFE_STAGES_STILL_MISSING")],
          [
            "Accuse {n}",
            { h: 4 },
            "They were in {his} cup! {He} thought they were {his}.",
            0.4,
            { h: -2 },
            "{n} was very offended.",
          ],
          [L("LIFE_STAGES_EAT_SOUP_FOR_A_WEEK"), { h: -1 }, L("LIFE_STAGES_SO_MUCH_SOUP")],
        ],
      ],
      [
        L("LIFE_STAGES_CARD_SHARK"),
        "1f0cf",
        "{n} wants to play poker for real money.",
        [
          [
            FL_I18N.L("KID_EVENTS_PLAY"),
            { h: 5, $: -200 },
            "You cleaned {him} out!",
            0.45,
            { h: -3, $: 200 },
            "{n} is a card shark.",
          ],
          [L("LIFE_STAGES_PLAY_FOR_COOKIES"), { h: 3, fr: 1 }, L("LIFE_STAGES_YOU_BOTH_ATE_THE_WINNINGS")],
          [FL_I18N.L("MILEV_GREENBERETS_PASS"), {}, "{n} found another victim."],
        ],
      ],
      [
        L("LIFE_STAGES_OLDIES_NIGHT"),
        "1f3b6",
        L("LIFE_STAGES_A_LOCAL_BAND_IS_PLAYING"),
        [
          [
            FL_I18N.L("KID_EVENTS_DANCE"),
            { h: 6, hp: 1 },
            L("LIFE_STAGES_YOU_VE_STILL_GOT_THE"),
            0.8,
            { h: 2, hp: -3 },
            L("LIFE_STAGES_YOU_VE_STILL_GOT_THE_2"),
          ],
          [L("KID_SOCIAL_SING_ALONG"), { h: 5 }, L("LIFE_STAGES_YOU_KNEW_EVERY_WORD")],
          [L("LIFE_STAGES_REQUEST_YOUR_FAVORITE_SONG"), { h: 4 }, L("LIFE_STAGES_THEY_PLAYED_IT_YOU_CRIED")],
        ],
      ],
      [
        L("LIFE_STAGES_GRANDKIDS_VISIT"),
        "1f467",
        L("LIFE_STAGES_YOUR_GRANDKIDS_CAME_TO_VISIT"),
        [
          [
            L("LIFE_STAGES_TELL_THEM_OLD_STORIES"),
            { h: 6 },
            L("LIFE_STAGES_THEY_ACTUALLY_LISTENED"),
            0.6,
            { h: 1 },
            L("LIFE_STAGES_THEY_WERE_ON_THEIR_PHONES"),
          ],
          [L("LIFE_STAGES_GIVE_THEM_CANDY"), { h: 4, $: 10 }, L("LIFE_STAGES_THEY_LOVE_YOU")],
          [L("LIFE_STAGES_TEACH_THEM_A_CARD_GAME"), { h: 5, s: 1 }, L("LIFE_STAGES_THEY_BEAT_YOU_TWICE")],
        ],
      ],
      [
        L("LIFE_STAGES_3AM_FIRE_DRILL"),
        "1f6a8",
        L("LIFE_STAGES_THERE_WAS_A_FIRE_DRILL"),
        [
          [L("KID_EVENTS_GO_OUTSIDE"), { h: -1, hp: -1 }, L("LIFE_STAGES_IT_WAS_COLD_EVERYONE_GRUMBLED")],
          [
            L("LIFE_STAGES_SLEEP_THROUGH_IT"),
            { h: 2 },
            L("MILEV_RAIDERS_NOBODY_NOTICED"),
            0.5,
            { h: -3 },
            L("LIFE_STAGES_TWO_FIREFIGHTERS_CARRIED_YOU_OUT"),
          ],
          [L("LIFE_STAGES_MAKE_IT_A_PARTY"), { h: 4 }, L("LIFE_STAGES_YOU_STARTED_A_SING_ALONG")],
        ],
      ],
      [
        L("LIFE_STAGES_COMMUNITY_GARDEN"),
        "1f33b",
        L("LIFE_STAGES_YOU_CAN_PLANT_SOMETHING_IN"),
        [
          [L("LIFE_STAGES_PLANT_TOMATOES"), { h: 3, hp: 1 }, L("LIFE_STAGES_BEST_TOMATOES_ON_THE_BLOCK")],
          [L("PARENT_EVENTS_PLANT_FLOWERS"), { h: 4 }, L("LIFE_STAGES_EVERYONE_ADMIRES_THEM")],
          [
            L("LIFE_STAGES_PLANT_A_SPECIAL_HERB"),
            { h: 7 },
            L("LIFE_STAGES_NOBODY_NOTICED_EVERYONE_WAS_VERY"),
            0.4,
            { h: -4 },
            L("LIFE_STAGES_THE_STAFF_NOTICED"),
          ],
        ],
      ],
      [
        L("LIFE_STAGES_NIGHT_NURSE"),
        "1f469",
        "The night nurse, {n}, is really kind to you.",
        [
          ["Thank {him}", { h: 3 }, "{n} smiled."],
          ["Bake {him} cookies", { h: 4, fr: 1 }, "{n} said you're {his} favorite."],
          [
            "Ask {him} to sneak in snacks",
            { h: 5 },
            L("LIFE_STAGES_MIDNIGHT_SNACKS_SECURED"),
            0.6,
            { h: -1 },
            "{n} said rules are rules.",
          ],
        ],
      ],
      [
        L("LIFE_STAGES_FREEZING_ROOM"),
        "1f976",
        L("LIFE_STAGES_YOUR_ROOM_IS_ALWAYS_FREEZING"),
        [
          [L("SALON_SURGERY_FILE_A_COMPLAINT"), { h: 3 }, L("LIFE_STAGES_THEY_FIXED_THE_HEATER"), 0.5, { h: -2 }, L("LIFE_STAGES_NOTHING_HAPPENED")],
          [L("LIFE_STAGES_WEAR_THREE_SWEATERS"), { h: 1 }, FL_I18N.L("LIFE_STAGES_TOASTY")],
          [
            L("LIFE_STAGES_CALL_YOUR_KIDS"),
            { h: 3 },
            L("LIFE_STAGES_YOUR_KID_YELLED_AT_THE"),
            0.6,
            { h: -2 },
            L("LIFE_STAGES_THEY_SAID_THEY_D_LOOK"),
          ],
        ],
      ],
      [
        L("FAMILY_EVENTS_WRONG_NAME"),
        "1f914",
        "{n} keeps calling you by the wrong name.",
        [
          ["Correct {him} gently", { h: 1 }, "{He} forgot again the next day."],
          [L("MILEV_GENERAL_GO_ALONG_WITH_IT"), { h: 3, fr: 1 }, L("LIFE_STAGES_YOU_RE_HAROLD_NOW_IT")],
          [L("FAMILY_EVENTS_GET_FRUSTRATED"), { h: -3 }, "{n} looked confused and sad."],
        ],
      ],
      [
        L("MILEV_RAIDERS_MOVIE_NIGHT"),
        "1f3ac",
        L("LIFE_STAGES_IT_S_MOVIE_NIGHT_AND"),
        [
          [L("LIFE_STAGES_WATCH_ANYWAY"), { h: 2 }, L("LIFE_STAGES_STILL_A_CLASSIC")],
          [L("LIFE_STAGES_NARRATE_THE_WHOLE_THING"), { h: 4 }, L("LIFE_STAGES_SOME_PEOPLE_LOVED_IT_SOME")],
          [L("FAMILY_EVENTS_FALL_ASLEEP"), { h: 1 }, L("LIFE_STAGES_BEST_SLEEP_ALL_WEEK")],
        ],
      ],
      [
        L("LIFE_STAGES_CHESS_CHAMPION"),
        "265f-fe0f",
        "{n} claims {he} was once a chess champion.",
        [
          [
            "Challenge {him}",
            { h: 5, s: 2 },
            "You won! {He} demanded a rematch.",
            0.4,
            { h: 2, s: 2 },
            "{He} really was a champion.",
          ],
          ["Ask {him} to teach you", { h: 3, s: 2, fr: 1 }, L("LIFE_STAGES_YOU_LEARNED_A_LOT")],
          ["Doubt {him}", {}, "{n} showed you a trophy from decades ago."],
        ],
      ],
      [
        L("LIFE_STAGES_THERAPY_DOGS"),
        "1f415",
        L("LIFE_STAGES_THERAPY_DOGS_ARE_VISITING_TODAY"),
        [
          [L("LIFE_STAGES_PET_EVERY_DOG"), { h: 7 }, L("LIFE_STAGES_BEST_DAY_OF_THE_MONTH")],
          [L("LIFE_STAGES_PICK_A_FAVORITE"), { h: 5 }, L("LIFE_STAGES_HIS_NAME_WAS_BISCUIT_YOU")],
          [
            L("LIFE_STAGES_SNEAK_ONE_INTO_YOUR_ROOM"),
            { h: 8 },
            L("LIFE_STAGES_BISCUIT_STAYED_THE_NIGHT"),
            0.3,
            { h: -1 },
            L("LIFE_STAGES_BISCUIT_S_HANDLER_FOUND_HIM"),
          ],
        ],
      ],
      [
        L("FAMILY_EVENTS_SUNDAY_SERVICE"),
        "26ea",
        L("LIFE_STAGES_THERE_S_A_CHURCH_SERVICE"),
        [
          [FL_I18N.L("SALON_SURGERY_ATTEND"), { h: 3 }, L("LIFE_STAGES_YOU_FELT_PEACEFUL")],
          [L("LIFE_STAGES_SING_THE_LOUDEST"), { h: 4 }, L("LIFE_STAGES_THE_PASTOR_GAVE_YOU_A")],
          [L("MILEV_GENERAL_SKIP_IT"), {}, L("LIFE_STAGES_YOU_WATCHED_TV_INSTEAD")],
        ],
      ],
      [
        L("LIFE_STAGES_WILL_TALK"),
        "1f4dc",
        L("LIFE_STAGES_YOUR_KIDS_KEEP_ASKING_ABOUT"),
        [
          [L("LIFE_STAGES_SAY_IT_S_ALL_GOING"), { h: 5 }, L("LIFE_STAGES_THEIR_FACES_WERE_PRICELESS")],
          [L("LIFE_STAGES_HAVE_AN_HONEST_TALK"), { h: 2 }, L("LIFE_STAGES_IT_WAS_A_GOOD_CONVERSATION")],
          [L("MILEV_DELTA_CHANGE_THE_SUBJECT"), { h: 1 }, L("LIFE_STAGES_THEY_LL_ASK_AGAIN_NEXT")],
        ],
      ],
      [
        L("LIFE_STAGES_OLD_MOVIE_STAR"),
        "1f3a5",
        "{n} says {he} used to be a famous actor.",
        [
          ["Ask for {his} autograph", { h: 3, fr: 1 }, "{n} was thrilled."],
          [
            "Look {him} up",
            { h: 4 },
            "It's true! {He} was in three movies!",
            0.5,
            { h: 1 },
            "There's no record of {him} anywhere.",
          ],
          ["Don't believe {him}", {}, "{n} didn't care."],
        ],
      ],
      [
        FL_I18N.L("LIFE_STAGES_SHUFFLEBOARD"),
        "1f3c6",
        L("LIFE_STAGES_THERE_S_A_SHUFFLEBOARD_TOURNAMENT"),
        [
          [
            FL_I18N.L("KID_SOCIAL_COMPETE"),
            { h: 5 },
            L("LIFE_STAGES_YOU_RE_THE_SHUFFLEBOARD_CHAMPION"),
            0.5,
            { h: 1 },
            L("LIFE_STAGES_YOU_CAME_IN_FOURTH_OUT"),
          ],
          [FL_I18N.L("LIFE_STAGES_CHEER"), { h: 2 }, L("LIFE_STAGES_YOU_WERE_VERY_SUPPORTIVE")],
          [
            L("LIFE_STAGES_BET_ON_THE_WINNER"),
            { h: 3, $: -50 },
            L("LIFE_STAGES_YOU_WON_THE_BET"),
            0.5,
            { h: -1, $: 50 },
            L("LIFE_STAGES_YOU_LOST_THE_BET"),
          ],
        ],
      ],
      [
        L("LIFE_STAGES_MAIL_DAY"),
        "1f48c",
        L("LIFE_STAGES_YOU_GOT_A_LETTER_TODAY"),
        [
          [
            L("MAFIA_OPEN_IT"),
            { h: 5 },
            L("LIFE_STAGES_IT_S_A_CARD_FROM"),
            0.6,
            { h: -1 },
            L("LIFE_STAGES_IT_S_A_CREDIT_CARD"),
          ],
          [L("FAMILY_EVENTS_SAVE_IT_FOR_LATER"), { h: 2 }, L("LIFE_STAGES_THE_ANTICIPATION_WAS_NICE")],
          ["Read it aloud to {n}", { h: 3, fr: 1 }, "{n} loved it."],
        ],
      ],
      [
        L("LIFE_STAGES_PILL_MIXUP"),
        "1f48a",
        L("LIFE_STAGES_THE_NURSE_HANDED_YOU_THE"),
        [
          [L("LIFE_STAGES_CATCH_THE_MISTAKE"), { h: 2, s: 1 }, L("LIFE_STAGES_GOOD_EYE")],
          [
            L("LIFE_STAGES_TAKE_THEM_ANYWAY"),
            { h: 3 },
            L("LIFE_STAGES_NOTHING_HAPPENED_YOU_FELT_GREAT"),
            0.5,
            { hp: -6, h: -3 },
            L("LIFE_STAGES_YOU_WERE_DIZZY_ALL_DAY"),
          ],
          [L("MILEV_GENERAL_REPORT_IT"), { h: 2 }, L("LIFE_STAGES_THE_NURSE_THANKED_YOU")],
        ],
      ],
      [
        FL_I18N.L("KID_EVENTS_HALLOWEEN"),
        "1f383",
        L("LIFE_STAGES_IT_S_HALLOWEEN_AT_THE"),
        [
          [L("LIFE_STAGES_DRESS_AS_A_GHOST"), { h: 4 }, L("LIFE_STAGES_YOU_SCARED_THREE_PEOPLE")],
          [L("LIFE_STAGES_HAND_OUT_CANDY"), { h: 3 }, L("LIFE_STAGES_KIDS_FROM_THE_NEIGHBORHOOD_CAME")],
          [L("LIFE_STAGES_EAT_ALL_THE_CANDY"), { h: 5, hp: -2 }, L("LIFE_STAGES_WORTH_IT")],
        ],
      ],
      [
        L("LIFE_STAGES_WI_FI_DOWN"),
        "1f4bb",
        L("LIFE_STAGES_THE_WI_FI_IS_DOWN"),
        [
          [
            L("MILEV_DELTA_FIX_IT_YOURSELF"),
            { h: 5, s: 1 },
            L("LIFE_STAGES_YOU_UNPLUGGED_IT_AND_PLUGGED"),
            0.4,
            { h: -2 },
            L("LIFE_STAGES_YOU_MADE_IT_WORSE"),
          ],
          [L("COWORKER_EVENTS_COMPLAIN_LOUDLY"), { h: 2 }, L("LIFE_STAGES_FIXED_BY_DINNER")],
          [L("LIFE_STAGES_WRITE_A_LETTER_INSTEAD"), { h: 2 }, L("LIFE_STAGES_OLD_SCHOOL")],
        ],
      ],
      [
        L("LIFE_STAGES_GLASSES_FEUD"),
        "1f453",
        "{n} accused you of stealing {his} reading glasses.",
        [
          [
            L("LIFE_STAGES_PROVE_YOUR_INNOCENCE"),
            { h: 3 },
            "They were on top of {his} head.",
            0.6,
            { h: -3 },
            L("LIFE_STAGES_YOU_HAD_THEM_YOU_HONESTLY"),
          ],
          [L("LIFE_STAGES_START_A_FEUD"), { h: 3 }, L("LIFE_STAGES_YOU_NOW_GLARE_AT_EACH")],
          ["Buy {him} new glasses", { h: 2, fr: 1, $: 30 }, "{n} was touched."],
        ],
      ],
      [
        FL_I18N.L("LIFE_STAGES_BLACKOUT"),
        "1f56f-fe0f",
        L("LIFE_STAGES_A_BIG_STORM_KNOCKED_OUT"),
        [
          [L("FAMILY_EVENTS_TELL_GHOST_STORIES"), { h: 4 }, L("LIFE_STAGES_BEST_NIGHT_IN_YEARS")],
          [L("KID_EVENTS_HIDE_UNDER_THE_COVERS"), { h: -1 }, L("LIFE_STAGES_IT_PASSED_EVENTUALLY")],
          [L("LIFE_STAGES_HELP_THE_STAFF"), { h: 3, hp: -1 }, L("LIFE_STAGES_YOU_HELD_A_FLASHLIGHT_FOR")],
        ],
      ],
      [
        L("LIFE_STAGES_NEW_HIP"),
        "1f9b4",
        "Your new neighbor, {n}, is recovering from a hip replacement.",
        [
          ["Visit {him}", { h: 3, fr: 1 }, "{n} was grateful for the company."],
          ["Bring {him} magazines", { h: 2, fr: 1 }, "{He} read every single one."],
          ["Avoid {him}", {}, L("LIFE_STAGES_YOU_WERE_NEVER_CLOSE")],
        ],
      ],
      [
        L("LIFE_STAGES_ART_CONTEST"),
        "1f5bc-fe0f",
        "You think the art contest was rigged for {n}.",
        [
          [L("LIFE_STAGES_DEMAND_A_RECOUNT"), { h: 4 }, L("LIFE_STAGES_YOU_WON_ON_THE_RECOUNT"), 0.5, { h: -2 }, L("LIFE_STAGES_STILL_LOST")],
          ["Congratulate {him}", { h: 2, fr: 1 }, L("LIFE_STAGES_GRACIOUS_IN_DEFEAT")],
          [FL_I18N.L("KID_SOCIAL_SULK"), { h: -2 }, L("LIFE_STAGES_YOU_SULKED_FOR_A_WEEK")],
        ],
      ],
      [
        L("LIFE_STAGES_TEA_PARTY"),
        "2615",
        L("LIFE_STAGES_THE_RESIDENTS_ARE_HAVING_A"),
        [
          [L("LIFE_STAGES_WEAR_YOUR_BEST_HAT"), { h: 4, l: 1 }, L("LIFE_STAGES_BEST_HAT_IN_THE_ROOM")],
          [
            L("LIFE_STAGES_SPIKE_THE_TEA"),
            { h: 6 },
            L("LIFE_STAGES_NOBODY_KNEW_EVERYONE_WAS_VERY"),
            0.5,
            { h: -3 },
            L("LIFE_STAGES_THE_STAFF_FOUND_OUT"),
          ],
          [L("MILEV_GENERAL_SKIP_IT"), {}, L("LIFE_STAGES_TEA_IS_OVERRATED")],
        ],
      ],
      [
        L("LIFE_STAGES_LUNCH_PROMISE"),
        "1f37d-fe0f",
        L("LIFE_STAGES_YOUR_KID_PROMISED_TO_TAKE"),
        [
          [
            L("LIFE_STAGES_GET_READY_EARLY"),
            { h: 6 },
            L("LIFE_STAGES_YOU_WENT_TO_YOUR_FAVORITE"),
            0.6,
            { h: -6 },
            L("LIFE_STAGES_THEY_CANCELLED_AT_THE_LAST"),
          ],
          [L("LIFE_STAGES_EXPECT_NOTHING"), { h: 4 }, L("LIFE_STAGES_THEY_CAME_YOU_WERE_SURPRISED"), 0.6, { h: -1 }, L("LIFE_STAGES_THEY_DIDN_T_COME")],
          ["Invite {n} too", { h: 4, fr: 1 }, "{n} had a great time."],
        ],
      ],
      [
        L("LIFE_STAGES_MISSING_PIECE"),
        "1f9e9",
        L("LIFE_STAGES_THE_1_000_PIECE_PUZZLE"),
        [
          [
            L("LIFE_STAGES_SEARCH_EVERYWHERE"),
            { h: 5, s: 1 },
            L("LIFE_STAGES_FOUND_IT_UNDER_THE_COUCH"),
            0.5,
            { h: -2 },
            L("LIFE_STAGES_IT_S_GONE_FOREVER"),
          ],
          ["Blame {n}", { h: 2 }, "{n} was very offended."],
          [L("LIFE_STAGES_MAKE_A_NEW_PIECE"), { h: 3, s: 1 }, L("LIFE_STAGES_IT_ALMOST_FITS")],
        ],
      ],
      [
        L("LIFE_STAGES_EXERCISE_CLASS"),
        "1f938",
        L("LIFE_STAGES_THE_NEW_EXERCISE_INSTRUCTOR_IS"),
        [
          [L("LIFE_STAGES_KEEP_UP"), { hp: 4, h: 3 }, L("LIFE_STAGES_YOU_KEPT_UP"), 0.5, { hp: -2, h: -1 }, L("LIFE_STAGES_YOU_HAD_TO_SIT_DOWN")],
          [L("LIFE_STAGES_DO_HALF_THE_MOVES"), { hp: 2, h: 2 }, L("LIFE_STAGES_HALF_IS_FINE")],
          [FL_I18N.L("MILEV_SEALS_LEAVE"), {}, L("LIFE_STAGES_YOU_WENT_TO_LUNCH_EARLY")],
        ],
      ],
      [
        L("MILEV_RAIDERS_LOTTERY_TICKET"),
        "1f39f-fe0f",
        L("LIFE_STAGES_A_NURSE_BOUGHT_YOU_A"),
        [
          [
            L("LIFE_STAGES_SCRATCH_IT"),
            { h: 8, $: -5e3 },
            L("LIFE_STAGES_YOU_WON_THE_WHOLE_FLOOR"),
            0.1,
            { h: -1 },
            L("LIFE_STAGES_NOTHING"),
          ],
          ["Give it to {n}", { h: 3, fr: 1 }, "{n} didn't win either, but appreciated it."],
          [L("KID_EVENTS_SAVE_IT"), { h: 1 }, L("LIFE_STAGES_YOU_LL_SCRATCH_IT_ON")],
        ],
      ],
      [
        L("LIFE_STAGES_WAR_STORIES"),
        "1f396-fe0f",
        "{n} won't stop telling the same war story.",
        [
          [L("LIFE_STAGES_LISTEN_AGAIN"), { h: 2, fr: 1 }, "{He} got to the part about the mule. Classic."],
          [L("LIFE_STAGES_TELL_YOUR_OWN_STORY"), { h: 4 }, L("LIFE_STAGES_NOW_YOU_RE_BOTH_TALKING")],
          [L("LIFE_AND_PRETEND_TO_SLEEP"), { h: 1 }, "{He} kept talking anyway."],
        ],
      ],
      [
        L("LIFE_STAGES_ROOM_INSPECTION"),
        "1f440",
        L("LIFE_STAGES_THERE_S_A_SURPRISE_ROOM"),
        [
          [
            L("LIFE_STAGES_HIDE_YOUR_CONTRABAND_SNACKS"),
            { h: 4 },
            L("LIFE_STAGES_THEY_DIDN_T_FIND_THEM"),
            0.6,
            { h: -3 },
            L("LIFE_STAGES_SNACKS_CONFISCATED"),
          ],
          [L("LIFE_STAGES_CLEAN_QUICKLY"), { h: 1 }, FL_I18N.L("LIFE_STAGES_SPOTLESS")],
          [L("LIFE_STAGES_CHARM_THE_INSPECTOR"), { h: 3 }, L("LIFE_STAGES_YOU_PASSED_WITH_FLYING_COLORS")],
        ],
      ],
      [
        L("LIFE_STAGES_VALENTINE_S_DAY"),
        "1f498",
        L("LIFE_STAGES_IT_S_VALENTINE_S_DAY"),
        [
          [
            "Send {n} a card",
            { h: 6, fr: 1 },
            "{n} sent one back!",
            0.6,
            { h: -2 },
            "{n} gave it to someone else.",
          ],
          [L("LIFE_STAGES_MAKE_CARDS_FOR_EVERYONE"), { h: 5 }, L("LIFE_STAGES_YOU_RE_VERY_POPULAR_NOW")],
          [L("MILEV_GENERAL_IGNORE_IT"), {}, L("LIFE_STAGES_JUST_ANOTHER_DAY")],
        ],
      ],
      [
        L("LIFE_STAGES_OLD_PHOTO"),
        "1f5bc-fe0f",
        L("LIFE_STAGES_YOU_FOUND_AN_OLD_PHOTO"),
        [
          [L("LIFE_STAGES_SHOW_EVERYONE"), { h: 4 }, L("LIFE_STAGES_EVERYONE_SAID_YOU_WERE_GORGEOUS")],
          [L("LIFE_STAGES_REMINISCE_ALONE"), { h: 2 }, L("LIFE_STAGES_THOSE_WERE_THE_DAYS")],
          [L("LIFE_STAGES_FRAME_IT"), { h: 3 }, L("LIFE_STAGES_IT_S_ON_YOUR_NIGHTSTAND")],
        ],
      ],
      [
        L("LIFE_STAGES_SMARTPHONE_CLASS"),
        "1f4f1",
        L("LIFE_STAGES_A_TEENAGER_IS_TEACHING_A"),
        [
          [L("LIFE_STAGES_TAKE_THE_CLASS"), { s: 2, h: 2 }, L("LIFE_STAGES_YOU_LEARNED_WHAT_AN_EMOJI")],
          [L("LIFE_STAGES_SAY_YOU_ALREADY_KNOW_IT"), { h: 1 }, L("LIFE_STAGES_YOU_DID_NOT_KNOW_IT")],
          [L("LIFE_STAGES_HECKLE_THE_TEENAGER"), { h: 3 }, L("LIFE_STAGES_THE_TEEN_WAS_NOT_AMUSED")],
        ],
      ],
      [
        FL_I18N.L("RELATIONSHIPS_AND_CHECKUP"),
        "1fa7a",
        L("LIFE_STAGES_THE_DOCTOR_SAYS_YOU_RE"),
        [
          [L("LIFE_STAGES_CELEBRATE_WITH_CAKE"), { h: 4, hp: -1 }, L("LIFE_STAGES_EARNED_IT")],
          [L("LIFE_STAGES_ASK_FOR_PROOF"), { h: 2 }, L("LIFE_STAGES_THE_DOCTOR_SHOWED_YOU_THE")],
          ["Brag to {n}", { h: 3 }, "{n} said {his} doctor said {he}'s in even better shape."],
        ],
      ],
      [
        L("LIFE_STAGES_COME_HOME"),
        "1f3e0",
        L("LIFE_STAGES_YOUR_KID_VISITED_AND_ASKED"),
        [
          [
            L("KID_EVENTS_YES"),
            { h: 8, out: 1 },
            L("LIFE_STAGES_YOU_PACKED_YOUR_BAGS_YOU"),
            0.7,
            { h: -4 },
            L("LIFE_STAGES_THEIR_SPOUSE_SAID_NO_YOU"),
          ],
          [L("LIFE_STAGES_SAY_YOU_LIKE_IT_HERE"), { h: 3 }, L("LIFE_STAGES_YOU_VE_MADE_FRIENDS_HERE")],
          [L("LIFE_STAGES_ASK_FOR_TIME_TO_THINK"), { h: 1 }, L("LIFE_STAGES_THEY_SAID_THE_OFFER_STANDS")],
        ],
      ],
      [
        L("KID_EVENTS_SNOW_DAY"),
        "2603-fe0f",
        L("LIFE_STAGES_IT_SNOWED_AND_THE_RESIDENTS"),
        [
          [L("FAMILY_EVENTS_BUILD_IT"), { h: 5, hp: -1 }, L("LIFE_STAGES_BEST_SNOWMAN_EVER_IT_HAS")],
          [
            L("LIFE_STAGES_START_A_SNOWBALL_FIGHT"),
            { h: 6 },
            "You hit {n} square in the back.",
            0.6,
            { h: -1, hp: -3 },
            L("LIFE_STAGES_YOU_SLIPPED_ON_THE_ICE"),
          ],
          [L("LIFE_STAGES_WATCH_FROM_INSIDE"), { h: 2 }, L("LIFE_STAGES_HOT_COCOA_BY_THE_WINDOW")],
        ],
      ],
      [
        L("LIFE_STAGES_HALL_MONITOR"),
        "1f4cb",
        '{n} appointed {him}self "hall monitor" and keeps writing you up.',
        [
          ["Ignore {him}", { h: 1 }, "{He} wrote you up for ignoring {him}."],
          [
            "Run against {him} for hall monitor",
            { h: 5 },
            L("LIFE_STAGES_YOU_WON_THE_ELECTION"),
            0.5,
            { h: -2 },
            "{He} won by a landslide.",
          ],
          ["Report {him} to the staff", { h: 2 }, "The staff took away {his} clipboard."],
        ],
      ],
    ],
    a = [
      L("LIFE_STAGES_SUNNY_PINES"),
      L("LIFE_STAGES_GOLDEN_OAKS_SENIOR_LIVING"),
      L("LIFE_STAGES_SHADY_ACRES"),
      L("LIFE_STAGES_WILLOW_CREEK_CARE_CENTER"),
      L("LIFE_STAGES_MAPLE_GROVE_RETIREMENT_HOME"),
      L("LIFE_STAGES_SILVER_MEADOWS"),
      L("LIFE_STAGES_AUTUMN_LEAVES_MANOR"),
      L("LIFE_STAGES_PEACEFUL_VALLEY"),
    ],
    n = [
      "{k} sat you down. \"{Parent}, we've been talking. We think it's time for a nursing home.\"",
      '{k} showed you a brochure for {home}. "Look, they have a pool!"',
      '{k} said, "We can\'t take care of you anymore. {home} has a bed open."',
      '{k} said, "It\'s for your own safety. You left the stove on again."',
      '{k} said, "You\'ll make friends there! And they have bingo every night!"',
    ],
    r = (e) =>
      "f" === e
        ? { he: "she", him: "her", his: "her", He: FL_I18N.L("LIFE_EVENTS_SHE"), His: FL_I18N.L("WAR_AND_HER") }
        : { he: "he", him: "him", his: "his", He: "He", His: FL_I18N.L("WAR_AND_HIS") },
    i = (e, t) => e.replace(/\{(\w+)\}/g, (e, o) => t[o] ?? e),
    h = (e, t) => {
      const o = ((state.lifeSeen ||= {})[t] ||= []);
      let a = e.filter((e) => !o.includes(e["nh" === t ? 0 : 2]));
      a.length || ((o.length = 0), (a = e));
      const n = pickR(a);
      return o.push(n["nh" === t ? 0 : 2]), o.length > 40 && o.shift(), n;
    };
  function s(e, t, o, a, n) {
    jCard({
      ...e,
      choices: t.map(([t, r, h, s, l, d]) => [
        i(t, o),
        () => {
          const t = null == s || chance(s),
            u = t ? r : l,
            f =
              (function (e, t) {
                const o = state.stats,
                  a = [];
                if (
                  (e.r && t && (t.rel = clamp((t.rel ?? 50) + rint(e.r[0], e.r[1]))),
                  e.h && (o.Happiness = clamp(o.Happiness + e.h + rint(-1, 1))),
                  e.hp && (o.Health = clamp(o.Health + e.hp)),
                  e.s && (o.Smarts = clamp(o.Smarts + e.s)),
                  e.l && (o.Looks = clamp(o.Looks + e.l)),
                  e.$ > 0)
                ) {
                  const t = Math.min(state.money, localPrice(e.$));
                  t > 0 && ((state.money -= t), a.push(L("LIFE_STAGES_IT_COST_YOU", { USD: usd(t) })));
                }
                if (e.$ < 0) {
                  const t = localPrice(-e.$);
                  (state.money += t), a.push(L("LIFE_STAGES_YOU_GOT", { USD: usd(t) }));
                }
                return renderStats(), a.length ? `<br><br>${a.join(" ")}` : "";
              })(u, a) + (n ? n(u) : "");
          setTimeout(() => {
            return notice(
              e.title,
              i(t ? h : d, o) + f,
              null,
              !0,
              a && null != a.rel && e.relBar
                ? ((n = FL_I18N.L("WAR_AND_RELATIONSHIP")),
                  (r = a.rel),
                  `<div class="ev-bars nb"><b>${n}</b><i><u style="width:${Math.max(1, r)}%;background:${barCol(r)}"></u></i></div>`)
                : "",
            );
            var n, r;
          }, 60);
        },
      ]),
    });
  }
  function l() {
    const o = (state.friends || []).filter((e) => !e.dead && e.first);
    if (!o.length) return;
    const a = ("1800s" === state.era ? t : e).filter(([e, t]) => state.age >= e && state.age <= t);
    if (!a.length) return;
    const n = pickR(o),
      l = "f" === n.g ? "f" : "m",
      d = { n: n.first, ...r(l) },
      [, , u, f, y, c] = h(a, "friend");
    say(L("LIFE_STAGES_MY_FRIEND_AND_I_HAD", { FIRST: n.first, TO_LOWER_CASE: u.toLowerCase() })),
      s(
        {
          tag: FL_I18N.L("KID_EVENTS_FRIEND"),
          person: {
            name: `${n.first} ${n.last || ""}`.trim(),
            look: n.look,
            g: l,
            age: friendAge(n),
            mood: "happy",
          },
          iconSrc: f.includes("/") ? f : `emoji/${f}.png`,
          title: u,
          lead: `${i(y, d)}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
          bars: [[FL_I18N.L("WAR_AND_RELATIONSHIP"), n.rel ?? 50]],
          relBar: !0,
        },
        c,
        d,
        n,
      );
  }
  const d = () => (state.family || []).filter((e) => "child" === e.kind && !e.dead && relAge(e) >= 18);
  function u(e, t) {
    (state.nursing = { home: e, since: state.age }), say(L("LIFE_STAGES_I_NOW_LIVE_AT", { T: t, E: e }));
  }
  function f() {
    const e = d();
    if (!e.length) return;
    const t = pickR(e),
      o = pickR(a),
      h = "f" === t.g ? "f" : "m",
      s = { k: t.first, home: o, Parent: "f" === state.gender ? FL_I18N.L("EMAIL_POOL_MOM") : FL_I18N.L("LIFE_STAGES_DAD"), ...r(h) };
    state.nursingAsked = state.age;
    const l = state.stats.Health < 35 ? 0.75 : 0.4;
    jCard({
      tag: "f" === t.g ? FL_I18N.L("HOUSING_CARS_DAUGHTER") : FL_I18N.L("HOUSING_CARS_SON"),
      person: { name: `${t.first} ${t.last || SURNAME}`, look: t.look, g: h, age: relAge(t), mood: "sad" },
      iconSrc: "emoji/1f3e5.png",
      title: L("FAMILY_EVENTS_NURSING_HOME"),
      lead: `${i(pickR(n), s)}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      bars: [[FL_I18N.L("WAR_AND_RELATIONSHIP"), t.rel ?? 50]],
      choices: [
        [
          L("FAMILY_DRAMA_AGREE_TO_GO"),
          () => {
            (t.rel = clamp((t.rel ?? 50) + rint(2, 5))),
              u(o, L("LIFE_STAGES_I_AGREED_TO_MOVE_INTO")),
              setTimeout(
                () => notice(L("LIFE_STAGES_MOVING_IN"), L("LIFE_STAGES_YOU_PACKED_UP_YOUR_THINGS", { O: o }), null, !0),
                60,
              );
          },
        ],
        [
          FL_I18N.L("MILEV_GENERAL_REFUSE"),
          () => {
            if (((t.rel = clamp((t.rel ?? 50) - rint(4, 9))), chance(l)))
              return (
                u(o, L("LIFE_STAGES_MY_KIDS_PUT_ME_IN")),
                setTimeout(
                  () =>
                    notice(
                      L("LIFE_STAGES_MOVED_ANYWAY"),
                      L("LIFE_STAGES_DIDN_T_LISTEN_A_WEEK", { FIRST: t.first, O: o }),
                      null,
                      !0,
                    ),
                  60,
                )
              );
            say(L("LIFE_STAGES_MY_KIDS_WANTED_TO_PUT")),
              setTimeout(() => notice(L("CHURCH_NOT_YET"), L("LIFE_STAGES_BACKED_OFF_FOR_NOW", { FIRST: t.first }), null, !0), 60);
          },
        ],
        [
          L("LIFE_STAGES_GUILT_TRIP_THEM"),
          () => {
            if (((t.rel = clamp((t.rel ?? 50) - rint(4, 8))), chance(0.7)))
              return (
                say(L("LIFE_STAGES_I_GUILT_TRIPPED_MY_KIDS")),
                setTimeout(
                  () =>
                    notice(
                      L("NAME_FAMILY_GUILT_TRIP"),
                      L("LIFE_STAGES_AFTER_EVERYTHING_I_DID_FOR", { FIRST: t.first }),
                      null,
                      !0,
                    ),
                  60,
                )
              );
            u(o, L("LIFE_STAGES_MY_KIDS_PUT_ME_IN_2")),
              setTimeout(
                () =>
                  notice(
                    L("LIFE_STAGES_DIDN_T_WORK"),
                    L("LIFE_STAGES_WASN_T_HAVING_IT_YOU", { FIRST: t.first, O: o }),
                    null,
                    !0,
                  ),
                60,
              );
          },
        ],
      ],
    });
  }
  function y() {
    const e = state.nursing;
    if (!e) return;
    const t = chance(0.5) ? "m" : "f",
      a = Math.max(70, state.age + rint(-8, 8)),
      n = { first: uname(t), last: ulast(), g: t, look: randomLook(t, a), age: a },
      l = { n: n.first, ...r(t) },
      [d, u, f, y] = h(o, "nh");
    s(
      {
        tag: e.home,
        person: /\{n\}/.test(f + JSON.stringify(y))
          ? { name: `${n.first} ${n.last}`, look: n.look, g: t, age: a, mood: "happy" }
          : void 0,
        iconSrc: `emoji/${u}.png`,
        title: d,
        lead: `${i(f, l)}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        bars: [[FL_I18N.L("LIFE_EVENTS_HAPPINESS"), state.stats.Happiness]],
      },
      y,
      l,
      null,
      (e) => {
        let t = "";
        return (
          e.fr && c(n) && (t += `<br><br>${FL_I18N.L("FIRST_DATE_IS_NOW_YOUR_FRIEND", { FIRST: n.first, LAST: n.last })}`),
          e.out &&
            state.nursing &&
            (say(FL_I18N.L("LIFE_STAGES_I_LEFT", { HOME: state.nursing.home })),
            (state.nursing = null),
            (t += `<br><br>${FL_I18N.L("LIFE_STAGES_YOU_NO_LONGER_LIVE_IN")}`)),
          t
        );
      },
    ),
      say(L("LIFE_STAGES_LIFE_AT", { HOME: e.home, TO_LOWER_CASE: d.toLowerCase() }));
  }
  const c = (e) =>
    !(state.friends || []).some((t) => t.first === e.first && t.last === e.last) &&
    (addFriend(e, rint(50, 70)), !0);
  window.lifeStagesYear = function () {
    if (state.dead || state.prison) return;
    if ((state.age >= 5 && chance(0.45) && queueRoll(l), "1800s" === state.era)) return;
    if (state.nursing) return chance(0.85) && queueRoll(y), void (chance(0.35) && queueRoll(y));
    if (state.age < 70 || !d().length || state.age - (state.nursingAsked ?? -99) < 4) return;
    const e = d(),
      t = e.reduce((e, t) => e + (t.rel ?? 50), 0) / e.length,
      o =
        0.03 +
        0.006 * (state.age - 70) +
        (state.stats.Health < 40 ? 0.07 : 0) +
        (mainLover() ? 0 : 0.02) +
        (t < 40 ? 0.04 : 0);
    chance(Math.min(0.35, o)) && queueRoll(f, !0);
  };
})();
