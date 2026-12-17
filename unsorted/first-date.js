/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
(() => {
  const e = [
      [
        "",
        FL_I18N.L("FIRST_DATE_SO_WHAT_DO_YOU_DO"),
        [
          [FL_I18N.L("FIRST_DATE_READ_AND_LEARN_NEW_THINGS"), 1, "smart"],
          [FL_I18N.L("FIRST_DATE_PARTY_UNTIL_SUNRISE"), 0, "wild"],
          [FL_I18N.L("FIRST_DATE_HONESTLY_SLEEP_AND_VIDEO_GAMES"), 0, "honest"],
          [FL_I18N.L("FIRST_DATE_TALK_ABOUT_MYSELF_MOSTLY"), -2],
        ],
      ],
      [
        "",
        FL_I18N.L("FIRST_DATE_WHAT_ARE_YOU_LOOKING_FOR"),
        [
          [FL_I18N.L("FIRST_DATE_SOMEONE_KIND_I_CAN_LAUGH"), 2, "sweet"],
          [FL_I18N.L("FIRST_DATE_SOMEONE_RICH"), -1, "money"],
          [FL_I18N.L("FIRST_DATE_NO_IDEA_JUST_VIBING"), 0, "wild"],
          [FL_I18N.L("FIRST_DATE_SOMEONE_WHO_LOOKS_LIKE_MY"), -2],
        ],
      ],
      [
        "",
        FL_I18N.L("FIRST_DATE_WHAT_S_YOUR_BIGGEST_DREAM"),
        [
          [FL_I18N.L("FIRST_DATE_TO_CHANGE_THE_WORLD_SOMEHOW"), 1, "smart"],
          [FL_I18N.L("FIRST_DATE_TO_TRAVEL_EVERYWHERE"), 1, "wild"],
          [FL_I18N.L("FIRST_DATE_A_QUIET_LIFE_WITH_SOMEONE"), 1, "sweet"],
          [FL_I18N.L("FIRST_DATE_TO_BE_FAMOUS_OBVIOUSLY"), -1],
        ],
      ],
      [
        "",
        FL_I18N.L("FIRST_DATE_ARE_YOU_CLOSE_WITH_YOUR"),
        [
          [FL_I18N.L("FIRST_DATE_VERY_THEY_MEAN_EVERYTHING_TO"), 2, "sweet"],
          [FL_I18N.L("FIRST_DATE_IT_S_COMPLICATED"), 0, "honest"],
          [FL_I18N.L("FIRST_DATE_THEY_DON_T_TALK_TO"), -1, "honest"],
          [FL_I18N.L("FIRST_DATE_WHO_CARES_ABOUT_FAMILY"), -2],
        ],
      ],
      [
        "",
        FL_I18N.L("FIRST_DATE_WHAT_S_YOUR_FAVORITE_MOVIE"),
        [
          [FL_I18N.L("FIRST_DATE_SOME_FOREIGN_FILM_YOU_VE"), 0, "smart"],
          [FL_I18N.L("FIRST_DATE_ANYTHING_WITH_EXPLOSIONS"), 0, "wild"],
          [FL_I18N.L("FIRST_DATE_THE_NOTEBOOK_NO_SHAME"), 1, "sweet"],
          [FL_I18N.L("FIRST_DATE_I_DON_T_WATCH_MOVIES"), -2],
        ],
      ],
      [
        "",
        FL_I18N.L("FIRST_DATE_DO_YOU_WANT_KIDS_SOMEDAY"),
        [
          [FL_I18N.L("FIRST_DATE_SOMEDAY_WITH_THE_RIGHT_PERSON"), 2, "sweet"],
          [FL_I18N.L("22B_NIGHTLIFE_ABSOLUTELY_NOT"), -1, "honest"],
          [FL_I18N.L("FIRST_DATE_I_WANT_TWELVE"), -1, "wild"],
          [FL_I18N.L("FIRST_DATE_DO_YOU"), 1],
        ],
      ],
      [
        "",
        FL_I18N.L("FIRST_DATE_WHAT_S_THE_CRAZIEST_THING"),
        [
          [FL_I18N.L("FIRST_DATE_SKYDIVED_ONCE"), 1, "wild"],
          [FL_I18N.L("FIRST_DATE_ATE_A_WHOLE_PIZZA_IN"), 1, "wild"],
          [FL_I18N.L("FIRST_DATE_I_M_HONESTLY_PRETTY_BORING"), 0, "honest"],
          [FL_I18N.L("FIRST_DATE_THAT_S_CLASSIFIED"), 0, "smart"],
        ],
      ],
      [
        "",
        FL_I18N.L("FIRST_DATE_WHAT_DO_YOU_THINK_OF"),
        [
          [FL_I18N.L("FIRST_DATE_YOU_RE_REALLY_EASY_TO"), 2, "sweet"],
          [FL_I18N.L("FIRST_DATE_YOU_RE_HOT_THAT_S"), -1, "wild"],
          [FL_I18N.L("FIRST_DATE_ASK_ME_AT_DESSERT"), 1, "smart"],
          [FL_I18N.L("FIRST_DATE_YOU_TALK_A_LOT"), -2],
        ],
      ],
      [
        "",
        FL_I18N.L("FIRST_DATE_CATS_OR_DOGS"),
        [
          [FL_I18N.L("FIRST_DATE_DOGS_ALWAYS"), 1],
          [FL_I18N.L("FIRST_DATE_CATS_THEY_RESPECT_BOUNDARIES"), 1, "smart"],
          [FL_I18N.L("FIRST_DATE_A_PET_SNAKE_NAMED_KEVIN"), 0, "wild"],
          [FL_I18N.L("FIRST_DATE_I_HATE_ANIMALS"), -2],
        ],
      ],
      [
        "",
        FL_I18N.L("FIRST_DATE_WHAT_S_YOUR_STAR_SIGN"),
        [
          [FL_I18N.L("FIRST_DATE_I_M_A_SCORPIO_WATCH"), 1, "wild"],
          [FL_I18N.L("FIRST_DATE_I_DON_T_BELIEVE_IN"), 0, "smart"],
          [FL_I18N.L("FIRST_DATE_WHATEVER_YOURS_IS_COMPATIBLE_WITH"), 2, "sweet"],
          [FL_I18N.L("FIRST_DATE_WHAT_S_A_STAR_SIGN"), -1],
        ],
      ],
      [
        "",
        FL_I18N.L("FIRST_DATE_WHAT_WOULD_YOU_DO_WITH"),
        [
          [FL_I18N.L("FIRST_DATE_HELP_MY_FAMILY_FIRST"), 2, "sweet"],
          [FL_I18N.L("FIRST_DATE_INVEST_IT"), 1, "money"],
          [FL_I18N.L("FIRST_DATE_BLOW_IT_IN_VEGAS"), 0, "wild"],
          [FL_I18N.L("FIRST_DATE_HIDE_IT_FROM_EVERYONE_INCLUDING"), -1],
        ],
      ],
      [
        "",
        FL_I18N.L("FIRST_DATE_WHAT_S_SOMETHING_YOU_RE"),
        [
          [FL_I18N.L("FIRST_DATE_GETTING_THROUGH_SOME_HARD_TIMES"), 2, "honest"],
          [FL_I18N.L("FIRST_DATE_MY_GRADES"), 1, "smart"],
          [FL_I18N.L("FIRST_DATE_MY_CAR"), 0, "money"],
          [FL_I18N.L("FIRST_DATE_NEVER_LOSING_AN_ARGUMENT"), -1],
        ],
      ],
      [
        "",
        FL_I18N.L("FIRST_DATE_MORNING_PERSON_OR_NIGHT_OWL"),
        [
          [FL_I18N.L("FIRST_DATE_NIGHT_OWL_THE_CITY_IS"), 1, "wild"],
          [FL_I18N.L("FIRST_DATE_MORNING_PERSON_SUNRISE_RUNS"), 1],
          [FL_I18N.L("FIRST_DATE_NEITHER_I_M_ALWAYS_TIRED"), 0, "honest"],
          [FL_I18N.L("FIRST_DATE_I_DON_T_SLEEP"), -1, "wild"],
        ],
      ],
      [
        "",
        FL_I18N.L("FIRST_DATE_HAVE_YOU_EVER_BEEN_IN"),
        [
          [FL_I18N.L("FIRST_DATE_ONCE_IT_DIDN_T_END"), 1, "honest"],
          [FL_I18N.L("FIRST_DATE_NOT_YET_BUT_MAYBE_SOON"), 2, "sweet"],
          [FL_I18N.L("FIRST_DATE_TOO_MANY_TIMES_TO_COUNT"), -1, "wild"],
          [FL_I18N.L("FIRST_DATE_LOVE_IS_FAKE"), -2],
        ],
      ],
      [
        "",
        FL_I18N.L("FIRST_DATE_WHAT_S_YOUR_IDEA_OF"),
        [
          [FL_I18N.L("FIRST_DATE_HIKING_SOMEWHERE_QUIET"), 1],
          [FL_I18N.L("FIRST_DATE_A_MUSEUM_AND_A_GOOD"), 1, "smart"],
          [FL_I18N.L("FIRST_DATE_A_ROAD_TRIP_WITH_NO"), 1, "wild"],
          [FL_I18N.L("FIRST_DATE_WATCHING_MY_EX_S_INSTAGRAM"), -2],
        ],
      ],
      [
        "t",
        FL_I18N.L("FIRST_DATE_WHAT_S_YOUR_FAVORITE_SUBJECT"),
        [
          [FL_I18N.L("FIRST_DATE_SCIENCE_HONESTLY"), 1, "smart"],
          [FL_I18N.L("KID_EVENTS_LUNCH"), 1, "wild"],
          [FL_I18N.L("KID_EVENTS_ART"), 1, "sweet"],
          [FL_I18N.L("FIRST_DATE_I_SKIP_SCHOOL"), -1, "wild"],
        ],
      ],
      [
        "t",
        FL_I18N.L("FIRST_DATE_DO_YOUR_PARENTS_KNOW_YOU"),
        [
          [FL_I18N.L("FIRST_DATE_YEAH_I_TOLD_THEM"), 1, "honest"],
          [FL_I18N.L("FIRST_DATE_I_SNUCK_OUT"), 0, "wild"],
          [FL_I18N.L("FIRST_DATE_THEY_THINK_I_M_AT"), 0, "smart"],
          [FL_I18N.L("FIRST_DATE_MY_PARENTS_DON_T_CARE"), -1],
        ],
      ],
      [
        "t",
        FL_I18N.L("FIRST_DATE_WHAT_DO_YOU_WANT_TO"),
        [
          [FL_I18N.L("FIRST_DATE_A_DOCTOR"), 1, "smart"],
          [FL_I18N.L("FIRST_DATE_A_FAMOUS_STREAMER"), 0, "wild"],
          [FL_I18N.L("FIRST_DATE_I_DON_T_KNOW_YET"), 1, "honest"],
          [FL_I18N.L("FIRST_DATE_RICH_DOESN_T_MATTER_HOW"), -1, "money"],
        ],
      ],
      [
        "t",
        FL_I18N.L("FIRST_DATE_WHO_S_YOUR_BEST_FRIEND"),
        [
          [FL_I18N.L("FIRST_DATE_SOMEONE_I_VE_KNOWN_SINCE"), 2, "sweet"],
          [FL_I18N.L("FIRST_DATE_MY_DOG"), 1],
          [FL_I18N.L("FIRST_DATE_EVERYONE_I_M_POPULAR"), -1],
          [FL_I18N.L("FIRST_DATE_I_DON_T_REALLY_HAVE"), 0, "honest"],
        ],
      ],
      [
        "a",
        FL_I18N.L("FIRST_DATE_SO_WHAT_DO_YOU_DO_2"),
        [
          [FL_I18N.L("FIRST_DATE_I_LOVE_MY_JOB_ACTUALLY"), 1, "honest"],
          [FL_I18N.L("FIRST_DATE_I_MAKE_A_LOT_OF"), 0, "money"],
          [FL_I18N.L("FIRST_DATE_BETWEEN_THINGS_RIGHT_NOW"), -1, "honest"],
          [FL_I18N.L("FIRST_DATE_SOMETHING_I_CAN_T_TALK"), 0, "wild"],
        ],
      ],
      [
        "a",
        FL_I18N.L("FIRST_DATE_WHERE_DO_YOU_SEE_YOURSELF"),
        [
          [FL_I18N.L("FIRST_DATE_SETTLED_DOWN_WITH_SOMEONE_SPECIAL"), 2, "sweet"],
          [FL_I18N.L("FIRST_DATE_RUNNING_MY_OWN_BUSINESS"), 1, "money"],
          [FL_I18N.L("FIRST_DATE_LIVING_ON_A_BOAT_SOMEWHERE"), 1, "wild"],
          [FL_I18N.L("FIRST_DATE_HOPEFULLY_NOT_ON_ANOTHER_FIRST"), 0],
        ],
      ],
      [
        "a",
        FL_I18N.L("FIRST_DATE_WHY_DID_YOUR_LAST_RELATIONSHIP"),
        [
          [FL_I18N.L("FIRST_DATE_WE_WANTED_DIFFERENT_THINGS"), 1, "honest"],
          [FL_I18N.L("FIRST_DATE_THEY_WERE_CRAZY"), -1],
          [FL_I18N.L("FIRST_DATE_I_CHEATED"), -2, "honest"],
          [FL_I18N.L("FIRST_DATE_I_D_RATHER_NOT_SAY"), 0, "smart"],
        ],
      ],
      [
        "a",
        FL_I18N.L("FIRST_DATE_DO_YOU_DRINK"),
        [
          [FL_I18N.L("FIRST_DATE_SOCIALLY_SOMETIMES"), 1],
          [FL_I18N.L("FIRST_DATE_NEVER_TOUCH_IT"), 0, "honest"],
          [FL_I18N.L("FIRST_DATE_BARTENDER_ANOTHER_ROUND"), 0, "wild"],
          [FL_I18N.L("FIRST_DATE_ONLY_ON_DAYS_ENDING_IN"), -1, "wild"],
        ],
      ],
      [
        "a",
        FL_I18N.L("FIRST_DATE_DO_YOU_RENT_OR_OWN"),
        [
          [FL_I18N.L("FIRST_DATE_I_OWN_MY_PLACE"), 1, "money"],
          [FL_I18N.L("FIRST_DATE_I_RENT_SAVING_UP"), 1, "honest"],
          [FL_I18N.L("FIRST_DATE_I_LIVE_WITH_MY_PARENTS"), -1, "honest"],
          [FL_I18N.L("FIRST_DATE_I_LIVE_IN_MY_CAR"), -2],
        ],
      ],
      [
        "a",
        FL_I18N.L("FIRST_DATE_WHAT_S_THE_MOST_IMPORTANT"),
        [
          [FL_I18N.L("FIRST_DATE_TRUST"), 2, "sweet"],
          [FL_I18N.L("FIRST_DATE_COMMUNICATION"), 2, "smart"],
          [FL_I18N.L("AVATAR_AND_CHEMISTRY"), 1, "wild"],
          [FL_I18N.L("FIRST_DATE_THAT_THEY_PAY"), -2, "money"],
        ],
      ],
      [
        "a",
        FL_I18N.L("FIRST_DATE_ARE_YOU_RELIGIOUS"),
        [
          [FL_I18N.L("FIRST_DATE_YES_FAITH_MATTERS_TO_ME"), 1, "honest"],
          [FL_I18N.L("FIRST_DATE_SPIRITUAL_NOT_RELIGIOUS"), 1],
          [FL_I18N.L("FIRST_DATE_NOT_AT_ALL"), 0, "honest"],
          [FL_I18N.L("FIRST_DATE_I_STARTED_MY_OWN_CULT"), -1, "wild"],
        ],
      ],
    ],
    t = [
      "{n} laughed and leaned in closer.",
      '{n} smiled. "I like that answer."',
      "{n}'s eyes lit up.",
      '"Me too!" {n} said, grinning.',
      "{n} reached across the table and touched your hand.",
    ],
    o = [
      "{n} nodded politely.",
      '"Hm. Okay," {n} said.',
      "{n} took a long sip of {his} drink.",
      "{n} smiled, but it didn't reach {his} eyes.",
    ],
    n = [
      "{n} looked at {his} phone.",
      "{n} winced.",
      '"Wow," {n} said flatly.',
      "{n} glanced at the door.",
      FL_I18N.L("FIRST_DATE_THERE_WAS_A_VERY_LONG"),
    ],
    a = [
      [
        "You knocked a glass of red wine into {n}'s lap.",
        [
          [FL_I18N.L("FIRST_DATE_APOLOGIZE_AND_HELP_CLEAN_UP"), 1],
          [FL_I18N.L("MILEV_GENERAL_LAUGH_IT_OFF"), -1],
          [FL_I18N.L("FIRST_DATE_BLAME_THE_TABLE"), -2],
        ],
      ],
      [
        FL_I18N.L("FIRST_DATE_YOUR_EX_WALKED_IN_AND"),
        [
          [FL_I18N.L("KID_EVENTS_IGNORE_THEM"), 1],
          ["Introduce {n} to your ex", -1],
          [FL_I18N.L("DEATH_AND_LEAVE_IMMEDIATELY"), -2],
        ],
      ],
      [
        FL_I18N.L("FIRST_DATE_YOUR_PHONE_WON_T_STOP"),
        [
          [FL_I18N.L("FIRST_DATE_TURN_IT_OFF"), 2],
          [FL_I18N.L("FIRST_DATE_CHECK_IT_REAL_QUICK"), -2],
          [FL_I18N.L("FIRST_DATE_PUT_IT_FACE_DOWN_AND"), 0],
        ],
      ],
      [
        "The waiter is openly flirting with {n}.",
        [
          [FL_I18N.L("LIFE_EVENTS_JOKE_ABOUT_IT"), 1],
          [FL_I18N.L("FIRST_DATE_GLARE_AT_THE_WAITER"), 0],
          [FL_I18N.L("FIRST_DATE_ASK_FOR_A_DIFFERENT_WAITER"), -1],
        ],
      ],
      [
        "You got food stuck in your teeth and {n} pointed it out.",
        [
          [FL_I18N.L("FIRST_DATE_LAUGH_AND_FIX_IT"), 1],
          [FL_I18N.L("FIRST_DATE_PRETEND_IT_S_NOT_THERE"), -1],
          [FL_I18N.L("FIRST_DATE_EXCUSE_YOURSELF_TO_THE_BATHROOM"), 0],
        ],
      ],
      [
        FL_I18N.L("FIRST_DATE_THE_FIRE_ALARM_WENT_OFF"),
        [
          ["Grab {his} hand and run", 2],
          [FL_I18N.L("FIRST_DATE_KEEP_EATING"), -1],
          [FL_I18N.L("FIRST_DATE_SAVE_THE_BREAD_BASKET"), 1],
        ],
      ],
      [
        "{n} started talking about {his} ex. A lot.",
        [
          [FL_I18N.L("FIRST_DATE_LISTEN_PATIENTLY"), 0],
          [FL_I18N.L("MILEV_DELTA_CHANGE_THE_SUBJECT"), 1],
          [FL_I18N.L("FIRST_DATE_TALK_ABOUT_YOURS_TOO"), -1],
        ],
      ],
      [
        FL_I18N.L("FIRST_DATE_A_STREET_MUSICIAN_CAME_OVER"),
        [
          ["Dance with {n}", 2],
          [FL_I18N.L("FIRST_DATE_TIP_THEM_TO_LEAVE"), 0],
          [FL_I18N.L("FIRST_DATE_TELL_THEM_TO_GO_AWAY"), -1],
        ],
      ],
      [
        "You realized you've been calling {n} by the wrong name.",
        [
          [FL_I18N.L("CHURCH_APOLOGIZE_SINCERELY"), 0],
          [FL_I18N.L("FIRST_DATE_PRETEND_IT_WAS_A_NICKNAME"), -1],
          [FL_I18N.L("FIRST_DATE_BLAME_YOUR_PHONE"), -2],
        ],
      ],
      [
        "{n} ordered something you're very allergic to and offered you a bite.",
        [
          [FL_I18N.L("FIRST_DATE_POLITELY_SAY_NO"), 1],
          [FL_I18N.L("KID_SOCIAL_EAT_IT_ANYWAY"), -1],
          [FL_I18N.L("FIRST_DATE_EXPLAIN_YOUR_ALLERGY_DRAMATICALLY"), 0],
        ],
      ],
      [
        FL_I18N.L("FIRST_DATE_YOUR_STOMACH_GROWLED_SO_LOUD"),
        [
          [FL_I18N.L("MILEV_GENERAL_OWN_IT"), 1],
          ["Blame {n}", -2],
          [FL_I18N.L("FIRST_DATE_ORDER_MORE_BREAD"), 0],
        ],
      ],
      [
        '{n}\'s friend showed up "by coincidence" to check on {him}.',
        [
          [FL_I18N.L("FIRST_DATE_INVITE_THEM_TO_SIT"), 1],
          [FL_I18N.L("FIRST_DATE_BE_POLITE_BUT_COLD"), 0],
          [FL_I18N.L("FIRST_DATE_ASK_IF_THIS_IS_A"), -1],
        ],
      ],
    ],
    i = [
      [FL_I18N.L("FIRST_DATE_THE_MALL_FOOD_COURT"), 15, 40],
      [FL_I18N.L("FIRST_DATE_A_PIZZA_PLACE"), 20, 50],
      [FL_I18N.L("RELATIONSHIPS_AND_THE_MOVIES"), 25, 50],
      [FL_I18N.L("FIRST_DATE_AN_ICE_CREAM_SHOP"), 10, 25],
    ],
    r = [
      [FL_I18N.L("FIRST_DATE_A_BURGER_JOINT"), 30, 80],
      [FL_I18N.L("FIRST_DATE_A_TACO_TRUCK"), 20, 45],
      [FL_I18N.L("FIRST_DATE_A_SUSHI_PLACE"), 80, 220],
      [FL_I18N.L("FIRST_DATE_AN_ITALIAN_BISTRO"), 90, 250],
      ["a steakhouse", 200, 600],
      [FL_I18N.L("FIRST_DATE_A_ROOFTOP_LOUNGE"), 300, 900],
    ],
    s = [
      [FL_I18N.L("FIRST_DATE_A_MICHELIN_STAR_RESTAURANT"), 1200, 4e3],
      [FL_I18N.L("FIRST_DATE_A_PRIVATE_CHEF_S_TABLE"), 2500, 7e3],
      [FL_I18N.L("FIRST_DATE_A_YACHT_CLUB"), 1500, 5e3],
    ],
    d = ['"Totally fair," {n} said.', "{n} actually seemed relieved.", '"I was going to offer," {n} said.'],
    h = [
      '{n} stared at you. "Split it? Seriously?"',
      "{n} sighed and pulled out {his} card without a word.",
      '"Wow. Romantic," {n} said.',
    ],
    l = ['{n} shrugged and paid. "My treat."', '{n} laughed. "Bold. I like it."'],
    u = ['{n}\'s jaw dropped. "You invited ME."', '"You\'re kidding, right?" {n} paid and left a tiny tip.'],
    y = [
      FL_I18N.L("FIRST_DATE_YOU_RE_GREAT_BUT_I"),
      FL_I18N.L("FIRST_DATE_I_HAD_FUN_YOU_RE"),
      FL_I18N.L("FIRST_DATE_I_JUST_DON_T_FEEL"),
      FL_I18N.L("FIRST_DATE_CAN_WE_BE_FRIENDS_I"),
    ],
    c = [
      '{n} said {he} had to "feed {his} fish" and left.',
      "{n} called an Uber before dessert.",
      "{n} blocked your number before you got home.",
      "You saw {n} on a dating app again that same night.",
      "{n} told everyone it was the worst date of {his} life.",
    ],
    m = [
      "{n} kissed you goodnight.",
      '{n} texted "Get home safe. Tonight was amazing."',
      "{n} didn't want the night to end.",
    ],
    w = [
      ["nice", 0.34],
      ["weird", 0.14],
      ["odd", 0.16],
      ["mean", 0.2],
      ["gold", 0.16],
    ];
  window.loverVibe = (e) =>
    (e.vibe ||= (() => {
      const t = w.filter(([t]) => "gold" !== t || (!e.celeb && moneyPct(e.money) < 85)),
        o = t.reduce((e, [, t]) => e + t, 0);
      let n = Math.random() * o;
      for (const [e, o] of t) if ((n -= o) <= 0) return e;
      return "nice";
    })());
  const g = {
      nice: [
        "{n} stood up when you arrived and gave you a warm hug.",
        "{n} had already ordered you a drink, and somehow it was your favorite.",
        "{n} complimented your smile within the first minute.",
      ],
      weird: [
        "{n} showed up wearing sunglasses indoors and refused to take them off.",
        '{n} greeted you by sniffing the air and saying, "You smell like a Tuesday."',
        "{n} brought a notebook and started writing down everything you said.",
      ],
      odd: [
        "{n} arrived exactly on time, to the second, and seemed very proud of it.",
        '{n} asked the waiter to rearrange the silverware "the correct way."',
        "{n} kept staring at the ceiling fan like it owed {him} money.",
      ],
      mean: [
        '{n} looked you up and down. "Huh. You look different than your pictures."',
        "{n} was twenty minutes late and didn't apologize.",
        '{n} sighed when you sat down. "Okay. Let\'s get this over with."',
      ],
      gold: [
        "{n} glanced at your shoes, then your watch, then your phone.",
        "{n} asked what kind of car you drive before even saying hello.",
        "{n} picked the most expensive thing on the menu before you sat down.",
      ],
    },
    f = {
      nice: [
        ['{n} beamed. "That\'s honestly adorable."', '"I love that," {n} said softly.'],
        ['{n} smiled kindly. "Fair enough!"'],
        ["{n} winced, then laughed it off to make you feel better."],
      ],
      weird: [
        [
          '{n} nodded slowly and whispered, "The prophecy was true."',
          "{n} wrote your answer in {his} notebook and underlined it twice.",
        ],
        ["{n} blinked at you for a full ten seconds."],
        ["{n} hissed. Actually hissed."],
      ],
      odd: [
        ["{n} smiled and tapped the table three times. That seemed to be a good sign."],
        ['"Interesting," {n} said to the salt shaker.'],
        ["{n} quietly moved {his} chair six inches away from you."],
      ],
      mean: [
        ['"Okay, that was actually not terrible," {n} admitted.'],
        ["{n} rolled {his} eyes, but kept listening."],
        ['"Wow. Okay. Noted," {n} said with a smirk.', "{n} laughed. At you, not with you."],
      ],
      gold: [
        [
          '{n} leaned in. "Love that. So, do you own or rent?"',
          '{n} smiled. "Cute. Do you have, like, savings?"',
        ],
        ["{n} checked {his} phone, probably looking up your net worth."],
        ["{n} sighed like {he} was losing money just sitting there."],
      ],
    },
    p = [
      [
        '{n} pulled a ferret out of {his} bag and introduced it as "Gerald."',
        [
          [FL_I18N.L("FIRST_DATE_PET_GERALD"), 2],
          [FL_I18N.L("FIRST_DATE_ASK_THE_WAITER_TO_REMOVE"), -2],
          [FL_I18N.L("FIRST_DATE_ORDER_GERALD_A_SIDE_OF"), 1],
        ],
      ],
      [
        "{n} started speaking only in rhymes and refused to stop.",
        [
          [FL_I18N.L("FIRST_DATE_RHYME_BACK"), 2],
          ["Ask {him} to stop", -1],
          [FL_I18N.L("FIRST_DATE_JUST_NOD_ALONG"), 0],
        ],
      ],
      [
        "{n} said a ghost is sitting in the empty chair next to you.",
        [
          [FL_I18N.L("FIRST_DATE_SAY_HI_TO_THE_GHOST"), 1],
          [FL_I18N.L("SCHOOL_EVENTS_MOVE_SEATS"), 0],
          [FL_I18N.L("FIRST_DATE_ASK_FOR_THE_CHECK"), -2],
        ],
      ],
      [
        '{n} ordered a single plain ice cube "for the table."',
        [
          [FL_I18N.L("FIRST_DATE_SHARE_THE_ICE_CUBE"), 2],
          [FL_I18N.L("FIRST_DATE_ORDER_YOUR_OWN_ICE_CUBE"), 1],
          [FL_I18N.L("FAMILY_DRAMA_ASK_WHY"), -1],
        ],
      ],
      [
        "{n} insisted on paying for the appetizer in coins, counted one at a time.",
        [
          [FL_I18N.L("FIRST_DATE_HELP_COUNT"), 2],
          [FL_I18N.L("FIRST_DATE_CHECK_YOUR_PHONE"), -1],
          [FL_I18N.L("FIRST_DATE_OFFER_YOUR_CARD_INSTEAD"), 0],
        ],
      ],
      [
        "{n} told you, very seriously, that {he} was raised by wolves.",
        [
          [FL_I18N.L("FIRST_DATE_HOWL"), 2],
          [FL_I18N.L("FIRST_DATE_ASK_FOLLOW_UP_QUESTIONS"), 1],
          ["Laugh at {him}", -2],
        ],
      ],
    ],
    k = [
      [
        '{n} said your outfit was "a brave choice."',
        [
          [FL_I18N.L("MILEV_GENERAL_LAUGH_IT_OFF"), 1],
          ["Roast {his} outfit back", "rng"],
          [FL_I18N.L("SCHOOL_EVENTS_GO_QUIET"), -1],
        ],
      ],
      [
        "{n} corrected your grammar. Twice.",
        [
          ["Thank {him} sarcastically", 1],
          ["Correct {his} grammar back", "rng"],
          [FL_I18N.L("FIGHT_EVENTS_APOLOGIZE"), -1],
        ],
      ],
      [
        '{n} said, "I usually date people who are a little more... successful."',
        [
          [FL_I18N.L("FIRST_DATE_THEN_WHY_ARE_YOU_HERE"), 1],
          [FL_I18N.L("MILEV_RAIDERS_SHRUG"), 0],
          [FL_I18N.L("FIRST_DATE_APOLOGIZE_FOR_SOME_REASON"), -2],
        ],
      ],
      [
        '{n} rated your choice of restaurant "a solid four out of ten."',
        [
          [FL_I18N.L("FIRST_DATE_SAY_GENEROUS"), 2],
          [FL_I18N.L("FIRST_DATE_DEFEND_THE_RESTAURANT"), 0],
          [FL_I18N.L("FIRST_DATE_POUT"), -1],
        ],
      ],
      [
        "{n} kept checking {his} reflection in a spoon instead of listening.",
        [
          [FL_I18N.L("FIRST_DATE_MAKE_A_JOKE_ABOUT_IT"), 1],
          ["Call {him} out", "rng"],
          [FL_I18N.L("FIRST_DATE_KEEP_TALKING_ANYWAY"), -1],
        ],
      ],
    ],
    b = [
      '{n} grabbed {his} coat. "Yeah... I think we\'re done here. Good luck with that."',
      "{n} laughed, then realized you weren't joking. {He} left before the food came.",
      "{n} said, \"I'm going to be honest, I can't afford you being broke,\" and left.",
    ],
    v = (e) => {
      const t = "f" === e.g;
      return {
        n: e.first,
        he: t ? "she" : "he",
        him: t ? "her" : "him",
        his: t ? "her" : "his",
        He: t ? FL_I18N.L("LIFE_EVENTS_SHE") : "He",
      };
    },
    I = (e, t) => {
      const o = v(t);
      return e.replace(/\{(\w+)\}/g, (e, t) => o[t] ?? e);
    },
    T = (e, t) => ({ name: `${e.first} ${e.last}`, look: e.look, g: e.g, age: loverAge(e), mood: t });
  (window.firstDate = function (w, $, A) {
    const S = loverAge(w) < 18 || state.age < 18,
      W = v(w),
      Y = moneyPct(w.money) > 75 && !S,
      [M, x, R] = pickR(S ? i : Y && chance(0.55) ? s : r),
      z = ((O = e.filter((e) => !e[0] || e[0] === (S ? "t" : "a"))),
      [...O].sort(() => Math.random() - 0.5)).slice(0, 3);
    var O;
    const H = loverVibe(w);
    let P = "nice" === H ? 1 : "mean" === H ? -1 : 0,
      D = 0,
      j = "mean" === H ? "angry" : "happy",
      C = !1;
    const G = (e, t, o, n) =>
        setTimeout(
          () => jCard({ tag: FL_I18N.L("FIRST_DATE_FIRST_DATE"), person: T(w, j), iconSrc: t, title: e, lead: o, choices: n }),
          80,
        ),
      N = (e) => {
        fx({ Happiness: -rint(3, 7) }, ""),
          say(FL_I18N.L("FIRST_DATE_WALKED_OUT_OF_OUR_FIRST", { FIRST: w.first })),
          setTimeout(() => notice(FL_I18N.L("FIRST_DATE_DATE_OVER"), I(e, w), A, !0), 60);
      },
      L = () => {
        if ("gold" === H && 1 === D && !C) return B();
        if (3 === D)
          return ("weird" !== H && "odd" !== H) || !chance(0.6)
            ? "mean" === H && chance(0.6)
              ? F(k, FL_I18N.L("FERTILITY_AND_RUDE"), "1f644")
              : chance(0.35)
                ? q()
                : E()
            : F(p, FL_I18N.L("FIRST_DATE_WELL_THAT_S_NEW"), "1f914");
        const [, e, a] = z[D++];
        G(
          FL_I18N.L("FIRST_DATE_QUESTION_OF_3", { D: D }),
          "love/date.png",
          FL_I18N.L("FIRST_DATE_ASKS", { VALUE: 1 === D ? `${FL_I18N.L("FIRST_DATE_YOU_MET_AT", { FIRST: w.first, M: M })}<br><br>${I(pickR(g[H]), w)}<br><br>` : "", FIRST: w.first, E: e }),
          a.map(([e, a, i]) => [
            e,
            () => {
              const r =
                a +
                ((e, t) =>
                  "smart" === t
                    ? e.smarts > 65
                      ? 1
                      : e.smarts < 30
                        ? -1
                        : 0
                    : "wild" === t
                      ? e.crazy > 60
                        ? 1
                        : e.crazy < 30
                          ? -1
                          : 0
                      : "money" === t
                        ? moneyPct(e.money) > 60
                          ? 1
                          : moneyPct(e.money) < 30
                            ? -1
                            : 0
                        : "sweet" === t && e.crazy > 80
                          ? -1
                          : 0)(w, i) +
                (chance(0.2) ? rint(-1, 1) : 0) +
                ("mean" === H && chance(0.3) ? -1 : 0);
              (P += r), (j = P >= 2 ? "happy" : P <= -2 ? "angry" : "happy");
              const s = r >= 2 ? 0 : r >= 0 ? 1 : 2,
                d = I(pickR(chance(0.6) ? f[H][s] : [t, o, n][s]), w);
              setTimeout(
                () => notice(r >= 2 ? FL_I18N.L("FIRST_DATE_NICE") : r >= 0 ? FL_I18N.L("FIRST_DATE_OKAY") : FL_I18N.L("CRIME_AND_YIKES"), `"${e}"<br><br>${d}`, L, !0),
                60,
              );
            },
          ]),
        );
      },
      B = () => {
        C = !0;
        const e = S ? state.money : netWorth(),
          t = e >= localPrice(S ? 300 : 75e3);
        G(
          FL_I18N.L("FIRST_DATE_MONEY_TALK"),
          "emoji/1f4b0.png",
          `${FL_I18N.L("FIRST_DATE_LEANED_ACROSS_THE_TABLE_AND", { FIRST: w.first, HIS: W.his })}<br><br>${FL_I18N.L("FIRST_DATE_SO_HOW_MUCH_MONEY_DO")}`,
          [
            [
              FL_I18N.L("FIRST_DATE_TELL_THE_TRUTH", { USD: usd(Math.max(0, Math.round(e))) }),
              () => {
                if (!t) return N(pickR(b));
                (P += 3),
                  (j = "happy"),
                  setTimeout(
                    () => notice(FL_I18N.L("FIRST_DATE_JACKPOT"), I('{n}\'s eyes went wide. "Oh. Oh, I like you."', w), L, !0),
                    60,
                  );
              },
            ],
            [
              FL_I18N.L("FIRST_DATE_SAY_I_M_LOADED"),
              () =>
                t
                  ? ((P += 2),
                    setTimeout(
                      () => notice(FL_I18N.L("CRIME_AND_SMOOTH"), I('{n} smiled a little too wide. "I can tell."', w), L, !0),
                      60,
                    ))
                  : chance(0.45)
                    ? ((P += 1),
                      setTimeout(() => notice(FL_I18N.L("MILEV_RAIDERS_BLUFF"), I("{n} believed you. For now.", w), L, !0), 60))
                    : void N(
                        '{n} asked to see your banking app. You said it was "still loading." {He} left.',
                      ),
            ],
            [
              FL_I18N.L("FIRST_DATE_ASK_WHY_THAT_MATTERS"),
              () => {
                if (chance(0.5)) return N('"That\'s all I needed to know," {n} said, and left.');
                (P -= 2),
                  (j = "angry"),
                  setTimeout(
                    () =>
                      notice(
                        FL_I18N.L("WAR_AND_AWKWARD"),
                        I('"Just curious," {n} said, and checked {his} phone for the rest of the meal.', w),
                        L,
                        !0,
                      ),
                    60,
                  );
              },
            ],
          ],
        );
      },
      F = (e, t, o) => {
        const [n, a] = pickR(e);
        G(
          t,
          `emoji/${o}.png`,
          I(n, w) + `<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
          a.map(([e, t]) => [
            I(e, w),
            () => {
              const e = "rng" === t ? rint(-2, 2) : t;
              (P += e),
                setTimeout(
                  () =>
                    notice(
                      e > 0 ? FL_I18N.L("FIRST_DATE_NICE") : e < 0 ? FL_I18N.L("KID_EVENTS_OOPS") : FL_I18N.L("FIRST_DATE_OKAY"),
                      I(pickR(f[H][e > 0 ? 0 : e < 0 ? 2 : 1]), w),
                      E,
                      !0,
                    ),
                  60,
                );
            },
          ]),
        );
      },
      q = () => {
        const [e, t] = pickR(a);
        G(
          FL_I18N.L("FIRST_DATE_UH_OH"),
          "emoji/1f62c.png",
          I(e, w) + `<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
          t.map(([e, t]) => [
            I(e, w),
            () => {
              (P += t), E();
            },
          ]),
        );
      },
      E = () => {
        let e = localPrice(rint(x, R));
        const t = !S && R >= 900 && chance(0.4);
        t && (e = localPrice(rint(R, 2 * R))),
          G(
            FL_I18N.L("FIRST_DATE_THE_BILL"),
            "emoji/1f9fe.png",
            FL_I18N.L("FIRST_DATE_THE_CHECK_CAME_FOR_DINNER", { M: M, VALUE: t ? `<br><br>${w.first} ordered a bottle of vintage wine.` : "" }),
            [
              [
                FL_I18N.L("FIRST_DATE_PAY_THE_WHOLE_BILL"),
                () => {
                  if (state.money < e)
                    return (
                      (P -= 3),
                      say(FL_I18N.L("FIRST_DATE_MY_CARD_WAS_DECLINED_ON", { FIRST: w.first })),
                      setTimeout(
                        () =>
                          notice(
                            FL_I18N.L("CHURCH_DECLINED"),
                            `${FL_I18N.L("FIRST_DATE_YOUR_CARD_WAS_DECLINED_HAD", { FIRST: w.first })}<br><br>${FL_I18N.L("FIRST_DATE_THE_BILL_WAS", { USD: usd(e) })}`,
                            J,
                            !0,
                          ),
                        60,
                      )
                    );
                  (state.money -= e),
                    renderStats(),
                    (P += 1),
                    setTimeout(
                      () =>
                        notice(
                          FL_I18N.L("ACCOUNT_SECURITY_PAID"),
                          FL_I18N.L("FIRST_DATE_YOU_PAID_THE_BILL", { USD: usd(e), I: I(pickR(["{n} thanked you.", "{n} looked impressed.", '"Next one\'s on me," {n} said.']), w) }),
                          J,
                          !0,
                        ),
                      60,
                    );
                },
              ],
              [
                FL_I18N.L("FIRST_DATE_SPLIT_THE_BILL"),
                () => {
                  const t = Math.ceil(e / 2),
                    o = chance(Math.max(0.1, (S ? 0.15 : 0.35) + (Y ? 0.1 : 0) - (w.smarts > 70 ? 0.1 : 0)));
                  if (state.money < t)
                    return (
                      (P -= 2),
                      setTimeout(
                        () =>
                          notice(
                            FL_I18N.L("WAR_AND_AWKWARD"),
                            FL_I18N.L("FIRST_DATE_YOU_COULDN_T_EVEN_COVER", { FIRST: w.first }),
                            J,
                            !0,
                          ),
                        60,
                      )
                    );
                  (state.money -= t),
                    renderStats(),
                    (P += o ? -3 : 0),
                    setTimeout(
                      () =>
                        notice(
                          o ? FL_I18N.L("CHURCH_OFFENDED") : FL_I18N.L("FIRST_DATE_SPLIT"),
                          `${FL_I18N.L("FIRST_DATE_YOU_SPLIT_THE_BILL_AND", { USD: usd(e), USD_2: usd(t) })}<br><br>${I(pickR(o ? h : d), w)}`,
                          J,
                          !0,
                        ),
                      60,
                    );
                },
              ],
              [
                FL_I18N.L("FIRST_DATE_ASK_TO_PAY", { HIM: W.him }),
                () => {
                  const t = chance(Y ? 0.6 : 0.3);
                  (P += t ? 0 : -4),
                    setTimeout(
                      () =>
                        notice(
                          t ? FL_I18N.L("FIRST_DATE_FREE_DINNER") : FL_I18N.L("RELATIONSHIPS_AND_OUCH"),
                          `${I(pickR(t ? l : u), w)}<br><br>${FL_I18N.L("FIRST_DATE_THE_BILL_WAS", { USD: usd(e) })}`,
                          J,
                          !0,
                        ),
                      60,
                    );
                },
              ],
            ],
          );
      },
      J = () =>
        P >= 3 && !chance(0.1)
          ? (say(FL_I18N.L("FIRST_DATE_I_WENT_ON_A_FIRST", { FIRST: w.first, M: M })),
            setTimeout(() => notice(FL_I18N.L("FIRST_DATE_GREAT_DATE"), I(pickR(m), w), $, !0), 60))
          : (fx({ Happiness: P >= 0 ? -rint(1, 3) : -rint(3, 7) }, ""),
            P >= 0
              ? (say(
                  FL_I18N.L("FIRST_DATE_I_WENT_ON_A_DATE", { FIRST: w.first, HE: W.he }),
                ),
                addFriend(
                  { first: w.first, last: w.last, g: w.g, look: w.look, age: loverAge(w) },
                  rint(45, 65),
                ),
                setTimeout(
                  () =>
                    notice(
                      FL_I18N.L("FIRST_DATE_JUST_FRIENDS"),
                      `${I(pickR(y), w)}<br><br>${FL_I18N.L("FIRST_DATE_IS_NOW_YOUR_FRIEND", { FIRST: w.first, LAST: w.last })}`,
                      A,
                      !0,
                    ),
                  60,
                ))
              : (say(FL_I18N.L("FIRST_DATE_MY_FIRST_DATE_WITH_WENT", { FIRST: w.first })),
                void setTimeout(() => notice(FL_I18N.L("FIRST_DATE_DISASTER"), I(pickR(c), w), A, !0), 60)));
    L();
  }),
    (window.FIRST_DATE = { Q: e, MISHAP: a });
})();
