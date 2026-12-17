/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
(() => {
  const e = [
    [
      "p",
      "k",
      FL_I18N.L("KID_SOCIAL_GROUNDED"),
      "1f6ab",
      '{n} grounded you for a month for "your attitude."',
      [
        [
          L("MILEV_GENERAL_ACCEPT_IT"),
          [1, 3],
          -2,
          "You served your sentence quietly. {He} seemed a little less tense by the end.",
        ],
        [
          L("KID_SOCIAL_SNEAK_OUT_ANYWAY"),
          [-10, -6],
          3,
          "You snuck out. {He} caught you coming back in through the window.",
        ],
        [L("MILEV_GENERAL_ARGUE_ABOUT_IT"), [-8, -4], -3, L("FAMILY_DRAMA_THE_ARGUMENT_MADE_IT_TWO")],
      ],
    ],
    [
      "p",
      "k",
      L("KID_EVENTS_REPORT_CARD"),
      "1f4dd",
      '{n} saw your report card and yelled, "Is this really the best you can do?"',
      [
        [L("FAMILY_DRAMA_PROMISE_TO_TRY_HARDER"), [2, 4], -2, "{He} said {he}'ll believe it when {he} sees it."],
        [
          "Say {he} never helps you",
          [-9, -5],
          -1,
          "{He} slammed the report card on the table and left the room.",
        ],
        [FL_I18N.L("MILEV_RAIDERS_SHRUG"), [-6, -3], 0, "Your shrug made {him} even angrier."],
      ],
    ],
    [
      "p",
      "k",
      L("SCHOOL_EVENTS_PHONE_TAKEN"),
      "1f4f1",
      "{n} took your phone away and read all your messages.",
      [
        [L("FAMILY_DRAMA_ASK_FOR_IT_BACK_POLITELY"), [1, 4], -2, "{He} gave it back a week later, with a lecture."],
        ["Scream at {him}", [-10, -6], -3, "{He} kept the phone for a month."],
        [L("FAMILY_DRAMA_STEAL_IT_BACK_AT_NIGHT"), [-7, -3], 4, "You got it back. {He} noticed in the morning."],
      ],
    ],
    [
      "p",
      "k",
      L("FAMILY_DRAMA_WHY_CAN_T_YOU_BE"),
      "1f644",
      "{n} asked why you can't be more like your cousin.",
      [
        [L("MILEV_GENERAL_LAUGH_IT_OFF"), [0, 2], -1, "You laughed. {He} didn't."],
        [L("FAMILY_DRAMA_SAY_MAYBE_THEY_SHOULD_BE"), [-9, -5], 2, "{He} was speechless. Then {he} wasn't."],
        [L("FAMILY_DRAMA_GO_CRY_IN_YOUR_ROOM"), [0, 1], -6, L("FAMILY_DRAMA_YOU_CRIED_INTO_YOUR_PILLOW"), { mh: -3 }],
      ],
    ],
    [
      "p",
      "k",
      L("FAMILY_DRAMA_FORGOTTEN_BIRTHDAY"),
      "1f382",
      "{n} forgot your birthday this year.",
      [
        ["Remind {him}", [1, 4], -2, "{He} looked embarrassed and bought you a gas station cake."],
        [L("FAMILY_DRAMA_PRETEND_YOU_DON_T_CARE"), [-2, 0], -5, L("FAMILY_DRAMA_YOU_PRETENDED_IT_STILL_HURT"), { mh: -2 }],
        ["Guilt-trip {him}", [-6, -2], 1, "{He} felt bad, then got defensive."],
      ],
    ],
    [
      "p",
      "k",
      L("FAMILY_DRAMA_LOCKED_OUT"),
      "1f6aa",
      'You came home late and {n} had locked the door. "You\'re late."',
      [
        [L("FAMILY_DRAMA_APOLOGIZE_THROUGH_THE_DOOR"), [1, 3], -2, "{He} let you in after twenty minutes."],
        [L("FAMILY_DRAMA_SLEEP_AT_A_FRIEND_S"), [-8, -4], 1, "{He} was furious you didn't come home."],
        [L("WALMART_ROLE_BANG_ON_THE_DOOR"), [-7, -3], -2, L("FAMILY_DRAMA_THE_NEIGHBORS_CAME_OUT_TO")],
      ],
    ],
    [
      "p",
      "k",
      FL_I18N.L("FAMILY_DRAMA_OVERHEARD"),
      "1f440",
      'You overheard {n} telling a neighbor you\'re "a real handful."',
      [
        ["Confront {him}", [-6, -2], -1, "{He} said you weren't supposed to hear that."],
        [L("MILEV_GENERAL_IGNORE_IT"), [-1, 0], -4, L("FAMILY_DRAMA_YOU_PRETENDED_YOU_NEVER_HEARD")],
        ["Be extra good to prove {him} wrong", [3, 6], -1, "{He} noticed. {He} even said thanks."],
      ],
    ],
    [
      "p",
      "k",
      L("FAMILY_DRAMA_SILENT_DINNER"),
      "1f37d-fe0f",
      "Dinner with {n} was completely silent again.",
      [
        [L("FAMILY_DRAMA_BREAK_THE_SILENCE"), [2, 5], 1, "You asked about {his} day. {He} actually answered."],
        [L("FAMILY_DRAMA_EAT_IN_YOUR_ROOM"), [-5, -2], -1, "{He} didn't try to stop you."],
        [L("LIFE_EVENTS_ASK_WHAT_S_WRONG"), [1, 4], 0, '{He} said "nothing." Something was wrong.'],
      ],
    ],
    [
      "p",
      "k",
      L("FAMILY_DRAMA_CHORE_LIST"),
      "1f9f9",
      "{n} dumped a list of twenty chores on your bed.",
      [
        [L("FAMILY_DRAMA_DO_THEM_ALL"), [3, 6], -3, "It took all weekend, but {he} was impressed."],
        [L("FAMILY_DRAMA_DO_HALF"), [-2, 1], -1, "{He} pointed out every one you skipped."],
        [FL_I18N.L("MILEV_GENERAL_REFUSE"), [-9, -5], 1, "{He} added ten more to the list."],
      ],
    ],
    [
      "p",
      "k",
      L("FAMILY_DRAMA_ALLOWANCE_CUT"),
      "1f4b8",
      "{n} cut off your allowance.",
      [
        [L("FAMILY_DRAMA_ASK_WHY"), [0, 3], -2, "{He} said money is for kids who show respect."],
        [L("FAMILY_DRAMA_SELL_YOUR_OLD_TOYS"), [-2, 0], 1, L("FAMILY_DRAMA_YOU_SOLD_YOUR_OLD_TOYS"), { gain: 40 }],
        [L("MILEV_GENERAL_ACCEPT_IT"), [0, 1], -3, L("FAMILY_DRAMA_BROKE_AND_ANNOYED")],
      ],
    ],
    [
      "p",
      "k",
      L("FAMILY_DRAMA_IN_FRONT_OF_FRIENDS"),
      "1f633",
      "{n} yelled at you in front of all your friends.",
      [
        [L("MILEV_GENERAL_LAUGH_IT_OFF"), [-1, 1], -3, L("FAMILY_DRAMA_YOUR_FRIENDS_LAUGHED_TOO_NOT")],
        [L("WORK_EVENTS_YELL_BACK"), [-10, -6], 1, L("FAMILY_DRAMA_YOUR_FRIENDS_LEFT_QUICKLY")],
        [L("MILEV_GREENBERETS_WALK_AWAY"), [-3, -1], -4, L("FAMILY_DRAMA_YOU_WALKED_OFF_FACE_BURNING"), { mh: -2 }],
      ],
    ],
    [
      "p",
      "k",
      L("FAMILY_DRAMA_ROOM_SEARCH"),
      "1f440",
      "{n} searched your room while you were at school.",
      [
        [L("FAMILY_DRAMA_DEMAND_PRIVACY"), [-6, -2], 1, "{He} said privacy is for people who pay rent."],
        [L("MILEV_RANGERS_SAY_NOTHING"), [-1, 0], -3, L("FAMILY_DRAMA_YOU_QUIETLY_PUT_EVERYTHING_BACK")],
        [L("FAMILY_DRAMA_FIND_A_BETTER_HIDING_SPOT"), [-2, 0], 2, "Behind the loose wall panel. {He}'ll never find it."],
      ],
    ],
    [
      "p",
      "k",
      L("FAMILY_DRAMA_THROWN_OUT"),
      "1f5d1-fe0f",
      "{n} threw out your childhood collection while cleaning.",
      [
        [L("PRISON_EVENTS_CRY_ABOUT_IT"), [0, 2], -6, '{He} said it was "just junk."', { mh: -2 }],
        [L("FAMILY_DRAMA_DIG_IT_OUT_OF_THE"), [-2, 0], 2, L("FAMILY_DRAMA_YOU_RESCUED_MOST_OF_IT")],
        ["Stop speaking to {him}", [-9, -5], -2, L("FAMILY_DRAMA_THE_SILENT_TREATMENT_LASTED_A")],
      ],
    ],
    [
      "p",
      "d",
      L("FAMILY_DRAMA_NOT_INVITED"),
      "1f383",
      "{n} didn't invite you to the family holiday dinner.",
      [
        [L("FAMILY_DRAMA_SHOW_UP_ANYWAY"), [-4, 6], -1, L("FAMILY_DRAMA_IT_WAS_AWKWARD_BUT_YOU")],
        [L("FAMILY_DRAMA_SPEND_IT_ALONE"), [-2, 0], -7, L("FAMILY_DRAMA_YOU_ATE_TAKEOUT_BY_YOURSELF"), { mh: -3 }],
        [L("FAMILY_EVENTS_SEND_A_CARD"), [2, 5], -2, '{He} texted back "thanks."'],
      ],
    ],
    [
      "p",
      "d",
      FL_I18N.L("FAMILY_DRAMA_DISAPPOINTED"),
      "1f4de",
      "{n} called just to say how disappointed {he} is in your life choices.",
      [
        [L("SALON_SURGERY_HANG_UP"), [-8, -4], 1, FL_I18N.L("FAMILY_DRAMA_CLICK")],
        [L("PARENT_EVENTS_LISTEN_QUIETLY"), [1, 3], -5, L("FAMILY_DRAMA_FORTY_MINUTES_YOU_SAID_MM"), { mh: -2 }],
        [L("CRIME_AND_DEFEND_YOURSELF"), [-5, 2], 0, "You made your case. {He} wasn't convinced."],
      ],
    ],
    [
      "p",
      "d",
      L("FAMILY_EVENTS_THE_WILL"),
      "1f4dc",
      "{n} hinted {he}'s cutting you out of the will.",
      [
        [L("FAMILY_DRAMA_APOLOGIZE_FOR_THE_PAST"), [3, 7], -2, '{He} said {he}\'d "think about it."'],
        ["Say you don't want {his} money", [-6, -2], 2, "{He} said good, because you're not getting any."],
        [L("FAMILY_DRAMA_THREATEN_TO_GET_A_LAWYER"), [-12, -8], -1, L("FAMILY_DRAMA_THAT_MADE_IT_OFFICIAL")],
      ],
    ],
    [
      "p",
      "d",
      L("FAMILY_DRAMA_OLD_DEBT"),
      "1f4b5",
      "{n} wants back the money {he} lent you years ago.",
      [
        ["Pay {him} back", [4, 8], -2, "You paid {him} back. {He} seemed surprised.", { cost: 500 }],
        [L("FAMILY_DRAMA_SAY_YOU_FORGOT"), [-6, -3], 0, "{He} had a list of dates and amounts."],
        [FL_I18N.L("MILEV_GENERAL_REFUSE"), [-11, -7], 1, "{He} called you a freeloader."],
      ],
    ],
    [
      "p",
      "d",
      L("FAMILY_DRAMA_YOUR_TASTE"),
      "1f644",
      '{n} said your taste in people is "tragic."',
      [
        [L("FAMILY_DRAMA_DEFEND_YOUR_FRIENDS"), [-4, -1], 1, "{He} rolled {his} eyes."],
        ["Joke that you got it from {him}", [-6, 1], 3, L("FAMILY_DRAMA_HALF_OF_A_LAUGH_HALF")],
        [L("FAMILY_DRAMA_END_THE_CALL"), [-6, -3], -1, L("FAMILY_DRAMA_YOU_HUNG_UP_MID_SENTENCE")],
      ],
    ],
    [
      "p",
      "d",
      "Passive-Aggressive",
      "1f4f1",
      '{n} posted about "ungrateful children who never call" online.',
      [
        [L("FAMILY_DRAMA_COMMENT_ON_THE_POST"), [-9, -5], 1, L("FAMILY_DRAMA_THE_COMMENT_SECTION_BECAME_A")],
        ["Block {him}", [-7, -4], 2, L("FAMILY_DRAMA_OUT_OF_SIGHT_OUT_OF")],
        ["Actually call {him}", [3, 7], -1, "{He} acted like {he} hadn't posted anything."],
      ],
    ],
    [
      "p",
      "d",
      L("FAMILY_DRAMA_ANCIENT_HISTORY"),
      "1f570-fe0f",
      "{n} brought up a fight you two had ten years ago.",
      [
        [L("FAMILY_DRAMA_APOLOGIZE_AGAIN"), [2, 4], -2, "{He} accepted. For now."],
        ["Bring up {his} mistakes", [-10, -6], 0, L("FAMILY_DRAMA_YOU_BOTH_HAD_A_LONG")],
        [FL_I18N.L("MILEV_SEALS_LEAVE"), [-5, -2], -1, L("FAMILY_DRAMA_YOU_GRABBED_YOUR_COAT")],
      ],
    ],
    [
      "p",
      "d",
      L("FAMILY_DRAMA_FAMILY_THERAPY"),
      "1f6cb-fe0f",
      "{n} says you two should see a family therapist.",
      [
        [
          L("FAMILY_DRAMA_AGREE_TO_GO"),
          [8, 14],
          2,
          L("FAMILY_DRAMA_IT_WAS_HARD_BUT_YOU"),
          { cost: 200, mh: 4 },
        ],
        [FL_I18N.L("MILEV_GENERAL_REFUSE"), [-5, -2], 0, "{He} said that's exactly the problem."],
        ["Say {he}'s the one who needs it", [-9, -5], 1, "{He} went alone."],
      ],
    ],
    [
      "p",
      "d",
      L("PARENT_EVENTS_SURPRISE_VISIT"),
      "1f3e0",
      '{n} showed up at your place unannounced to "see how you live."',
      [
        ["Let {him} in", [2, 5], -3, "{He} ran a finger along every shelf."],
        [L("FAMILY_DRAMA_CLOSE_THE_DOOR"), [-10, -6], 1, "{He} stood outside for a while, then left."],
        [L("FAMILY_DRAMA_GIVE_A_SARCASTIC_TOUR"), [-4, 1], 3, L("FAMILY_DRAMA_AND_HERE_IS_THE_KITCHEN")],
      ],
    ],
    [
      "p",
      "d",
      L("FAMILY_DRAMA_WON_T_BE_THERE"),
      "1f494",
      "{n} said {he} won't show up to your next big moment.",
      [
        ["Beg {him} to come", [1, 4], -4, '{He} said {he}\'d "see."', { mh: -2 }],
        [L("FAMILY_DRAMA_SAY_FINE"), [-4, -1], -3, L("FAMILY_DRAMA_YOU_SAID_FINE_IT_WASN")],
        ["Say {he}'ll regret it", [-8, -4], 0, "{He} said {he} doubts it."],
      ],
    ],
    [
      "p",
      "d",
      L("FAMILY_DRAMA_A_LETTER"),
      "1f48c",
      "{n} sent you a handwritten letter apologizing for the past.",
      [
        ["Forgive {him}", [12, 20], 6, "You called {him}. You both cried a little.", { mh: 5 }],
        [L("FAMILY_DRAMA_READ_IT_DON_T_REPLY"), [1, 4], 0, L("FAMILY_DRAMA_YOU_KEPT_THE_LETTER_IN")],
        [L("FAMILY_DRAMA_TEAR_IT_UP"), [-10, -6], -2, L("FAMILY_DRAMA_THE_PIECES_SAT_IN_THE")],
      ],
    ],
    [
      "p",
      "d",
      FL_I18N.L("JOBS_HOSPITAL"),
      "1f3e5",
      "{n} is in the hospital and asked for you.",
      [
        ["Go see {him}", [10, 18], -2, "You sat by the bed for hours. {He} held your hand.", { mh: 3 }],
        [L("FAMILY_EVENTS_SEND_FLOWERS"), [1, 4], -2, "{He} got the flowers.", { cost: 40 }],
        [L("KID_EVENTS_DON_T_GO"), [-10, -6], -5, L("FAMILY_DRAMA_YOU_DIDN_T_GO_IT"), { mh: -4 }],
      ],
    ],
    [
      "p",
      "d",
      FL_I18N.L("FAMILY_DRAMA_EMBARRASSING"),
      "1f62c",
      '{n} told a relative your life is "embarrassing."',
      [
        ["Confront {him}", [-6, -2], 1, '{He} said {he} was "just being honest."'],
        [L("MILEV_PARARESCUE_BRUSH_IT_OFF"), [-1, 0], -3, L("FAMILY_DRAMA_IT_STUNG_MORE_THAN_YOU")],
        ["Work harder to prove {him} wrong", [0, 2], 2, L("FAMILY_DRAMA_FUEL_FOR_THE_FIRE")],
      ],
    ],
    [
      "p",
      "d",
      L("FAMILY_DRAMA_YOUR_OLD_ROOM"),
      "1f415",
      "{n} turned your old bedroom into a room for the dog.",
      [
        [FL_I18N.L("KID_SOCIAL_LAUGH"), [1, 3], 2, L("FAMILY_DRAMA_THE_DOG_DOES_LOOK_HAPPY")],
        [FL_I18N.L("MILEV_RAIDERS_COMPLAIN"), [-5, -2], -1, "{He} said the dog visits more than you do."],
        [L("FAMILY_DRAMA_ASK_FOR_YOUR_OLD_STUFF"), [0, 2], 0, L("FAMILY_DRAMA_THREE_BOXES_MOST_OF_IT")],
      ],
    ],
    [
      "p",
      "d",
      L("FAMILY_EVENTS_MOVING_AWAY"),
      "1f69a",
      "{n} is moving to another city and didn't tell you. You found out from a cousin.",
      [
        [L("FAMILY_DRAMA_ASK_WHY"), [1, 4], -2, "{He} said {he} didn't think you'd care."],
        ["Wish {him} well", [3, 6], -2, "{He} seemed surprised you called."],
        [L("MILEV_RANGERS_SAY_NOTHING"), [-4, -1], -5, L("FAMILY_DRAMA_YOU_FOUND_OUT_THE_NEW"), { mh: -2 }],
      ],
    ],
    [
      "s",
      "k",
      FL_I18N.L("MONEY_AND_DIARY"),
      "1f4d4",
      "Your {r}, {n}, read your diary out loud at dinner.",
      [
        [L("PARENT_EVENTS_LAUGH_ALONG"), [0, 2], -4, L("FAMILY_DRAMA_YOU_LAUGHED_DYING_INSIDE"), { mh: -2 }],
        [L("FAMILY_DRAMA_PLOT_REVENGE"), [-8, -4], 3, L("FAMILY_DRAMA_REVENGE_WILL_BE_SWEET")],
        [L("FAMILY_DRAMA_TELL_YOUR_PARENTS"), [-5, -2], 1, "{n} got grounded and called you a snitch."],
      ],
    ],
    [
      "s",
      "k",
      FL_I18N.L("FAMILY_DRAMA_FRAMED"),
      "1f3fa",
      "{n} broke a vase and blamed it on you.",
      [
        [L("MILEV_GENERAL_TAKE_THE_BLAME"), [2, 5], -4, "{n} owes you one. {He} won't remember."],
        [L("MILEV_GENERAL_TELL_THE_TRUTH"), [-6, -2], 1, L("FAMILY_DRAMA_NOBODY_BELIEVED_YOU_AT_FIRST")],
        ["Break something of {his}", [-12, -7], 2, L("FAMILY_DRAMA_AN_EYE_FOR_AN_EYE")],
      ],
    ],
    [
      "s",
      "",
      L("FAMILY_EVENTS_BORROWED_CLOTHES"),
      "1f455",
      '{n} keeps "borrowing" your clothes and ruining them.',
      [
        [L("FAMILY_DRAMA_LOCK_YOUR_CLOSET"), [-4, -1], 1, "{n} picked the lock in a day."],
        ["Make {him} pay for them", [-5, -2], 1, "{He} paid you back, grumbling.", { gain: 30 }],
        [L("MILEV_GENERAL_LET_IT_GO"), [1, 3], -3, L("FAMILY_DRAMA_ANOTHER_STAINED_SHIRT")],
      ],
    ],
    [
      "s",
      "",
      L("FAMILY_DRAMA_THE_FAVORITE"),
      "1f451",
      "{n} bragged that {he}'s your parents' favorite.",
      [
        [FL_I18N.L("MILEV_DELTA_AGREE"), [0, 2], -5, "{He} didn't expect that.", { mh: -2 }],
        [FL_I18N.L("PARENT_EVENTS_ARGUE"), [-6, -3], 0, L("FAMILY_DRAMA_YOU_BOTH_ASKED_YOUR_PARENTS")],
        [L("FAMILY_EVENTS_SHRUG_IT_OFF"), [0, 1], -1, L("FAMILY_DRAMA_GOOD_FOR_YOU")],
      ],
    ],
    [
      "s",
      "k",
      L("FAMILY_DRAMA_RAGE_QUIT"),
      "1f3ae",
      "{n} unplugged the console in the middle of your game.",
      [
        ["Chase {him}", [-6, -2], 2, "You chased {him} around the whole house."],
        ["Ignore {him}", [0, 2], -3, L("FAMILY_DRAMA_YOUR_SAVE_FILE_IS_GONE")],
        ["Unplug {his} stuff", [-8, -4], 3, L("FAMILY_DRAMA_TWO_CAN_PLAY_THAT_GAME")],
      ],
    ],
    [
      "s",
      "d",
      L("FAMILY_DRAMA_ANOTHER_LOAN"),
      "1f4b8",
      "{n} asked to borrow money again. {He} never paid you back last time.",
      [
        [L("FAMILY_EVENTS_LEND_IT"), [4, 8], -2, "{He} promised it's different this time.", { cost: 300 }],
        [FL_I18N.L("MILEV_GENERAL_REFUSE"), [-7, -3], 1, "{He} called you selfish."],
        [L("FAMILY_DRAMA_GIVE_A_LECTURE_ABOUT_MONEY"), [-10, -5], 0, "{He} hung up halfway through."],
      ],
    ],
    [
      "s",
      "",
      L("FAMILY_DRAMA_SECRET_SPILLED"),
      "1f92b",
      "{n} told the whole family your secret.",
      [
        ["Confront {him}", [-6, -2], 0, '{He} said it "slipped out."'],
        [L("FAMILY_DRAMA_SILENT_TREATMENT"), [-5, -3], -2, L("FAMILY_DRAMA_A_MONTH_OF_NOTHING")],
        ["Spill {his} secret too", [-14, -8], 3, L("FAMILY_DRAMA_NOW_EVERYONE_IS_MAD_AT")],
      ],
    ],
    [
      "s",
      "d",
      L("FAMILY_DRAMA_NO_INVITE"),
      "1f492",
      "{n} didn't invite you to {his} wedding.",
      [
        [L("FAMILY_DRAMA_CRASH_IT"), [-14, -8], 3, L("FAMILY_DRAMA_YOU_MADE_AN_ENTRANCE_SECURITY")],
        [
          L("FAMILY_DRAMA_SEND_A_GIFT_ANYWAY"),
          [5, 9],
          -3,
          "{He} sent a thank-you card. A little guilty, maybe.",
          { cost: 80 },
        ],
        [L("MILEV_GENERAL_IGNORE_IT"), [-3, -1], -4, L("FAMILY_DRAMA_YOU_SAW_THE_PHOTOS_ONLINE"), { mh: -2 }],
      ],
    ],
    [
      "s",
      "d",
      L("FAMILY_DRAMA_I_MISS_US"),
      "1f4ac",
      '{n} texted out of nowhere: "I miss us. Can we talk?"',
      [
        [L("FAMILY_DRAMA_MEET_UP"), [12, 20], 6, L("FAMILY_DRAMA_COFFEE_TURNED_INTO_THREE_HOURS"), { mh: 4 }],
        [L("FAMILY_DRAMA_REPLY_COLDLY"), [-2, 2], -1, '"k."'],
        [L("FAMILY_DRAMA_LEAVE_IT_ON_READ"), [-6, -3], -3, 'It said "Seen." {He} didn\'t text again.'],
      ],
    ],
    [
      "s",
      "d",
      L("FAMILY_DRAMA_SALARY_TALK"),
      "1f4b0",
      "{n} keeps comparing paychecks at every family event.",
      [
        [L("FAMILY_DRAMA_BRAG_BACK"), [-5, -2], 2, L("FAMILY_DRAMA_WHO_WON_NOBODY")],
        [L("MILEV_DELTA_CHANGE_THE_SUBJECT"), [0, 2], -1, "You asked about {his} dog. Crisis averted."],
        [L("FAMILY_DRAMA_LEAVE_EARLY"), [-4, -1], 0, L("FAMILY_DRAMA_YOU_WENT_HOME_BEFORE_DESSERT")],
      ],
    ],
    [
      "s",
      "k",
      FL_I18N.L("SCHOOL_EVENTS_SHOVED"),
      "270b",
      "{n} shoved you during an argument.",
      [
        [L("FAMILY_DRAMA_SHOVE_BACK"), [-8, -4], 1, L("FAMILY_DRAMA_IT_TURNED_INTO_A_FULL")],
        [L("FAMILY_DRAMA_TELL_YOUR_PARENTS"), [-5, -2], 0, "{n} got in big trouble."],
        [L("MILEV_GREENBERETS_WALK_AWAY"), [0, 2], -3, L("FAMILY_DRAMA_YOU_WERE_THE_BIGGER_PERSON")],
      ],
    ],
    [
      "a",
      "",
      L("FAMILY_DRAMA_KICKED_FROM_THE_CHAT"),
      "1f4f1",
      "You got removed from the family group chat. {n} did it.",
      [
        [L("FAMILY_DRAMA_ASK_WHY"), [0, 3], -2, '{n} said it was "an accident."'],
        [L("FAMILY_DRAMA_START_YOUR_OWN_CHAT"), [-5, -2], 2, L("FAMILY_DRAMA_YOUR_CHAT_HAS_TWO_MEMBERS")],
        [L("FAMILY_DRAMA_PRETEND_YOU_DON_T_CARE"), [-2, 0], -3, L("FAMILY_DRAMA_YOU_CHECKED_YOUR_PHONE_A")],
      ],
    ],
    [
      "a",
      "",
      L("FAMILY_DRAMA_HOLIDAY_BLOWUP"),
      "1f92c",
      "Holiday dinner turned into a screaming match with {n}.",
      [
        [FL_I18N.L("FIGHT_EVENTS_APOLOGIZE"), [3, 6], -2, L("FAMILY_DRAMA_THE_REST_OF_DINNER_WAS")],
        [L("FAMILY_DRAMA_KEEP_YELLING"), [-12, -7], -1, L("FAMILY_DRAMA_SOMEONE_CRIED_THE_TURKEY_WENT")],
        [L("FAMILY_DRAMA_LEAVE_EARLY"), [-5, -2], -3, L("FAMILY_DRAMA_YOU_ATE_DRIVE_THRU_ON")],
      ],
    ],
    [
      "a",
      "",
      L("FAMILY_DRAMA_GOING_NOWHERE"),
      "1f5e3-fe0f",
      '{n} told everyone you\'re "going nowhere in life."',
      [
        ["Prove {him} wrong", [0, 2], 3, L("FAMILY_DRAMA_MOTIVATION_UNLOCKED")],
        [L("MILEV_SEALS_FIRE_BACK"), [-8, -4], 1, "You had some things to say about {him} too."],
        [L("MILEV_GENERAL_IGNORE_IT"), [-1, 0], -4, L("FAMILY_DRAMA_YOU_HEARD_IT_FROM_THREE"), { mh: -2 }],
      ],
    ],
    [
      "a",
      "",
      L("FAMILY_DRAMA_CROPPED_OUT"),
      "1f5bc-fe0f",
      "{n} cropped you out of the family photo.",
      [
        [FL_I18N.L("KID_SOCIAL_LAUGH"), [0, 2], 0, L("FAMILY_DRAMA_YOUR_ELBOW_IS_STILL_IN")],
        [L("FAMILY_DRAMA_ASK_WHY"), [-2, 2], -2, '{He} said the photo "looked better that way."'],
        ["Crop {him} out of yours", [-6, -3], 3, L("FAMILY_DRAMA_PETTY_BUT_SATISFYING")],
      ],
    ],
    [
      "a",
      "",
      L("FAMILY_DRAMA_CLEARING_THE_AIR"),
      "1f37d-fe0f",
      '{n} invited you to lunch to "clear the air."',
      [
        [L("FAMILY_DRAMA_GO_AND_LISTEN"), [10, 16], 4, L("FAMILY_DRAMA_YOU_BOTH_SAID_SORRY_IT"), { mh: 3 }],
        [
          L("FAMILY_DRAMA_GO_AND_BRING_UP_EVERYTHING"),
          [-8, 6],
          -1,
          L("FAMILY_DRAMA_THREE_HOURS_OF_AIRING_GRIEVANCES"),
        ],
        [FL_I18N.L("MILEV_GREENBERETS_DECLINE"), [-6, -3], -1, '{He} said "Fine. I tried."'],
      ],
    ],
    [
      "a",
      "",
      L("FAMILY_DRAMA_THE_COLD_SHOULDER"),
      "1f976",
      "{n} walked right past you at a family gathering without saying a word.",
      [
        [L("FAMILY_DRAMA_SAY_HI_ANYWAY"), [2, 5], -1, "{He} nodded. It's a start."],
        [L("FAMILY_DRAMA_DO_THE_SAME"), [-4, -2], -1, L("FAMILY_DRAMA_TWO_CAN_PLAY_THE_IGNORING")],
        [
          "Ask {him} what your problem is",
          [-6, 4],
          -1,
          L("FAMILY_DRAMA_IT_TURNED_INTO_THE_FIRST"),
        ],
      ],
    ],
  ];
  function t(e, t) {
    const o = "f" === t.g,
      a = {
        r: t.role,
        n: t.p.first,
        he: o ? "she" : "he",
        him: o ? "her" : "him",
        his: o ? "her" : "his",
        He: o ? FL_I18N.L("LIFE_EVENTS_SHE") : "He",
        His: o ? FL_I18N.L("WAR_AND_HER") : FL_I18N.L("WAR_AND_HIS"),
      };
    return e.replace(/\{(\w+)\}/g, (e, t) => a[t] ?? e);
  }
  const o = () => (state.dramaSeen ||= []);
  window.familyDramaYear = function () {
    if (state.dead || state.prison || state.age < 6) return;
    if (window.familyMoneyOrReconnect && familyMoneyOrReconnect()) return;
    const a = [
      ...(state.parents || [])
        .filter((e) => !e.dead && (e.rel ?? 60) < 35)
        .map((e) => ({
          who: "p",
          p: e,
          g: "f" === e.gender || "Mother" === e.role ? "f" : "m",
          role: e.role.toLowerCase(),
          name: `${e.first} ${SURNAME}`,
          age: e.ageAtBirth + state.age,
          tag: e.role,
        })),
      ...(state.family || [])
        .filter((e) => "sibling" === e.kind && !e.dead && (e.rel ?? 60) < 35)
        .map((e) => ({
          who: "s",
          p: e,
          g: "f" === e.g ? "f" : "m",
          role: "f" === e.g ? "sister" : "brother",
          name: `${e.first} ${e.last || SURNAME}`,
          age: Math.max(1, state.age + (e.ageOffset || 0)),
          tag: "f" === e.g ? FL_I18N.L("LIFE_AND_SISTER") : FL_I18N.L("LIFE_AND_BROTHER"),
        })),
    ];
    if (!a.length) return;
    const n = a.reduce((e, t) => ((e.p.rel ?? 60) <= (t.p.rel ?? 60) ? e : t)),
      i = n.p.rel ?? 60;
    if (!chance(0.3 + (35 - i) / 90)) return;
    const r = state.age < 18;
    let s = e.filter(
      (e) => ("a" === e[0] || e[0] === n.who) && (!e[1] || ("k" === e[1]) === r) && homeOk(e[4]),
    );
    const d = s.filter((e) => !o().includes(e[2]));
    d.length && (s = d);
    const l = pickR(s);
    o().push(l[2]),
      o().length > 30 && o().shift(),
      queueRoll(() =>
        (function (e, o) {
          if (state.dead || e.p.dead) return;
          const [, , a, n, i, r] = o;
          jCard({
            tag: e.tag,
            person: { name: e.name, look: e.p.look, g: e.g, age: e.age, mood: "angry" },
            iconSrc: `emoji/${n}.png`,
            title: a,
            surprise: !0,
            lead: `${t(i, e)}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
            bars: [[FL_I18N.L("WAR_AND_RELATIONSHIP"), e.p.rel ?? 60]],
            choices: r.map(([o, [n, r], s, d, l = {}]) => [
              t(o, e),
              () => {
                (e.p.rel = clamp((e.p.rel ?? 60) + rint(n, r))),
                  (state.stats.Happiness = clamp(state.stats.Happiness + s + rint(-1, 1))),
                  l.mh && mindBump(0, l.mh);
                let h = "";
                if (l.cost) {
                  const e = localPrice(l.cost);
                  state.money >= e && ((state.money -= e), (h = `<br><br>${FL_I18N.L("LIFE_STAGES_IT_COST_YOU", { USD: usd(e) })}`));
                }
                if (l.gain) {
                  const e = localPrice(l.gain);
                  (state.money += e), (h = `<br><br>${FL_I18N.L("LIFE_STAGES_YOU_GOT", { USD: usd(e) })}`);
                }
                renderStats(),
                  say(
                    L("FAMILY_DRAMA_I_CHOSE_TO", { REPLACE: t(i, e)
                      .replace(/^Your \w+, (\w+),/, "$1")
                      .replace(/\byour\b/gi, "my")
                      .replace(/\byou\b/g, "me"), TO_LOWER_CASE: t(o, e).toLowerCase() }),
                  ),
                  setTimeout(
                    () =>
                      notice(
                        a,
                        t(d, e) + h,
                        null,
                        !0,
                        `<div class="ev-bars nb"><b>${FL_I18N.L("WAR_AND_RELATIONSHIP")}</b><i><u style="width:${Math.max(1, e.p.rel)}%;background:${barCol(e.p.rel)}"></u></i></div>`,
                      ),
                    60,
                  );
              },
            ]),
          });
        })(n, l),
      );
  };
  const a = [
      [
        "money",
        "{n} called out of nowhere. \"I heard you're doing really well for yourself. I'm proud of you. I should have said that years ago.\"",
      ],
      [
        "money",
        '{n} sent a message: "I saw your new place. I was wrong about you. I said you\'d never amount to anything, and I was wrong."',
      ],
      [
        "money",
        '{n} showed up at your door holding a pie. "I know I don\'t deserve to be here. I just wanted to see the life you built."',
      ],
      [
        "money",
        '{n} left a voicemail: "Your cousin told me about your job. I always knew you had it in you. I just never told you."',
      ],
      [
        "money",
        "{n} wrote you a letter: \"I was hard on you because I was scared you'd struggle like I did. You didn't. I'm sorry.\"",
      ],
      [
        "money",
        "{n} called: \"I've been bragging about you to everyone at church. Then I realized I haven't actually talked to you in years.\"",
      ],
      [
        "money",
        '{n} texted: "Saw you in the newspaper. I cut it out and put it on the fridge. Can we have dinner?"',
      ],
      [
        "money",
        "{n} said, \"I used to tell you money doesn't grow on trees. Looks like you found the tree. I'm sorry for everything.\"",
      ],
      ["money", '{n} called, voice shaking: "I don\'t want anything from you. I just want my kid back."'],
      [
        "money",
        "{n} sent a card: \"Congratulations on everything. I wasn't there for the hard part. I'd like to be there for the rest.\"",
      ],
      [
        "married",
        "{n} found out about your wedding from a relative. \"I should have been there. I'm so sorry I wasn't.\"",
      ],
      [
        "married",
        '{n} sent your spouse a gift and a note: "Thank you for loving my child when I didn\'t know how to."',
      ],
      [
        "married",
        '{n} called: "I was wrong about who you\'d end up with. You chose well. Can I meet them properly?"',
      ],
      [
        "married",
        '{n} sent a wedding photo frame with an empty spot. "Maybe someday there\'ll be room for me in one of these."',
      ],
      [
        "married",
        '{n} said, "Seeing you married made me realize how much time I wasted being angry. I\'d like to stop."',
      ],
      [
        "married",
        '{n} wrote: "Your spouse called me. They said you still talk about me. I didn\'t think you did."',
      ],
      ["married", '{n} invited you and your spouse to dinner. "No arguments this time. I promise."'],
      [
        "married",
        '{n} said, "I watched your wedding video your aunt posted. I cried the whole time. I\'m sorry."',
      ],
      [
        "married",
        "{n} called on your anniversary. \"I remember mine. I wish I'd been better at it. I wish I'd been better at a lot of things.\"",
      ],
      [
        "married",
        '{n} said, "Marriage is hard. I know that now. I should have been kinder to you when you were growing up."',
      ],
      ["kids", '{n} found out about your child. "I\'m a grandparent? Please... can I meet them?"'],
      [
        "kids",
        '{n} sent a hand-knitted blanket for the baby. The note said: "I\'m sorry. I want to do better with this one."',
      ],
      [
        "kids",
        '{n} called: "Now that you have kids, maybe you understand why I was scared all the time. I still should have done better."',
      ],
      [
        "kids",
        "{n} said, \"I don't want my grandkids to grow up without knowing me. I was wrong. I'm asking for a second chance.\"",
      ],
      [
        "kids",
        "{n} showed up at your kid's school play, sitting in the back row. After, {he} said, \"I'm sorry I missed yours.\"",
      ],
      ["kids", "{n} sent a savings bond for your child. \"It's not much. It's a start.\""],
      [
        "kids",
        "{n} wrote: \"Watching you be a good parent made me see what kind of parent I wasn't. I'm sorry.\"",
      ],
      [
        "kids",
        '{n} called: "Your kid has your eyes. I saw a picture online. I\'d really like to see them in person."',
      ],
      ["kids", '{n} said, "I want to teach my grandkid to fish, like my dad taught me. If you\'ll let me."'],
      [
        "kids",
        '{n} sent a birthday card to your child, with "Love, Grandma/Grandpa" crossed out and rewritten three times.',
      ],
      [
        "any",
        '{n} called: "I\'ve been seeing a therapist. They said I owe you an apology. Actually, I knew that already."',
      ],
      ["any", '{n} sent a long email titled "Everything I got wrong."'],
      ["any", "{n} said, \"I'm getting older. I don't want to die with us not talking.\""],
      [
        "any",
        '{n} showed up with your old baby photos. "I kept all of them. I never stopped being proud of you."',
      ],
      [
        "any",
        "{n} called: \"I was wrong. I was wrong, I was wrong, I was wrong. That's it. That's the call.\"",
      ],
      ["any", "{n} texted: \"I don't know how to say this, so I'll just say it. I'm sorry. I love you.\""],
      [
        "any",
        "{n} said, \"My own parents never apologized to me. I don't want to be like them. I'm sorry.\"",
      ],
      ["any", '{n} sent flowers with a note: "For every birthday I made about me."'],
      ["any", "{n} said, \"I've been sober for a year. I'm ready to own what I did to you.\""],
      [
        "any",
        '{n} called: "I heard you were doing better. I wanted you to know I\'ve been trying to do better too."',
      ],
      [
        "any",
        "{n} wrote: \"I said a lot of things I can't take back. I can say this: I was wrong, and I'm sorry.\"",
      ],
      [
        "any",
        '{n} asked to meet at the diner where you used to get pancakes as a kid. "Remember this place? I do."',
      ],
    ],
    n = [
      L("FAMILY_DRAMA_YOU_HUGGED_FOR_A_LONG"),
      "{He} cried. You did too.",
      L("FAMILY_DRAMA_IT_FELT_LIKE_PUTTING_DOWN"),
      L("FAMILY_DRAMA_YOU_TALKED_UNTIL_THE_RESTAURANT"),
    ],
    i = [
      L("FAMILY_DRAMA_YOU_AGREED_TO_A_COFFEE"),
      "{He} said {he} understood, and {he}'d wait.",
      "You said you'd think about it. {He} said thank you.",
    ],
    r = [
      '{He} said "okay" very quietly and hung up.',
      "You didn't answer. {He} didn't try again.",
      "{He} said {he} understood. {He} didn't sound like it.",
    ],
    s = () => {
      const e =
          (state.money || 0) + (state.cash || 0) >= localPrice(5e4) ||
          !!(state.job && state.job.pay >= wage(6e4)),
        t = !(!state.spouse || state.spouse.dead),
        o = (state.family || []).some((e) => "child" === e.kind && !e.dead);
      return { rich: e, married: t, kids: o, any: e || t || o };
    };
  const d = [
      ["p", '{n} wants help paying off {his} mortgage. "Just this once. You can afford it now."', 4e4, 2e5],
      [
        "p",
        "{n} wants to retire early. \"You'd cover the gap, wouldn't you? After everything I did for you?\"",
        5e4,
        3e5,
      ],
      ["p", '{n} needs a new roof. "The rain comes right into the kitchen."', 8e3, 25e3],
      ["p", "{n} wants a cruise around the world for {his} anniversary.", 15e3, 6e4],
      ["p", "{n} says {he} has medical bills piling up.", 1e4, 8e4],
      ["p", '{n} wants a new car. "Mine is older than you are."', 25e3, 7e4],
      ["p", "{n} wants money to open a little bakery {he}'s always dreamed about.", 3e4, 15e4],
      ["p", '{n} wants you to "pay {him} back" for raising you. {He} has an itemized list.', 1e5, 5e5],
      ["p", '{n} lost a lot of money in a "sure thing" investment and needs help.', 2e4, 12e4],
      ["p", '{n} wants a lake house. "For the family. You\'d visit, right?"', 15e4, 6e5],
      ["s", '{n} wants to borrow money for {his} "startup". {He} won\'t say what it does.', 2e4, 25e4],
      ["s", "{n} needs help with rent. Again.", 3e3, 15e3],
      ["s", "{n} wants you to pay for {his} wedding. \"Our parents can't, and you're loaded.\"", 2e4, 9e4],
      ["s", "{n} got into gambling debt and some scary people are calling {him}.", 15e3, 1e5],
      ["s", '{n} wants a down payment for a house. "You\'d be helping your niece and nephews."', 3e4, 12e4],
      ["s", '{n} wants money for a fancy sports car. "You only live once!"', 6e4, 25e4],
      ["s", "{n} wants to go back to school and asks you to cover tuition.", 15e3, 6e4],
      ["s", '{n} says {he}\'s "between jobs" and needs a "small loan".', 5e3, 3e4],
      ["s", '{n} wants you to invest in {his} crypto coin. "It can\'t lose."', 1e4, 2e5],
      [
        "a",
        '{n} asks you to pay for a big family reunion. "Everyone\'s saying you should host it."',
        2e4,
        8e4,
      ],
      ["a", '{n} wants a "monthly allowance". "Just like you used to get!"', 12e3, 6e4],
      ["a", "{n} says it's only fair to share the money now that you're rich.", 5e4, 4e5],
      [
        "a",
        '{n} wants money for plastic surgery. "Everyone in your circles looks good. I want to fit in."',
        8e3,
        3e4,
      ],
      ["a", "{n} asks you to bail out a cousin you've never met.", 1e4, 5e4],
    ],
    l = [
      '{n} hugged you. "I knew I could count on you."',
      '{n} cried. "You have no idea what this means."',
      "{n} promised to pay it back. You both know {he} won't.",
    ],
    h = [
      '{n} said, "Money changed you."',
      "{n} told the whole family you're selfish now.",
      "{n} hung up on you.",
      "{n} said {he} can't believe you'd let family struggle.",
      '"Fine. I see who you really are now," {n} said.',
    ],
    u = [
      "{n} took it, but looked disappointed.",
      '"It\'s a start, I guess," {n} said.',
      "{n} said thanks, but you could tell {he} expected more.",
    ];
  function y(e, o) {
    const [, a, n, i] = o,
      r = localPrice(rint(n, i)),
      s = Math.max(5, 5 * Math.round(r / 2 / 5)),
      d = (o, a, n = "") =>
        setTimeout(
          () =>
            notice(
              o,
              t(a, e) + n,
              null,
              !0,
              `<div class="ev-bars nb"><b>${FL_I18N.L("WAR_AND_RELATIONSHIP")}</b><i><u style="width:${Math.max(1, e.p.rel)}%;background:${barCol(e.p.rel)}"></u></i></div>`,
            ),
          60,
        ),
      y = (e) => {
        const t = Math.min(e, state.money);
        (state.money -= t), t < e && (state.cash = Math.max(0, (state.cash || 0) - (e - t))), renderStats();
      };
    jCard({
      tag: e.tag,
      person: { name: e.name, look: e.p.look, g: e.g, age: e.age, mood: "happy" },
      iconSrc: "emoji/1f4b8.png",
      title: L("FAMILY_DRAMA_MONEY_REQUEST"),
      surprise: !0,
      lead: `${t(a, e)}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      rows: [[L("FAMILY_DRAMA_ASKING_FOR"), usd(r)]],
      bars: [[FL_I18N.L("WAR_AND_RELATIONSHIP"), e.p.rel ?? 50]],
      choices: [
        [
          FL_I18N.L("FAMILY_DRAMA_GIVE", { USD: usd(r) }),
          () => {
            y(r),
              (e.p.rel = clamp((e.p.rel ?? 50) + rint(10, 20))),
              say(L("FAMILY_DRAMA_MY_ASKED_ME_FOR_I", { ROLE: e.role, USD: usd(r), HIM: e.him })),
              d(FL_I18N.L("RELATIONSHIPS_AND_GENEROUS"), pickR(l));
          },
        ],
        [
          L("FAMILY_DRAMA_GIVE_INSTEAD", { USD: usd(s) }),
          () => {
            y(s),
              (e.p.rel = clamp((e.p.rel ?? 50) + rint(-3, 5))),
              say(L("FAMILY_DRAMA_MY_ASKED_ME_FOR_I_2", { ROLE: e.role, USD: usd(r), HIM: e.him, USD_2: usd(s) })),
              d(L("FAMILY_DRAMA_MEET_IN_THE_MIDDLE"), pickR(u));
          },
        ],
        [
          L("KID_EVENTS_SAY_NO_2"),
          () => {
            (e.p.rel = clamp((e.p.rel ?? 50) - rint(12, 25))),
              (state.stats.Happiness = clamp(state.stats.Happiness - rint(1, 4))),
              renderStats(),
              say(L("FAMILY_DRAMA_MY_ASKED_ME_FOR_I_3", { ROLE: e.role, USD: usd(r) })),
              d(FL_I18N.L("CHURCH_DECLINED"), pickR(h));
          },
        ],
      ],
    });
  }
  const c = () =>
      [
        ...(state.parents || [])
          .filter((e) => !e.dead)
          .map((e) => ({
            who: "p",
            p: e,
            g: "f" === e.gender || "Mother" === e.role ? "f" : "m",
            role: e.role.toLowerCase(),
            name: `${e.first} ${SURNAME}`,
            age: e.ageAtBirth + state.age,
            tag: e.role,
          })),
        ...(state.family || [])
          .filter((e) => "sibling" === e.kind && !e.dead)
          .map((e) => ({
            who: "s",
            p: e,
            g: "f" === e.g ? "f" : "m",
            role: "f" === e.g ? "sister" : "brother",
            name: `${e.first} ${e.last || SURNAME}`,
            age: Math.max(1, state.age + (e.ageOffset || 0)),
            tag: "f" === e.g ? FL_I18N.L("LIFE_AND_SISTER") : FL_I18N.L("LIFE_AND_BROTHER"),
          })),
      ].map((e) => Object.assign(e, { he: "f" === e.g ? "she" : "he", him: "f" === e.g ? "her" : "him" })),
    m = [
      [
        "hap",
        "k",
        '{n} sat on the edge of your bed. "You haven\'t smiled in weeks, sweetheart. Do you want to talk to someone about it?"',
      ],
      ["hap", "", '{n} made your favorite dinner, then quietly asked, "Are you happy? Really happy?"'],
      [
        "hap",
        "d",
        '{n} called. "You sound so tired lately. I found a therapist near you. I\'ll pay. Please just try it."',
      ],
      [
        "mh",
        "k",
        "{n} noticed you've stopped hanging out with friends. \"Your school has a counselor, but I'd like you to see someone real. My treat.\"",
      ],
      [
        "mh",
        "",
        '{n} hugged you a little too long. "I went through something like this at your age. Talking to someone saved me."',
      ],
      [
        "mh",
        "d",
        '{n} drove over unannounced with groceries. "You don\'t have to explain anything. I just want you to get some help."',
      ],
      [
        "mh",
        "",
        '{n} left a note on your door: "I love you. I made you an appointment with a therapist. You don\'t have to go, but I hope you will."',
      ],
      [
        "ins",
        "k",
        "{n} heard you talking to yourself at night. \"Honey, I'm not mad. I'm worried. Will you see a doctor with me?\"",
      ],
      [
        "ins",
        "",
        "{n} looked scared. \"You haven't been yourself. I want you to see a specialist. I'll come with you.\"",
      ],
      [
        "ins",
        "d",
        '{n} called your phone eleven times. "I just needed to hear your voice. I\'ve found a psychiatrist. Please let me help."',
      ],
      [
        "ins",
        "",
        "{n} said, \"Whatever is going on in your head, you don't have to fight it alone. Let's get you some help.\"",
      ],
      [
        "any",
        "k",
        '{n} took you out for ice cream and said, "You can tell me anything. And if you can\'t tell me, you can tell a therapist."',
      ],
      [
        "any",
        "",
        "{n} said, \"Asking for help isn't weakness. I should have taught you that sooner. I'll pay for a few sessions.\"",
      ],
      [
        "any",
        "d",
        '{n} sent you a long text that ended with, "No matter how old you get, I\'m still your {r}. Let me take care of this."',
      ],
      [
        "any",
        "",
        '{n} found a therapist with good reviews. "First session\'s already paid for. Just go once. For me?"',
      ],
      [
        "any",
        "k",
        "{n} said, \"Your teacher called. She's worried too. We're going to get you someone to talk to, okay?\"",
      ],
      [
        "any",
        "d",
        '{n} said, "I watched my own {r} struggle and nobody did anything. I won\'t do that to you."',
      ],
    ],
    p = [
      L("FAMILY_DRAMA_YOU_WENT_IT_WAS_HARD"),
      L("FAMILY_DRAMA_YOU_CRIED_IN_THE_SESSION"),
      L("FAMILY_DRAMA_THE_THERAPIST_WAS_KIND_YOU"),
      "{n} waited in the car the whole time.",
    ],
    g = [
      L("FAMILY_DRAMA_YOU_TALKED_FOR_HOURS_YOU"),
      "{n} mostly listened. That was what you needed.",
      L("FAMILY_DRAMA_YOU_ENDED_UP_LAUGHING_ABOUT"),
    ],
    f = [
      '{n} said, "Okay. The offer stands, any time."',
      "{n} nodded, but looked worried.",
      "{n} said {he}'d drop it. {He} didn't look like {he} wanted to.",
    ],
    w = () => {
      const e = mindOf(),
        t = state.stats.Happiness;
      return {
        mh: e.mh < 40,
        ins: e.ins >= 45,
        hap: t < 35,
        sev: Math.max(0, 40 - e.mh) / 40 + Math.max(0, e.ins - 45) / 55 + Math.max(0, 35 - t) / 35,
      };
    },
    k = () => (state.careSeen ||= []);
  function b() {
    if (state.age < 6) return !1;
    const e = w();
    if (!e.mh && !e.ins && !e.hap) return !1;
    const o = c().filter((e) => "p" === e.who && (e.p.rel ?? 60) >= 55);
    if (!o.length) return !1;
    if (null != state.careAt && state.age - state.careAt < 2) return !1;
    const a = o.reduce((e, t) => ((e.p.rel ?? 60) >= (t.p.rel ?? 60) ? e : t));
    return (
      !!chance(Math.min(0.75, 0.25 + 0.3 * e.sev + ((a.p.rel ?? 60) - 55) / 150)) &&
      ((state.careAt = state.age),
      queueRoll(() =>
        (function (e) {
          const o = w(),
            a = state.age < 18;
          let n = m.filter(
              (e) => ("any" === e[0] || o[e[0]]) && (!e[1] || ("k" === e[1]) === a) && homeOk(e[2]),
            ),
            i = n.filter((e) => !k().includes(e[2]));
          i.length || ((state.careSeen = k().filter((e) => !n.some((t) => t[2] === e))), (i = n));
          const [, , r] = pickR(i);
          k().push(r);
          const s = mindOf(),
            d = (o, a) =>
              setTimeout(
                () =>
                  notice(
                    o,
                    t(a, e),
                    null,
                    !0,
                    `<div class="ev-bars nb"><b>${FL_I18N.L("SETUP_AND_MENTAL_HEALTH")}</b><i><u style="width:${Math.max(1, s.mh)}%;background:${barCol(s.mh)}"></u></i><b>${FL_I18N.L("SETUP_AND_INSANITY")}</b><i><u style="width:${Math.max(1, s.ins)}%;background:#8e44ad"></u></i></div>`,
                  ),
                60,
              );
          jCard({
            tag: e.tag,
            person: { name: e.name, look: e.p.look, g: e.g, age: e.age, mood: "sad" },
            iconSrc: "emoji/1f6cb-fe0f.png",
            title: L("FAMILY_DRAMA_WORRIED_ABOUT_YOU"),
            surprise: !0,
            lead: `${t(r, e)}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
            choices: [
              [
                L("FAMILY_DRAMA_GO_TO_THERAPY"),
                () => {
                  const t = (s.thY === state.age && s.thN) || 0,
                    o = (0.35 + rint(55, 90) / 100) / (1 + 0.6 * t);
                  (s.thY = state.age),
                    (s.thN = t + 1),
                    (s.ins = clamp(s.ins - Math.round(rint(4, 11) * o))),
                    (s.mh = clamp(s.mh + Math.round(rint(5, 11) * o))),
                    s.mh >= 30 && (s.low = 0),
                    (state.stats.Happiness = clamp(state.stats.Happiness + rint(2, 5))),
                    (e.p.rel = clamp((e.p.rel ?? 60) + rint(3, 7))),
                    renderStats(),
                    say(L("FAMILY_DRAMA_MY_WAS_WORRIED_ABOUT_ME", { ROLE: e.role })),
                    d(FL_I18N.L("ACCOUNT_MARKET_THERAPY"), pickR(p));
                },
              ],
              [
                L("FAMILY_DRAMA_JUST_TALK_TO", { HIM: e.him }),
                () => {
                  (s.mh = clamp(s.mh + rint(1, 4))),
                    (e.p.rel = clamp((e.p.rel ?? 60) + rint(2, 5))),
                    (state.stats.Happiness = clamp(state.stats.Happiness + rint(1, 3))),
                    renderStats(),
                    say(L("FAMILY_DRAMA_MY_WAS_WORRIED_ABOUT_ME_2", { ROLE: e.role })),
                    d(L("MAFIA_HEART_TO_HEART"), pickR(g));
                },
              ],
              [
                L("FAMILY_DRAMA_I_M_FINE"),
                () => {
                  (e.p.rel = clamp((e.p.rel ?? 60) - rint(0, 2))),
                    say(L("FAMILY_DRAMA_MY_WAS_WORRIED_ABOUT_ME_3", { ROLE: e.role })),
                    d(L("FAMILY_DRAMA_I_M_FINE"), pickR(f));
                },
              ],
            ],
          });
        })(a),
      ),
      !0)
    );
  }
  window.familyMoneyOrReconnect = function () {
    if (state.dead || state.prison) return !1;
    if (
      (function () {
        const e = window.INVEST;
        if (!e || !e.cryptoBuys) return !1;
        const o = e.cryptoBuys().filter((e) => e.age === state.age - 1 && e.early && !e.seen);
        o.forEach((e) => {
          e.seen = !0;
        });
        const a = o.reduce((e, t) => e + t.amt, 0),
          n = a >= localPrice(1e4),
          i = e.cryptoWorth(),
          r = e.cryptoCost ? e.cryptoCost() : 0,
          s = i > 0 && i >= 1.05 * r;
        if (a >= localPrice(100) && !s) {
          const e = c().filter((e) => "p" === e.who),
            o = state.spouse && !state.spouse.dead ? state.spouse : mainLover();
          let i = !1;
          if (e.length && (n || chance(0.6))) {
            const o = pickR(e);
            queueRoll(() =>
              (function (e, o, a) {
                const n =
                    !state.homeless && !ownsHome() && state.age >= 16 && state.age < 40 && "p" === e.who,
                  i = t(pickR(a ? v : I), e).replace("{amt}", $(o));
                function r(t) {
                  if (
                    ((state.cryptoShame = { age: state.age, amt: o, by: e.p.first }),
                    (state.stats.Happiness = clamp(state.stats.Happiness - (a ? rint(5, 10) : rint(1, 4)))),
                    a && mindBump(rint(1, 3), -rint(3, 6)),
                    renderStats(),
                    say(
                      a
                        ? L("FAMILY_DRAMA_MY_FOUND_OUT_I_PUT", { ROLE: e.role, VALUE: $(o) })
                        : L("FAMILY_DRAMA_MY_SAID_BUYING_CRYPTO_WAS", { ROLE: e.role }),
                    ),
                    a && n && ("sell" !== t || chance(0.5)))
                  )
                    return (
                      (state.homeless = { since: state.age }),
                      say(L("FAMILY_DRAMA_MY_PARENTS_KICKED_ME_OUT")),
                      setTimeout(
                        () =>
                          notice(
                            L("ACCOUNT_MARKET_KICKED_OUT"),
                            `${FL_I18N.L("FAMILY_DRAMA_KICKED_YOU_OUT_OF_THE", { FIRST: e.p.first })}<br><br>${FL_I18N.L("FAMILY_DRAMA_YOU_RE_HOMELESS_UNTIL_YOU")}`,
                            null,
                            !0,
                          ),
                        60,
                      )
                    );
                  setTimeout(
                    () =>
                      notice(
                        a ? FL_I18N.L("FAMILY_DRAMA_DISOWNED") : FL_I18N.L("FAMILY_DRAMA_DISAPPOINTED"),
                        "defend" === t
                          ? L("FAMILY_DRAMA_YOU_TRIED_TO_EXPLAIN_THE", { FIRST: e.p.first })
                          : "sell" === t
                            ? L("FAMILY_DRAMA_SAID_LL_BELIEVE_IT_WHEN", { FIRST: e.p.first, HE: e.he, HE_2: e.he })
                            : L("FAMILY_DRAMA_STOPPED_SPEAKING_TO_YOU", { FIRST: e.p.first }),
                        null,
                        !0,
                      ),
                    60,
                  );
                }
                jCard({
                  tag: e.tag,
                  person: { name: e.name, look: e.p.look, g: e.g, age: e.age, mood: "angry" },
                  iconSrc: "emoji/1f621.png",
                  title: a ? L("FAMILY_DRAMA_INTERNET_SCAM") : L("FAMILY_DRAMA_WASTE_OF_MONEY"),
                  surprise: !0,
                  lead: `${i}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
                  bars: [[FL_I18N.L("WAR_AND_RELATIONSHIP"), e.p.rel ?? 50]],
                  choices: [
                    [
                      L("FAMILY_DRAMA_DEFEND_CRYPTO"),
                      () => {
                        (e.p.rel = clamp((e.p.rel ?? 50) - (a ? rint(20, 35) : rint(5, 12)))), r("defend");
                      },
                    ],
                    [
                      L("FAMILY_DRAMA_SAY_YOU_LL_SELL_IT"),
                      () => {
                        (e.p.rel = clamp((e.p.rel ?? 50) - (a ? rint(12, 22) : rint(0, 4)))), r("sell");
                      },
                    ],
                    [
                      L("KID_EVENTS_IGNORE_THEM"),
                      () => {
                        (e.p.rel = clamp((e.p.rel ?? 50) - (a ? rint(18, 30) : rint(3, 8)))), r("ignore");
                      },
                    ],
                  ],
                });
              })(o, a, n),
            ),
              (i = !0);
          }
          if (
            (o &&
              state.age >= 16 &&
              (n || chance(0.35)) &&
              (!(function (e, o, a) {
                const n = loverTitle(e).toLowerCase(),
                  i = { p: e, g: e.g, role: n },
                  r = t(pickR(Y), i).replace("{amt}", $(o));
                e.rel = clamp(e.rel - (a ? rint(15, 30) : rint(3, 8)));
                const s = a && (e.rel < 45 || chance(0.5));
                if (
                  (say(
                    s
                      ? L("FAMILY_DRAMA_MY_LEFT_ME_AFTER_I", { N: n, FIRST: e.first, VALUE: $(o) })
                      : L("FAMILY_DRAMA_MY_WAS_UPSET_THAT_I", { N: n, FIRST: e.first }),
                  ),
                  s)
                )
                  return state.spouse === e && window.MARRIAGE && MARRIAGE.theyDivorce
                    ? queueRoll(() =>
                        notice(
                          L("FAMILY_DRAMA_CRYPTO_FIGHT"),
                          `${r}<br><br>${FL_I18N.L("FAMILY_DRAMA_WANTS_A_DIVORCE", { FIRST: e.first })}`,
                          () => MARRIAGE.theyDivorce(e),
                          !0,
                        ),
                      )
                    : (toEx(e),
                      fx({ Happiness: -rint(8, 15) }, ""),
                      queueRoll(() =>
                        notice(FL_I18N.L("FERTILITY_AND_DUMPED"), `${r}<br><br>${FL_I18N.L("RELATIONSHIPS_AND_BROKE_UP_WITH_YOU_2", { FIRST: e.first })}`, null, !0),
                      ));
                queueRoll(() => notice(L("FAMILY_DRAMA_CRYPTO_FIGHT"), r, null, !0));
              })(o, a, n),
              (i = !0)),
            i)
          )
            return !0;
        }
        const d = e.cryptoWorth(),
          l = e.cryptoCost ? e.cryptoCost() : 0;
        if (state.cryptoShame && d >= Math.max(localPrice(1e5), 5 * l)) {
          if (!state.cryptoSorryAt) {
            const e = c().filter((e) => "p" === e.who);
            if (e.length)
              return (
                (state.cryptoSorryAt = state.age),
                queueRoll(() =>
                  (function (e) {
                    const o = t(pickR(H), e);
                    jCard({
                      tag: e.tag,
                      person: { name: e.name, look: e.p.look, g: e.g, age: e.age, mood: "sad" },
                      iconSrc: "emoji/1f48c.png",
                      title: L("FAMILY_DRAMA_I_WAS_WRONG"),
                      surprise: !0,
                      lead: `${o}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
                      bars: [[FL_I18N.L("WAR_AND_RELATIONSHIP"), e.p.rel ?? 30]],
                      choices: [
                        [
                          L("FAMILY_DRAMA_GO_TO_THE_FAMILY_EVENT"),
                          () => {
                            (e.p.rel = clamp((e.p.rel ?? 30) + rint(20, 35))),
                              (state.stats.Happiness = clamp(state.stats.Happiness + rint(4, 9))),
                              renderStats(),
                              say(
                                L("FAMILY_DRAMA_MY_APOLOGIZED_FOR_CALLING_CRYPTO", { ROLE: e.role }),
                              ),
                              setTimeout(
                                () =>
                                  notice(
                                    L("FAMILY_DRAMA_FAMILY_AGAIN"),
                                    L("FAMILY_DRAMA_EVERYONE_WANTED_TO_HEAR_ABOUT", { FIRST: e.p.first }),
                                    null,
                                    !0,
                                  ),
                                60,
                              );
                          },
                        ],
                        [
                          L("FAMILY_DRAMA_ACCEPT_BUT_KEEP_YOUR_DISTANCE"),
                          () => {
                            (e.p.rel = clamp((e.p.rel ?? 30) + rint(6, 12))),
                              renderStats(),
                              say(
                                L("FAMILY_DRAMA_MY_APOLOGIZED_ABOUT_CRYPTO_I", { ROLE: e.role }),
                              ),
                              setTimeout(
                                () =>
                                  notice(
                                    FL_I18N.L("FAMILY_DRAMA_POLITE"),
                                    L("FAMILY_DRAMA_YOU_THANKED_FOR_THE_APOLOGY", { FIRST: e.p.first }),
                                    null,
                                    !0,
                                  ),
                                60,
                              );
                          },
                        ],
                        [
                          L("KID_EVENTS_IGNORE_THEM"),
                          () => {
                            (e.p.rel = clamp((e.p.rel ?? 30) - rint(3, 8))),
                              renderStats(),
                              say(
                                L("FAMILY_DRAMA_MY_TRIED_TO_APOLOGIZE_ABOUT", { ROLE: e.role, HIM: e.him }),
                              ),
                              setTimeout(
                                () =>
                                  notice(
                                    L("FAMILY_DRAMA_TOO_LATE"),
                                    L("FAMILY_DRAMA_KEPT_CALLING_FOR_A_WHILE", { FIRST: e.p.first }),
                                    null,
                                    !0,
                                  ),
                                60,
                              );
                          },
                        ],
                      ],
                    });
                  })(pickR(e)),
                ),
                !0
              );
          }
          const e = c().filter((e) => "s" === e.who && e.age >= 16);
          if (e.length && chance(0.4)) {
            const t = pickR(e),
              o = S.filter((e) => "a" === e[0] || "s" === e[0]);
            return queueRoll(() => y(t, pickR(o))), !0;
          }
        }
        return !1;
      })()
    )
      return !0;
    if (b()) return !0;
    if (state.age < 18) return !1;
    if ((state.money || 0) + (state.cash || 0) >= localPrice(1e6) && chance(0.45)) {
      const e = c().filter((e) => e.age >= 16);
      if (e.length) {
        const t = pickR(e),
          a = d.filter((e) => "a" === e[0] || e[0] === t.who),
          n = a.filter((e) => !o().includes(e[1])),
          i = pickR(n.length ? n : a);
        return o().push(i[1]), o().length > 30 && o().shift(), queueRoll(() => y(t, i)), !0;
      }
    }
    const e = c().filter((e) => "p" === e.who && (e.p.rel ?? 60) < 35);
    return (
      !!(e.length && s().any && chance(0.4)) &&
      (queueRoll(() =>
        (function (e) {
          const d = s(),
            l = a.filter(
              (e) =>
                ("any" === e[0] ||
                  ("money" === e[0] && d.rich) ||
                  ("married" === e[0] && d.married) ||
                  ("kids" === e[0] && d.kids)) &&
                homeOk(e[1]),
            ),
            h = l.filter((e) => !o().includes(e[1])),
            [, u] = pickR(h.length ? h : l);
          o().push(u), o().length > 30 && o().shift();
          const y = (o, a) =>
            setTimeout(
              () =>
                notice(
                  o,
                  t(a, e),
                  null,
                  !0,
                  `<div class="ev-bars nb"><b>${FL_I18N.L("WAR_AND_RELATIONSHIP")}</b><i><u style="width:${Math.max(1, e.p.rel)}%;background:${barCol(e.p.rel)}"></u></i></div>`,
                ),
              60,
            );
          jCard({
            tag: e.tag,
            person: { name: e.name, look: e.p.look, g: e.g, age: e.age, mood: "sad" },
            iconSrc: "emoji/1f48c.png",
            title: L("FAMILY_DRAMA_REACHING_OUT"),
            surprise: !0,
            lead: `${t(u, e)}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
            bars: [[FL_I18N.L("WAR_AND_RELATIONSHIP"), e.p.rel ?? 30]],
            choices: [
              [
                L("DEATH_AND_FORGIVE_THEM"),
                () => {
                  (e.p.rel = clamp((e.p.rel ?? 30) + rint(25, 40))),
                    (state.stats.Happiness = clamp(state.stats.Happiness + rint(5, 10))),
                    mindBump(0, rint(3, 6)),
                    renderStats(),
                    say(L("FAMILY_DRAMA_MY_REACHED_OUT_AND_SAID", { ROLE: e.role, HE: e.he, HIM: e.him })),
                    y(FL_I18N.L("FAMILY_DRAMA_FORGIVEN"), pickR(n));
                },
              ],
              [
                L("FAMILY_DRAMA_TAKE_IT_SLOW"),
                () => {
                  (e.p.rel = clamp((e.p.rel ?? 30) + rint(8, 15))),
                    renderStats(),
                    say(L("FAMILY_DRAMA_MY_REACHED_OUT_TO_APOLOGIZE", { ROLE: e.role, HIM: e.him })),
                    y(L("MILEV_RAIDERS_ONE_STEP_AT_A_TIME"), pickR(i));
                },
              ],
              [
                L("KID_EVENTS_NOT_INTERESTED"),
                () => {
                  (e.p.rel = clamp((e.p.rel ?? 30) - rint(3, 8))),
                    (state.stats.Happiness = clamp(state.stats.Happiness - rint(0, 3))),
                    renderStats(),
                    say(L("FAMILY_DRAMA_MY_TRIED_TO_RECONNECT_I", { ROLE: e.role })),
                    y(L("FAMILY_DRAMA_TOO_LATE"), pickR(r));
                },
              ],
            ],
          });
        })(pickR(e)),
      ),
      !0)
    );
  };
  const I = [
      '{n} found out you bought crypto. "You spent real money on internet coins? That\'s a waste of money."',
      '{n} said, "Crypto? That\'s for criminals and nerds. Get your money back while you still can."',
      "\"Don't come crying to me when it's worth nothing,\" {n} said.",
      '{n} shook {his} head. "My own parents would have called this gambling. Because it is."',
      '{n} said, "You could have put that in a savings account like a normal person."',
      '{n} told the whole family at dinner that you "bought magic beans on the internet."',
      '{n} said, "If you keep wasting money like this, don\'t talk to me again."',
      '{n} sent you a news article titled "Is Bitcoin a Ponzi Scheme?" with no message.',
    ],
    v = [
      '{n} found out how much you put into crypto and started screaming. "You threw away {amt} on an INTERNET SCAM?"',
      '{n} went pale. "{amt}? On fake money? You\'re a failure. Get out of my house."',
      '{n} said, "I worked my whole life for that kind of money and you gave it to a computer. Pack your bags."',
      '"Do you know what {amt} could have bought?" {n} yelled. "You\'re not my problem anymore."',
      '{n} threw your stuff out on the lawn. "Go live with your internet friends."',
      "{n} said, \"I'm embarrassed to call you my child. {amt}, gone. You're done here.\"",
    ],
    Y = [
      '{n} looked at your bank app. "You put {amt} into crypto? Without telling me?"',
      '{n} said, "I can\'t be with someone who gambles our future on internet money."',
      '{n} said, "My friends are laughing at me. My partner bought crypto. Seriously?"',
      '"That was our vacation money," {n} said quietly. "Our house money. Our everything money."',
    ],
    H = [
      '{n} called after years of silence. "I saw what Bitcoin is worth now. I was wrong. I was so wrong. How are you doing?"',
      "{n} sent a card: \"We're having a family barbecue this summer. We'd love for you to come. I'm sorry about everything.\"",
      '{n} said, "I called you a failure. You were the only one who saw it coming. Can you forgive me?"',
      '{n} left a voicemail: "Your aunt says you\'re a crypto millionaire now. I just want my kid back. Come to Thanksgiving?"',
      "{n} showed up with a cake. \"I'm sorry I kicked you out. I didn't understand. I still don't, but I'm sorry.\"",
      '{n} texted: "Family reunion next month. Everyone wants to see you. Especially me. I was wrong."',
    ],
    S = [
      [
        "s",
        '{n} heard about your crypto. "Remember when we used to share everything? Can you spare a little?"',
        1e4,
        8e4,
      ],
      [
        "s",
        '{n} said, "You know I always believed in your Bitcoin thing, right? Right? I need help with rent."',
        3e3,
        2e4,
      ],
      ["s", '{n} wants you to "just send a couple of coins" for {his} new car.', 2e4, 9e4],
      [
        "s",
        '{n} said, "Mom and Dad were mean to you, but I never was. Can I borrow some money?"',
        15e3,
        12e4,
      ],
      [
        "a",
        '{n} wants a cut. "Family shares, right? You only had money to buy crypto because of us."',
        25e3,
        2e5,
      ],
      [
        "a",
        '{n} wants you to pay for a family vacation, since you\'re "the crypto millionaire now."',
        2e4,
        7e4,
      ],
    ],
    $ = (e) => usd(Math.round(e));
  window.FAMILY_DRAMA = e;
})();
