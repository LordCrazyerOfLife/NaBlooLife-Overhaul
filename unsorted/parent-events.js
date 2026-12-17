/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
window.PARENT_EVENTS = [
  {
    a: [3, 8],
    t: L("PARENT_EVENTS_BEDTIME_STORY"),
    d: "Your {mom} offers to read you a bedtime story.",
    c: [
      [L("PARENT_EVENTS_LISTEN_QUIETLY"), { s: 2, h: 3, r: 4 }, "My {mom} read me a bedtime story."],
      [L("PARENT_EVENTS_ASK_FOR_A_SCARY_ONE"), { h: 4, r: 2 }, "My {mom} told me a spooky bedtime story."],
      [L("PARENT_EVENTS_PRETEND_TO_BE_ASLEEP"), { r: -2 }, L("PARENT_EVENTS_I_PRETENDED_TO_BE_ASLEEP")],
    ],
  },
  {
    a: [3, 10],
    t: L("PARENT_EVENTS_TRIP_TO_THE_PARK"),
    d: "Your {mom} wants to take you to the park.",
    c: [
      [L("PARENT_EVENTS_GO_TO_THE_PARK"), { h: 5, he: 2, r: 5 }, "I went to the park with my {mom}."],
      [
        L("PARENT_EVENTS_STAY_HOME_AND_WATCH_TV"),
        { h: 1, r: -3 },
        "I stayed home instead of going to the park with my {mom}.",
      ],
    ],
  },
  {
    a: [4, 12],
    t: L("PARENT_EVENTS_BAKING_COOKIES"),
    d: "Your {mom} wants to bake cookies with you.",
    c: [
      [L("PARENT_EVENTS_HELP_BAKE"), { h: 5, r: 5 }, "I baked cookies with my {mom}."],
      [L("PARENT_EVENTS_EAT_ALL_THE_DOUGH"), { h: 4, he: -1, r: 1 }, "I ate the cookie dough before my {mom} could bake it."],
    ],
  },
  {
    a: [6, 12],
    t: L("PARENT_EVENTS_HOMEWORK_HELP"),
    d: "Your {mom} offers to help you with your homework.",
    c: [
      [L("PARENT_EVENTS_ACCEPT_THE_HELP"), { s: 4, r: 4 }, "My {mom} helped me with my homework."],
      [L("PARENT_EVENTS_DO_IT_MYSELF"), { s: 2 }, L("PARENT_EVENTS_I_DID_MY_HOMEWORK_ON")],
      [
        L("PARENT_EVENTS_LIE_THAT_I_HAVE_NONE"),
        { r: -2 },
        L("PARENT_EVENTS_I_LIED_ABOUT_HAVING_NO"),
        0.5,
        { r: -6, h: -3 },
        "My {mom} found out I lied about my homework.",
      ],
    ],
  },
  {
    a: [5, 12],
    p: FL_I18N.L("KID_SOCIAL_FATHER"),
    t: L("FAMILY_EVENTS_FISHING_TRIP"),
    d: "Your {mom} wants to take you fishing at the lake.",
    c: [
      [L("FAMILY_EVENTS_GO_FISHING"), { h: 4, r: 6 }, "I went fishing with my {mom}. We caught a big one!"],
      [L("PARENT_EVENTS_COMPLAIN_THAT_IT_S_BORING"), { r: -4 }, L("PARENT_EVENTS_I_WHINED_THE_WHOLE_FISHING")],
    ],
  },
  {
    a: [4, 9],
    t: L("PARENT_EVENTS_BIKE_LESSONS"),
    d: "Your {mom} wants to teach you to ride a bike.",
    c: [
      [
        L("KID_EVENTS_GIVE_IT_A_TRY"),
        { he: 3, h: 5, r: 6 },
        "My {mom} taught me to ride a bike!",
        0.7,
        { he: -4, r: 3 },
        "I crashed my bike while my {mom} was teaching me.",
      ],
      [FL_I18N.L("MILEV_GENERAL_REFUSE"), { r: -2 }, L("PARENT_EVENTS_I_REFUSED_TO_LEARN_TO")],
    ],
  },
  {
    a: [5, 12],
    t: L("PARENT_EVENTS_BOARD_GAME_NIGHT"),
    d: "Your {mom} sets up a board game for family night.",
    c: [
      [L("KID_SOCIAL_PLAY_NICELY"), { h: 5, r: 5 }, "I played board games with my {mom}."],
      [
        L("FAMILY_EVENTS_FLIP_THE_BOARD_WHEN_LOSING"),
        { h: 2, r: -5 },
        "I flipped the board when I started losing to my {mom}.",
      ],
    ],
  },
  {
    a: [5, 12],
    t: L("PARENT_EVENTS_HOW_WAS_SCHOOL"),
    d: "Your {mom} asks how your day at school was.",
    c: [
      ["Tell {him} everything", { h: 2, r: 5 }, "I told my {mom} all about my day."],
      [L("PARENT_EVENTS_SAY_FINE"), { r: -1 }, 'I told my {mom} my day was "fine".'],
    ],
  },
  {
    a: [3, 10],
    t: L("PARENT_EVENTS_ZOO_DAY"),
    d: "Your {mom} surprises you with a trip to the zoo.",
    c: [
      [L("PARENT_EVENTS_GO_TO_THE_ZOO"), { h: 6, s: 1, r: 5 }, "I went to the zoo with my {mom}."],
      [L("KID_EVENTS_STAY_HOME"), { r: -2 }, "I didn't want to go to the zoo with my {mom}."],
    ],
  },
  {
    a: [5, 12],
    t: L("KID_EVENTS_MESSY_ROOM"),
    d: "Your {mom} asks you to clean your room.",
    c: [
      [L("KID_EVENTS_CLEAN_IT"), { r: 4, m: 5 }, "I cleaned my room. My {mom} gave me $5."],
      [
        L("PARENT_EVENTS_SHOVE_IT_ALL_IN_THE"),
        { r: 1 },
        L("PARENT_EVENTS_I_HID_MY_MESS_IN"),
        0.5,
        { r: -5 },
        "My {mom} opened the closet and everything fell out.",
      ],
    ],
  },
  {
    a: [4, 11],
    t: L("KID_EVENTS_HOME_HAIRCUT"),
    d: "Your {mom} wants to give you a haircut at home.",
    c: [
      [
        "Let {him} do it",
        { l: 2, r: 3, cut: 1 },
        "My {mom} gave me a nice haircut.",
        0.5,
        { l: -4, r: 1, cut: 1 },
        "My {mom} gave me a terrible haircut.",
      ],
      [L("PARENT_EVENTS_RUN_AWAY_SCREAMING"), { r: -2 }, "I ran away from my {mom}'s scissors."],
    ],
  },
  {
    a: [5, 12],
    p: FL_I18N.L("KID_SOCIAL_FATHER"),
    t: L("PARENT_EVENTS_BACKYARD_CATCH"),
    d: "Your {mom} wants to play catch in the backyard.",
    c: [
      [L("PARENT_EVENTS_PLAY_CATCH"), { he: 3, h: 4, r: 5 }, "I played catch with my {mom}."],
      [L("KID_EVENTS_SAY_NO_2"), { r: -2 }, "I didn't want to play catch with my {mom}."],
    ],
  },
  {
    a: [4, 12],
    t: L("MILEV_RAIDERS_MOVIE_NIGHT"),
    d: "Your {mom} makes popcorn for a family movie night.",
    c: [
      [L("PARENT_EVENTS_SNUGGLE_UP_AND_WATCH"), { h: 5, r: 4 }, "I had a movie night with my {mom}."],
      [L("PARENT_EVENTS_FIGHT_OVER_THE_MOVIE"), { h: -1, r: -2 }, "I argued with my {mom} about which movie to watch."],
    ],
  },
  {
    a: [3, 10],
    t: L("PARENT_EVENTS_EAT_YOUR_VEGETABLES"),
    d: "Your {mom} insists you eat your vegetables.",
    c: [
      [L("KID_EVENTS_EAT_THEM"), { he: 3, r: 3 }, L("PARENT_EVENTS_I_ATE_MY_VEGETABLES")],
      [L("KID_EVENTS_THROW_A_TANTRUM"), { h: -2, r: -4 }, L("PARENT_EVENTS_I_THREW_A_TANTRUM_OVER")],
    ],
  },
  {
    a: [5, 12],
    t: L("PARENT_EVENTS_LIBRARY_TRIP"),
    d: "Your {mom} wants to take you to the library.",
    c: [
      [L("PARENT_EVENTS_GO_AND_PICK_BOOKS"), { s: 4, r: 3 }, "I went to the library with my {mom}."],
      [L("KID_SOCIAL_REFUSE_TO_GO"), { r: -2 }, L("PARENT_EVENTS_I_DIDN_T_WANT_TO")],
    ],
  },
  {
    a: [4, 10],
    t: L("PARENT_EVENTS_SWIM_LESSON"),
    d: "Your {mom} wants to teach you to swim.",
    c: [
      [
        L("MILEV_RANGERS_JUMP_IN"),
        { he: 4, r: 5 },
        "My {mom} taught me how to swim.",
        0.8,
        { he: -3, r: 2 },
        L("PARENT_EVENTS_I_SWALLOWED_A_LOT_OF"),
      ],
      [L("PARENT_EVENTS_CRY_AT_THE_POOL_EDGE"), { r: -1 }, L("PARENT_EVENTS_I_CRIED_INSTEAD_OF_SWIMMING")],
    ],
  },
  {
    a: [6, 12],
    p: FL_I18N.L("KID_SOCIAL_FATHER"),
    t: FL_I18N.L("PARENT_EVENTS_BIRDHOUSE"),
    d: "Your {mom} wants to build a birdhouse with you.",
    c: [
      [L("PARENT_EVENTS_BUILD_IT_TOGETHER"), { s: 2, h: 4, r: 5 }, "I built a birdhouse with my {mom}."],
      [
        L("PARENT_EVENTS_SWING_THE_HAMMER_WILDLY"),
        { h: 2 },
        L("PARENT_EVENTS_I_SWUNG_THE_HAMMER_AROUND"),
        0.5,
        { he: -5 },
        L("PARENT_EVENTS_I_SMASHED_MY_THUMB_WITH"),
      ],
    ],
  },
  {
    a: [3, 7],
    p: FL_I18N.L("KID_SOCIAL_MOTHER"),
    t: FL_I18N.L("PARENT_EVENTS_LULLABY"),
    d: "Your {mom} wants to sing you a lullaby.",
    c: [
      [L("PARENT_EVENTS_LISTEN_AND_FALL_ASLEEP"), { h: 3, he: 2, r: 3 }, "My {mom} sang me to sleep."],
      [L("KID_SOCIAL_COVER_MY_EARS"), { r: -3 }, "I covered my ears when my {mom} sang."],
    ],
  },
  {
    a: [3, 9],
    t: L("PARENT_EVENTS_GROCERY_RUN"),
    d: "You're at the grocery store with your {mom} and you want candy.",
    c: [
      [L("KID_EVENTS_ASK_NICELY"), { h: 3, r: 1 }, "My {mom} bought me candy because I asked nicely."],
      [L("KID_EVENTS_THROW_A_TANTRUM"), { r: -4 }, L("PARENT_EVENTS_I_THREW_A_TANTRUM_IN")],
    ],
  },
  {
    a: [5, 12],
    t: L("PARENT_EVENTS_GARDEN_DAY"),
    d: "Your {mom} wants help planting the garden.",
    c: [
      [L("PARENT_EVENTS_PLANT_FLOWERS"), { h: 3, he: 2, r: 4 }, "I planted flowers with my {mom}."],
      [L("PARENT_EVENTS_DIG_FOR_WORMS_INSTEAD"), { h: 3 }, "I dug for worms while my {mom} gardened."],
    ],
  },
  {
    a: [7, 12],
    t: L("PARENT_EVENTS_SCIENCE_PROJECT"),
    d: "Your {mom} offers to help with your science fair project.",
    c: [
      [L("PARENT_EVENTS_WORK_ON_IT_TOGETHER"), { s: 5, r: 5 }, "My {mom} and I built a great science project."],
      ["Let {him} do all of it", { s: -1, r: 1 }, "My {mom} did my science project for me."],
    ],
  },
  {
    a: [4, 12],
    t: L("KID_EVENTS_BEACH_DAY"),
    d: "Your {mom} takes you to the beach.",
    c: [
      [L("PARENT_EVENTS_BUILD_SANDCASTLES"), { h: 6, r: 5 }, "I built sandcastles with my {mom}."],
      [L("PARENT_EVENTS_SULK_UNDER_THE_UMBRELLA"), { r: -2 }, L("PARENT_EVENTS_I_SULKED_AT_THE_BEACH")],
    ],
  },
  {
    a: [5, 12],
    t: L("PARENT_EVENTS_BACKYARD_CAMPING"),
    d: "Your {mom} sets up a tent in the backyard for a campout.",
    c: [
      [L("PARENT_EVENTS_CAMP_OUT"), { h: 6, r: 6 }, "I camped in the backyard with my {mom}."],
      [L("PARENT_EVENTS_GET_SCARED_AND_GO_INSIDE"), { h: -1, r: 1 }, L("PARENT_EVENTS_I_GOT_SCARED_AND_WENT")],
    ],
  },
  {
    a: [4, 7],
    t: FL_I18N.L("PARENT_EVENTS_SHOELACES"),
    d: "Your {mom} wants to teach you how to tie your shoes.",
    c: [
      [FL_I18N.L("PARENT_EVENTS_PRACTICE"), { s: 2, r: 3 }, L("PARENT_EVENTS_I_LEARNED_TO_TIE_MY")],
      [L("PARENT_EVENTS_STICK_WITH_VELCRO"), { r: -1 }, L("PARENT_EVENTS_I_REFUSED_TO_LEARN_TO_2")],
    ],
  },
  {
    a: [3, 12],
    t: L("PARENT_EVENTS_PANCAKE_MORNING"),
    d: "Your {mom} is making pancakes for breakfast.",
    c: [
      [L("PARENT_EVENTS_HELP_FLIP_THEM"), { h: 4, r: 4 }, "I helped my {mom} make pancakes."],
      [L("PARENT_EVENTS_EAT_THEM_ALL"), { h: 3, he: -1 }, L("PARENT_EVENTS_I_ATE_A_MOUNTAIN_OF")],
    ],
  },
  {
    a: [4, 12],
    t: L("PARENT_EVENTS_VISIT_GRANDMA"),
    d: "Your {mom} wants to visit your grandparents this weekend.",
    c: [
      [L("PARENT_EVENTS_GO_HAPPILY"), { h: 3, r: 3 }, "I visited my grandparents with my {mom}."],
      [L("PARENT_EVENTS_COMPLAIN_THE_WHOLE_WAY"), { r: -3 }, L("PARENT_EVENTS_I_COMPLAINED_ABOUT_VISITING_MY")],
    ],
  },
  {
    a: [5, 12],
    t: L("PARENT_EVENTS_PAINT_THE_ROOM"),
    d: "Your {mom} lets you choose a new color for your bedroom.",
    c: [
      [L("PARENT_EVENTS_PICK_A_BRIGHT_COLOR"), { h: 4, r: 3 }, "My {mom} painted my room bright green."],
      ["Let {him} choose", { r: 2 }, "My {mom} chose my new room color."],
    ],
  },
  {
    a: [3, 7],
    t: L("PARENT_EVENTS_PUPPET_SHOW"),
    d: "Your {mom} puts on a sock puppet show for you.",
    c: [
      [L("PARENT_EVENTS_LAUGH_ALONG"), { h: 4, r: 4 }, "My {mom} put on a funny puppet show."],
      [L("PARENT_EVENTS_SAY_IT_S_FOR_BABIES"), { r: -4 }, "I told my {mom} puppet shows are for babies."],
    ],
  },
  {
    a: [4, 12],
    t: FL_I18N.L("PARENT_EVENTS_SNOWMAN"),
    d: "It snowed! Your {mom} wants to build a snowman with you.",
    c: [
      [L("KID_EVENTS_BUILD_A_SNOWMAN"), { h: 5, r: 5 }, "I built a snowman with my {mom}."],
      [L("PARENT_EVENTS_SNOWBALL_TO_THE_FACE"), { h: 4, r: -1 }, "I hit my {mom} in the face with a snowball."],
    ],
  },
  {
    a: [6, 12],
    t: L("JOBS_CAR_WASH"),
    d: "Your {mom} asks you to help wash the car.",
    c: [
      [L("PARENT_EVENTS_HELP_OUT"), { r: 4, m: 5 }, L("PARENT_EVENTS_I_HELPED_WASH_THE_CAR")],
      ["Spray {him} with the hose", { h: 4, r: -2 }, "I sprayed my {mom} with the hose."],
    ],
  },
  {
    a: [13, 17],
    t: L("PARENT_EVENTS_REPORT_CARD_TALK"),
    d: "Your {mom} wants to talk about your grades.",
    c: [
      [L("PARENT_EVENTS_LISTEN_AND_PROMISE_TO_IMPROVE"), { s: 3, r: 4 }, "I promised my {mom} I'd work harder in school."],
      [L("FAMILY_EVENTS_ROLL_MY_EYES"), { r: -5 }, "I rolled my eyes at my {mom}'s lecture about grades."],
    ],
  },
  {
    a: [15, 17],
    t: L("PARENT_EVENTS_DRIVING_LESSONS"),
    d: "Your {mom} offers to teach you how to drive.",
    c: [
      [
        L("PARENT_EVENTS_TAKE_THE_WHEEL"),
        { s: 2, h: 4, r: 5 },
        "My {mom} taught me how to drive.",
        0.8,
        { h: -4, r: -2 },
        L("PARENT_EVENTS_I_SCRAPED_THE_CAR_DURING"),
      ],
      [L("FAMILY_EVENTS_WAIT_FOR_DRIVING_SCHOOL"), {}, "I passed on driving lessons with my {mom}."],
    ],
  },
  {
    a: [13, 17],
    t: L("PARENT_EVENTS_MEET_YOUR_FRIENDS"),
    d: "Your {mom} wants to meet your friends.",
    c: [
      [L("PARENT_EVENTS_INVITE_THEM_OVER"), { h: 3, r: 4 }, "My {mom} met my friends."],
      [L("FAMILY_EVENTS_MAKE_AN_EXCUSE"), { r: -2 }, "I made excuses so my {mom} wouldn't meet my friends."],
    ],
  },
  {
    a: [14, 17],
    t: L("PARENT_EVENTS_CAUGHT_SNEAKING_OUT"),
    d: "Your {mom} caught you climbing out of your window at midnight.",
    c: [
      [FL_I18N.L("FIGHT_EVENTS_APOLOGIZE"), { r: 2, h: -2 }, L("PARENT_EVENTS_I_APOLOGIZED_FOR_SNEAKING_OUT")],
      [FL_I18N.L("PARENT_EVENTS_ARGUE"), { r: -6, h: -3 }, "I argued with my {mom} after getting caught sneaking out."],
      [L("PARENT_EVENTS_CLIMB_OUT_ANYWAY"), { h: 4, r: -8 }, L("PARENT_EVENTS_I_SNUCK_OUT_ANYWAY")],
    ],
  },
  {
    a: [13, 17],
    t: L("FAMILY_EVENTS_CONCERT_TOGETHER"),
    d: "Your {mom} bought two tickets to see a band you like.",
    c: [
      ["Go with {him}", { h: 6, r: 6 }, "I went to a concert with my {mom}."],
      [
        L("PARENT_EVENTS_SAY_IT_WOULD_BE_EMBARRASSING"),
        { r: -5 },
        "I told my {mom} it would be embarrassing to go with {him}.",
      ],
    ],
  },
  {
    a: [13, 17],
    t: L("PARENT_EVENTS_NO_PHONE_DINNER"),
    d: "Your {mom} wants a family dinner with no phones.",
    c: [
      [L("PARENT_EVENTS_PUT_THE_PHONE_AWAY"), { h: 2, r: 4 }, L("PARENT_EVENTS_I_PUT_MY_PHONE_AWAY")],
      [
        L("PARENT_EVENTS_TEXT_UNDER_THE_TABLE"),
        { r: -3 },
        L("PARENT_EVENTS_I_TEXTED_UNDER_THE_TABLE"),
        0.5,
        { r: -6 },
        "My {mom} caught me texting at dinner and took my phone.",
      ],
    ],
  },
  {
    a: [13, 15],
    t: L("PARENT_EVENTS_THE_TALK"),
    d: 'Your {mom} sits you down for "the talk".',
    c: [
      [L("PARENT_EVENTS_LISTEN_AWKWARDLY"), { s: 2, r: 3 }, 'My {mom} gave me "the talk". It was so awkward.'],
      [L("PARENT_EVENTS_RUN_OUT_OF_THE_ROOM"), { h: 1, r: -1 }, 'I ran away when my {mom} tried to give me "the talk".'],
    ],
  },
  {
    a: [16, 17],
    t: L("PARENT_EVENTS_COLLEGE_APPLICATIONS"),
    d: "Your {mom} offers to help with your college applications.",
    c: [
      [L("PARENT_EVENTS_WORK_ON_THEM_TOGETHER"), { s: 4, r: 5 }, "My {mom} helped me with college applications."],
      ["Tell {him} to back off", { r: -4 }, "I told my {mom} to stay out of my college applications."],
    ],
  },
  {
    a: [14, 17],
    t: L("FAMILY_EVENTS_SUMMER_JOB"),
    d: "Your {mom} thinks you should get a summer job.",
    c: [
      [L("PARENT_EVENTS_GET_A_JOB"), { m: 800, s: 1, r: 4 }, L("PARENT_EVENTS_I_GOT_A_SUMMER_JOB")],
      [L("PARENT_EVENTS_SLEEP_ALL_SUMMER"), { h: 3, r: -4 }, L("PARENT_EVENTS_I_SLEPT_THROUGH_THE_WHOLE")],
    ],
  },
  {
    a: [13, 17],
    t: L("PARENT_EVENTS_EMBARRASSING_MOMENT"),
    d: "Your {mom} embarrassed you in front of your crush.",
    c: [
      [L("MILEV_GENERAL_LAUGH_IT_OFF"), { h: 1, r: 2 }, "I laughed off my {mom} embarrassing me."],
      [L("PARENT_EVENTS_STORM_OFF"), { h: -3, r: -4 }, "I stormed off after my {mom} embarrassed me."],
    ],
  },
  {
    a: [13, 17],
    t: L("PARENT_EVENTS_PHONE_CONFISCATED"),
    d: "Your {mom} took your phone away for the week.",
    c: [
      [L("MILEV_GENERAL_ACCEPT_IT"), { r: 2, s: 1 }, L("PARENT_EVENTS_I_ACCEPTED_LOSING_MY_PHONE")],
      [
        L("PARENT_EVENTS_SNEAK_IT_BACK"),
        { h: 3 },
        L("PARENT_EVENTS_I_SNUCK_MY_PHONE_BACK"),
        0.5,
        { r: -6 },
        L("PARENT_EVENTS_I_GOT_CAUGHT_SNEAKING_MY"),
      ],
    ],
  },
  {
    a: [13, 17],
    t: L("PARENT_EVENTS_CLOTHES_SHOPPING"),
    d: "Your {mom} wants to take you clothes shopping.",
    c: [
      [L("PARENT_EVENTS_GO_SHOPPING"), { l: 3, h: 3, r: 4 }, "I went clothes shopping with my {mom}."],
      ["Refuse what {he} picks", { r: -2 }, "I hated every outfit my {mom} picked out."],
    ],
  },
  {
    a: [13, 17],
    t: L("PARENT_EVENTS_FAMILY_ROAD_TRIP"),
    d: "Your {mom} is planning a family road trip.",
    c: [
      [L("MILEV_GREENBERETS_GO_ALONG"), { h: 5, r: 5 }, L("PARENT_EVENTS_I_WENT_ON_A_ROAD")],
      [L("PARENT_EVENTS_WEAR_HEADPHONES_THE_WHOLE_TIME"), { h: 2, r: -2 }, L("PARENT_EVENTS_I_WORE_HEADPHONES_THE_WHOLE")],
    ],
  },
  {
    a: [13, 17],
    t: L("PARENT_EVENTS_COOKING_LESSON"),
    d: "Your {mom} wants to teach you to cook a family recipe.",
    c: [
      [L("FAMILY_EVENTS_LEARN_IT"), { s: 3, he: 2, r: 5 }, "My {mom} taught me our family recipe."],
      [L("PARENT_EVENTS_ORDER_PIZZA_INSTEAD"), { r: -2 }, L("PARENT_EVENTS_I_ORDERED_PIZZA_INSTEAD_OF")],
    ],
  },
  {
    a: [13, 17],
    t: L("PARENT_EVENTS_CRUSH_QUESTIONS"),
    d: "Your {mom} keeps asking if you have a crush.",
    c: [
      ["Tell {him} the truth", { r: 5 }, "I told my {mom} about my crush."],
      [L("PARENT_EVENTS_DENY_EVERYTHING"), { r: -1 }, L("PARENT_EVENTS_I_DENIED_HAVING_A_CRUSH")],
    ],
  },
  {
    a: [14, 17],
    t: L("PARENT_EVENTS_VAPE_FOUND"),
    d: "Your {mom} found a vape in your backpack.",
    c: [
      [L("PARENT_EVENTS_ADMIT_IT_AND_APOLOGIZE"), { he: 2, r: 2 }, L("PARENT_EVENTS_I_ADMITTED_TO_VAPING_AND")],
      [
        L("PARENT_EVENTS_SAY_IT_S_A_FRIEND"),
        { r: -3 },
        "I told my {mom} the vape was a friend's.",
        0.4,
        { r: -7 },
        "My {mom} didn't believe the vape was a friend's.",
      ],
    ],
  },
  {
    a: [13, 17],
    p: FL_I18N.L("KID_SOCIAL_FATHER"),
    t: L("PRISON_EVENTS_GAME_DAY"),
    d: "Your {mom} wants to watch the big game together.",
    c: [
      ["Watch with {him}", { h: 4, r: 5 }, "I watched the big game with my {mom}."],
      [L("PARENT_EVENTS_PLAY_VIDEO_GAMES_INSTEAD"), { h: 2, r: -2 }, L("PARENT_EVENTS_I_PLAYED_VIDEO_GAMES_INSTEAD")],
    ],
  },
  {
    a: [14, 17],
    t: FL_I18N.L("PARENT_EVENTS_CURFEW"),
    d: "Your {mom} sets a 10 PM curfew.",
    c: [
      [L("PARENT_EVENTS_AGREE_TO_IT"), { r: 3 }, L("PARENT_EVENTS_I_AGREED_TO_MY_CURFEW")],
      [
        L("PARENT_EVENTS_NEGOTIATE_FOR_MIDNIGHT"),
        { h: 3, r: 1 },
        L("PARENT_EVENTS_I_NEGOTIATED_A_LATER_CURFEW"),
        0.5,
        { r: -3 },
        "My {mom} refused to change my curfew.",
      ],
      [L("MILEV_GENERAL_IGNORE_IT"), { h: 3, r: -6 }, L("PARENT_EVENTS_I_IGNORED_MY_CURFEW")],
    ],
  },
  {
    a: [13, 17],
    t: FL_I18N.L("PARENT_EVENTS_MAKEOVER"),
    d: "Your {mom} offers to pay for a new haircut.",
    c: [
      [L("PARENT_EVENTS_GET_A_TRENDY_CUT"), { l: 5, h: 3, r: 3, cut: 1 }, "My {mom} paid for a trendy new haircut."],
      [L("PARENT_EVENTS_KEEP_MY_HAIR"), {}, L("PARENT_EVENTS_I_KEPT_MY_HAIR_THE")],
    ],
  },
  {
    a: [13, 16],
    t: L("PARENT_EVENTS_TRY_OUT_FOR_A_TEAM"),
    d: "Your {mom} wants you to try out for a sports team.",
    c: [
      [
        L("MILEV_SEALS_TRY_OUT"),
        { he: 4, h: 3, r: 4 },
        L("PARENT_EVENTS_I_DID_GREAT_AT_TRYOUTS"),
        0.6,
        { h: -3, r: 2 },
        L("PARENT_EVENTS_I_DIDN_T_MAKE_THE"),
      ],
      [FL_I18N.L("MILEV_GENERAL_REFUSE"), { r: -2 }, L("PARENT_EVENTS_I_REFUSED_TO_TRY_OUT")],
    ],
  },
  {
    a: [13, 17],
    t: L("PARENT_EVENTS_DIARY_SNOOPING"),
    d: "You caught your {mom} reading your diary.",
    c: [
      [L("PARENT_EVENTS_CALMLY_TALK_ABOUT_PRIVACY"), { r: 2 }, "I talked to my {mom} about respecting my privacy."],
      ["Scream at {him}", { h: -2, r: -6 }, "I screamed at my {mom} for reading my diary."],
    ],
  },
  {
    a: [13, 17],
    t: FL_I18N.L("FAMILY_EVENTS_BABYSITTING"),
    d: "Your {mom} asks you to babysit your little cousin.",
    c: [
      [FL_I18N.L("PARENT_EVENTS_BABYSIT"), { m: 30, r: 4 }, L("PARENT_EVENTS_I_BABYSAT_MY_COUSIN_AND")],
      [FL_I18N.L("MILEV_GENERAL_REFUSE"), { r: -3 }, L("PARENT_EVENTS_I_REFUSED_TO_BABYSIT_MY")],
    ],
  },
  {
    a: [13, 17],
    t: L("PARENT_EVENTS_TEST_PREP"),
    d: "Your {mom} offers to quiz you for a big test.",
    c: [
      [L("KID_SOCIAL_STUDY_TOGETHER"), { s: 5, r: 4 }, "My {mom} helped me study for a big test."],
      [
        L("PARENT_EVENTS_SAY_I_ALREADY_STUDIED"),
        {},
        "I told my {mom} I already studied.",
        0.5,
        { s: -2 },
        L("PARENT_EVENTS_I_BOMBED_THE_TEST_I"),
      ],
    ],
  },
  {
    a: [13, 17],
    t: L("PARENT_EVENTS_FAMILY_HIKE"),
    d: "Your {mom} wants to go on a long hike with you.",
    c: [
      [L("PARENT_EVENTS_GO_HIKING"), { he: 4, h: 3, r: 5 }, "I went hiking with my {mom}."],
      [L("PARENT_EVENTS_COMPLAIN_ABOUT_MY_LEGS"), { r: -2 }, L("PARENT_EVENTS_I_COMPLAINED_THE_WHOLE_HIKE")],
    ],
  },
  {
    a: [13, 17],
    t: L("PARENT_EVENTS_BABY_PHOTO_POST"),
    d: "Your {mom} posted your naked baby photos online.",
    c: [
      ["Ask {him} to delete them", { r: 2 }, "My {mom} deleted my baby photos."],
      [
        "Post an embarrassing photo of {him}",
        { h: 4, r: -3 },
        "I got revenge on my {mom} with an embarrassing photo.",
      ],
    ],
  },
  {
    a: [13, 17],
    t: L("FAMILY_EVENTS_TECH_SUPPORT"),
    d: "Your {mom} can't figure out how to use the new TV remote.",
    c: [
      ["Patiently show {him}", { r: 4 }, "I taught my {mom} how to use the remote."],
      ["Laugh at {him}", { h: 2, r: -3 }, "I laughed at my {mom} for not understanding the remote."],
    ],
  },
  {
    a: [13, 17],
    t: L("PARENT_EVENTS_MUSIC_LESSONS"),
    d: "Your {mom} offers to teach you to play guitar.",
    c: [
      [L("PARENT_EVENTS_LEARN_GUITAR"), { s: 3, h: 3, r: 5 }, "My {mom} taught me some guitar."],
      [L("KID_EVENTS_NOT_INTERESTED"), { r: -1 }, L("PARENT_EVENTS_I_WASN_T_INTERESTED_IN")],
    ],
  },
  {
    a: [14, 17],
    t: FL_I18N.L("PARENT_EVENTS_VOLUNTEERING"),
    d: "Your {mom} wants you to volunteer at the food bank.",
    c: [
      [FL_I18N.L("MILEV_GREENBERETS_VOLUNTEER"), { h: 4, r: 4 }, "I volunteered at the food bank with my {mom}."],
      [L("FAMILY_EVENTS_MAKE_AN_EXCUSE"), { r: -2 }, L("PARENT_EVENTS_I_MADE_AN_EXCUSE_TO")],
    ],
  },
  {
    a: [13, 17],
    t: L("PARENT_EVENTS_MOVIE_MARATHON"),
    d: "Your {mom} wants to binge a whole movie series with you.",
    c: [
      [L("PARENT_EVENTS_BINGE_IT_TOGETHER"), { h: 5, r: 5 }, "I watched a movie marathon with my {mom}."],
      [L("PARENT_EVENTS_FALL_ASLEEP_HALFWAY"), { he: 1, r: 1 }, L("PARENT_EVENTS_I_FELL_ASLEEP_DURING_THE")],
    ],
  },
  {
    a: [13, 17],
    t: FL_I18N.L("KID_SOCIAL_GROUNDED"),
    d: "Your {mom} grounded you for bad grades.",
    c: [
      [L("PARENT_EVENTS_ACCEPT_IT_AND_STUDY"), { s: 3, r: 2 }, L("PARENT_EVENTS_I_SPENT_MY_GROUNDING_STUDYING")],
      [L("PARENT_EVENTS_SLAM_MY_DOOR"), { h: -2, r: -5 }, L("PARENT_EVENTS_I_SLAMMED_MY_DOOR_AFTER")],
    ],
  },
  {
    a: [18, 80],
    t: L("PARENT_EVENTS_PHONE_CALL"),
    d: "Your {mom} calls just to catch up.",
    c: [
      [L("PARENT_EVENTS_CHAT_FOR_AN_HOUR"), { h: 3, r: 5 }, "I had a long phone call with my {mom}."],
      [L("PARENT_EVENTS_LET_IT_GO_TO_VOICEMAIL"), { r: -3 }, "I let my {mom}'s call go to voicemail."],
    ],
  },
  {
    a: [18, 80],
    t: L("PARENT_EVENTS_HOLIDAY_VISIT"),
    d: "Your {mom} asks you to come home for the holidays.",
    c: [
      [L("MILEV_PARARESCUE_GO_HOME"), { h: 5, m: -200, r: 6 }, L("PARENT_EVENTS_I_WENT_HOME_FOR_THE")],
      [L("PARENT_EVENTS_SAY_I_M_TOO_BUSY"), { r: -5 }, "I skipped the holidays with my {mom}."],
    ],
  },
  {
    a: [22, 70],
    t: L("PARENT_EVENTS_MONEY_TROUBLE"),
    d: "Your {mom} is struggling and asks to borrow $1,000.",
    c: [
      ["Lend {him} $1,000", { m: -1e3, h: 2, r: 8 }, "I lent my {mom} $1,000."],
      [L("SPEND_EVENTS_GIVE_200"), { m: -200, r: 3 }, "I gave my {mom} $200."],
      [L("KID_EVENTS_SAY_NO_2"), { r: -6 }, "I refused to lend my {mom} money."],
    ],
  },
  {
    a: [18, 30],
    t: L("PARENT_EVENTS_HELPING_HAND"),
    d: "Your {mom} offers to give you $500 to help you get started.",
    c: [
      [L("PARENT_EVENTS_ACCEPT_GRATEFULLY"), { m: 500, h: 3, r: 4 }, "My {mom} gave me $500."],
      [L("MILEV_GENERAL_POLITELY_DECLINE"), { r: 2 }, "I turned down money from my {mom}."],
    ],
  },
  {
    a: [24, 45],
    t: L("PARENT_EVENTS_WHEN_ARE_YOU_GETTING_MARRIED"),
    d: "Your {mom} keeps asking when you're going to get married.",
    c: [
      [L("MILEV_GENERAL_LAUGH_IT_OFF"), { r: 2 }, "I laughed off my {mom}'s marriage questions."],
      ["Tell {him} to drop it", { r: -4 }, "I told my {mom} to stop asking about marriage."],
    ],
  },
  {
    a: [18, 70],
    t: L("PARENT_EVENTS_MOVING_DAY"),
    d: "Your {mom} needs help moving heavy furniture.",
    c: [
      [L("PARENT_EVENTS_HELP_OUT"), { he: -1, r: 6 }, "I helped my {mom} move furniture."],
      ["Pay movers for {him}", { m: -300, r: 4 }, "I paid movers to help my {mom}."],
      [L("PARENT_EVENTS_SAY_MY_BACK_HURTS"), { r: -3 }, "I made an excuse not to help my {mom} move."],
    ],
  },
  {
    a: [20, 75],
    t: L("PARENT_EVENTS_FAMILY_VACATION"),
    d: "Your {mom} wants to take a trip together.",
    c: [
      [L("PARENT_EVENTS_BOOK_THE_TRIP"), { m: -1200, h: 8, r: 8 }, "I went on vacation with my {mom}."],
      [L("SPEND_EVENTS_MAYBE_NEXT_YEAR"), { r: -2 }, "I put off a trip with my {mom}."],
    ],
  },
  {
    a: [18, 80],
    t: L("PARENT_EVENTS_TECH_HELP"),
    d: "Your {mom} can't figure out {his} new phone.",
    c: [
      ["Set it up for {him}", { r: 5 }, "I set up my {mom}'s new phone."],
      [L("PARENT_EVENTS_SAY_JUST_GOOGLE_IT"), { r: -3 }, "I told my {mom} to google it."],
    ],
  },
  {
    a: [18, 80],
    t: L("PARENT_EVENTS_FAMILY_RECIPE"),
    d: "Your {mom} wants to teach you an old family recipe.",
    c: [
      [L("FAMILY_EVENTS_LEARN_IT"), { s: 2, h: 3, r: 5 }, "My {mom} shared a family recipe with me."],
      [L("PARENT_EVENTS_SAY_I_LL_JUST_ORDER"), { r: -2 }, L("PARENT_EVENTS_I_PASSED_ON_LEARNING_THE")],
    ],
  },
  {
    a: [18, 80],
    t: L("PARENT_EVENTS_DINNER_INVITE"),
    d: "Your {mom} invites you over for dinner.",
    c: [
      [L("PARENT_EVENTS_GO_TO_DINNER"), { h: 4, he: 1, r: 5 }, "I had dinner at my {mom}'s place."],
      [L("PARENT_EVENTS_CANCEL_LAST_MINUTE"), { r: -5 }, "I canceled dinner with my {mom} at the last minute."],
    ],
  },
  {
    a: [22, 45],
    t: L("PARENT_EVENTS_BLIND_DATE"),
    d: "Your {mom} wants to set you up with a friend's kid.",
    c: [
      [
        L("FAMILY_EVENTS_GO_ON_THE_DATE"),
        { h: 3, r: 4 },
        "I went on a blind date my {mom} set up.",
        0.5,
        { h: -3, r: 2 },
        "The blind date my {mom} set up was a disaster.",
      ],
      [FL_I18N.L("MILEV_GENERAL_REFUSE"), { r: -2 }, "I refused my {mom}'s blind date."],
    ],
  },
  {
    a: [18, 80],
    t: L("KID_EVENTS_BIRTHDAY_PARTY"),
    d: "Your {mom} is having a birthday party.",
    c: [
      [L("PARENT_EVENTS_BRING_A_GREAT_GIFT"), { m: -100, h: 3, r: 7 }, "I gave my {mom} a great birthday gift."],
      [L("PARENT_EVENTS_SHOW_UP_EMPTY_HANDED"), { r: -1 }, "I showed up to my {mom}'s birthday empty-handed."],
      [L("PARENT_EVENTS_FORGET_IT_ENTIRELY"), { r: -8 }, "I forgot my {mom}'s birthday."],
    ],
  },
  {
    a: [18, 40],
    t: L("FAMILY_EVENTS_CAREER_ADVICE"),
    d: "Your {mom} has some opinions about your future.",
    c: [
      ["Listen to {his} advice", { s: 2, r: 4 }, "I listened to my {mom}'s career advice."],
      ["Tell {him} it's my life", { r: -4 }, "I told my {mom} to stay out of my career."],
    ],
  },
  {
    a: [18, 70],
    t: L("PARENT_EVENTS_JOB_CRITICISM"),
    d: "Your {mom} criticized your job in front of relatives.",
    c: [
      [L("PARENT_EVENTS_DEFEND_MYSELF_CALMLY"), { h: 1, r: 1 }, L("PARENT_EVENTS_I_CALMLY_DEFENDED_MY_JOB")],
      [L("PARENT_EVENTS_LEAVE_THE_PARTY"), { h: -3, r: -5 }, "I walked out after my {mom} criticized my job."],
    ],
  },
  {
    a: [18, 80],
    t: L("PARENT_EVENTS_SURPRISE_VISIT"),
    d: "Your {mom} wants to come stay at your place for a week.",
    c: [
      ["Welcome {him}", { h: 3, r: 6 }, "My {mom} stayed with me for a week."],
      ["Book {him} a hotel", { m: -500, r: 1 }, "I booked my {mom} a hotel instead."],
      [L("PARENT_EVENTS_SAY_THERE_S_NO_ROOM"), { r: -5 }, "I told my {mom} there wasn't room at my place."],
    ],
  },
  {
    a: [18, 75],
    p: FL_I18N.L("KID_SOCIAL_FATHER"),
    t: L("PARENT_EVENTS_GOLF_DAY"),
    d: "Your {mom} invites you to play golf.",
    c: [
      [L("PARENT_EVENTS_PLAY_A_ROUND"), { he: 2, h: 3, r: 6 }, "I played golf with my {mom}."],
      [L("PARENT_EVENTS_SAY_GOLF_IS_BORING"), { r: -3 }, "I told my {mom} golf is boring."],
    ],
  },
  {
    a: [25, 80],
    t: L("PARENT_EVENTS_DOCTOR_S_APPOINTMENT"),
    d: "Your {mom} asks you to drive {him} to a doctor's appointment.",
    c: [
      ["Drive {him}", { r: 7 }, "I drove my {mom} to the doctor."],
      [L("FAMILY_EVENTS_SEND_A_TAXI"), { m: -40, r: 1 }, "I sent my {mom} a taxi."],
      [L("FAMILY_EVENTS_SAY_I_M_BUSY"), { r: -6 }, "I didn't help my {mom} get to the doctor."],
    ],
  },
  {
    a: [18, 75],
    t: L("PARENT_EVENTS_GARAGE_CLEANUP"),
    d: "Your {mom} wants help clearing out the garage.",
    c: [
      [L("PARENT_EVENTS_HELP_CLEAN"), { he: 1, r: 5 }, "I helped my {mom} clean the garage."],
      [L("PARENT_EVENTS_KEEP_THE_COOL_STUFF_AND"), { h: 3, r: -1 }, L("PARENT_EVENTS_I_TOOK_SOME_OLD_TREASURES")],
    ],
  },
  {
    a: [18, 40],
    t: L("MILEV_GREENBERETS_CARE_PACKAGE"),
    d: "Your {mom} mailed you a care package full of snacks.",
    c: [
      [L("FAMILY_EVENTS_CALL_TO_SAY_THANKS"), { h: 4, r: 5 }, "I thanked my {mom} for a care package."],
      [L("PARENT_EVENTS_EAT_IT_AND_FORGET_TO"), { h: 3, r: -2 }, "I forgot to thank my {mom} for a care package."],
    ],
  },
  {
    a: [18, 80],
    t: L("PARENT_EVENTS_HOME_VIDEOS"),
    d: "Your {mom} wants to watch old home videos of you.",
    c: [
      [L("PARENT_EVENTS_WATCH_THEM_TOGETHER"), { h: 4, r: 6 }, "I watched old home videos with my {mom}."],
      [L("PARENT_EVENTS_CRINGE_AND_LEAVE"), { r: -2 }, L("PARENT_EVENTS_I_COULDN_T_STAND_WATCHING")],
    ],
  },
  {
    a: [18, 80],
    t: L("PARENT_EVENTS_COMMUNITY_EVENT"),
    d: "Your {mom} asks you to join {him} at a community fundraiser.",
    c: [
      ["Go with {him}", { h: 2, r: 5 }, "I went to a fundraiser with my {mom}."],
      [L("MILEV_RAIDERS_DONATE_INSTEAD"), { m: -50, r: 2 }, "I donated instead of going with my {mom}."],
    ],
  },
  {
    a: [18, 80],
    t: L("PARENT_EVENTS_GARDEN_HELP"),
    d: "Your {mom} needs help with {his} garden.",
    c: [
      [L("PARENT_EVENTS_SPEND_THE_DAY_GARDENING"), { he: 2, h: 2, r: 5 }, "I helped my {mom} with {his} garden."],
      ["Hire a gardener for {him}", { m: -150, r: 2 }, "I hired a gardener for my {mom}."],
    ],
  },
  {
    a: [30, 70],
    t: L("PARENT_EVENTS_RETIREMENT_PLANS"),
    d: "Your {mom} wants to talk about {his} retirement plans.",
    c: [
      [L("PARENT_EVENTS_LISTEN_AND_HELP_PLAN"), { s: 2, r: 5 }, "I helped my {mom} plan for retirement."],
      [L("MILEV_DELTA_CHANGE_THE_SUBJECT"), { r: -2 }, "I changed the subject when my {mom} brought up retirement."],
    ],
  },
  {
    a: [18, 70],
    t: L("PARENT_EVENTS_ANNIVERSARY_GIFT"),
    d: "Your {mom} asks for help picking an anniversary gift.",
    c: [
      [L("PARENT_EVENTS_HELP_PICK_SOMETHING"), { h: 2, r: 5 }, "I helped my {mom} pick an anniversary gift."],
      [L("PARENT_EVENTS_SUGGEST_A_GIFT_CARD"), { r: -1 }, "I told my {mom} to just buy a gift card."],
    ],
  },
  {
    a: [18, 80],
    t: L("PARENT_EVENTS_SOCIAL_MEDIA"),
    d: "Your {mom} wants to learn how to use social media.",
    c: [
      ["Teach {him}", { r: 5 }, "I taught my {mom} how to use social media."],
      ["Hope {he} never finds my account", { h: 1, r: -1 }, "I avoided teaching my {mom} social media."],
    ],
  },
  {
    a: [18, 80],
    t: L("PARENT_EVENTS_POLITICAL_DEBATE"),
    d: "Your {mom} starts arguing politics at dinner.",
    c: [
      [L("FAMILY_EVENTS_AGREE_TO_DISAGREE"), { r: 2 }, "I agreed to disagree with my {mom} about politics."],
      [L("PARENT_EVENTS_ARGUE_ALL_NIGHT"), { h: -4, r: -6 }, "I argued politics with my {mom} all night."],
    ],
  },
  {
    a: [18, 60],
    t: L("PARENT_EVENTS_CALL_MORE_OFTEN"),
    d: "Your {mom} says you never call anymore.",
    c: [
      [L("FAMILY_EVENTS_PROMISE_TO_CALL_WEEKLY"), { r: 6 }, "I promised to call my {mom} every week."],
      [L("FAMILY_EVENTS_SAY_I_M_BUSY"), { r: -4 }, "I told my {mom} I'm too busy to call."],
    ],
  },
  {
    a: [25, 80],
    t: L("PARENT_EVENTS_NEW_CAR"),
    d: "Your {mom} asks you to help pick out a new car.",
    c: [
      [L("PARENT_EVENTS_GO_CAR_SHOPPING"), { h: 2, r: 5 }, "I helped my {mom} pick a new car."],
      [L("PARENT_EVENTS_SEND_A_LINK_TO_SOME"), { r: 1 }, "I sent my {mom} some car reviews."],
    ],
  },
  {
    a: [25, 80],
    t: L("FAMILY_EVENTS_FAMILY_HEIRLOOM"),
    d: "Your {mom} wants to give you a family heirloom.",
    c: [
      [
        L("PARENT_EVENTS_ACCEPT_IT_WITH_THANKS"),
        { h: 5, r: 6 },
        "My {mom} showed me our family heirloom and told me its story.",
      ],
      [L("FAMILY_EVENTS_SELL_IT_ONLINE"), { m: 400, r: -8 }, "I sold my {mom}'s heirloom online."],
    ],
  },
  {
    a: [18, 80],
    t: L("PARENT_EVENTS_FAMILY_PHOTO"),
    d: "Your {mom} booked a family photo shoot.",
    c: [
      [L("PARENT_EVENTS_SMILE_FOR_THE_CAMERA"), { h: 3, r: 5 }, "I took family photos with my {mom}."],
      [L("PARENT_EVENTS_MAKE_SILLY_FACES"), { h: 4, r: -1 }, L("PARENT_EVENTS_I_RUINED_THE_FAMILY_PHOTO")],
    ],
  },
];
