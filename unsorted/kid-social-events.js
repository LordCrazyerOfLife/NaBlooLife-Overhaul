/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
const KS = (e, t, a, o, r, i) => ({ a: e, i: t, t: a, d: o, c: r, kid: 1, ...i }),
  KP = (e, t, a, o, r, i = "any", s = 0) => ({ a: e, i: t, t: a, d: o, c: r, par: i, kid: s });
window.KID_SOCIAL_EVENTS = [
  KS(
    [4, 12],
    "1f3e0",
    L("KID_SOCIAL_NEW_NEIGHBOR"),
    "A new family moved in next door. Their {kid}, {first}, waves at you from the yard.",
    [
      [L("KID_SOCIAL_GO_SAY_HI"), { h: 4, f: 62 }, "I met {first}, the new {kid} next door. We're friends now!"],
      [L("KID_SOCIAL_HIDE_BEHIND_THE_CURTAIN"), {}, L("KID_SOCIAL_I_HID_FROM_THE_NEW")],
      [
        L("KID_SOCIAL_THROW_A_WATER_BALLOON"),
        { h: 3, f: 40 },
        "I hit {first} with a water balloon. {He} laughed and we became friends.",
        0.5,
        { h: -2 },
        "I hit {first} with a water balloon and {he} cried.",
      ],
    ],
  ),
  KS([2, 5], "1f3d6-fe0f", L("KID_SOCIAL_SANDBOX_BUDDY"), "{first} offers to share {his} shovel in the sandbox.", [
    [L("KID_SOCIAL_BUILD_A_CASTLE_TOGETHER"), { h: 5, f: 65 }, "I built a sandcastle with {first}. New best friend!"],
    [L("KID_SOCIAL_TAKE_THE_SHOVEL_AND_RUN"), { h: 2 }, "I stole {first}'s shovel."],
    [L("KID_SOCIAL_KICK_SAND"), { h: 1 }, "I kicked sand at {first}."],
  ]),
  KS([2, 5], "1f634", L("KID_SOCIAL_NAP_TIME_WHISPERS"), "{first}, on the next nap mat, keeps whispering jokes to you.", [
    [L("KID_SOCIAL_WHISPER_BACK"), { h: 3, f: 60 }, "I whispered jokes with {first} during nap time."],
    [L("KID_SOCIAL_TELL_THE_TEACHER"), { s: 1 }, "I told on {first} for whispering."],
  ]),
  KS([3, 9], "1f3a0", L("KID_SOCIAL_SWING_SET"), "{first} asks you to push {him} on the swings.", [
    ["Push {him} high", { h: 3, f: 62 }, "I pushed {first} on the swings. We're friends now."],
    [L("KID_SOCIAL_JUMP_OFF_AND_LEAVE"), {}, "I left {first} on the swings."],
  ]),
  KS([6, 12], "1f96a", L("KID_SOCIAL_LUNCH_TABLE"), "The new kid, {first}, is eating lunch all alone.", [
    ["Sit with {him}", { h: 3, f: 65 }, "I sat with the new kid, {first}, at lunch."],
    ["Invite {him} to my table", { h: 4, f: 70 }, "I invited {first} to sit with my friends."],
    ["Ignore {him}", {}, L("KID_SOCIAL_I_IGNORED_THE_NEW_KID")],
  ]),
  KS([7, 12], "1f4d6", L("KID_SOCIAL_SAME_BOOK"), "You and {first} reach for the same library book at the same time.", [
    [L("KID_SOCIAL_READ_IT_TOGETHER"), { s: 2, f: 65 }, "{first} and I read a library book together."],
    ["Let {him} have it", { f: 55 }, "I let {first} take the library book."],
    [L("KID_SOCIAL_GRAB_IT_FIRST"), { s: 1 }, "I snatched the book from {first}."],
  ]),
  KS([6, 12], "26bd", FL_I18N.L("KID_SOCIAL_TEAMMATE"), "{first} on your soccer team passes you the ball and you score!", [
    ["High five {him}", { he: 2, h: 4, f: 60 }, "{first} and I celebrated a goal together."],
    [L("KID_SOCIAL_TAKE_ALL_THE_CREDIT"), { h: 2 }, L("KID_SOCIAL_I_TOOK_ALL_THE_CREDIT")],
  ]),
  KS([7, 13], "1f3d5-fe0f", L("KID_SOCIAL_CAMP_BUNKMATE"), "Your summer camp bunkmate is {first}.", [
    [L("KID_SOCIAL_SHARE_MY_SNACKS"), { h: 3, f: 70 }, "I became best friends with my bunkmate, {first}."],
    [
      "Prank {him}",
      { h: 4, f: 50 },
      "I pranked {first} at camp. We laughed about it all summer.",
      0.6,
      { h: -3 },
      "I pranked {first} and {he} told the counselor.",
    ],
  ]),
  KS(
    [5, 11],
    "1f382",
    L("KID_SOCIAL_PARTY_GUEST"),
    "At a birthday party you meet {first}, who loves the same cartoon as you.",
    [
      [L("KID_SOCIAL_TALK_CARTOONS_ALL_DAY"), { h: 4, f: 68 }, "I met {first} at a party. We love the same cartoon!"],
      [L("KID_SOCIAL_SHOW_OFF_MY_TOYS"), { h: 2, f: 45 }, "I showed off my toys to {first}."],
    ],
  ),
  KS([6, 12], "1f68c", L("KID_SOCIAL_BUS_SEAT"), "{first} asks if {he} can sit next to you on the bus.", [
    [L("KID_SOCIAL_SCOOT_OVER"), { f: 60 }, "I let {first} sit with me on the bus."],
    [L("KID_SOCIAL_PUT_MY_BACKPACK_ON_THE"), {}, "I blocked {first} from sitting with me."],
  ]),
  KS(
    [6, 11],
    "1f34b",
    L("KID_SOCIAL_LEMONADE_RIVAL"),
    "{first} set up a lemonade stand right across the street from yours.",
    [
      [L("KID_SOCIAL_MERGE_OUR_STANDS"), { m: 10, f: 65 }, "{first} and I merged our lemonade stands."],
      [
        L("KID_SOCIAL_START_A_PRICE_WAR"),
        { m: 5 },
        "I won a lemonade price war against {first}.",
        0.5,
        { m: -2, h: -2 },
        "I lost a lemonade price war to {first}.",
      ],
    ],
  ),
  KS([6, 12], "1f439", L("KID_SOCIAL_LOST_HAMSTER"), "{first} is crying because {his} hamster escaped.", [
    [L("KID_SOCIAL_HELP_SEARCH"), { h: 4, f: 70 }, "I helped {first} find {his} lost hamster."],
    [L("KID_SOCIAL_KEEP_PLAYING"), {}, "I kept playing while {first} searched for {his} hamster."],
  ]),
  KS([8, 13], "1f52c", L("KID_SOCIAL_LAB_PARTNER"), "Your new science partner is {first}.", [
    [L("KID_SOCIAL_WORK_HARD_TOGETHER"), { s: 4, f: 60 }, "{first} and I aced our science project."],
    ["Let {him} do everything", { s: 1, f: 40 }, "I let {first} do our whole science project."],
  ]),
  KS([8, 15], "1f3ae", L("KID_SOCIAL_SAME_GAME"), "{first} is playing the same video game as you.", [
    [L("KID_SOCIAL_TRADE_TIPS"), { h: 3, f: 62 }, "{first} and I bonded over a video game."],
    [L("KID_SOCIAL_BRAG_ABOUT_MY_HIGH_SCORE"), { h: 2, f: 45 }, "I bragged to {first} about my high score."],
  ]),
  KS([4, 10], "1f3ca", L("KID_SOCIAL_SCARED_TO_SWIM"), "At swim lessons, {first} is too scared to get in the pool.", [
    ["Encourage {him}", { he: 2, f: 66 }, "I helped {first} get over {his} fear of swimming."],
    ["Splash {him}", { h: 2 }, "I splashed {first} in the pool."],
  ]),
  KS(
    [8, 13],
    "1f48c",
    L("KID_SOCIAL_PEN_PAL"),
    "Your class started a pen pal program. {first} from another school writes to you.",
    [
      [L("MILEV_RANGERS_WRITE_BACK"), { s: 2, f: 60 }, "I started writing letters to my pen pal, {first}."],
      [L("KID_SOCIAL_NEVER_WRITE_BACK"), {}, L("KID_SOCIAL_I_NEVER_WROTE_BACK_TO")],
    ],
  ),
  KS([8, 12], "1f41d", L("KID_SOCIAL_SPELLING_BEE_RIVAL"), "{first} beat you in the spelling bee final.", [
    ["Congratulate {him}", { f: 58 }, "I congratulated {first} on winning the spelling bee."],
    [FL_I18N.L("KID_SOCIAL_SULK"), { h: -3 }, "I sulked after losing the spelling bee to {first}."],
  ]),
  KS(
    [6, 12],
    "1f468-200d-1f469-200d-1f467",
    L("MILEV_RAIDERS_FAMILY_REUNION"),
    "At the family reunion you meet {first}, a distant cousin your age.",
    [
      [
        L("KID_SOCIAL_PLAY_TAG_TOGETHER"),
        { he: 2, h: 4, f: 62 },
        "I met my distant cousin, {first}, at the family reunion.",
      ],
      [L("KID_SOCIAL_STAY_WITH_THE_GROWN_UPS"), {}, L("KID_SOCIAL_I_HUNG_OUT_WITH_THE")],
    ],
  ),
  KS([5, 11], "1f333", L("KID_SOCIAL_STICK_FORT"), "{first} is building a stick fort in the woods.", [
    [L("KID_SOCIAL_HELP_BUILD_IT"), { h: 5, f: 65 }, "{first} and I built a fort in the woods."],
    [L("KID_SOCIAL_KNOCK_IT_DOWN"), { h: 2 }, "I knocked down {first}'s stick fort."],
  ]),
  KS([9, 15], "1f4da", L("KID_SOCIAL_COMIC_SWAP"), "{first} collects the same comics you do.", [
    [L("KID_SOCIAL_SWAP_COMICS"), { h: 3, f: 65 }, "{first} and I started trading comics."],
    [L("KID_SOCIAL_KEEP_MY_COLLECTION_SECRET"), {}, L("KID_SOCIAL_I_KEPT_MY_COMIC_COLLECTION")],
  ]),
  KS([11, 17], "1f6f9", L("KID_SOCIAL_SKATE_PARK"), "{first} just landed an awesome trick at the skate park.", [
    [
      "Ask {him} to teach me",
      { he: 2, h: 4, f: 62 },
      "{first} taught me a skateboard trick.",
      0.7,
      { he: -5, f: 55, hit: 1 },
      "{first} tried to teach me a trick and I wiped out.",
    ],
    ["Heckle {him}", { h: 2 }, "I heckled {first} at the skate park."],
  ]),
  KS([10, 16], "1f941", L("KID_SOCIAL_BAND_CLASS"), "{first} plays drums right next to you in band.", [
    [L("KID_SOCIAL_JAM_TOGETHER_AFTER_CLASS"), { s: 2, h: 3, f: 62 }, "{first} and I jammed after band class."],
    [L("KID_SOCIAL_COMPLAIN_ABOUT_THE_NOISE"), {}, "I complained about {first}'s drumming."],
  ]),
  KS(
    [11, 17],
    "1f3eb",
    L("JOBS_TOUR_GUIDE"),
    "Your teacher asks you to show the new student, {first}, around school.",
    [
      [L("KID_SOCIAL_BE_SUPER_FRIENDLY"), { f: 68 }, "I showed the new student, {first}, around school."],
      [L("KID_SOCIAL_SPEED_RUN_THE_TOUR"), {}, "I gave {first} the world's fastest school tour."],
    ],
  ),
  KS([11, 17], "1f6aa", L("KID_SOCIAL_DETENTION_BUDDY"), "You're stuck in detention with {first}.", [
    [
      L("KID_SOCIAL_PASS_NOTES"),
      { h: 3, f: 60 },
      "{first} and I passed notes in detention.",
      0.7,
      { h: -3 },
      L("KID_SOCIAL_WE_GOT_CAUGHT_PASSING_NOTES"),
    ],
    [L("KID_SOCIAL_DO_MY_HOMEWORK"), { s: 2 }, L("KID_SOCIAL_I_DID_HOMEWORK_IN_DETENTION")],
  ]),
  KS([11, 17], "1f3ad", L("KID_SOCIAL_SCENE_PARTNER"), "{first} is your scene partner in drama club.", [
    [L("KID_SOCIAL_REHEARSE_TOGETHER"), { h: 3, f: 64 }, "{first} and I rehearsed our scene together."],
    [L("KID_SOCIAL_HOG_THE_SPOTLIGHT"), { h: 2, f: 40 }, "I hogged the spotlight from {first}."],
  ]),
  KS([10, 17], "1f3a7", L("KID_SOCIAL_ONLINE_LOBBY"), "A kid from your school, {first}, joins your online game lobby.", [
    ["Add {him} as a friend", { h: 3, f: 58 }, "I added {first} as a friend in a game."],
    ["Trash talk {him}", { h: 2 }, "I trash-talked {first} online."],
  ]),
  KS([11, 17], "1f510", L("KID_SOCIAL_STUCK_LOCKER"), "{first}, whose locker is next to yours, can't get it open.", [
    ["Help {him}", { f: 62 }, "I helped {first} open {his} jammed locker."],
    [FL_I18N.L("KID_SOCIAL_LAUGH"), { h: 1 }, "I laughed at {first}'s jammed locker."],
  ]),
  KS([11, 17], "1f916", L("KID_SOCIAL_ROBOTICS_CLUB"), "{first} invites you to join the robotics club.", [
    [FL_I18N.L("KID_EVENTS_JOIN"), { s: 4, f: 64 }, "I joined the robotics club with {first}."],
    [FL_I18N.L("MILEV_GREENBERETS_PASS"), {}, L("KID_SOCIAL_I_PASSED_ON_ROBOTICS_CLUB")],
  ]),
  KS([8, 15], "265f-fe0f", L("KID_SOCIAL_CHESS_CHALLENGE"), "{first} challenges you to a game of chess.", [
    ["Play {him}", { s: 3, f: 60 }, "I played chess with {first}."],
    [FL_I18N.L("MILEV_GREENBERETS_DECLINE"), {}, "I declined {first}'s chess challenge."],
  ]),
  KS([6, 12], "1f9ad", L("KID_SOCIAL_FIELD_TRIP_BUDDY"), "Your field trip buddy is {first}.", [
    [L("KID_SOCIAL_STICK_TOGETHER"), { f: 62 }, "{first} and I stuck together on the field trip."],
    [
      L("KID_SOCIAL_WANDER_OFF"),
      { h: 3 },
      L("KID_SOCIAL_I_WANDERED_OFF_ON_THE"),
      0.6,
      { h: -5 },
      L("KID_SOCIAL_I_GOT_LOST_ON_THE"),
    ],
  ]),
  KS([7, 15], "1f3a4", L("KID_SOCIAL_TALENT_SHOW_DUET"), "{first} wants to sing a duet with you at the talent show.", [
    [
      L("KID_SOCIAL_SING_TOGETHER"),
      { h: 5, f: 66 },
      "{first} and I rocked the talent show!",
      0.6,
      { h: -4, f: 55 },
      "{first} and I froze on stage at the talent show.",
    ],
    [L("KID_SOCIAL_GO_SOLO"), {}, L("KID_SOCIAL_I_PERFORMED_SOLO_AT_THE")],
  ]),
  KS([5, 10], "1f3c3", L("KID_SOCIAL_RECESS_TAG"), '{first} is "it" in a game of tag at recess.', [
    [L("KID_SOCIAL_RUN_FOR_IT"), { he: 2, f: 55 }, "I played tag with {first} at recess."],
    ["Let {him} tag me", { f: 60 }, "I let {first} tag me."],
  ]),
  KS([4, 11], "1f366", L("KID_SOCIAL_ICE_CREAM_LINE"), "{first} is 50 cents short at the ice cream truck.", [
    ["Lend {him} the money", { m: -1, f: 65 }, "I lent {first} money for ice cream."],
    [L("KID_SOCIAL_CUT_IN_LINE"), { h: 1 }, "I cut in front of {first} in line."],
  ]),
  KS([5, 12], "1f436", L("KID_SOCIAL_PUPPY_IN_THE_PARK"), "{first} is walking an adorable puppy in the park.", [
    [L("KID_SOCIAL_ASK_TO_PET_IT"), { h: 4, f: 62 }, "I met {first} and {his} puppy at the park."],
    [L("MILEV_GREENBERETS_KEEP_WALKING"), {}, L("KID_SOCIAL_I_WALKED_PAST_A_PUPPY")],
  ]),
  KS([5, 12], "1f383", L("KID_SOCIAL_MATCHING_COSTUMES"), "{first} is wearing the exact same Halloween costume as you.", [
    [L("KID_SOCIAL_TEAM_UP_FOR_TRICK_OR"), { h: 5, f: 66 }, "{first} and I went trick-or-treating as twins."],
    [L("KID_SOCIAL_GO_HOME_AND_CHANGE"), {}, L("KID_SOCIAL_I_CHANGED_COSTUMES_TO_AVOID")],
  ]),
  KS([5, 13], "1f6f7", L("KID_SOCIAL_SLED_HILL"), "{first} has a giant sled and offers you a ride.", [
    [
      L("KID_SOCIAL_RIDE_TOGETHER"),
      { h: 5, f: 65 },
      "{first} and I raced down the sled hill.",
      0.8,
      { he: -4, f: 60, hit: 1 },
      "{first} and I crashed the sled into a tree.",
    ],
    [L("KID_SOCIAL_USE_MY_OWN_SLED"), {}, L("KID_SOCIAL_I_SLEDDED_ALONE")],
  ]),
  KS([4, 10], "1f9b7", L("KID_SOCIAL_WAITING_ROOM"), "In the dentist's waiting room, {first} looks really nervous.", [
    ["Comfort {him}", { h: 2, f: 58 }, "I comforted {first} at the dentist."],
    ["Tell {him} it hurts a lot", { h: 2 }, "I scared {first} about the dentist."],
  ]),
  KS(
    [5, 14],
    "1f3e5",
    L("KID_SOCIAL_HOSPITAL_ROOMMATE"),
    "While visiting a relative in the hospital, you meet {first} in the waiting room.",
    [
      [L("KID_SOCIAL_PLAY_CARDS_TOGETHER"), { h: 3, f: 66 }, "I made friends with {first} at the hospital."],
      [L("KID_SOCIAL_WATCH_TV_ALONE"), {}, L("KID_SOCIAL_I_WATCHED_TV_ALONE_IN")],
    ],
  ),
  KS([5, 12], "26ea", L("KID_SOCIAL_YOUTH_GROUP"), "At a community youth group, {first} asks you to be {his} partner.", [
    ["Be {his} partner", { f: 60 }, "I partnered with {first} at youth group."],
    [L("KID_SOCIAL_STAY_WITH_MY_OLD_FRIENDS"), {}, L("KID_SOCIAL_I_STUCK_WITH_MY_USUAL")],
  ]),
  KS([6, 14], "1f94b", L("KID_SOCIAL_SPARRING_PARTNER"), "{first} is your sparring partner in karate.", [
    [
      L("KID_SOCIAL_SPAR_RESPECTFULLY"),
      { he: 3, f: 60 },
      "{first} and I became sparring buddies.",
      0.8,
      { he: -3, f: 55, hit: 1 },
      "{first} accidentally kicked me in karate.",
    ],
    ["Go easy on {him}", { f: 55 }, "I went easy on {first} in sparring."],
  ]),
  KS([5, 13], "1f3a8", L("KID_SOCIAL_PAINT_SPILL"), "{first} accidentally spilled paint all over your drawing.", [
    [L("MILEV_GENERAL_LAUGH_IT_OFF"), { f: 60 }, "{first} ruined my painting, but we laughed about it."],
    ["Spill paint on {his}", { h: 3, f: 40 }, "I spilled paint on {first}'s drawing for revenge."],
  ]),
  KS([7, 13], "1f6b2", L("KID_SOCIAL_BIKE_CRASH"), "{first} fell off {his} bike right in front of you.", [
    ["Help {him} up", { f: 66 }, "I helped {first} after {he} fell off {his} bike."],
    [L("KID_SOCIAL_KEEP_RIDING"), {}, "I rode past {first} after {he} fell."],
  ]),
  KS([4, 12], "1f3f0", L("KID_SOCIAL_SANDCASTLE_CONTEST"), "At the beach, {first} is building an epic sandcastle.", [
    [L("KID_EVENTS_JOIN_IN"), { h: 4, f: 62 }, "{first} and I built a giant sandcastle."],
    [L("KID_SOCIAL_BUILD_A_BIGGER_ONE"), { h: 3 }, "I built a bigger sandcastle than {first}."],
  ]),
  KS([8, 14], "1f9c1", L("KID_SOCIAL_COOKING_CLASS"), "{first} is your partner in a kids' cooking class.", [
    [L("KID_SOCIAL_BAKE_TOGETHER"), { h: 3, f: 64 }, "{first} and I baked cupcakes in cooking class."],
    [L("KID_SOCIAL_EAT_ALL_THE_FROSTING"), { h: 3, he: -1 }, L("KID_SOCIAL_I_ATE_ALL_THE_FROSTING")],
  ]),
  KS(
    [6, 11],
    "1f4da",
    L("KID_SOCIAL_BOOK_FAIR_POSTER"),
    "You and {first} both want the last cool poster at the book fair.",
    [
      [L("KID_SOCIAL_SPLIT_THE_COST_AND_SHARE"), { m: -2, f: 62 }, "{first} and I split the cost of a poster."],
      [L("KID_SOCIAL_GRAB_IT"), { h: 2 }, "I grabbed the last poster before {first}."],
    ],
  ),
  KS([10, 14], "1f5f3-fe0f", L("KID_SOCIAL_CLASS_ELECTION"), "{first} is running for class president.", [
    [
      "Be {his} campaign manager",
      { s: 2, f: 66 },
      "I was {first}'s campaign manager.",
      0.6,
      { s: 2, f: 60 },
      "{first} lost the election, but we had fun.",
    ],
    [
      "Run against {him}",
      { h: 5 },
      "I beat {first} for class president!",
      0.4,
      { h: -4 },
      "I lost the class election to {first}.",
    ],
  ]),
  KS([6, 12], "1f36a", L("KID_EVENTS_LUNCH_TRADE"), "{first} offers a cookie for your chips.", [
    [FL_I18N.L("KID_EVENTS_TRADE"), { h: 2, f: 58 }, "I traded snacks with {first}."],
    [L("KID_SOCIAL_NO_DEAL"), {}, "I turned down {first}'s snack trade."],
  ]),
  KS([7, 12], "1f3e1", L("KID_SOCIAL_TREEHOUSE_CLUB"), "{first} has the coolest treehouse in the neighborhood.", [
    [L("KID_SOCIAL_ASK_TO_JOIN_THE_CLUB"), { h: 4, f: 66 }, "{first} let me into the treehouse club."],
    [L("KID_SOCIAL_BUILD_MY_OWN"), { s: 2 }, L("KID_SOCIAL_I_STARTED_BUILDING_MY_OWN")],
  ]),
  KS([7, 13], "1f6e1-fe0f", L("KID_SOCIAL_STANDING_UP"), "A bully is picking on {first} by the swings.", [
    [
      "Stand up for {him}",
      { f: 72 },
      "I stood up for {first} against a bully.",
      0.6,
      { he: -4, f: 72, hit: 1 },
      "I stood up for {first} and the bully shoved me.",
    ],
    [L("KID_SOCIAL_GET_A_TEACHER"), { f: 60 }, "I got a teacher to help {first}."],
    [L("MILEV_GREENBERETS_WALK_AWAY"), { h: -2 }, "I walked away while {first} got bullied."],
  ]),
  KS([5, 9], "1f6cd-fe0f", L("KID_SOCIAL_LOST_AT_THE_MALL"), "You got lost at the mall and so did {first}.", [
    [L("KID_SOCIAL_STICK_TOGETHER"), { f: 62 }, "{first} and I found our parents together."],
    [FL_I18N.L("KID_EVENTS_CRY"), { h: -3 }, L("KID_SOCIAL_I_CRIED_UNTIL_A_SECURITY")],
  ]),
  KS([6, 12], "1fa84", L("KID_SOCIAL_MAGIC_TRICK"), "{first} shows you a card trick.", [
    [L("KID_SOCIAL_BE_AMAZED"), { h: 3, f: 60 }, "{first} showed me an amazing magic trick."],
    [L("KID_SOCIAL_EXPOSE_THE_TRICK"), { s: 2 }, "I figured out {first}'s magic trick."],
  ]),
  KS(
    [9, 14],
    "1f30b",
    L("KID_SOCIAL_SCIENCE_FAIR_NEIGHBORS"),
    "{first}'s volcano is right next to yours at the science fair.",
    [
      [L("KID_SOCIAL_COMBINE_THEM_INTO_A_MEGA"), { s: 3, h: 4, f: 62 }, "{first} and I built a mega-volcano."],
      [FL_I18N.L("KID_SOCIAL_COMPETE"), { s: 2 }, "I competed against {first} at the science fair."],
    ],
  ),
  KS([10, 16], "1f3c0", L("KID_SOCIAL_TRYOUT_NERVES"), "{first} is nervous about sports tryouts too.", [
    [L("KID_SOCIAL_PRACTICE_TOGETHER"), { he: 3, f: 64 }, "{first} and I practiced for tryouts together."],
    ["Psych {him} out", { h: 2 }, "I psyched out {first} before tryouts."],
  ]),
  KS(
    [8, 14],
    "1f6cf-fe0f",
    L("KID_SOCIAL_SLEEPOVER_INVITE"),
    "A kid from class, {first}, invites you to {his} sleepover.",
    [
      [L("MILEV_RANGERS_GO"), { h: 5, f: 68 }, "I went to {first}'s sleepover."],
      [L("KID_EVENTS_STAY_HOME"), {}, "I skipped {first}'s sleepover."],
    ],
  ),
  KS([6, 14], "1f30a", L("KID_SOCIAL_WATER_PARK_DARE"), "{first} dares you to ride the biggest water slide together.", [
    [L("MILEV_GENERAL_GO_FOR_IT"), { h: 6, f: 62 }, "{first} and I conquered the biggest water slide."],
    [L("KID_SOCIAL_CHICKEN_OUT"), { h: -2 }, L("KID_SOCIAL_I_CHICKENED_OUT_OF_THE")],
  ]),
  KS([7, 14], "1f3b9", L("KID_SOCIAL_PIANO_RECITAL"), "{first} has the same piano teacher as you.", [
    [L("KID_SOCIAL_PRACTICE_A_DUET"), { s: 3, f: 60 }, "{first} and I played a piano duet."],
    [L("KID_SOCIAL_COMPETE_FOR_BEST_RECITAL"), { s: 2 }, "I tried to outplay {first} at our recital."],
  ]),
  KS([5, 11], "1f3b2", L("KID_SOCIAL_RAINY_RECESS"), "Recess is indoors and {first} has a board game.", [
    [L("KID_EVENTS_PLAY_TOGETHER"), { h: 3, f: 60 }, "{first} and I played board games at rainy recess."],
    [L("KID_SOCIAL_READ_INSTEAD"), { s: 2 }, L("KID_SOCIAL_I_READ_DURING_RAINY_RECESS")],
  ]),
  KS([5, 11], "1f981", L("KID_SOCIAL_LION_FACTS"), "At the zoo, {first} knows a ton of facts about lions.", [
    [L("KID_SOCIAL_LISTEN_AND_ASK_QUESTIONS"), { s: 2, f: 58 }, "I learned lion facts from {first}."],
    ["Say {he}'s wrong", {}, "I argued with {first} about lions."],
  ]),
  KS([10, 16], "1f4bb", L("KID_SOCIAL_CODING_CAMP"), "{first} is your partner at coding camp.", [
    [L("KID_SOCIAL_BUILD_A_GAME_TOGETHER"), { s: 4, f: 64 }, "{first} and I built a video game at coding camp."],
    [L("KID_SOCIAL_WORK_ALONE"), { s: 2 }, L("KID_SOCIAL_I_WORKED_ALONE_AT_CODING")],
  ]),
  KS([8, 16], "1f579-fe0f", L("KID_SOCIAL_HIGH_SCORE"), "{first} just beat your high score at the arcade.", [
    ["Challenge {him} to a rematch", { h: 3, f: 60 }, "{first} and I had an arcade rematch."],
    [L("KID_SOCIAL_UNPLUG_THE_MACHINE"), { h: 2 }, L("KID_SOCIAL_I_UNPLUGGED_THE_ARCADE_MACHINE")],
  ]),
  KS([12, 17], "1f5e3-fe0f", L("KID_SOCIAL_DEBATE_PARTNER"), "{first} is your debate team partner.", [
    [L("KID_SOCIAL_PREPARE_TOGETHER"), { s: 4, f: 62 }, "{first} and I prepped for a debate together."],
    ["Argue with {him} instead", { s: 2, f: 40 }, L("KID_SOCIAL_I_ARGUED_WITH_MY_OWN")],
  ]),
  KS([14, 17], "1f6df", L("KID_SOCIAL_LIFEGUARD_TRAINING"), "{first} is your partner in lifeguard training.", [
    [L("KID_SOCIAL_TRAIN_HARD_TOGETHER"), { he: 3, f: 62 }, "{first} and I passed lifeguard training together."],
    [L("KID_SOCIAL_SLACK_OFF"), {}, L("KID_SOCIAL_I_SLACKED_OFF_IN_LIFEGUARD")],
  ]),
  KS([16, 17], "1f483", L("KID_SOCIAL_PROM_GROUP"), "{first} doesn't have a group to go to prom with.", [
    ["Invite {him} to ours", { h: 4, f: 66 }, "I invited {first} to join our prom group."],
    [L("MILEV_RANGERS_SAY_NOTHING"), {}, "I didn't invite {first} to prom."],
  ]),
  KS([15, 17], "1f697", L("MILEV_DELTA_DRIVING_SCHOOL"), "{first} keeps stalling the car in driving school.", [
    [L("KID_SOCIAL_LAUGH_TOGETHER"), { h: 3, f: 60 }, "{first} and I laughed through driving school."],
    ["Tease {him}", { h: 2 }, "I teased {first} about {his} driving."],
  ]),
  KS([13, 17], "1f3b8", L("KID_SOCIAL_CONCERT_CROWD"), "At a concert, {first} loves the same band as you.", [
    [L("KID_SOCIAL_SING_ALONG_TOGETHER"), { h: 5, f: 64 }, "I met {first} at a concert."],
    [L("KID_SOCIAL_STAY_WITH_MY_GROUP"), {}, L("KID_SOCIAL_I_STAYED_WITH_MY_GROUP")],
  ]),
  KP(
    [3, 8],
    "1f9f8",
    FL_I18N.L("KID_SOCIAL_PLAYDATE"),
    "Your {mom} set up a playdate with a coworker's {kid}, {first}.",
    [
      [L("KID_SOCIAL_PLAY_NICELY"), { h: 4, pr: 3, f: 62 }, "My {mom} set up a playdate with {first}. We're friends now!"],
      [L("KID_EVENTS_REFUSE_TO_SHARE"), { pr: -3 }, "I wouldn't share at my playdate with {first}."],
    ],
    "any",
    1,
  ),
  KP(
    [5, 12],
    "1f356",
    L("KID_SOCIAL_BACKYARD_BBQ"),
    "Your {mom}'s friend brought {his_kid} {kid}, {first}, to the BBQ.",
    [
      ["Play catch with {first}", { h: 4, f: 60 }, "I met {first} at a family BBQ."],
      [L("MILEV_GENERAL_STAY_INSIDE"), { pr: -2 }, L("KID_SOCIAL_I_HID_INSIDE_DURING_THE")],
    ],
    "any",
    1,
  ),
  KP(
    [5, 12],
    "1f9fa",
    L("KID_SOCIAL_COMPANY_PICNIC"),
    "At your {mom}'s company picnic you meet {first}, another worker's {kid}.",
    [
      [
        L("KID_SOCIAL_DO_THE_SACK_RACE_TOGETHER"),
        { h: 5, f: 64, pr: 2 },
        "{first} and I won the sack race at the company picnic!",
      ],
      [L("KID_SOCIAL_SIT_WITH_THE_ADULTS"), { pr: 1 }, L("KID_SOCIAL_I_SAT_WITH_THE_ADULTS")],
    ],
    "any",
    1,
  ),
  KP(
    [5, 12],
    "1f9d1-200d-1f3eb",
    L("KID_SOCIAL_TUTOR_MATCH"),
    "Your {mom} found a smart {kid} from your school, {first}, to study with you.",
    [
      [L("KID_SOCIAL_STUDY_TOGETHER"), { s: 4, f: 58, pr: 4 }, "{first} and I started studying together."],
      [FL_I18N.L("MILEV_GENERAL_REFUSE"), { pr: -4 }, "I refused to study with {first}."],
    ],
    "any",
    1,
  ),
  KP([5, 17], "1f4a2", L("KID_SOCIAL_PARENTS_ARGUING"), L("KID_SOCIAL_YOUR_PARENTS_ARE_ARGUING_LOUDLY"), [
    [L("KID_SOCIAL_COVER_MY_EARS"), { h: -4 }, L("KID_SOCIAL_I_COVERED_MY_EARS_WHILE")],
    [L("KID_SOCIAL_TELL_THEM_TO_STOP"), { h: -2, pr: 2 }, L("KID_SOCIAL_I_ASKED_MY_PARENTS_TO")],
    [L("KID_SOCIAL_GO_TO_MY_ROOM"), { h: -2 }, L("KID_SOCIAL_I_WENT_TO_MY_ROOM")],
  ]),
  KP([6, 14], "1f4dd", L("KID_SOCIAL_PARENT_TEACHER_CONFERENCE"), "Your {mom} is meeting with your teacher today.", [
    [
      L("MILEV_GENERAL_HOPE_FOR_THE_BEST"),
      { pr: 5 },
      "My teacher told my {mom} I was doing great.",
      0.5,
      { pr: -6, h: -3 },
      "My teacher told my {mom} I talk too much in class.",
    ],
  ]),
  KP([7, 15], "1f4b5", L("KID_SOCIAL_ALLOWANCE_RAISE"), "You want to ask your {mom} for a bigger allowance.", [
    [
      L("KID_SOCIAL_MAKE_A_PRESENTATION"),
      { m: 5, s: 2, pr: 3 },
      "I pitched my {mom} on a bigger allowance and won!",
      0.6,
      { pr: -1 },
      "My {mom} rejected my allowance proposal.",
    ],
    [
      L("KID_SOCIAL_JUST_BEG"),
      { m: 2 },
      L("KID_SOCIAL_I_BEGGED_FOR_MORE_ALLOWANCE"),
      0.3,
      { pr: -2 },
      L("KID_SOCIAL_BEGGING_FOR_ALLOWANCE_DIDN_T"),
    ],
  ]),
  KP([6, 14], "1f6ab", FL_I18N.L("KID_SOCIAL_GROUNDED"), "Your {mom} grounded you for a week for a messy room.", [
    [L("MILEV_GENERAL_ACCEPT_IT"), { pr: 3 }, L("KID_SOCIAL_I_ACCEPTED_BEING_GROUNDED")],
    [
      L("KID_SOCIAL_SNEAK_OUT_ANYWAY"),
      { h: 4 },
      L("KID_SOCIAL_I_SNUCK_OUT_WHILE_GROUNDED"),
      0.5,
      { pr: -8, h: -3 },
      L("KID_SOCIAL_I_GOT_CAUGHT_SNEAKING_OUT"),
    ],
  ]),
  KP(
    [4, 15],
    "1f602",
    L("KID_SOCIAL_DAD_JOKE"),
    L("KID_SOCIAL_YOUR_DAD_TELLS_HIS_WORST"),
    [
      [L("KID_SOCIAL_LAUGH_ANYWAY"), { pr: 5, h: 2 }, L("KID_SOCIAL_I_LAUGHED_AT_ONE_OF")],
      [L("KID_SOCIAL_GROAN_LOUDLY"), { h: 2 }, L("KID_SOCIAL_I_GROANED_AT_MY_DAD")],
      [L("KID_SOCIAL_TELL_A_WORSE_ONE"), { pr: 6, h: 3 }, L("KID_SOCIAL_I_OUT_DAD_JOKED_MY")],
    ],
    FL_I18N.L("KID_SOCIAL_FATHER"),
  ),
  KP([6, 15], "1f95e", L("KID_SOCIAL_BREAKFAST_IN_BED"), "It's your {mom}'s birthday. You could make breakfast in bed.", [
    [
      L("KID_SOCIAL_MAKE_PANCAKES"),
      { pr: 8 },
      "I made my {mom} breakfast in bed for {his_parent} birthday.",
      0.6,
      { pr: 4, h: -2 },
      "I set off the smoke alarm making my {mom} breakfast. {Mom} loved it anyway.",
    ],
    [L("KID_SOCIAL_JUST_SAY_HAPPY_BIRTHDAY"), { pr: 2 }, "I wished my {mom} a happy birthday."],
  ]),
  KP([4, 14], "1f3b6", L("KID_SOCIAL_CAR_SINGALONG"), "Your {mom} is belting out old songs in the car.", [
    [L("KID_SOCIAL_SING_ALONG"), { h: 4, pr: 5 }, "My {mom} and I had a car singalong."],
    [L("KID_SOCIAL_PUT_ON_HEADPHONES"), { pr: -2 }, "I put on headphones during my {mom}'s singalong."],
  ]),
  KP([6, 14], "1f3f7-fe0f", L("KID_SOCIAL_GARAGE_SALE"), "Your {mom} wants to have a garage sale with your old toys.", [
    [L("KID_SOCIAL_SELL_MY_OLD_TOYS"), { m: 15, pr: 4 }, L("KID_SOCIAL_I_MADE_15_AT_OUR")],
    [L("KID_SOCIAL_REFUSE_TO_GIVE_ANYTHING_UP"), { pr: -2 }, L("KID_SOCIAL_I_REFUSED_TO_SELL_MY")],
  ]),
  KP([9, 16], "1f4ca", L("KID_SOCIAL_BUDGET_LESSON"), "Your {mom} wants to teach you how to make a budget.", [
    [L("KID_SOCIAL_PAY_ATTENTION"), { s: 3, pr: 3 }, "My {mom} taught me how to budget."],
    [L("KID_SOCIAL_ZONE_OUT"), {}, "I zoned out during my {mom}'s budget lesson."],
  ]),
  KP([5, 13], "1f415", L("KID_SOCIAL_PUPPY_REQUEST"), "You really want a puppy. It's time to ask your {mom}.", [
    [
      L("KID_SOCIAL_PROMISE_TO_WALK_IT_EVERY"),
      { h: 8, pr: 2 },
      "My {mom} said yes to a puppy!",
      0.35,
      { h: -4 },
      "My {mom} said no to a puppy.",
    ],
    [
      L("KID_SOCIAL_LEAVE_PUPPY_PICTURES_EVERYWHERE"),
      { h: 6 },
      L("KID_SOCIAL_MY_PUPPY_PICTURE_CAMPAIGN_WORKED"),
      0.25,
      { pr: -2 },
      "My {mom} got annoyed by my puppy pictures.",
    ],
  ]),
  KP(
    [4, 12],
    "1f62a",
    FL_I18N.L("KID_SOCIAL_SNORING"),
    L("KID_SOCIAL_YOUR_DAD_S_SNORING_IS"),
    [
      [L("KID_SOCIAL_RECORD_IT_AND_PLAY_IT"), { h: 4, pr: 3 }, L("KID_SOCIAL_I_PLAYED_MY_DAD_A")],
      [L("KID_SOCIAL_PUT_A_PILLOW_OVER_MY"), { he: -1 }, L("KID_SOCIAL_I_COULDN_T_SLEEP_BECAUSE")],
    ],
    FL_I18N.L("KID_SOCIAL_FATHER"),
  ),
  KP([7, 16], "1f3fa", L("KID_SOCIAL_NEW_HOBBY"), "Your {mom} just took up pottery and wants you to try it.", [
    ["Join {him}", { pr: 6, h: 3, s: 1 }, "I made pottery with my {mom}."],
    [L("KID_SOCIAL_MAKE_FUN_OF_THE_BOWLS"), { pr: -4, h: 2 }, "I made fun of my {mom}'s lopsided bowls."],
  ]),
  KP([8, 17], "1f61e", L("KID_SOCIAL_LOST_JOB"), "Your {mom} just lost {his_parent} job and seems really down.", [
    [
      "Give {him_parent} a hug",
      { pr: 8, h: -3 },
      "I comforted my {mom} after {he_parent} lost {his_parent} job.",
    ],
    [L("KID_SOCIAL_OFFER_MY_SAVINGS"), { m: -10, pr: 10 }, "I offered my savings to my {mom}."],
  ]),
  KP([7, 15], "1f4af", L("KID_SOCIAL_REPORT_CARD_DEAL"), "Your {mom} promises $20 for every A on your report card.", [
    [
      L("KID_SOCIAL_STUDY_LIKE_CRAZY"),
      { s: 5, m: 40, pr: 4 },
      "I earned $40 from my {mom} for good grades.",
      0.6,
      { s: 3 },
      L("KID_SOCIAL_I_STUDIED_HARD_BUT_ONLY"),
    ],
    [L("KID_SOCIAL_ACT_LIKE_IT_S_NO"), {}, "I ignored my {mom}'s report card deal."],
  ]),
  KP([4, 9], "1f648", L("KID_SOCIAL_HIDE_AND_SEEK"), "Your {mom} wants to play hide and seek.", [
    [L("KID_SOCIAL_HIDE_IN_THE_DRYER"), { h: 5, pr: 5 }, "I won hide and seek against my {mom}."],
    [L("KID_SOCIAL_HIDE_BEHIND_THE_CURTAIN"), { h: 3, pr: 4 }, "My {mom} found me instantly behind the curtain."],
  ]),
  KP([5, 15], "1f373", L("KID_SOCIAL_COOKING_DISASTER"), "Your {mom} tried a new recipe. It tastes awful.", [
    [L("KID_SOCIAL_EAT_IT_ANYWAY"), { pr: 6, he: -1 }, "I ate my {mom}'s failed recipe to be nice."],
    [L("KID_SOCIAL_SPIT_IT_OUT"), { pr: -5, h: 2 }, "I spit out my {mom}'s cooking."],
    [L("KID_SOCIAL_SUGGEST_ORDERING_PIZZA"), { pr: 1, h: 3 }, L("KID_SOCIAL_WE_ORDERED_PIZZA_AFTER_A")],
  ]),
  KP(
    [3, 8],
    "26c8-fe0f",
    L("KID_SOCIAL_STORM_COMFORT"),
    "A thunderstorm is booming and your {mom} comes to check on you.",
    [
      ["Snuggle with {him_parent}", { h: 4, pr: 6 }, "My {mom} comforted me during a thunderstorm."],
      [L("KID_SOCIAL_SAY_I_M_NOT_SCARED"), { h: 2 }, "I told my {mom} I wasn't scared of the storm."],
    ],
  ),
  KP(
    [5, 11],
    "1fa81",
    L("KID_SOCIAL_KITE_DAY"),
    L("KID_SOCIAL_YOUR_DAD_WANTS_TO_FLY"),
    [
      [L("KID_SOCIAL_FLY_IT_TOGETHER"), { h: 5, pr: 6 }, L("KID_SOCIAL_I_FLEW_A_KITE_WITH")],
      [L("KID_EVENTS_STAY_HOME"), { pr: -2 }, L("KID_SOCIAL_I_SKIPPED_KITE_FLYING_WITH")],
    ],
    FL_I18N.L("KID_SOCIAL_FATHER"),
  ),
  KP([7, 15], "1f48c", L("KID_SOCIAL_ANNIVERSARY_CARD"), L("KID_SOCIAL_IT_S_YOUR_PARENTS_ANNIVERSARY"), [
    [L("KID_SOCIAL_MAKE_THEM_A_CARD"), { pr: 6 }, L("KID_SOCIAL_I_MADE_MY_PARENTS_AN")],
    [L("KID_SOCIAL_FORGET_ABOUT_IT"), {}, L("KID_SOCIAL_I_FORGOT_MY_PARENTS_ANNIVERSARY")],
  ]),
  KP([5, 12], "1f36c", L("KID_SOCIAL_CANDY_STASH"), "Your {mom} found your secret candy stash.", [
    [FL_I18N.L("KID_EVENTS_CONFESS"), { pr: 2 }, L("KID_SOCIAL_I_CONFESSED_TO_HIDING_CANDY")],
    [
      L("KID_SOCIAL_BLAME_THE_DOG"),
      { h: 2 },
      L("KID_SOCIAL_I_BLAMED_THE_DOG_FOR"),
      0.4,
      { pr: -5 },
      "My {mom} didn't believe the dog hid the candy.",
    ],
  ]),
  KP(
    [10, 15],
    "1f633",
    L("KID_SOCIAL_EMBARRASSING_PICKUP"),
    L("KID_SOCIAL_YOUR_DAD_HONKS_AND_YELLS"),
    [
      [L("KID_SOCIAL_WAVE_BACK"), { pr: 5 }, L("KID_SOCIAL_I_WAVED_BACK_AT_MY")],
      [L("KID_SOCIAL_PRETEND_I_DON_T_KNOW"), { pr: -4, h: 2 }, L("KID_SOCIAL_I_PRETENDED_NOT_TO_KNOW")],
    ],
    FL_I18N.L("KID_SOCIAL_FATHER"),
  ),
  KP([6, 12], "1f4cb", L("KID_SOCIAL_CHORE_CHART"), "Your {mom} made a chore chart with stickers.", [
    [L("KID_SOCIAL_EARN_ALL_THE_STICKERS"), { pr: 5, m: 5 }, L("KID_SOCIAL_I_FILLED_MY_CHORE_CHART")],
    [L("MILEV_GENERAL_IGNORE_IT"), { pr: -3 }, L("KID_SOCIAL_I_IGNORED_MY_CHORE_CHART")],
  ]),
  KP(
    [11, 17],
    "1f483",
    L("KID_SOCIAL_MOM_S_TIKTOK"),
    L("KID_SOCIAL_YOUR_MOM_IS_TRYING_TO"),
    [
      [L("KID_SOCIAL_TEACH_HER"), { pr: 7, h: 4 }, L("KID_SOCIAL_I_TAUGHT_MY_MOM_A")],
      [L("KID_SOCIAL_FILM_IT_SECRETLY"), { h: 5, pr: -3 }, L("KID_SOCIAL_I_SECRETLY_FILMED_MY_MOM")],
    ],
    FL_I18N.L("KID_SOCIAL_MOTHER"),
  ),
  KP(
    [6, 16],
    "1f356",
    L("KID_SOCIAL_GRILL_MASTER"),
    L("KID_SOCIAL_YOUR_DAD_IS_GRILLING_BURGERS"),
    [
      [L("KID_SOCIAL_HELP_FLIP_BURGERS"), { pr: 5, s: 1 }, L("KID_SOCIAL_I_HELPED_MY_DAD_GRILL")],
      [L("KID_SOCIAL_JUST_WAIT_TO_EAT"), {}, L("KID_SOCIAL_I_WAITED_FOR_MY_DAD")],
    ],
    FL_I18N.L("KID_SOCIAL_FATHER"),
  ),
  KP([6, 16], "1f912", L("KID_SOCIAL_SICK_PARENT"), "Your {mom} is sick in bed.", [
    ["Make {him_parent} soup", { pr: 8, s: 1 }, "I made soup for my sick {mom}."],
    [L("KID_SOCIAL_KEEP_THE_HOUSE_QUIET"), { pr: 4 }, "I kept the house quiet so my {mom} could rest."],
  ]),
  KP([4, 14], "1f4f8", L("KID_SOCIAL_FAMILY_PHOTO_DAY"), "Your {mom} booked a family photo shoot.", [
    [L("KID_EVENTS_SMILE_NICELY"), { pr: 4, l: 1 }, L("KID_SOCIAL_I_SMILED_FOR_THE_FAMILY")],
    [L("KID_SOCIAL_MAKE_BUNNY_EARS"), { h: 4, pr: -2 }, L("KID_SOCIAL_I_MADE_BUNNY_EARS_IN")],
  ]),
  KP([3, 7], "1f319", L("KID_SOCIAL_NIGHT_LIGHT"), "You want a night light, but your {mom} says you're too old.", [
    [L("KID_EVENTS_ASK_NICELY"), { h: 3, pr: 2 }, "My {mom} let me keep a night light."],
    [L("KID_EVENTS_THROW_A_TANTRUM"), { pr: -4 }, L("KID_SOCIAL_I_THREW_A_TANTRUM_OVER")],
  ]),
  KP(
    [8, 15],
    "1f579-fe0f",
    L("KID_SOCIAL_RETRO_GAMES"),
    L("KID_SOCIAL_YOUR_DAD_DUG_OUT_HIS"),
    [
      [L("KID_EVENTS_PLAY_TOGETHER"), { pr: 7, h: 5 }, L("KID_SOCIAL_MY_DAD_AND_I_PLAYED")],
      [L("KID_SOCIAL_SAY_IT_S_ANCIENT"), { pr: -3 }, L("KID_SOCIAL_I_CALLED_MY_DAD_S")],
    ],
    FL_I18N.L("KID_SOCIAL_FATHER"),
  ),
  KP([5, 13], "1f955", L("KID_SOCIAL_VEGGIE_GARDEN"), "Your {mom} wants help in the vegetable garden.", [
    [L("KID_SOCIAL_PLANT_CARROTS"), { pr: 5, he: 2 }, "I helped my {mom} plant a vegetable garden."],
    [L("KID_SOCIAL_DIG_FOR_WORMS"), { h: 3 }, L("KID_SOCIAL_I_DUG_FOR_WORMS_INSTEAD")],
  ]),
  KP(
    [6, 14],
    "1f3db-fe0f",
    L("KID_SOCIAL_MUSEUM_TRIP"),
    L("KID_SOCIAL_YOUR_DAD_TAKES_YOU_TO"),
    [
      [L("KID_SOCIAL_LEARN_EVERYTHING"), { s: 4, pr: 5 }, L("KID_SOCIAL_I_LEARNED_ABOUT_DINOSAURS_WITH")],
      [L("KID_SOCIAL_RUN_AROUND_THE_EXHIBITS"), { h: 3 }, L("KID_SOCIAL_I_RAN_WILD_AT_THE")],
    ],
    FL_I18N.L("KID_SOCIAL_FATHER"),
  ),
  KP(
    [4, 9],
    "1f62e-200d-1f4a8",
    L("KID_SOCIAL_LEARNING_TO_WHISTLE"),
    L("KID_SOCIAL_YOUR_DAD_IS_TRYING_TO"),
    [
      [L("KID_SOCIAL_KEEP_PRACTICING"), { pr: 5, h: 3 }, L("KID_SOCIAL_MY_DAD_TAUGHT_ME_HOW")],
      [L("KID_EVENTS_GIVE_UP"), {}, L("KID_SOCIAL_I_GAVE_UP_LEARNING_TO")],
    ],
    FL_I18N.L("KID_SOCIAL_FATHER"),
  ),
  KP(
    [7, 14],
    "26ea",
    L("KID_SOCIAL_CHOIR_VOLUNTEER"),
    L("KID_SOCIAL_YOUR_MOM_VOLUNTEERED_YOU_FOR"),
    [
      [L("KID_EVENTS_GIVE_IT_A_TRY"), { s: 2, pr: 5 }, L("KID_SOCIAL_I_JOINED_THE_COMMUNITY_CHOIR")],
      [L("KID_SOCIAL_REFUSE_TO_GO"), { pr: -4 }, L("KID_SOCIAL_I_REFUSED_TO_JOIN_THE")],
    ],
    FL_I18N.L("KID_SOCIAL_MOTHER"),
  ),
  KP([4, 10], "1f9f8", L("KID_SOCIAL_BROKEN_TOY"), "Your favorite toy broke. Your {mom} offers to fix it.", [
    [L("KID_SOCIAL_HAND_IT_OVER"), { h: 4, pr: 5 }, "My {mom} fixed my favorite toy."],
    [L("KID_SOCIAL_FIX_IT_MYSELF"), { s: 2 }, L("KID_SOCIAL_I_TRIED_TO_FIX_MY")],
  ]),
];
