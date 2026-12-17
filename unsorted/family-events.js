/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
const F = (e, a, r, n, t, o) => ({ r: e, a: a, i: r, t: n, d: t, c: o }),
  KID = [3, 12],
  TEEN = [13, 17],
  ADULT = [18, 90];
(window.FAMILY_EVENTS = [
  F("grandparent", KID, "1f36a", L("FAMILY_EVENTS_COOKIE_DAY"), "Your {rel} {name} wants to bake cookies with you.", [
    [L("KID_SOCIAL_BAKE_TOGETHER"), { h: 5, r: 7 }, "I baked cookies with {rel} {name}."],
    [L("FAMILY_EVENTS_JUST_EAT_THE_DOUGH"), { h: 3, r: 2 }, "I ate cookie dough at {rel} {name}'s house."],
  ]),
  F("grandparent", KID, "1f3a3", L("FAMILY_EVENTS_FISHING_TRIP"), "Your {rel} {name} wants to take you fishing at the lake.", [
    [L("FAMILY_EVENTS_GO_FISHING"), { h: 4, r: 8 }, "I went fishing with {rel} {name}."],
    [L("FAMILY_EVENTS_SAY_IT_S_BORING"), { r: -4 }, "I told {rel} {name} fishing is boring."],
  ]),
  F(
    "grandparent",
    KID,
    "1f4dc",
    L("FAMILY_EVENTS_OLD_STORIES"),
    'Your {rel} {name} starts telling stories about the "good old days."',
    [
      [L("FAMILY_EVENTS_LISTEN_CLOSELY"), { s: 2, r: 7 }, "I listened to {rel} {name}'s stories from long ago."],
      [L("FAMILY_EVENTS_FALL_ASLEEP"), { r: -2 }, "I fell asleep during {rel} {name}'s story."],
    ],
  ),
  F(
    "grandparent",
    KID,
    "1f48c",
    L("FAMILY_EVENTS_BIRTHDAY_CARD"),
    "Your {rel} {name} sent you a birthday card with $20 inside.",
    [
      [L("FAMILY_EVENTS_CALL_TO_SAY_THANKS"), { m: 20, h: 4, r: 6 }, "I thanked {rel} {name} for $20 in my birthday card."],
      [L("FAMILY_EVENTS_JUST_TAKE_THE_MONEY"), { m: 20 }, "I got $20 from {rel} {name}."],
    ],
  ),
  F("grandparent", KID, "1f9f6", L("FAMILY_EVENTS_ITCHY_SWEATER"), "Your {rel} {name} knitted you a very itchy sweater.", [
    [L("FAMILY_EVENTS_WEAR_IT_PROUDLY"), { r: 8, h: -1 }, "I wore the sweater {rel} {name} knitted me."],
    [L("FAMILY_EVENTS_HIDE_IT_IN_THE_CLOSET"), { r: -3 }, "I hid {rel} {name}'s itchy sweater."],
  ]),
  F("grandparent", KID, "1f0cf", L("FAMILY_EVENTS_CARD_GAME"), "Your {rel} {name} wants to teach you a card game.", [
    [L("FAMILY_EVENTS_LEARN_IT"), { s: 2, h: 3, r: 6 }, "{rel} {name} taught me a card game."],
    [L("FAMILY_EVENTS_CHEAT_TO_WIN"), { h: 3, r: -2 }, "I cheated at cards against {rel} {name}."],
  ]),
  F("grandparent", KID, "1f9b7", L("FAMILY_EVENTS_FALSE_TEETH"), "You find your {rel}'s false teeth in a glass of water.", [
    [L("FAMILY_EVENTS_PUT_THEM_BACK"), { r: 2 }, "I found {rel} {name}'s false teeth and left them alone."],
    [L("FAMILY_EVENTS_HIDE_THEM"), { h: 5, r: -5 }, "I hid {rel} {name}'s false teeth."],
  ]),
  F(
    "grandparent",
    KID,
    "1f6cf-fe0f",
    "Sleepover at {Rel}'s",
    "You're sleeping over at {rel} {name}'s house.",
    [
      [L("FAMILY_EVENTS_STAY_UP_WATCHING_OLD_MOVIES"), { h: 5, r: 8 }, "I had a sleepover at {rel} {name}'s house."],
      [L("FAMILY_EVENTS_BEG_TO_GO_HOME"), { r: -4 }, "I begged to go home from {rel} {name}'s house."],
    ],
  ),
  F("grandparent", KID, "1f4f7", L("FAMILY_EVENTS_PHOTO_ALBUM"), "Your {rel} {name} pulls out a dusty photo album.", [
    [L("FAMILY_EVENTS_LOOK_THROUGH_IT_TOGETHER"), { s: 1, r: 6 }, "I looked at old family photos with {rel} {name}."],
    [
      L("FAMILY_EVENTS_MAKE_FUN_OF_THE_OLD"),
      { h: 3, r: -2 },
      "I laughed at the clothes in {rel} {name}'s old photos.",
    ],
  ]),
  F("grandparent", KID, "1fa99", L("FAMILY_EVENTS_COIN_TRICK"), "Your {rel} {name} pulls a coin out from behind your ear.", [
    ["Ask how {he} did it", { h: 4, r: 6 }, "{rel} {name} did a magic coin trick for me."],
    ["Check {his} sleeve", { s: 2, r: 2 }, "I figured out {rel} {name}'s coin trick."],
  ]),
  F("grandparent", KID, "1f33b", L("FAMILY_EVENTS_GARDEN_HELPER"), "Your {rel} {name} needs help in the garden.", [
    [L("FAMILY_EVENTS_HELP_PLANT_FLOWERS"), { he: 2, r: 7 }, "I helped {rel} {name} in the garden."],
    [L("KID_SOCIAL_DIG_FOR_WORMS"), { h: 3 }, "I dug for worms in {rel} {name}'s garden."],
  ]),
  F(
    "grandparent",
    KID,
    "1f970",
    L("FAMILY_EVENTS_CHEEK_PINCH"),
    "Your {rel} {name} pinches your cheeks and says how big you've grown.",
    [
      ["Give {him} a hug", { r: 8 }, "I hugged {rel} {name}."],
      [FL_I18N.L("MILEV_RAIDERS_COMPLAIN"), { h: 1, r: -3 }, "I complained when {rel} {name} pinched my cheeks."],
    ],
  ),
  F(
    "grandparent",
    KID,
    "1f62a",
    L("KID_EVENTS_NAP_TIME"),
    "Your {rel} {name} fell asleep in {his} recliner, snoring loudly.",
    [
      ["Cover {him} with a blanket", { r: 6 }, "I covered {rel} {name} with a blanket while {he} napped."],
      ["Tickle {his} feet", { h: 4, r: -3 }, "I tickled {rel} {name}'s feet while {he} napped."],
    ],
  ),
  F(
    "grandparent",
    KID,
    "1f36d",
    L("FAMILY_EVENTS_SECRET_CANDY"),
    "Your {rel} {name} sneaks you candy behind your parents' backs.",
    [
      [L("KID_EVENTS_KEEP_THE_SECRET"), { h: 5, r: 7, he: -1 }, "{rel} {name} sneaks me candy."],
      [L("FAMILY_EVENTS_TELL_MY_PARENTS"), { r: -5 }, "I told on {rel} {name} for sneaking me candy."],
    ],
  ),
  F("grandparent", KID, "1f9e9", L("FAMILY_EVENTS_BIG_PUZZLE"), "Your {rel} {name} is working on a 1,000-piece puzzle.", [
    [L("FAMILY_EVENTS_HELP_FINISH_IT"), { s: 3, r: 6 }, "I finished a giant puzzle with {rel} {name}."],
    [L("FAMILY_EVENTS_STEAL_THE_LAST_PIECE"), { h: 3, r: -4 }, "I hid the last puzzle piece from {rel} {name}."],
  ]),
  F(
    "grandparent",
    KID,
    "1f697",
    L("FAMILY_EVENTS_OLD_CAR_RIDE"),
    "Your {rel} {name} takes you for a drive in {his} ancient car.",
    [
      [L("FAMILY_EVENTS_ROLL_DOWN_THE_WINDOWS_AND"), { h: 5, r: 7 }, "I went for a drive with {rel} {name}."],
      [L("FAMILY_EVENTS_COMPLAIN_ABOUT_NO_AC"), { r: -3 }, "I complained about {rel} {name}'s old car."],
    ],
  ),
  F(
    "grandparent",
    KID,
    "1f491",
    L("FAMILY_EVENTS_HOW_THEY_MET"),
    "Your {rel} {name} tells you how {he} met your other grandparent.",
    [
      [L("FAMILY_EVENTS_ASK_LOTS_OF_QUESTIONS"), { r: 7, h: 2 }, "{rel} {name} told me how {he} fell in love."],
      [L("FAMILY_EVENTS_SAY_GROSS"), { h: 2 }, 'I said "gross" to {rel} {name}\'s love story.'],
    ],
  ),
  F("grandparent", KID, "1f382", L("FAMILY_EVENTS_GRANDPARENT_S_BIRTHDAY"), "It's your {rel} {name}'s birthday.", [
    ["Make {him} a drawing", { r: 9 }, "I made {rel} {name} a birthday drawing."],
    [L("KID_SOCIAL_FORGET_ABOUT_IT"), { r: -3 }, "I forgot {rel} {name}'s birthday."],
  ]),
  F("grandparent", TEEN, "1f4b5", L("FAMILY_EVENTS_MONEY_ASK"), "You need $50 and your {rel} {name} is a soft touch.", [
    [L("KID_EVENTS_ASK_NICELY"), { m: 50, r: 2 }, "{rel} {name} gave me $50."],
    [L("FAMILY_EVENTS_EARN_IT_DOING_CHORES"), { m: 50, r: 8 }, "I did chores for {rel} {name} and earned $50."],
  ]),
  F(
    "grandparent",
    TEEN,
    "1f6fb",
    L("FAMILY_EVENTS_TRUCK_LESSONS"),
    "Your {rel} {name} offers to teach you to drive in {his} old pickup.",
    [
      [
        L("FAMILY_EVENTS_LEARN_TO_DRIVE"),
        { s: 2, h: 4, r: 8 },
        "{rel} {name} taught me to drive in {his} old truck.",
        0.85,
        { r: 4, h: -3 },
        "I backed {rel} {name}'s truck into the mailbox.",
      ],
      [L("FAMILY_EVENTS_WAIT_FOR_DRIVING_SCHOOL"), {}, "I passed on driving lessons from {rel} {name}."],
    ],
  ),
  F("grandparent", TEEN, "1f4f1", L("FAMILY_EVENTS_TECH_SUPPORT"), "Your {rel} {name} can't figure out {his} new phone.", [
    [L("FAMILY_EVENTS_PATIENTLY_HELP"), { r: 8 }, "I set up {rel} {name}'s new phone."],
    [L("FAMILY_EVENTS_GET_FRUSTRATED"), { r: -4 }, "I lost patience helping {rel} {name} with {his} phone."],
  ]),
  F(
    "grandparent",
    TEEN,
    "1f372",
    L("FAMILY_EVENTS_SECRET_RECIPE"),
    "Your {rel} {name} wants to pass down {his} secret recipe.",
    [
      [L("FAMILY_EVENTS_LEARN_IT"), { s: 2, r: 9 }, "{rel} {name} taught me {his} secret recipe."],
      [L("FAMILY_EVENTS_SAY_I_LL_JUST_ORDER"), { r: -4 }, "I passed on learning {rel} {name}'s recipe."],
    ],
  ),
  F(
    "grandparent",
    TEEN,
    "1f465",
    L("FAMILY_EVENTS_FRIEND_REQUEST"),
    "Your {rel} {name} sent you a friend request on social media.",
    [
      [L("MILEV_GENERAL_ACCEPT_IT"), { r: 6 }, "I accepted {rel} {name}'s friend request."],
      [L("MILEV_GENERAL_IGNORE_IT"), { r: -4 }, "I ignored {rel} {name}'s friend request."],
    ],
  ),
  F(
    "grandparent",
    TEEN,
    "1f498",
    L("FAMILY_EVENTS_DATING_QUESTIONS"),
    "Your {rel} {name} keeps asking if you have a special someone.",
    [
      ["Tell {him} everything", { r: 6 }, "I told {rel} {name} about my crush."],
      [L("MILEV_DELTA_CHANGE_THE_SUBJECT"), {}, "I dodged {rel} {name}'s dating questions."],
    ],
  ),
  F("grandparent", TEEN, "231a", L("FAMILY_EVENTS_OLD_WATCH"), "Your {rel} {name} gives you {his} old pocket watch.", [
    [L("FAMILY_EVENTS_TREASURE_IT"), { h: 5, r: 9 }, "{rel} {name} gave me {his} old pocket watch."],
    [L("FAMILY_EVENTS_SELL_IT_ONLINE"), { m: 150, r: -10 }, "I sold {rel} {name}'s pocket watch."],
  ]),
  F("grandparent", TEEN, "1f3e5", L("FAMILY_EVENTS_HOSPITAL_VISIT"), "Your {rel} {name} is in the hospital for a few days.", [
    ["Visit {him} every day", { r: 12, h: -2 }, "I visited {rel} {name} in the hospital."],
    [L("FAMILY_EVENTS_SEND_A_CARD"), { r: 3 }, "I sent {rel} {name} a get-well card."],
  ]),
  F(
    "grandparent",
    TEEN,
    "1f319",
    L("FAMILY_EVENTS_CURFEW_COVER"),
    "You're staying with your {rel} {name} and want to stay out late.",
    [
      [L("FAMILY_EVENTS_ASK_PERMISSION"), { r: 4 }, "{rel} {name} let me stay out late."],
      [
        L("FAMILY_EVENTS_SNEAK_OUT"),
        { h: 4 },
        "I snuck out from {rel} {name}'s house.",
        0.5,
        { r: -10 },
        "{rel} {name} caught me sneaking out.",
      ],
    ],
  ),
  F("grandparent", TEEN, "1f9d3", L("FAMILY_EVENTS_LIFE_ADVICE"), "Your {rel} {name} offers you some life advice.", [
    [L("FAMILY_EVENTS_WRITE_IT_DOWN"), { s: 3, r: 7 }, "{rel} {name} gave me great life advice."],
    [L("FAMILY_EVENTS_ROLL_MY_EYES"), { r: -4 }, "I rolled my eyes at {rel} {name}'s advice."],
  ]),
  F(
    "grandparent",
    TEEN,
    "1f396-fe0f",
    L("FAMILY_EVENTS_WAR_MEDAL"),
    "Your {rel} {name} shows you a medal {he} earned long ago.",
    [
      [L("FAMILY_EVENTS_ASK_FOR_THE_STORY"), { s: 2, r: 8 }, "{rel} {name} told me how {he} earned {his} medal."],
      [L("FAMILY_EVENTS_ACT_BORED"), { r: -3 }, "I acted bored about {rel} {name}'s medal."],
    ],
  ),
  F(
    "grandparent",
    TEEN,
    "1f4e6",
    FL_I18N.L("FAMILY_EVENTS_DOWNSIZING"),
    "Your {rel} {name} is moving to a smaller place and needs help packing.",
    [
      [L("FAMILY_EVENTS_HELP_PACK"), { he: -1, r: 10 }, "I helped {rel} {name} move."],
      [L("FAMILY_EVENTS_MAKE_AN_EXCUSE"), { r: -6 }, "I made an excuse not to help {rel} {name} move."],
    ],
  ),
  F(
    "grandparent",
    TEEN,
    "1f914",
    L("FAMILY_EVENTS_WRONG_NAME"),
    "Your {rel} {name} keeps calling you by your parent's name.",
    [
      [L("MILEV_GENERAL_LAUGH_IT_OFF"), { r: 5 }, "{rel} {name} kept calling me by my parent's name."],
      ["Correct {him} every time", { r: -2 }, "I kept correcting {rel} {name}."],
    ],
  ),
  F(
    "grandparent",
    TEEN,
    "1f4b8",
    L("FAMILY_EVENTS_GRADUATION_GIFT"),
    'Your {rel} {name} slips you an envelope "for your future."',
    [
      ["Thank {him} with a hug", { m: 100, r: 8 }, "{rel} {name} gave me $100 for my future."],
      [L("FAMILY_EVENTS_ASK_IF_THERE_S_MORE"), { m: 100, r: -5 }, "I asked {rel} {name} for more money."],
    ],
  ),
  F("grandparent", TEEN, "1f3b5", L("FAMILY_EVENTS_OLD_MUSIC"), "Your {rel} {name} plays you {his} favorite old records.", [
    [L("FAMILY_EVENTS_DANCE_TOGETHER"), { h: 5, r: 8 }, "I danced to old records with {rel} {name}."],
    [L("FAMILY_EVENTS_PUT_MY_EARBUDS_IN"), { r: -4 }, "I ignored {rel} {name}'s old records."],
  ]),
  F(
    "grandparent",
    TEEN,
    "26ea",
    L("FAMILY_EVENTS_SUNDAY_SERVICE"),
    "Your {rel} {name} asks you to come to church with {him}.",
    [
      ["Go with {him}", { r: 7 }, "I went to church with {rel} {name}."],
      [L("FAMILY_EVENTS_SLEEP_IN"), { r: -3 }, "I skipped church with {rel} {name}."],
    ],
  ),
  F("grandparent", ADULT, "1f4dc", L("FAMILY_EVENTS_THE_WILL"), "Your {rel} {name} wants to talk about {his} will.", [
    [L("FAMILY_EVENTS_LISTEN_RESPECTFULLY"), { r: 8 }, "{rel} {name} talked to me about {his} will."],
    [L("FAMILY_EVENTS_ASK_WHAT_I_M_GETTING"), { r: -12 }, "I asked {rel} {name} what I was inheriting."],
  ]),
  F(
    "grandparent",
    ADULT,
    "1f3e1",
    L("FAMILY_EVENTS_NURSING_HOME"),
    "Your {rel} {name} moved into a nursing home and feels lonely.",
    [
      [L("FAMILY_EVENTS_VISIT_EVERY_WEEK"), { r: 12, h: 2 }, "I visited {rel} {name} at the nursing home."],
      [L("FAMILY_EVENTS_CALL_WHEN_I_CAN"), { r: 3 }, "I called {rel} {name} at the nursing home."],
    ],
  ),
  F("grandparent", ADULT, "1f4de", L("FAMILY_EVENTS_CALL_MORE"), "Your {rel} {name} says you never call anymore.", [
    [L("FAMILY_EVENTS_PROMISE_TO_CALL_WEEKLY"), { r: 9 }, "I promised to call {rel} {name} every week."],
    [L("FAMILY_EVENTS_SAY_I_M_BUSY"), { r: -6 }, "I told {rel} {name} I'm too busy to call."],
  ]),
  F("grandparent", ADULT, "1f9fe", FL_I18N.L("FAMILY_EVENTS_BILLS"), "Your {rel} {name} is struggling to pay {his} medical bills.", [
    [L("FAMILY_EVENTS_HELP_PAY_500"), { m: -500, r: 14 }, "I helped {rel} {name} pay {his} medical bills."],
    ["Help {him} find assistance", { s: 2, r: 7 }, "I helped {rel} {name} find financial assistance."],
  ]),
  F(
    "grandparent",
    ADULT,
    "1f492",
    L("FAMILY_EVENTS_50TH_ANNIVERSARY"),
    L("FAMILY_EVENTS_YOUR_GRANDPARENTS_ARE_CELEBRATING_50"),
    [
      [L("FAMILY_EVENTS_THROW_THEM_A_PARTY"), { m: -200, h: 5, r: 12 }, L("FAMILY_EVENTS_I_THREW_MY_GRANDPARENTS_A")],
      [L("FAMILY_EVENTS_SEND_FLOWERS"), { m: -40, r: 5 }, L("FAMILY_EVENTS_I_SENT_FLOWERS_FOR_MY")],
    ],
  ),
  F(
    "grandparent",
    ADULT,
    "1f476",
    "Great-Grandkids",
    "Your {rel} {name} keeps asking when {he}'ll get great-grandchildren.",
    [
      [L("MILEV_GENERAL_LAUGH_IT_OFF"), { r: 4 }, "{rel} {name} asked about great-grandkids again."],
      ["Tell {him} to stop asking", { r: -6 }, "I told {rel} {name} to stop asking about babies."],
    ],
  ),
  F("grandparent", ADULT, "1f4bb", L("FAMILY_EVENTS_VIDEO_CALL"), "Your {rel} {name} wants to learn to video call.", [
    ["Teach {him}", { r: 9 }, "I taught {rel} {name} to video call."],
    [L("FAMILY_EVENTS_SAY_JUST_USE_THE_PHONE"), { r: -3 }, "I didn't teach {rel} {name} to video call."],
  ]),
  F(
    "grandparent",
    ADULT,
    "1fa7a",
    L("FAMILY_EVENTS_DOCTOR_RIDE"),
    "Your {rel} {name} needs a ride to a doctor's appointment.",
    [
      ["Drive {him}", { r: 10 }, "I drove {rel} {name} to the doctor."],
      [L("FAMILY_EVENTS_SEND_A_TAXI"), { m: -30, r: 2 }, "I sent {rel} {name} a taxi."],
    ],
  ),
  F(
    "grandparent",
    ADULT,
    "1f56f-fe0f",
    L("FAMILY_EVENTS_FINAL_WISHES"),
    "Your {rel} {name} shares {his} final wishes with you.",
    [
      [L("FAMILY_EVENTS_PROMISE_TO_HONOR_THEM"), { r: 12, h: -3 }, "{rel} {name} shared {his} final wishes with me."],
      [L("MILEV_DELTA_CHANGE_THE_SUBJECT"), { r: -2 }, "I couldn't talk about {rel} {name}'s final wishes."],
    ],
  ),
  F(
    "grandparent",
    ADULT,
    "1f5bc-fe0f",
    L("FAMILY_EVENTS_DIGITIZE_PHOTOS"),
    "Your {rel} {name} has boxes of old photos fading away.",
    [
      [L("FAMILY_EVENTS_SCAN_THEM_ALL"), { r: 10, s: 1 }, "I digitized {rel} {name}'s old photos."],
      [L("FAMILY_EVENTS_MAYBE_SOMEDAY"), {}, "I put off scanning {rel} {name}'s photos."],
    ],
  ),
  F(
    "grandparent",
    ADULT,
    "1f48e",
    L("FAMILY_EVENTS_FAMILY_HEIRLOOM"),
    "Your {rel} {name} wants to give you a family heirloom ring.",
    [
      [L("FAMILY_EVENTS_ACCEPT_WITH_GRATITUDE"), { h: 5, r: 10 }, "{rel} {name} gave me a family heirloom."],
      [L("FAMILY_EVENTS_PAWN_IT_LATER"), { m: 600, r: -15 }, "I pawned {rel} {name}'s heirloom ring."],
    ],
  ),
  F(
    "grandparent",
    ADULT,
    "2708-fe0f",
    L("FAMILY_EVENTS_BUCKET_LIST_TRIP"),
    "Your {rel} {name} has always wanted to see the ocean one more time.",
    [
      ["Take {him} ($600)", { m: -600, h: 7, r: 15 }, "I took {rel} {name} to see the ocean."],
      ["Send {him} a postcard", { r: 2 }, "I sent {rel} {name} an ocean postcard."],
    ],
  ),
  F("grandparent", ADULT, "1f3e0", L("FAMILY_EVENTS_MOVE_IN"), "Your {rel} {name} can't live alone anymore.", [
    ["Let {him} move in with me", { r: 15, h: -3 }, "{rel} {name} moved in with me."],
    ["Find {him} a care home", { m: -300, r: 4 }, "I found {rel} {name} a care home."],
  ]),
  F(
    "grandparent",
    ADULT,
    "1f382",
    L("FAMILY_EVENTS_BIG_BIRTHDAY"),
    "Your {rel} {name} is turning a very big number this year.",
    [
      [L("FAMILY_EVENTS_ORGANIZE_A_FAMILY_PARTY"), { m: -150, h: 5, r: 12 }, "I threw {rel} {name} a huge birthday party."],
      [L("FAMILY_EVENTS_SEND_A_CARD"), { r: 3 }, "I sent {rel} {name} a birthday card."],
    ],
  ),
  F("grandparent", ADULT, "1fa7c", L("FAMILY_EVENTS_A_BAD_FALL"), "Your {rel} {name} fell and broke {his} hip.", [
    [L("FAMILY_EVENTS_RUSH_TO_THE_HOSPITAL"), { r: 12, h: -3 }, "I rushed to the hospital when {rel} {name} fell."],
    [L("FAMILY_EVENTS_CALL_TO_CHECK_IN"), { r: 3 }, "I called to check on {rel} {name} after {his} fall."],
  ]),
  F("sibling", KID, "1f4fa", L("FAMILY_EVENTS_REMOTE_WAR"), "Your {rel} {name} grabbed the TV remote.", [
    [
      L("KID_EVENTS_WRESTLE_FOR_IT"),
      { h: 3, r: -3 },
      "I wrestled my {rel} {name} for the remote.",
      0.6,
      { he: -3, r: -5, hit: 1 },
      "My {rel} {name} won our fight over the remote.",
    ],
    [L("FAMILY_EVENTS_SHARE_AND_WATCH_TOGETHER"), { r: 6 }, "I watched TV with my {rel} {name}."],
  ]),
  F("sibling", KID, "1f9f8", L("KID_SOCIAL_BROKEN_TOY"), "Your {rel} {name} broke your favorite toy.", [
    ["Forgive {him}", { r: 6 }, "I forgave my {rel} {name} for breaking my toy."],
    ["Break one of {his}", { h: 2, r: -10 }, "I broke my {rel} {name}'s toy for revenge."],
    [L("KID_EVENTS_TELL_MOM"), { r: -4 }, "I told on my {rel} {name}."],
  ]),
  F(
    "sibling",
    KID,
    "1f4e2",
    FL_I18N.L("FAMILY_EVENTS_TATTLETALE"),
    "Your {rel} {name} told your parents you ate candy before dinner.",
    [
      [L("FAMILY_EVENTS_SHRUG_IT_OFF"), { r: 2 }, "My {rel} {name} tattled on me."],
      ["Tattle on {him} back", { h: 2, r: -6 }, "I tattled on my {rel} {name} for revenge."],
    ],
  ),
  F("sibling", KID, "1f6cf-fe0f", L("FAMILY_EVENTS_PILLOW_FIGHT"), "Your {rel} {name} hits you with a pillow.", [
    [L("KID_EVENTS_FIGHT_BACK"), { h: 6, r: 6 }, "I had an epic pillow fight with my {rel} {name}."],
    [L("FAMILY_EVENTS_GO_TELL_DAD"), { r: -3 }, L("FAMILY_EVENTS_I_TOLD_DAD_ABOUT_THE")],
  ]),
  F("sibling", KID, "1f3e0", L("FAMILY_EVENTS_SHARING_A_ROOM"), "You have to share a bedroom with your {rel} {name}.", [
    [L("FAMILY_EVENTS_MAKE_IT_FUN"), { h: 4, r: 8 }, "My {rel} {name} and I made a fort in our shared room."],
    [L("FAMILY_EVENTS_DRAW_A_LINE_DOWN_THE"), { h: 2, r: -4 }, "I divided the room with my {rel} {name}."],
  ]),
  F("sibling", KID, "1f3fa", L("FAMILY_EVENTS_BROKEN_VASE"), "You broke mom's vase, and your {rel} {name} saw.", [
    [FL_I18N.L("KID_EVENTS_CONFESS"), { r: 4 }, L("FAMILY_EVENTS_I_CONFESSED_TO_BREAKING_THE")],
    ["Blame {him}", { h: 2, r: -12 }, "I blamed my {rel} {name} for the broken vase."],
  ]),
  F("sibling", KID, "1f3f0", L("FAMILY_EVENTS_BLANKET_FORT"), "Your {rel} {name} wants to build a blanket fort.", [
    [L("KID_EVENTS_BUILD_THE_BEST_FORT_EVER"), { h: 6, r: 8 }, "I built a blanket fort with my {rel} {name}."],
    [L("FAMILY_EVENTS_SAY_I_M_TOO_OLD"), { r: -4 }, "I didn't want to build a fort with my {rel} {name}."],
  ]),
  F("sibling", KID, "1f46f", FL_I18N.L("FAMILY_EVENTS_COPYCAT"), "Your {rel} {name} keeps copying everything you say.", [
    ["Copy {him} back", { h: 3, r: 2 }, "My {rel} {name} and I had a copycat war."],
    [FL_I18N.L("FAMILY_EVENTS_SCREAM"), { h: -2, r: -4 }, "I screamed at my {rel} {name} for copying me."],
  ]),
  F("sibling", KID, "1f697", L("FAMILY_EVENTS_BACKSEAT_POKING"), "Your {rel} {name} keeps poking you in the back seat.", [
    [L("FAMILY_EVENTS_POKE_BACK"), { h: 3, r: -2 }, "I had a poking war with my {rel} {name} in the car."],
    ["Tell {him} to stop", { r: -1 }, "I told my {rel} {name} to stop poking me."],
  ]),
  F("sibling", KID, "1f6b2", L("FAMILY_EVENTS_BIKE_TEACHER"), "Your {rel} {name} is learning to ride a bike.", [
    ["Help {him} learn", { r: 9 }, "I helped my {rel} {name} learn to ride a bike."],
    ["Laugh when {he} falls", { h: 2, r: -8 }, "I laughed when my {rel} {name} fell off {his} bike."],
  ]),
  F("sibling", KID, "1f6e1-fe0f", FL_I18N.L("FAMILY_EVENTS_PROTECTOR"), "A kid at school is picking on your {rel} {name}.", [
    [
      "Stand up for {him}",
      { r: 14 },
      "I stood up for my {rel} {name} at school.",
      0.7,
      { he: -4, r: 14, hit: 1 },
      "I got shoved defending my {rel} {name}.",
    ],
    [L("KID_EVENTS_TELL_A_TEACHER"), { r: 6 }, "I told a teacher someone was picking on my {rel} {name}."],
  ]),
  F("sibling", KID, "1f370", L("FAMILY_EVENTS_STOLEN_DESSERT"), "Your {rel} {name} ate your slice of cake.", [
    [L("MILEV_GENERAL_LET_IT_GO"), { r: 3 }, "My {rel} {name} ate my cake. I let it go."],
    ["Eat {his} dessert tomorrow", { h: 3, r: -4 }, "I got cake revenge on my {rel} {name}."],
  ]),
  F("sibling", KID, "1f3b2", L("FAMILY_EVENTS_BOARD_GAME"), "Your {rel} {name} wants to play a board game.", [
    [FL_I18N.L("KID_EVENTS_PLAY"), { h: 4, r: 6 }, "I played a board game with my {rel} {name}."],
    [
      L("FAMILY_EVENTS_FLIP_THE_BOARD_WHEN_LOSING"),
      { h: 2, r: -7 },
      "I flipped the board while playing with my {rel} {name}.",
    ],
  ]),
  F(
    "sibling",
    KID,
    "1f47b",
    L("FAMILY_EVENTS_IMAGINARY_FRIEND"),
    "Your {rel} {name} introduces you to {his} imaginary friend.",
    [
      [L("MILEV_RANGERS_PLAY_ALONG"), { h: 3, r: 7 }, "I met my {rel} {name}'s imaginary friend."],
      [L("FAMILY_EVENTS_SAY_IT_ISN_T_REAL"), { r: -5 }, "I told my {rel} {name} {his} imaginary friend isn't real."],
    ],
  ),
  F("sibling", KID, "1f921", FL_I18N.L("KID_EVENTS_PRANK"), "Your {rel} {name} is asleep. You have a marker.", [
    [L("FAMILY_EVENTS_DRAW_A_MUSTACHE"), { h: 6, r: -4 }, "I drew a mustache on my sleeping {rel} {name}."],
    ["Let {him} sleep", { r: 2 }, "I didn't prank my {rel} {name}."],
  ]),
  F("sibling", KID, "1f476", FL_I18N.L("FAMILY_EVENTS_BABYSITTING"), "Mom asks you to watch your {rel} {name} for an hour.", [
    [L("KID_EVENTS_PLAY_TOGETHER"), { r: 8, s: 1 }, "I babysat my {rel} {name}."],
    ["Ignore {him}", { r: -5 }, "I ignored my {rel} {name} while babysitting."],
  ]),
  F("sibling", KID, "1f93c", L("FAMILY_EVENTS_WRESTLING_MATCH"), "Your {rel} {name} challenges you to a wrestling match.", [
    [
      FL_I18N.L("FAMILY_EVENTS_WRESTLE"),
      { h: 4, r: 5 },
      "I won a wrestling match against my {rel} {name}.",
      0.5,
      { he: -3, r: 4, hit: 1 },
      "My {rel} {name} pinned me.",
    ],
    [FL_I18N.L("MILEV_GENERAL_REFUSE"), {}, "I refused to wrestle my {rel} {name}."],
  ]),
  F("sibling", KID, "1f381", L("FAMILY_EVENTS_GIFT_FOR_SIBLING"), "It's your {rel} {name}'s birthday.", [
    ["Make {him} a card", { r: 8 }, "I made my {rel} {name} a birthday card."],
    [FL_I18N.L("FAMILY_EVENTS_FORGET"), { r: -5 }, "I forgot my {rel} {name}'s birthday."],
  ]),
  F(
    "sibling",
    TEEN,
    "1f455",
    L("FAMILY_EVENTS_BORROWED_CLOTHES"),
    'Your {rel} {name} "borrowed" your favorite hoodie without asking.',
    [
      [L("FAMILY_EVENTS_ASK_FOR_IT_BACK_NICELY"), { r: 2 }, "I asked my {rel} {name} to return my hoodie."],
      ["Raid {his} closet", { h: 3, r: -6 }, "I raided my {rel} {name}'s closet for revenge."],
    ],
  ),
  F("sibling", TEEN, "1f319", L("FAMILY_EVENTS_COVER_STORY"), "Your {rel} {name} snuck out and asks you to cover for {him}.", [
    [
      "Cover for {him}",
      { r: 12 },
      "I covered for my {rel} {name} when {he} snuck out.",
      0.7,
      { r: 6, h: -4 },
      "We both got grounded after I covered for my {rel} {name}.",
    ],
    [L("FAMILY_EVENTS_TELL_MOM_AND_DAD"), { r: -14 }, "I told on my {rel} {name} for sneaking out."],
  ]),
  F("sibling", TEEN, "1f4d4", L("FAMILY_EVENTS_DIARY_SNOOP"), "You caught your {rel} {name} reading your diary.", [
    [L("FAMILY_EVENTS_CALMLY_TALK_ABOUT_IT"), { r: 2 }, "I talked to my {rel} {name} about reading my diary."],
    ["Scream at {him}", { h: -2, r: -10 }, "I screamed at my {rel} {name} for reading my diary."],
  ]),
  F("sibling", TEEN, "1f498", L("FAMILY_EVENTS_CRUSH_ON_MY_FRIEND"), "Your {rel} {name} has a crush on your best friend.", [
    ["Help {him} out", { r: 10 }, "I helped my {rel} {name} with {his} crush."],
    ["Tease {him} relentlessly", { h: 4, r: -6 }, "I teased my {rel} {name} about {his} crush."],
  ]),
  F("sibling", TEEN, "1f697", L("FAMILY_EVENTS_CAR_SHARING"), "You and your {rel} {name} have to share one car.", [
    [L("FAMILY_EVENTS_MAKE_A_SCHEDULE"), { r: 5, s: 1 }, "My {rel} {name} and I worked out a car schedule."],
    [L("FAMILY_EVENTS_TAKE_IT_WITHOUT_ASKING"), { h: 3, r: -8 }, "I took the car without asking my {rel} {name}."],
  ]),
  F(
    "sibling",
    TEEN,
    "1f3eb",
    L("FAMILY_EVENTS_IN_TROUBLE_AT_SCHOOL"),
    "Your {rel} {name} got suspended and is scared to tell your parents.",
    [
      ["Help {him} tell them", { r: 10 }, "I helped my {rel} {name} confess a suspension."],
      [L("FAMILY_EVENTS_TELL_THEM_FIRST"), { r: -12 }, "I told my parents about my {rel} {name}'s suspension."],
    ],
  ),
  F("sibling", TEEN, "1f914", L("FAMILY_EVENTS_ADVICE_NEEDED"), "Your {rel} {name} comes to you for advice.", [
    [L("FAMILY_EVENTS_GIVE_REAL_ADVICE"), { s: 2, r: 9 }, "I gave my {rel} {name} good advice."],
    ["Tell {him} to figure it out", { r: -5 }, "I brushed off my {rel} {name}."],
  ]),
  F("sibling", TEEN, "1f3ae", L("FAMILY_EVENTS_GAME_NIGHT"), "Your {rel} {name} challenges you to a video game marathon.", [
    [L("FAMILY_EVENTS_PLAY_ALL_NIGHT"), { h: 5, r: 8, he: -1 }, "I played video games all night with my {rel} {name}."],
    [L("FAMILY_EVENTS_GO_TO_BED"), { he: 1 }, L("FAMILY_EVENTS_I_WENT_TO_BED_INSTEAD")],
  ]),
  F(
    "sibling",
    TEEN,
    "1f389",
    L("FAMILY_EVENTS_HOUSE_PARTY"),
    "Your {rel} {name} is throwing a party while your parents are away.",
    [
      [
        L("FAMILY_EVENTS_HELP_WITH_THE_PARTY"),
        { h: 6, r: 8 },
        "I helped my {rel} {name} throw a party.",
        0.6,
        { h: -5, r: 4 },
        L("FAMILY_EVENTS_OUR_PARENTS_CAME_HOME_EARLY"),
      ],
      [L("MILEV_GENERAL_STAY_OUT_OF_IT"), {}, "I stayed out of my {rel} {name}'s party."],
    ],
  ),
  F("sibling", TEEN, "1f91d", L("FAMILY_EVENTS_TEAM_UP"), "You and your {rel} {name} want the same thing from your parents.", [
    [L("FAMILY_EVENTS_TEAM_UP_TO_CONVINCE_THEM"), { h: 4, r: 8 }, "My {rel} {name} and I teamed up on our parents."],
    [L("FAMILY_EVENTS_GO_IT_ALONE"), {}, L("FAMILY_EVENTS_I_ASKED_MY_PARENTS_ALONE")],
  ]),
  F(
    "sibling",
    TEEN,
    "1f633",
    FL_I18N.L("FAMILY_EVENTS_EMBARRASSED"),
    "Your {rel} {name} told your crush an embarrassing story about you.",
    [
      [L("FAMILY_EVENTS_LAUGH_ABOUT_IT"), { r: 2 }, "My {rel} {name} embarrassed me in front of my crush."],
      [L("MILEV_DELTA_GET_REVENGE"), { h: 3, r: -8 }, "I got revenge on my {rel} {name}."],
    ],
  ),
  F(
    "sibling",
    TEEN,
    "1f4b8",
    L("FAMILY_EVENTS_MISSING_MONEY"),
    "Money is missing from your room. You suspect your {rel} {name}.",
    [
      [
        "Confront {him}",
        { r: -4 },
        "I confronted my {rel} {name} about missing money.",
        0.5,
        { m: 40, r: 2 },
        "My {rel} {name} admitted it and paid me back.",
      ],
      [L("MILEV_GENERAL_LET_IT_GO"), { m: -40 }, L("FAMILY_EVENTS_I_LET_MY_MISSING_40")],
    ],
  ),
  F("sibling", TEEN, "1f68c", L("FAMILY_EVENTS_SCHOOL_RIDE"), "Mom asks you to drive your {rel} {name} to school every day.", [
    [L("MILEV_RANGERS_DO_IT"), { r: 8 }, "I drove my {rel} {name} to school."],
    [FL_I18N.L("MILEV_RAIDERS_COMPLAIN"), { r: -4 }, "I complained about driving my {rel} {name}."],
  ]),
  F("sibling", TEEN, "1f3b8", L("FAMILY_EVENTS_GARAGE_BAND"), "Your {rel} {name} started a terrible garage band.", [
    [L("FAMILY_EVENTS_JOIN_THE_BAND"), { h: 5, r: 9 }, "I joined my {rel} {name}'s garage band."],
    [L("KID_SOCIAL_COMPLAIN_ABOUT_THE_NOISE"), { r: -5 }, "I complained about my {rel} {name}'s band."],
  ]),
  F("sibling", TEEN, "1f616", L("FAMILY_EVENTS_ZIT_JOKE"), "Your {rel} {name} makes fun of a giant zit on your face.", [
    [L("FAMILY_EVENTS_LAUGH_AT_YOURSELF"), { r: 2 }, "My {rel} {name} roasted my zit."],
    [L("MILEV_SEALS_FIRE_BACK"), { h: 2, r: -5 }, "I roasted my {rel} {name} right back."],
  ]),
  F("sibling", TEEN, "1f494", L("FAMILY_EVENTS_BREAKUP_SUPPORT"), "Your {rel} {name} just got dumped.", [
    ["Comfort {him}", { r: 12 }, "I comforted my {rel} {name} after a breakup."],
    [L("FAMILY_EVENTS_SAY_I_TOLD_YOU_SO"), { r: -8 }, 'I told my {rel} {name} "I told you so."'],
  ]),
  F("sibling", TEEN, "1f393", L("FAMILY_EVENTS_COLLEGE_LETTER"), "Your {rel} {name} just got into college.", [
    ["Celebrate with {him}", { h: 4, r: 9 }, "I celebrated my {rel} {name}'s college acceptance."],
    [L("FAMILY_EVENTS_GET_JEALOUS"), { h: -3, r: -3 }, "I was jealous of my {rel} {name}."],
  ]),
  F("sibling", ADULT, "1f4b5", L("FAMILY_EVENTS_LOAN_REQUEST"), "Your {rel} {name} asks to borrow $1,000.", [
    [
      L("FAMILY_EVENTS_LEND_IT"),
      { m: -1e3, r: 12 },
      "I lent my {rel} {name} $1,000.",
      0.7,
      { m: -1e3, r: -5 },
      "My {rel} {name} never paid me back.",
    ],
    [L("KID_EVENTS_SAY_NO_2"), { r: -8 }, "I refused to lend my {rel} {name} money."],
  ]),
  F(
    "sibling",
    ADULT,
    "1f492",
    L("FAMILY_EVENTS_SIBLING_WEDDING"),
    "Your {rel} {name} is getting married and wants you in the wedding party.",
    [
      [L("FAMILY_EVENTS_ACCEPT_AND_GIVE_A_TOAST"), { m: -200, h: 6, r: 14 }, "I gave a toast at my {rel} {name}'s wedding."],
      [L("FAMILY_EVENTS_JUST_ATTEND"), { m: -80, r: 4 }, "I attended my {rel} {name}'s wedding."],
    ],
  ),
  F(
    "sibling",
    ADULT,
    "1f476",
    L("FAMILY_EVENTS_BABYSIT_THE_KIDS"),
    "Your {rel} {name} needs you to babysit {his} kids for the weekend.",
    [
      [L("MILEV_RANGERS_DO_IT"), { h: -2, r: 12 }, "I babysat my {rel} {name}'s kids."],
      [L("FAMILY_EVENTS_SAY_I_M_BUSY"), { r: -6 }, "I wouldn't babysit my {rel} {name}'s kids."],
    ],
  ),
  F("sibling", ADULT, "1f3e2", L("FAMILY_EVENTS_BUSINESS_IDEA"), "Your {rel} {name} wants to start a business with you.", [
    [
      L("FAMILY_EVENTS_INVEST_2_000"),
      { m: -2e3, r: 10 },
      "I invested in my {rel} {name}'s business.",
      0.4,
      { m: 6e3, h: 8, r: 15 },
      "The business with my {rel} {name} took off!",
    ],
    [FL_I18N.L("MILEV_GREENBERETS_PASS"), { r: -4 }, "I passed on my {rel} {name}'s business idea."],
  ]),
  F(
    "sibling",
    ADULT,
    "1f983",
    L("FAMILY_EVENTS_HOSTING_HOLIDAYS"),
    "You and your {rel} {name} both want to host the holidays.",
    [
      ["Let {him} host", { r: 8 }, "I let my {rel} {name} host the holidays."],
      [L("FAMILY_EVENTS_INSIST_ON_HOSTING"), { m: -200, h: 4, r: -4 }, "I hosted the holidays over my {rel} {name}."],
    ],
  ),
  F("sibling", ADULT, "1f494", L("FAMILY_EVENTS_DIVORCE_SUPPORT"), "Your {rel} {name} is going through a divorce.", [
    ["Let {him} stay with me", { r: 15, h: -2 }, "My {rel} {name} stayed with me during {his} divorce."],
    [L("FAMILY_EVENTS_CALL_TO_CHECK_IN"), { r: 5 }, "I called my {rel} {name} during {his} divorce."],
  ]),
  F(
    "sibling",
    ADULT,
    "1f46a",
    L("FAMILY_EVENTS_FAVORITE_CHILD"),
    "Your {rel} {name} says your parents always liked you more.",
    [
      ["Reassure {him}", { r: 8 }, "I reassured my {rel} {name} about our parents."],
      [L("FAMILY_EVENTS_AGREE_SMUGLY"), { h: 2, r: -10 }, "I told my {rel} {name} I was the favorite."],
    ],
  ),
  F("sibling", ADULT, "2708-fe0f", L("FAMILY_EVENTS_MOVING_AWAY"), "Your {rel} {name} is moving across the country.", [
    [L("KID_EVENTS_THROW_A_GOODBYE_PARTY"), { m: -100, r: 10 }, "I threw my {rel} {name} a goodbye party."],
    [L("FAMILY_EVENTS_SAY_GOODBYE"), { r: 4, h: -3 }, "I said goodbye as my {rel} {name} moved away."],
  ]),
  F("sibling", ADULT, "1f61e", L("FAMILY_EVENTS_JOB_LOSS"), "Your {rel} {name} just lost {his} job.", [
    ["Help with {his} resume", { s: 1, r: 10 }, "I helped my {rel} {name} job hunt."],
    [L("FAMILY_EVENTS_SEND_500"), { m: -500, r: 12 }, "I sent my {rel} {name} $500 after {he} lost {his} job."],
  ]),
  F("sibling", ADULT, "1f697", L("KID_EVENTS_ROAD_TRIP"), "Your {rel} {name} wants to take a road trip like old times.", [
    [L("MILEV_GENERAL_GO_FOR_IT"), { m: -300, h: 8, r: 12 }, "I went on a road trip with my {rel} {name}."],
    [L("FAMILY_EVENTS_CAN_T_GET_TIME_OFF"), { r: -3 }, "I couldn't join my {rel} {name}'s road trip."],
  ]),
  F(
    "sibling",
    ADULT,
    "1f973",
    L("FAMILY_EVENTS_SURPRISE_PARTY"),
    "Your {rel} {name} is turning 40 and you could throw a surprise party.",
    [
      [L("FAMILY_EVENTS_THROW_THE_PARTY"), { m: -250, h: 5, r: 14 }, "I threw my {rel} {name} a surprise party."],
      [L("FAMILY_EVENTS_JUST_TEXT_HAPPY_BIRTHDAY"), { r: 1 }, "I texted my {rel} {name} happy birthday."],
    ],
  ),
  F(
    "sibling",
    ADULT,
    "1f4dc",
    L("FAMILY_EVENTS_INHERITANCE_FIGHT"),
    "You and your {rel} {name} disagree about splitting a family inheritance.",
    [
      [L("FAMILY_EVENTS_SPLIT_IT_EVENLY"), { r: 8 }, "My {rel} {name} and I split the inheritance evenly."],
      [L("FAMILY_EVENTS_FIGHT_FOR_MORE"), { m: 2e3, r: -20 }, "I fought my {rel} {name} for a bigger inheritance."],
    ],
  ),
  F("sibling", ADULT, "1f3e5", L("FAMILY_EVENTS_HEALTH_SCARE"), "Your {rel} {name} is having surgery.", [
    [L("FAMILY_EVENTS_BE_THERE_AT_THE_HOSPITAL"), { r: 14, h: -2 }, "I was at the hospital for my {rel} {name}'s surgery."],
    [L("FAMILY_EVENTS_SEND_FLOWERS"), { m: -40, r: 4 }, "I sent my {rel} {name} flowers."],
  ]),
  F("sibling", ADULT, "1f37c", L("FAMILY_EVENTS_NEW_BABY"), "Your {rel} {name} just had a baby {babyKind}, {baby}!", [
    [L("FAMILY_EVENTS_VISIT_WITH_A_GIFT"), { m: -80, h: 6, r: 12 }, "I met my {rel} {name}'s new baby, {baby}."],
    [L("FAMILY_EVENTS_SEND_A_CARD"), { r: 3 }, "I sent my {rel} {name} a card for {his} new baby, {baby}."],
  ]),
  F(
    "sibling",
    ADULT,
    "1f5f3-fe0f",
    L("FAMILY_EVENTS_POLITICAL_FIGHT"),
    "You and your {rel} {name} are arguing about politics at dinner.",
    [
      [L("FAMILY_EVENTS_AGREE_TO_DISAGREE"), { r: 4 }, "My {rel} {name} and I agreed to disagree."],
      [L("FAMILY_EVENTS_KEEP_ARGUING"), { h: -3, r: -10 }, "My {rel} {name} and I argued about politics all night."],
    ],
  ),
  F("sibling", ADULT, "1f4de", FL_I18N.L("FAMILY_EVENTS_RECONNECT"), "You haven't talked to your {rel} {name} in months.", [
    ["Call {him}", { h: 4, r: 12 }, "I reconnected with my {rel} {name}."],
    ["Wait for {him} to call", { r: -4 }, "I waited for my {rel} {name} to call."],
  ]),
  F(
    "sibling",
    ADULT,
    "1f6cb-fe0f",
    L("FAMILY_EVENTS_COUCH_SURFING"),
    "Your {rel} {name} asks to stay at your place for a while.",
    [
      ["Let {him} stay", { r: 12, h: -2 }, "My {rel} {name} stayed with me for a while."],
      [L("KID_EVENTS_SAY_NO_2"), { r: -8 }, "I didn't let my {rel} {name} stay with me."],
    ],
  ),
  F("auntuncle", KID, "1f381", L("FAMILY_EVENTS_WEIRD_GIFT"), "Your {rel} {name} gave you a very strange birthday gift.", [
    [L("FAMILY_EVENTS_SAY_THANK_YOU"), { r: 6 }, "I thanked {rel} {name} for a weird gift."],
    [L("FAMILY_EVENTS_ASK_FOR_THE_RECEIPT"), { r: -5 }, "I asked {rel} {name} for the gift receipt."],
  ]),
  F("auntuncle", KID, "1fa84", L("FAMILY_EVENTS_MAGIC_SHOW"), "Your {rel} {name} puts on a magic show at the family dinner.", [
    [L("KID_EVENTS_CHEER_LOUDLY"), { h: 4, r: 7 }, "{rel} {name} did magic tricks at dinner."],
    [L("KID_SOCIAL_EXPOSE_THE_TRICK"), { s: 2, r: -4 }, "I exposed {rel} {name}'s magic trick."],
  ]),
  F(
    "auntuncle",
    KID,
    "1f490",
    L("FAMILY_EVENTS_PERFUME_HUG"),
    "Your {rel} {name} hugs you and leaves you smelling like perfume.",
    [
      [L("FAMILY_EVENTS_HUG_BACK"), { r: 6 }, "I got a big perfumed hug from {rel} {name}."],
      [L("KID_EVENTS_RUN_AWAY"), { h: 2, r: -3 }, "I ran from {rel} {name}'s hug."],
    ],
  ),
  F("auntuncle", KID, "26be", FL_I18N.L("FAMILY_EVENTS_BALLGAME"), "Your {rel} {name} takes you to a baseball game.", [
    [L("FAMILY_EVENTS_CHEER_AND_EAT_HOT_DOGS"), { h: 6, r: 8 }, "{rel} {name} took me to a baseball game."],
    [L("FAMILY_EVENTS_ASK_TO_LEAVE_EARLY"), { r: -3 }, L("FAMILY_EVENTS_I_WANTED_TO_LEAVE_THE")],
  ]),
  F("auntuncle", KID, "1f9c1", L("FAMILY_EVENTS_BAKING_LESSON"), "Your {rel} {name} teaches you to bake cupcakes.", [
    [L("KID_SOCIAL_BAKE_TOGETHER"), { s: 2, h: 4, r: 7 }, "{rel} {name} taught me to bake cupcakes."],
    [L("FAMILY_EVENTS_EAT_THE_FROSTING"), { h: 3 }, "I ate all the frosting at {rel} {name}'s."],
  ]),
  F(
    "auntuncle",
    KID,
    "1f3cd-fe0f",
    L("FAMILY_EVENTS_MOTORCYCLE_RIDE"),
    "Your {rel} {name} offers you a ride on {his} motorcycle.",
    [
      [L("FAMILY_EVENTS_HOP_ON_WITH_A_HELMET"), { h: 7, r: 8 }, "{rel} {name} took me for a motorcycle ride!"],
      [L("FAMILY_EVENTS_TOO_SCARY"), {}, "I was too scared to ride {rel} {name}'s motorcycle."],
    ],
  ),
  F("auntuncle", KID, "1f408", L("FAMILY_EVENTS_CAT_HOUSE"), "Your {rel} {name} has eleven cats.", [
    [L("FAMILY_EVENTS_PET_EVERY_ONE"), { h: 5, r: 6 }, "I met all of {rel} {name}'s cats."],
    [L("FAMILY_EVENTS_SNEEZE_NONSTOP"), { he: -2 }, "I sneezed all day at {rel} {name}'s cat house."],
  ]),
  F(
    "auntuncle",
    KID,
    "1f47b",
    L("FAMILY_EVENTS_SCARY_STORIES"),
    "Your {rel} {name} tells scary stories around the campfire.",
    [
      [L("FAMILY_EVENTS_ASK_FOR_ANOTHER"), { h: 4, r: 7 }, "{rel} {name} told me scary campfire stories."],
      [L("FAMILY_EVENTS_HAVE_NIGHTMARES"), { h: -4 }, "{rel} {name}'s scary story gave me nightmares."],
    ],
  ),
  F("auntuncle", KID, "1f4b5", L("FAMILY_EVENTS_TWENTY_DOLLARS"), 'Your {rel} {name} slips you $20 "for being a good kid."', [
    [L("FAMILY_EVENTS_SAY_THANKS"), { m: 20, r: 6 }, "{rel} {name} gave me $20."],
    [L("FAMILY_EVENTS_ASK_FOR_MORE"), { m: 20, r: -4 }, "I asked {rel} {name} for more money."],
  ]),
  F(
    "auntuncle",
    KID,
    "1f483",
    L("FAMILY_EVENTS_EMBARRASSING_DANCE"),
    "Your {rel} {name} is dancing wildly at a family party.",
    [
      ["Dance with {him}", { h: 5, r: 8 }, "I danced with {rel} {name} at a party."],
      [L("FAMILY_EVENTS_HIDE_IN_EMBARRASSMENT"), {}, "I hid while {rel} {name} danced."],
    ],
  ),
  F("auntuncle", KID, "1f476", FL_I18N.L("JOBS_BABYSITTER"), "Your {rel} {name} is babysitting you tonight.", [
    [FL_I18N.L("FAMILY_EVENTS_BEHAVE"), { r: 6 }, "{rel} {name} babysat me."],
    [L("FAMILY_EVENTS_STAY_UP_PAST_BEDTIME"), { h: 4, r: -3 }, "I stayed up late while {rel} {name} babysat."],
  ]),
  F("auntuncle", KID, "1f0cf", L("FAMILY_EVENTS_POKER_LESSONS"), "Your {rel} {name} teaches you to play poker with candy.", [
    [L("FAMILY_EVENTS_WIN_ALL_THE_CANDY"), { h: 5, s: 2, r: 6 }, "I beat {rel} {name} at poker for candy."],
    [L("FAMILY_EVENTS_LOSE_IT_ALL"), { h: -2, r: 4 }, "I lost all my candy to {rel} {name}."],
  ]),
  F("auntuncle", KID, "1f3e1", L("FAMILY_EVENTS_FANCY_HOUSE"), "You're visiting your {rel} {name}'s very fancy house.", [
    [L("FAMILY_EVENTS_BE_VERY_CAREFUL"), { r: 5 }, "I visited {rel} {name}'s fancy house."],
    [L("FAMILY_EVENTS_RUN_AROUND_TOUCHING_EVERYTHING"), { h: 4, r: -6 }, "I broke something at {rel} {name}'s fancy house."],
  ]),
  F("auntuncle", KID, "1f6a4", L("FAMILY_EVENTS_BOAT_DAY"), "Your {rel} {name} takes you out on {his} fishing boat.", [
    [L("FAMILY_EVENTS_CATCH_A_FISH"), { h: 6, r: 8 }, "I caught a fish on {rel} {name}'s boat."],
    [L("FAMILY_EVENTS_GET_SEASICK"), { he: -2, r: 3 }, "I got seasick on {rel} {name}'s boat."],
  ]),
  F("auntuncle", KID, "1f3a8", L("FAMILY_EVENTS_CRAFT_DAY"), "Your {rel} {name} loves crafts and has glitter everywhere.", [
    [L("FAMILY_EVENTS_MAKE_CRAFTS_TOGETHER"), { h: 4, r: 7 }, "I made crafts with {rel} {name}."],
    [L("FAMILY_EVENTS_SPILL_THE_GLITTER"), { h: 2, r: -3 }, "I spilled glitter all over {rel} {name}'s house."],
  ]),
  F("auntuncle", KID, "1f36c", L("FAMILY_EVENTS_CANDY_SMUGGLER"), "Your {rel} {name} sneaks you a giant candy bar.", [
    [L("FAMILY_EVENTS_EAT_IT_FAST"), { h: 5, r: 6, he: -1 }, "{rel} {name} snuck me candy."],
    [L("FAMILY_EVENTS_SAVE_IT_FOR_LATER"), { h: 2, r: 5 }, "I saved {rel} {name}'s candy for later."],
  ]),
  F(
    "auntuncle",
    KID,
    "1f602",
    L("FAMILY_EVENTS_BAD_JOKES"),
    "Your {rel} {name} tells the worst jokes at every family dinner.",
    [
      [L("KID_SOCIAL_LAUGH_ANYWAY"), { r: 6 }, "I laughed at {rel} {name}'s bad jokes."],
      [L("KID_SOCIAL_GROAN_LOUDLY"), { h: 2, r: -2 }, "I groaned at {rel} {name}'s jokes."],
    ],
  ),
  F("auntuncle", KID, "1f43e", L("FAMILY_EVENTS_PETTING_ZOO"), "Your {rel} {name} takes you to a petting zoo.", [
    [L("KID_EVENTS_FEED_THE_GOATS"), { h: 5, r: 7 }, "{rel} {name} took me to a petting zoo."],
    [L("FAMILY_EVENTS_GET_CHASED_BY_A_GOOSE"), { h: -2, he: -1 }, L("FAMILY_EVENTS_A_GOOSE_CHASED_ME_AT")],
  ]),
  F(
    "auntuncle",
    TEEN,
    "1f4bc",
    L("FAMILY_EVENTS_SUMMER_JOB"),
    "Your {rel} {name} offers you a summer job at {his} business.",
    [
      [L("FAMILY_EVENTS_TAKE_THE_JOB"), { m: 900, r: 8 }, "I worked a summer job for {rel} {name}."],
      [L("FAMILY_EVENTS_ENJOY_MY_SUMMER"), { r: -3 }, "I turned down {rel} {name}'s summer job."],
    ],
  ),
  F(
    "auntuncle",
    TEEN,
    "1f4dd",
    L("FAMILY_EVENTS_GRADE_GRILLING"),
    "Your {rel} {name} asks about your grades in front of everyone.",
    [
      [L("MILEV_DELTA_ANSWER_HONESTLY"), { r: 4 }, "I told {rel} {name} about my grades."],
      [L("MILEV_GREENBERETS_MAKE_SOMETHING_UP"), { h: 2 }, "I lied to {rel} {name} about my grades."],
    ],
  ),
  F(
    "auntuncle",
    TEEN,
    "1f3ce-fe0f",
    L("FAMILY_EVENTS_COOL_CAR"),
    "Your {rel} {name} just bought a sports car and offers you a ride.",
    [
      [L("FAMILY_EVENTS_GO_FOR_A_SPIN"), { h: 6, r: 8 }, "{rel} {name} took me for a ride in {his} sports car."],
      [
        L("FAMILY_EVENTS_ASK_TO_DRIVE_IT"),
        { h: 7, r: 4 },
        "{rel} {name} let me drive {his} sports car!",
        0.4,
        { r: -6 },
        "{rel} {name} said absolutely not.",
      ],
    ],
  ),
  F(
    "auntuncle",
    TEEN,
    "1f454",
    L("FAMILY_EVENTS_CAREER_ADVICE"),
    "Your {rel} {name} gives you advice about choosing a career.",
    [
      [L("FAMILY_EVENTS_TAKE_NOTES"), { s: 3, r: 7 }, "{rel} {name} gave me career advice."],
      [L("FAMILY_EVENTS_TUNE_OUT"), { r: -3 }, "I ignored {rel} {name}'s career advice."],
    ],
  ),
  F("auntuncle", TEEN, "1f37a", L("FAMILY_EVENTS_OFFERED_A_BEER"), "Your {rel} {name} offers you a beer at a family BBQ.", [
    [L("MILEV_GENERAL_POLITELY_DECLINE"), { r: 2 }, "I turned down a beer from {rel} {name}."],
    [
      L("MILEV_GENERAL_ACCEPT_IT"),
      { h: 3, he: -2 },
      "I drank a beer with {rel} {name}.",
      0.6,
      { r: -5, h: -4 },
      "My parents caught me drinking with {rel} {name}.",
    ],
  ]),
  F(
    "auntuncle",
    TEEN,
    "1f6cd-fe0f",
    L("FAMILY_EVENTS_SHOPPING_SPREE"),
    "Your {rel} {name} takes you back-to-school shopping.",
    [
      [L("FAMILY_EVENTS_PICK_COOL_CLOTHES"), { l: 3, h: 5, r: 7 }, "{rel} {name} took me shopping."],
      [
        L("FAMILY_EVENTS_PICK_THE_MOST_EXPENSIVE_STUFF"),
        { l: 4, h: 4, r: -4 },
        "I picked expensive clothes on {rel} {name}'s dime.",
      ],
    ],
  ),
  F(
    "auntuncle",
    TEEN,
    "1f3ab",
    L("FAMILY_EVENTS_CONCERT_TICKETS"),
    "Your {rel} {name} got you tickets to see your favorite band.",
    [
      [L("FAMILY_EVENTS_GO_TOGETHER"), { h: 8, r: 10 }, "{rel} {name} took me to a concert!"],
      [L("FAMILY_EVENTS_BRING_A_FRIEND_INSTEAD"), { h: 7, r: 2 }, "I took a friend to the concert {rel} {name} paid for."],
    ],
  ),
  F("auntuncle", TEEN, "1f92b", L("FAMILY_EVENTS_FAMILY_SECRET"), "Your {rel} {name} accidentally reveals a family secret.", [
    [L("FAMILY_EVENTS_PROMISE_TO_KEEP_IT"), { r: 8 }, "{rel} {name} told me a family secret."],
    [L("KID_EVENTS_TELL_EVERYONE"), { h: 3, r: -12 }, "I spread {rel} {name}'s family secret."],
  ]),
  F(
    "auntuncle",
    TEEN,
    "1f699",
    L("FAMILY_EVENTS_STICK_SHIFT"),
    "Your {rel} {name} offers to teach you to drive stick shift.",
    [
      [
        FL_I18N.L("FAMILY_EVENTS_LEARN"),
        { s: 3, r: 8 },
        "{rel} {name} taught me to drive stick.",
        0.75,
        { r: 3, h: -2 },
        "I stalled {rel} {name}'s car 40 times.",
      ],
      [L("KID_EVENTS_NO_THANKS"), {}, L("FAMILY_EVENTS_I_PASSED_ON_LEARNING_STICK")],
    ],
  ),
  F("auntuncle", TEEN, "1f440", L("FAMILY_EVENTS_NOSY_QUESTIONS"), "Your {rel} {name} keeps asking about your love life.", [
    [L("FAMILY_EVENTS_SPILL_THE_TEA"), { r: 5 }, "I told {rel} {name} about my love life."],
    ["Tell {him} it's private", { r: -3 }, "I told {rel} {name} to mind {his} business."],
  ]),
  F(
    "auntuncle",
    TEEN,
    "1f5e3-fe0f",
    L("FAMILY_EVENTS_DINNER_RANT"),
    "Your {rel} {name} starts a political rant at Thanksgiving.",
    [
      [L("MILEV_DELTA_CHANGE_THE_SUBJECT"), { r: 2 }, "I steered {rel} {name} away from politics."],
      [L("MILEV_PARARESCUE_ARGUE_BACK"), { h: 2, r: -8 }, "I argued politics with {rel} {name} at Thanksgiving."],
    ],
  ),
  F("auntuncle", TEEN, "1f4da", L("FAMILY_EVENTS_TUTOR_OFFER"), "Your {rel} {name} offers to pay for a tutor.", [
    [FL_I18N.L("MILEV_RANGERS_ACCEPT"), { s: 5, r: 7 }, "{rel} {name} paid for my tutor."],
    [L("FAMILY_EVENTS_SAY_I_DON_T_NEED"), { r: -2 }, "I turned down {rel} {name}'s tutoring offer."],
  ]),
  F("auntuncle", TEEN, "1f4a2", L("FAMILY_EVENTS_FAMILY_FEUD"), "Your {rel} {name} and your parent got into a huge fight.", [
    [L("FAMILY_EVENTS_STAY_NEUTRAL"), { r: 3 }, "I stayed out of a family fight with {rel} {name}."],
    [L("FAMILY_EVENTS_TAKE_MY_PARENT_S_SIDE"), { r: -8 }, "I sided against {rel} {name} in a family fight."],
  ]),
  F("auntuncle", TEEN, "1f492", L("FAMILY_EVENTS_WEDDING_INVITE"), "Your {rel} {name} is getting married.", [
    [L("FAMILY_EVENTS_DANCE_ALL_NIGHT"), { h: 6, r: 8 }, "I danced all night at {rel} {name}'s wedding."],
    [L("FAMILY_EVENTS_SIT_AT_THE_KIDS_TABLE"), { h: -2 }, "I sulked at {rel} {name}'s wedding."],
  ]),
  F("auntuncle", TEEN, "1f3b8", L("FAMILY_EVENTS_OLD_BAND"), "Your {rel} {name} used to be in a band and wants to jam.", [
    [L("FAMILY_EVENTS_JAM_TOGETHER"), { h: 5, s: 2, r: 8 }, "I jammed with {rel} {name}."],
    ["Say {his} music is old", { r: -4 }, "I called {rel} {name}'s music old."],
  ]),
  F(
    "auntuncle",
    TEEN,
    "1f372",
    L("FAMILY_EVENTS_MYSTERY_CASSEROLE"),
    "Your {rel} {name} made a mystery casserole for the family.",
    [
      [L("FAMILY_EVENTS_ASK_FOR_SECONDS"), { r: 7, he: -1 }, "I asked for seconds of {rel} {name}'s casserole."],
      [L("KID_EVENTS_FEED_IT_TO_THE_DOG"), { h: 2, r: -3 }, "I fed {rel} {name}'s casserole to the dog."],
    ],
  ),
  F(
    "auntuncle",
    TEEN,
    "1f4b8",
    L("FAMILY_EVENTS_UNCLE_NEEDS_CASH"),
    "Your {rel} {name} asks if {he} can borrow $40 until Friday.",
    [
      [
        L("FAMILY_EVENTS_LEND_IT"),
        { m: -40, r: 6 },
        "I lent {rel} {name} $40.",
        0.5,
        { m: -40, r: -2 },
        "{rel} {name} never paid me back.",
      ],
      [L("FAMILY_EVENTS_SAY_I_M_BROKE"), { r: -3 }, "I told {rel} {name} I was broke."],
    ],
  ),
  F(
    "auntuncle",
    ADULT,
    "1f4c8",
    L("FAMILY_EVENTS_INVESTMENT_PITCH"),
    'Your {rel} {name} wants you to invest $3,000 in {his} "sure thing."',
    [
      [
        FL_I18N.L("FAMILY_EVENTS_INVEST"),
        { m: -3e3, r: 8 },
        "I invested in {rel} {name}'s sure thing.",
        0.3,
        { m: 9e3, h: 8 },
        "{rel} {name}'s investment actually tripled!",
      ],
      [FL_I18N.L("MILEV_GREENBERETS_PASS"), { r: -5 }, "I passed on {rel} {name}'s investment."],
    ],
  ),
  F("auntuncle", ADULT, "1f498", FL_I18N.L("FAMILY_EVENTS_MATCHMAKER"), "Your {rel} {name} wants to set you up with a friend's kid.", [
    [
      L("FAMILY_EVENTS_GO_ON_THE_DATE"),
      { h: 4, r: 6 },
      "{rel} {name} set me up on a date.",
      0.5,
      { h: -3, r: 3 },
      "The date {rel} {name} set up was a disaster.",
    ],
    [FL_I18N.L("MILEV_GENERAL_REFUSE"), { r: -3 }, "I refused {rel} {name}'s matchmaking."],
  ]),
  F("auntuncle", ADULT, "1f912", L("FAMILY_EVENTS_SICK_RELATIVE"), "Your {rel} {name} is seriously ill.", [
    ["Visit {him}", { r: 12, h: -3 }, "I visited my sick {rel} {name}."],
    [L("FAMILY_EVENTS_SEND_A_CARD"), { r: 3 }, "I sent {rel} {name} a get-well card."],
  ]),
  F("auntuncle", ADULT, "1f494", L("FAMILY_EVENTS_UNCLE_S_DIVORCE"), "Your {rel} {name} is going through a messy divorce.", [
    [L("FAMILY_EVENTS_BE_SUPPORTIVE"), { r: 10 }, "I supported {rel} {name} through {his} divorce."],
    [L("MILEV_GENERAL_STAY_OUT_OF_IT"), {}, "I stayed out of {rel} {name}'s divorce."],
  ]),
  F("auntuncle", ADULT, "1f356", L("FAMILY_EVENTS_REUNION_BBQ"), "Your {rel} {name} is hosting a family reunion BBQ.", [
    [L("FAMILY_EVENTS_BRING_A_DISH"), { m: -30, h: 5, r: 9 }, "I went to {rel} {name}'s family reunion."],
    [L("MILEV_GENERAL_SKIP_IT"), { r: -6 }, "I skipped {rel} {name}'s reunion."],
  ]),
  F(
    "auntuncle",
    ADULT,
    "1f4c3",
    L("FAMILY_EVENTS_JOB_REFERENCE"),
    "Your {rel} {name} offers to be a reference for a great job.",
    [
      [FL_I18N.L("MILEV_RANGERS_ACCEPT"), { r: 6, s: 1 }, "{rel} {name} gave me a great job reference."],
      [FL_I18N.L("MILEV_GREENBERETS_DECLINE"), {}, "I declined {rel} {name}'s reference."],
    ],
  ),
  F(
    "auntuncle",
    ADULT,
    "1f64f",
    FL_I18N.L("FAMILY_EVENTS_FAVOR"),
    "Your {rel} {name} asks you to drive {him} to the airport at 4 AM.",
    [
      [L("MILEV_RANGERS_DO_IT"), { he: -1, r: 10 }, "I drove {rel} {name} to the airport at 4 AM."],
      [L("KID_EVENTS_SAY_NO_2"), { r: -6 }, "I wouldn't drive {rel} {name} to the airport."],
    ],
  ),
  F(
    "auntuncle",
    ADULT,
    "1f3ce-fe0f",
    L("FAMILY_EVENTS_MIDLIFE_CRISIS"),
    "Your {rel} {name} bought a red convertible and got a tattoo.",
    [
      ["Cheer {him} on", { h: 4, r: 8 }, "{rel} {name} is having a midlife crisis."],
      ["Laugh at {him}", { h: 3, r: -6 }, "I laughed at {rel} {name}'s midlife crisis."],
    ],
  ),
  F("auntuncle", ADULT, "1f382", L("FAMILY_EVENTS_BIG_BIRTHDAY"), "Your {rel} {name} is turning 60.", [
    [L("FAMILY_EVENTS_ATTEND_THE_PARTY"), { m: -50, h: 4, r: 9 }, "I celebrated {rel} {name}'s 60th birthday."],
    [L("FAMILY_EVENTS_SEND_A_TEXT"), { r: 1 }, "I texted {rel} {name} happy birthday."],
  ]),
  F(
    "auntuncle",
    ADULT,
    "1f37e",
    L("FAMILY_EVENTS_WEDDING_TOAST"),
    "{rel} {name} had too much to drink at your cousin's wedding.",
    [
      ["Get {him} water", { r: 8 }, "I took care of {rel} {name} at a wedding."],
      [L("FAMILY_EVENTS_FILM_IT"), { h: 5, r: -8 }, "I filmed {rel} {name} being drunk at a wedding."],
    ],
  ),
  F("auntuncle", ADULT, "1f415", L("FAMILY_EVENTS_NEW_DOG"), "Your {rel} {name} adopted a dog and wants you to meet it.", [
    [L("FAMILY_EVENTS_VISIT_AND_PLAY"), { h: 5, r: 7 }, "I met {rel} {name}'s new dog."],
    [L("FAMILY_EVENTS_SAY_I_M_BUSY"), { r: -3 }, "I didn't visit {rel} {name}'s new dog."],
  ]),
  F("auntuncle", ADULT, "1f3a3", L("FAMILY_EVENTS_FISHING_WEEKEND"), "Your {rel} {name} invites you on a fishing weekend.", [
    [L("MILEV_RANGERS_GO"), { h: 6, r: 10 }, "I went on a fishing weekend with {rel} {name}."],
    [FL_I18N.L("MILEV_GREENBERETS_PASS"), {}, "I passed on {rel} {name}'s fishing trip."],
  ]),
  F("auntuncle", ADULT, "1f3e0", L("FAMILY_EVENTS_NEEDS_A_PLACE"), "Your {rel} {name} needs a place to stay for a month.", [
    ["Take {him} in", { r: 14, h: -3 }, "{rel} {name} stayed with me for a month."],
    [L("KID_EVENTS_SAY_NO_2"), { r: -8 }, "I couldn't take {rel} {name} in."],
  ]),
  F("auntuncle", ADULT, "1f389", L("MILEV_RESCUESWIMMERS_RETIREMENT_PARTY"), "Your {rel} {name} is retiring after 40 years.", [
    [L("FAMILY_EVENTS_GIVE_A_SPEECH"), { h: 4, r: 10 }, "I gave a speech at {rel} {name}'s retirement party."],
    [L("FAMILY_EVENTS_JUST_ATTEND"), { r: 4 }, "I went to {rel} {name}'s retirement party."],
  ]),
  F(
    "auntuncle",
    ADULT,
    "1f4dc",
    L("FAMILY_EVENTS_AUNT_S_WILL"),
    "Your {rel} {name} says {he}'s leaving you something in {his} will.",
    [
      ["Say {he} shouldn't worry about it", { r: 8 }, "{rel} {name} mentioned leaving me something."],
      [L("FAMILY_EVENTS_ASK_HOW_MUCH"), { r: -10 }, "I asked {rel} {name} how much I'd inherit."],
    ],
  ),
  F("cousin", KID, "1f3c3", L("FAMILY_EVENTS_REUNION_TAG"), "Your {rel} {name} wants to play tag at the family reunion.", [
    [L("FAMILY_EVENTS_PLAY_TAG"), { he: 2, h: 4, r: 7 }, "I played tag with my {rel} {name}."],
    [L("FAMILY_EVENTS_STAY_WITH_THE_ADULTS"), { r: -2 }, "I didn't play with my {rel} {name}."],
  ]),
  F(
    "cousin",
    KID,
    "1f624",
    L("FAMILY_EVENTS_BRAGGING_COUSIN"),
    "Your {rel} {name} won't stop bragging about {his} new toys.",
    [
      [L("FAMILY_EVENTS_BRAG_RIGHT_BACK"), { h: 2, r: -3 }, "I had a bragging war with my {rel} {name}."],
      [L("FAMILY_EVENTS_ASK_TO_PLAY_WITH_THEM"), { h: 4, r: 6 }, "My {rel} {name} let me play with {his} toys."],
    ],
  ),
  F("cousin", KID, "1f6cf-fe0f", L("FAMILY_EVENTS_COUSIN_SLEEPOVER"), "Your {rel} {name} is sleeping over.", [
    [L("FAMILY_EVENTS_STAY_UP_ALL_NIGHT"), { h: 6, r: 9 }, "I had a sleepover with my {rel} {name}."],
    [L("FAMILY_EVENTS_GO_TO_SLEEP_EARLY"), { r: -2 }, L("FAMILY_EVENTS_I_FELL_ASLEEP_EARLY_AT")],
  ]),
  F("cousin", KID, "1f9f8", L("FAMILY_EVENTS_STOLEN_TOY"), "Your {rel} {name} took your toy and won't give it back.", [
    [L("KID_EVENTS_SHARE_IT"), { r: 6 }, "I shared my toy with my {rel} {name}."],
    [L("FAMILY_EVENTS_SNATCH_IT_BACK"), { h: 2, r: -6 }, "I snatched my toy back from my {rel} {name}."],
  ]),
  F("cousin", KID, "1f333", FL_I18N.L("FAMILY_EVENTS_TREEHOUSE"), "Your {rel} {name} wants to build a treehouse together.", [
    [L("FAMILY_EVENTS_BUILD_IT"), { h: 5, s: 1, r: 9 }, "My {rel} {name} and I built a treehouse."],
    [L("FAMILY_EVENTS_SAY_IT_S_TOO_MUCH"), { r: -3 }, "I didn't build a treehouse with my {rel} {name}."],
  ]),
  F("cousin", KID, "1f3ca", L("FAMILY_EVENTS_POOL_PUSH"), "Your {rel} {name} pushes you into the pool with your clothes on.", [
    ["Pull {him} in too", { h: 6, r: 6 }, "I pulled my {rel} {name} into the pool."],
    [FL_I18N.L("FAMILY_EVENTS_TATTLE"), { r: -4 }, "I told on my {rel} {name} for pushing me in the pool."],
  ]),
  F("cousin", KID, "1f92c", L("FAMILY_EVENTS_BAD_WORD"), "Your older {rel} {name} teaches you a bad word.", [
    [
      L("FAMILY_EVENTS_SAY_IT_AT_DINNER"),
      { h: 4, r: 3 },
      L("FAMILY_EVENTS_I_SAID_A_BAD_WORD"),
      0.4,
      { h: -4 },
      "I got in trouble for a bad word my {rel} taught me.",
    ],
    [L("KID_EVENTS_KEEP_IT_SECRET"), { r: 2 }, L("FAMILY_EVENTS_I_KEPT_THE_BAD_WORD")],
  ]),
  F("cousin", KID, "1f381", L("FAMILY_EVENTS_GIFT_EXCHANGE"), "You drew your {rel} {name} for the holiday gift exchange.", [
    [L("FAMILY_EVENTS_PICK_A_GREAT_GIFT"), { m: -10, r: 8 }, "I got my {rel} {name} a great gift."],
    [L("FAMILY_EVENTS_REGIFT_SOMETHING"), { r: -4 }, "I regifted something to my {rel} {name}."],
  ]),
  F("cousin", KID, "1f620", L("FAMILY_EVENTS_BOSSY_COUSIN"), "Your {rel} {name} is bossing everyone around.", [
    ["Stand up to {him}", { r: -3, h: 3 }, "I stood up to my bossy {rel} {name}."],
    [L("MILEV_GENERAL_GO_ALONG_WITH_IT"), { r: 3 }, "I let my {rel} {name} be the boss."],
  ]),
  F("cousin", KID, "1f3c1", L("FAMILY_EVENTS_BACKYARD_RACE"), "Your {rel} {name} challenges you to a race.", [
    [
      "Race {him}",
      { he: 2, h: 4, r: 5 },
      "I won a race against my {rel} {name}!",
      0.5,
      { r: 4 },
      "My {rel} {name} beat me in a race.",
    ],
    [FL_I18N.L("MILEV_GENERAL_REFUSE"), {}, "I didn't race my {rel} {name}."],
  ]),
  F("cousin", KID, "1f439", L("FAMILY_EVENTS_COUSIN_S_PET"), "Your {rel} {name} has a pet hamster.", [
    [L("FAMILY_EVENTS_PLAY_WITH_IT_GENTLY"), { h: 4, r: 6 }, "I played with my {rel} {name}'s hamster."],
    [L("FAMILY_EVENTS_LET_IT_ESCAPE"), { r: -8 }, "I let my {rel} {name}'s hamster escape."],
  ]),
  F("cousin", KID, "1f3ae", L("FAMILY_EVENTS_VIDEO_GAME_BATTLE"), "Your {rel} {name} brought {his} game console.", [
    [L("KID_EVENTS_PLAY_TOGETHER"), { h: 5, r: 7 }, "I played video games with my {rel} {name}."],
    [L("FAMILY_EVENTS_HOG_THE_CONTROLLER"), { h: 3, r: -5 }, "I hogged the controller from my {rel} {name}."],
  ]),
  F(
    "cousin",
    KID,
    "1f357",
    L("FAMILY_EVENTS_THANKSGIVING_FOOD_FIGHT"),
    "Your {rel} {name} flings mashed potatoes at you during Thanksgiving.",
    [
      [
        L("FAMILY_EVENTS_FLING_SOME_BACK"),
        { h: 7, r: 6 },
        "My {rel} {name} and I had a Thanksgiving food fight.",
        0.6,
        { h: -4 },
        L("FAMILY_EVENTS_WE_GOT_IN_BIG_TROUBLE"),
      ],
      [L("FAMILY_EVENTS_TELL_THE_ADULTS"), { r: -5 }, "I told on my {rel} {name}."],
    ],
  ),
  F("cousin", KID, "1f92b", L("FAMILY_EVENTS_COUSIN_SECRET"), "Your {rel} {name} tells you a secret.", [
    [L("FAMILY_EVENTS_KEEP_IT"), { r: 9 }, "I kept my {rel} {name}'s secret."],
    [L("KID_EVENTS_TELL_EVERYONE"), { h: 2, r: -10 }, "I spilled my {rel} {name}'s secret."],
  ]),
  F(
    "cousin",
    KID,
    "1f4ca",
    L("FAMILY_EVENTS_GRADE_RIVALRY"),
    "Your parents keep comparing your grades to your {rel} {name}'s.",
    [
      [L("FAMILY_EVENTS_STUDY_HARDER"), { s: 3 }, "I studied harder to beat my {rel} {name}'s grades."],
      ["Get mad at {him}", { r: -5 }, "I was mad at my {rel} {name} over grades."],
    ],
  ),
  F("cousin", KID, "1f61c", L("FAMILY_EVENTS_DOUBLE_DARE"), "Your {rel} {name} dares you to eat a bug.", [
    [L("MILEV_GENERAL_EAT_IT"), { h: 3, he: -1, r: 5 }, "I ate a bug on a dare from my {rel} {name}."],
    ["Dare {him} back", { h: 4, r: 4 }, "My {rel} {name} ate a bug instead."],
  ]),
  F("cousin", KID, "1f382", L("FAMILY_EVENTS_COUSIN_S_PARTY"), "You're invited to your {rel} {name}'s birthday party.", [
    [L("FAMILY_EVENTS_GO_AND_HAVE_FUN"), { h: 5, r: 7 }, "I went to my {rel} {name}'s birthday party."],
    [L("MILEV_GENERAL_SKIP_IT"), { r: -5 }, "I skipped my {rel} {name}'s party."],
  ]),
  F(
    "cousin",
    KID,
    "1f3d5-fe0f",
    L("FAMILY_EVENTS_FAMILY_CAMPING"),
    "You and your {rel} {name} share a tent on a family camping trip.",
    [
      [L("FAMILY_EVENTS_TELL_GHOST_STORIES"), { h: 5, r: 8 }, "My {rel} {name} and I told ghost stories in our tent."],
      [L("FAMILY_EVENTS_HOG_THE_SLEEPING_BAG"), { r: -4 }, L("FAMILY_EVENTS_I_HOGGED_THE_SPACE_IN")],
    ],
  ),
  F(
    "cousin",
    TEEN,
    "1f3a8",
    L("KID_EVENTS_HAIR_DYE"),
    "Your {rel} {name} is dyeing {his} hair and offers to dye yours too!",
    [
      [L("FAMILY_EVENTS_DYE_IT_RED"), { h: 4, r: 5, dye: "red" }, "My {rel} {name} dyed my hair red."],
      [L("FAMILY_EVENTS_DYE_IT_TEAL"), { h: 4, r: 5, dye: "teal" }, "My {rel} {name} dyed my hair teal."],
      [
        L("FAMILY_EVENTS_SURPRISE_ME_WITH_A_COLOR"),
        { h: 3, r: 4, dye: "random" },
        "My {rel} {name} dyed my hair a surprise color.",
      ],
      [L("KID_EVENTS_NO_THANKS"), { r: -1 }, "I didn't let my {rel} {name} dye my hair."],
    ],
  ),
  F("cousin", TEEN, "1f389", L("FAMILY_EVENTS_COUSIN_S_PARTY"), "Your {rel} {name} invites you to a party with older kids.", [
    [
      L("MILEV_RANGERS_GO"),
      { h: 6, r: 8 },
      "I went to a party with my {rel} {name}.",
      0.7,
      { h: -5 },
      "The party with my {rel} {name} got busted.",
    ],
    [L("KID_EVENTS_STAY_HOME"), {}, "I skipped my {rel} {name}'s party."],
  ]),
  F("cousin", TEEN, "1f6ac", L("FAMILY_EVENTS_VAPE_OFFER"), "Your {rel} {name} offers you a vape.", [
    [L("KID_EVENTS_SAY_NO_2"), { he: 1, r: -1 }, "I turned down a vape from my {rel} {name}."],
    [L("MILEV_GENERAL_TRY_IT"), { he: -3, h: 2, r: 4 }, "I tried vaping with my {rel} {name}."],
  ]),
  F("cousin", TEEN, "1f498", L("FAMILY_EVENTS_CRUSH_DRAMA"), "Your {rel} {name} has a crush on your best friend.", [
    [L("FAMILY_EVENTS_SET_THEM_UP"), { r: 9 }, "I set up my {rel} {name} with my best friend."],
    ["Tell {him} no way", { r: -5 }, "I told my {rel} {name} to back off my friend."],
  ]),
  F("cousin", TEEN, "1f697", L("FAMILY_EVENTS_COUSIN_S_CAR"), "Your {rel} {name} just got {his} license and a car.", [
    [
      L("FAMILY_EVENTS_GO_FOR_A_DRIVE"),
      { h: 5, r: 7 },
      "I went for a drive with my {rel} {name}.",
      0.85,
      { he: -6, hit: 1 },
      "My {rel} {name} crashed into a curb with me in the car.",
    ],
    ["Wait until {he}'s more experienced", {}, "I passed on riding with my new-driver {rel}."],
  ]),
  F("cousin", TEEN, "1f393", L("FAMILY_EVENTS_COLLEGE_VISIT"), "Your {rel} {name} invites you to visit {his} college.", [
    [FL_I18N.L("FAMILY_EVENTS_VISIT"), { s: 3, h: 4, r: 8 }, "I visited my {rel} {name} at college."],
    [FL_I18N.L("MILEV_GREENBERETS_DECLINE"), {}, "I didn't visit my {rel} {name}'s college."],
  ]),
  F("cousin", TEEN, "1f983", L("FAMILY_EVENTS_THANKSGIVING_FIGHT"), "Your {rel} {name} starts an argument at Thanksgiving.", [
    [L("FAMILY_EVENTS_CALM_THINGS_DOWN"), { r: 4 }, "I calmed down my {rel} {name} at Thanksgiving."],
    [L("FAMILY_EVENTS_PICK_A_SIDE"), { h: 2, r: -6 }, "I got into a Thanksgiving fight with my {rel} {name}."],
  ]),
  F(
    "cousin",
    TEEN,
    "1f4bc",
    L("FAMILY_EVENTS_JOB_CONNECTION"),
    "Your {rel} {name} can get you a summer job where {he} works.",
    [
      [L("MILEV_GREENBERETS_TAKE_IT"), { m: 700, r: 7 }, "My {rel} {name} got me a summer job."],
      [FL_I18N.L("MILEV_GREENBERETS_PASS"), {}, "I passed on a job through my {rel} {name}."],
    ],
  ),
  F(
    "cousin",
    TEEN,
    "1f4f1",
    L("MILEV_RAIDERS_SOCIAL_MEDIA_POST"),
    "Your {rel} {name} posted an embarrassing childhood photo of you.",
    [
      [L("MILEV_GENERAL_LAUGH_IT_OFF"), { r: 3 }, "My {rel} {name} posted an embarrassing photo of me."],
      ["Post one of {him}", { h: 4, r: -4 }, "I posted an embarrassing photo of my {rel} {name}."],
    ],
  ),
  F("cousin", TEEN, "1f3a4", L("FAMILY_EVENTS_CONCERT_TOGETHER"), "Your {rel} {name} has an extra concert ticket.", [
    [L("FAMILY_EVENTS_GO_TOGETHER"), { h: 7, r: 10 }, "I went to a concert with my {rel} {name}."],
    [FL_I18N.L("MILEV_GREENBERETS_PASS"), { r: -2 }, "I passed on a concert with my {rel} {name}."],
  ]),
  F("cousin", TEEN, "1f483", L("FAMILY_EVENTS_PROM_DATE"), "Your {rel} {name} doesn't have a prom group.", [
    ["Invite {him} to mine", { h: 4, r: 9 }, "I invited my {rel} {name} to my prom group."],
    [L("MILEV_RANGERS_SAY_NOTHING"), {}, "I didn't invite my {rel} {name} to prom."],
  ]),
  F("cousin", TEEN, "1f319", L("FAMILY_EVENTS_SNEAKING_OUT"), "Your {rel} {name} wants you to sneak out together.", [
    [
      L("FAMILY_EVENTS_SNEAK_OUT"),
      { h: 6, r: 8 },
      "I snuck out with my {rel} {name}.",
      0.5,
      { h: -5, r: 2 },
      L("FAMILY_EVENTS_WE_GOT_CAUGHT_SNEAKING_OUT"),
    ],
    [L("MILEV_RAIDERS_STAY_IN"), { r: -3 }, "I didn't sneak out with my {rel} {name}."],
  ]),
  F("cousin", TEEN, "1f45a", "Hand-Me-Downs", "Your {rel} {name} gives you a bag of {his} old clothes.", [
    [L("FAMILY_EVENTS_WEAR_THEM_PROUDLY"), { l: 2, r: 6 }, "I wore my {rel} {name}'s hand-me-downs."],
    [L("FAMILY_EVENTS_DONATE_THEM"), { r: -2 }, "I donated my {rel} {name}'s old clothes."],
  ]),
  F(
    "cousin",
    TEEN,
    "2600-fe0f",
    L("FAMILY_EVENTS_SUMMER_VISIT"),
    "Your {rel} {name} is staying with your family for the summer.",
    [
      ["Show {him} around town", { h: 5, r: 10 }, "I showed my {rel} {name} around town all summer."],
      ["Avoid {him}", { r: -6 }, "I avoided my {rel} {name} all summer."],
    ],
  ),
  F("cousin", TEEN, "1f4f1", L("FAMILY_EVENTS_PHONE_BRAGGING"), "Your {rel} {name} flexes {his} brand-new phone.", [
    ["Congratulate {him}", { r: 4 }, "I congratulated my {rel} {name} on {his} new phone."],
    [L("FAMILY_EVENTS_GET_JEALOUS"), { h: -3 }, "I was jealous of my {rel} {name}'s new phone."],
  ]),
  F("cousin", TEEN, "1f914", L("FAMILY_EVENTS_COUSIN_ADVICE"), "Your {rel} {name} asks your advice about a breakup.", [
    [L("FAMILY_EVENTS_GIVE_GOOD_ADVICE"), { s: 1, r: 9 }, "I helped my {rel} {name} through a breakup."],
    [L("FAMILY_EVENTS_SAY_I_DON_T_CARE"), { r: -6 }, "I brushed off my {rel} {name}."],
  ]),
  F(
    "cousin",
    TEEN,
    "1f6ab",
    L("FAMILY_EVENTS_GROUNDED_COUSIN"),
    "Your {rel} {name} got grounded and asks you to sneak {him} snacks.",
    [
      [L("FAMILY_EVENTS_SNEAK_SNACKS"), { h: 3, r: 8 }, "I snuck snacks to my grounded {rel} {name}."],
      [FL_I18N.L("MILEV_GENERAL_REFUSE"), { r: -3 }, "I wouldn't help my grounded {rel} {name}."],
    ],
  ),
  F("cousin", TEEN, "1f3c0", L("FAMILY_EVENTS_SPORTS_RIVALRY"), "Your {rel} {name} plays for a rival school's team.", [
    [L("FAMILY_EVENTS_TALK_FRIENDLY_TRASH"), { h: 4, r: 6 }, "My {rel} {name} and I trash-talked about our teams."],
    [L("FAMILY_EVENTS_GET_COMPETITIVE"), { h: 2, r: -4 }, "My {rel} {name} and I got way too competitive."],
  ]),
  F("cousin", ADULT, "1f492", L("FAMILY_EVENTS_COUSIN_S_WEDDING"), "Your {rel} {name} is getting married.", [
    [L("FAMILY_EVENTS_ATTEND_WITH_A_GIFT"), { m: -100, h: 5, r: 10 }, "I went to my {rel} {name}'s wedding."],
    [L("MILEV_GENERAL_SKIP_IT"), { r: -8 }, "I skipped my {rel} {name}'s wedding."],
  ]),
  F("cousin", ADULT, "1f3e2", FL_I18N.L("FAMILY_EVENTS_STARTUP"), "Your {rel} {name} is starting a business and wants an investor.", [
    [
      L("FAMILY_EVENTS_INVEST_1_500"),
      { m: -1500, r: 8 },
      "I invested in my {rel} {name}'s startup.",
      0.35,
      { m: 5e3, h: 6 },
      "My {rel} {name}'s startup paid off big!",
    ],
    [FL_I18N.L("MILEV_GREENBERETS_PASS"), { r: -4 }, "I didn't invest in my {rel} {name}'s startup."],
  ]),
  F("cousin", ADULT, "1f4b8", L("FAMILY_EVENTS_COUSIN_LOAN"), "Your {rel} {name} asks to borrow $500.", [
    [
      L("FAMILY_EVENTS_LEND_IT"),
      { m: -500, r: 9 },
      "I lent my {rel} {name} $500.",
      0.6,
      { m: -500, r: -4 },
      "My {rel} {name} never paid me back.",
    ],
    [L("KID_EVENTS_SAY_NO_2"), { r: -6 }, "I wouldn't lend my {rel} {name} money."],
  ]),
  F(
    "cousin",
    ADULT,
    "1f46a",
    L("MILEV_RAIDERS_FAMILY_REUNION"),
    "You see your {rel} {name} at the family reunion after years apart.",
    [
      [L("FAMILY_EVENTS_CATCH_UP_FOR_HOURS"), { h: 5, r: 10 }, "I caught up with my {rel} {name} at the reunion."],
      [L("FAMILY_EVENTS_SMALL_TALK_ONLY"), { r: 2 }, "I made small talk with my {rel} {name}."],
    ],
  ),
  F("cousin", ADULT, "1f476", L("FAMILY_EVENTS_COUSIN_S_KIDS"), "Your {rel} {name} introduces you to {his} kids.", [
    [L("FAMILY_EVENTS_PLAY_WITH_THEM"), { h: 4, r: 8 }, "I met my {rel} {name}'s kids."],
    [L("FAMILY_EVENTS_KEEP_MY_DISTANCE"), {}, "I kept my distance from my {rel} {name}'s kids."],
  ]),
  F("cousin", ADULT, "1f3d8-fe0f", L("KID_SOCIAL_NEW_NEIGHBOR"), "Your {rel} {name} just moved to your neighborhood.", [
    ["Help {him} move in", { r: 12 }, "I helped my {rel} {name} move in nearby."],
    [L("FAMILY_EVENTS_WAVE_FROM_MY_PORCH"), { r: 2 }, "I waved to my new neighbor, my {rel} {name}."],
  ]),
  F("cousin", ADULT, "1f6cb-fe0f", FL_I18N.L("FAMILY_EVENTS_ROOMMATE"), "Your {rel} {name} needs a roommate.", [
    [
      L("FAMILY_EVENTS_MOVE_IN_TOGETHER"),
      { m: 300, r: 10 },
      "I became roommates with my {rel} {name}.",
      0.7,
      { r: -10 },
      "Living with my {rel} {name} was a disaster.",
    ],
    [FL_I18N.L("MILEV_GREENBERETS_PASS"), {}, "I didn't move in with my {rel} {name}."],
  ]),
  F(
    "cousin",
    ADULT,
    "1f697",
    L("FAMILY_EVENTS_COUSIN_ROAD_TRIP"),
    "Your {rel} {name} wants to do a cross-country road trip.",
    [
      [L("MILEV_RANGERS_GO"), { m: -400, h: 8, r: 12 }, "I took a road trip with my {rel} {name}."],
      [L("FAMILY_EVENTS_CAN_T_MAKE_IT"), { r: -3 }, "I couldn't go on a road trip with my {rel} {name}."],
    ],
  ),
  F("cousin", ADULT, "1f4a2", L("FAMILY_EVENTS_FAMILY_FEUD"), "Your {rel} {name} said something rude about your parents.", [
    ["Confront {him}", { r: -8 }, "I confronted my {rel} {name}."],
    [L("MILEV_GENERAL_LET_IT_GO"), { r: 2, h: -2 }, "I let my {rel} {name}'s comment slide."],
  ]),
  F(
    "cousin",
    ADULT,
    "1f9ec",
    L("FAMILY_EVENTS_DNA_TEST"),
    "Your {rel} {name} took a DNA test and found surprising family history.",
    [
      [L("FAMILY_EVENTS_ASK_ABOUT_THE_RESULTS"), { s: 2, r: 7 }, "My {rel} {name} shared {his} DNA test results."],
      [L("FAMILY_EVENTS_SAY_IT_S_A_SCAM"), { r: -3 }, "I told my {rel} {name} DNA tests are a scam."],
    ],
  ),
  F("cousin", ADULT, "1f381", L("FAMILY_EVENTS_SURPRISE_GIFT"), "Your {rel} {name} sent you a surprise gift.", [
    [L("FAMILY_EVENTS_SEND_ONE_BACK"), { m: -40, r: 9 }, "My {rel} {name} and I exchanged gifts."],
    [L("FAMILY_EVENTS_SAY_THANKS"), { r: 4 }, "I thanked my {rel} {name} for a gift."],
  ]),
  F(
    "cousin",
    ADULT,
    "1f37b",
    L("FAMILY_EVENTS_BACHELOR_PARTY"),
    "Your {rel} {name} invites you to {his} bachelor party in Las Vegas.",
    [
      ["Go ($500)", { m: -500, h: 8, he: -2, r: 12 }, "I went to my {rel} {name}'s bachelor party in Vegas."],
      [FL_I18N.L("MILEV_GREENBERETS_DECLINE"), { r: -6 }, "I skipped my {rel} {name}'s bachelor party."],
    ],
  ),
  F("cousin", ADULT, "1f4bc", L("FAMILY_EVENTS_JOB_HUNT"), "Your {rel} {name} needs help finding a job.", [
    [L("FAMILY_EVENTS_MAKE_AN_INTRODUCTION"), { r: 10 }, "I helped my {rel} {name} find a job."],
    [L("FAMILY_EVENTS_SAY_I_CAN_T_HELP"), { r: -4 }, "I couldn't help my {rel} {name} find work."],
  ]),
  F(
    "cousin",
    ADULT,
    "1f3d6-fe0f",
    L("FAMILY_EVENTS_BEACH_VACATION"),
    "Your {rel} {name} invites you to share a beach house rental.",
    [
      [L("FAMILY_EVENTS_SPLIT_THE_COST"), { m: -600, h: 8, r: 10 }, "I shared a beach house with my {rel} {name}."],
      [L("FAMILY_EVENTS_TOO_EXPENSIVE"), {}, "I passed on the beach house with my {rel} {name}."],
    ],
  ),
  F("cousin", ADULT, "1f3e5", L("FAMILY_EVENTS_COUSIN_IN_THE_HOSPITAL"), "Your {rel} {name} was in a car accident.", [
    ["Visit {him}", { r: 12, h: -3 }, "I visited my {rel} {name} in the hospital."],
    [L("FAMILY_EVENTS_SEND_A_TEXT"), { r: 2 }, "I texted my {rel} {name} after {his} accident."],
  ]),
  F(
    "cousin",
    ADULT,
    "1f399-fe0f",
    L("FAMILY_EVENTS_COUSIN_S_PODCAST"),
    "Your {rel} {name} started a podcast and wants you as a guest.",
    [
      [L("FAMILY_EVENTS_BE_A_GUEST"), { h: 4, r: 8 }, "I was a guest on my {rel} {name}'s podcast."],
      [FL_I18N.L("MILEV_GREENBERETS_DECLINE"), { r: -3 }, "I declined to be on my {rel} {name}'s podcast."],
    ],
  ),
  F(
    "cousin",
    ADULT,
    "1fa99",
    L("FAMILY_EVENTS_CRYPTO_TIP"),
    "Your {rel} {name} swears a new crypto coin will make you rich.",
    [
      [
        "Buy $500",
        { m: -500 },
        "I bought crypto on my {rel} {name}'s tip.",
        0.25,
        { m: 2e3, h: 6 },
        "My {rel} {name}'s crypto tip quadrupled!",
      ],
      [L("MILEV_GENERAL_IGNORE_IT"), {}, "I ignored my {rel} {name}'s crypto tip."],
    ],
  ),
]),
  (() => {
    const e = (e) => relAge(e),
      a = () => state.parents.filter((e) => !e.dead),
      r = () => state.parents.some((e) => "Mother" === e.role && !e.dead),
      n = (a) => (
        null == a.married && (a.married = e(a) >= 24 && Math.random() < Math.min(0.75, (e(a) - 20) / 25)),
        a.married
      ),
      t = (a) => (
        null == a.kids && (a.kids = n(a) && e(a) >= 26 ? Math.floor(3 * Math.random()) : 0), a.kids
      ),
      o = (e) => {
        (e.married = !0), (e.spouse = uname("f" === e.g ? "m" : "f")), (e.spouseLast = any(LAST));
      },
      i = (e) => {
        (e.married = !1), (e.divorced = (e.divorced || 0) + 1);
      },
      s = (a, r) => (n) => e(n) >= a && e(n) <= r,
      l = (a) => e(a) > state.age,
      m = (a) => e(a) < state.age,
      h =
        (...e) =>
        (a) =>
          e.every((e) => e(a)),
      d = (e) => {
        const a = "sibling" === e.kind ? "nibling" : "auntuncle" === e.kind ? "cousin" : "cousinkid",
          r = "f" === e.g && e.married && e.spouseLast ? e.spouseLast : e.last,
          n = newBaby(a, r);
        return (
          (n.parentOf = `${e.first} ${e.last}`),
          (e.kids = (e.kids || 0) + 1),
          { baby: n.first, babyKind: "m" === n.g ? "boy" : "girl" }
        );
      };
    (window.FAMILY_RULES = {
      "Secret Candy": { when: () => a().length > 0 },
      "Old Car Ride": { when: (a) => e(a) < 88 },
      "Truck Lessons": { when: (a) => state.age >= 15 && e(a) < 85 },
      "Graduation Gift": { when: () => state.age >= 17 },
      "Curfew Cover": { when: (e) => !e.nursing },
      "Nursing Home": {
        when: (a) => e(a) >= 75 && !a.nursing && !a.livesWithYou,
        happen: (e) => {
          e.nursing = !0;
        },
      },
      "Move In": {
        when: (a) => e(a) >= 78 && !a.nursing && !a.livesWithYou,
        choice: {
          0: (e) => {
            e.livesWithYou = !0;
          },
          1: (e) => {
            e.nursing = !0;
          },
        },
      },
      Downsizing: { when: (e) => !e.nursing && !e.livesWithYou },
      "50th Anniversary": {
        when: (a) =>
          (() => {
            const e = state.family.filter((e) => "grandparent" === e.kind);
            return [e.slice(0, 2), e.slice(2, 4)].some((e) => 2 === e.length && e.every((e) => !e.dead));
          })() && e(a) >= 70,
      },
      "Great-Grandkids": { when: () => !state.family.some((e) => "child" === e.kind) },
      "A Bad Fall": { when: (a) => e(a) >= 68 },
      "Bucket List Trip": { when: (a) => e(a) >= 70 },
      "Video Call": { when: (a) => e(a) >= 65 },
      "Remote War": { when: s(3, 17) },
      "Broken Toy": { when: h(s(3, 14), () => r()) },
      Tattletale: { when: h(s(4, 17), () => a().length > 0) },
      "Pillow Fight": { when: s(3, 17) },
      "Sharing a Room": { when: s(2, 17) },
      "Broken Vase": { when: h(s(3, 17), () => r()) },
      "Blanket Fort": { when: s(3, 14) },
      Copycat: { when: s(3, 12) },
      "Backseat Poking": { when: h(s(3, 14), () => a().length > 0) },
      "Bike Teacher": { when: s(4, 9) },
      Protector: { when: s(6, 17) },
      "Stolen Dessert": { when: s(3, 17) },
      "Board Game": { when: s(4, 17) },
      "Imaginary Friend": { when: s(3, 8) },
      Prank: { when: s(3, 17) },
      Babysitting: { when: h(s(1, 10), m, () => r()) },
      "Wrestling Match": { when: s(4, 17) },
      "Gift for Sibling": { when: s(2, 17) },
      "Borrowed Clothes": { when: s(10, 30) },
      "Cover Story": { when: h(s(13, 19), () => a().length > 0) },
      "Diary Snoop": { when: s(8, 20) },
      "Crush on My Friend": { when: s(11, 25) },
      "Car Sharing": { when: h(s(16, 25), () => state.age >= 16) },
      "In Trouble at School": { when: s(6, 17) },
      "Game Night": { when: s(8, 30) },
      "House Party": { when: h(s(15, 22), () => a().length > 0) },
      "Team Up": { when: h(s(6, 25), () => a().length > 0) },
      Embarrassed: { when: s(8, 30) },
      "Missing Money": { when: s(8, 30) },
      "School Ride": { when: h(s(5, 17), m, () => state.age >= 16 && r()) },
      "Garage Band": { when: s(12, 25) },
      "Zit Joke": { when: s(8, 25) },
      "Breakup Support": { when: s(13, 40) },
      "College Letter": {
        when: s(17, 18),
        happen: (e) => {
          e.college = !0;
        },
      },
      "Loan Request": { when: s(20, 80) },
      "Business Idea": { when: s(22, 70) },
      "Hosting Holidays": { when: s(22, 85) },
      "Sibling Wedding": {
        when: (e) => s(20, 70)(e) && !n(e),
        happen: (e) => {
          o(e);
        },
      },
      "Babysit the Kids": { when: (a) => t(a) > 0 && e(a) < 60 },
      "Divorce Support": {
        when: (e) => n(e),
        happen: (e) => {
          i(e);
        },
      },
      "Favorite Child": { when: () => a().length > 0 },
      "Moving Away": {
        when: (e) => !e.away && s(20, 70)(e),
        happen: (e) => {
          e.away = !0;
        },
      },
      "Job Loss": {
        when: (e) => s(22, 64)(e) && !(e.prof && /Unemployed|Retired/.test(e.prof.job)),
        happen: (e) => {
          e.prof && (e.prof.job = FL_I18N.L("FAMILY_EVENTS_UNEMPLOYED"));
        },
      },
      "Road Trip": { when: s(20, 75) },
      "Surprise Party": { when: s(39, 40) },
      "Inheritance Fight": {
        when: () => {
          return (
            (e = 3),
            state.parents.some((a) => a.dead && state.age - a.diedAt <= e) ||
              state.family.some((a) => a.dead && "grandparent" === a.kind && state.age - a.diedAt <= e)
          );
          var e;
        },
      },
      "New Baby": { when: (e) => s(20, 44)(e) && ("f" === e.g || n(e)) && t(e) < 4, happen: d },
      "Couch Surfing": { when: s(18, 80) },
      "Wedding Invite": {
        when: (a) => !n(a) && e(a) < 70,
        happen: (e) => {
          o(e);
        },
      },
      "Uncle's Divorce": {
        when: (e) => n(e),
        happen: (e) => {
          i(e);
        },
      },
      "Wedding Toast": {
        when: () => state.family.some((e) => "cousin" === e.kind && !e.dead && relAge(e) >= 20),
        happen: () => {
          const e = state.family.find((e) => "cousin" === e.kind && !e.dead && relAge(e) >= 20 && !e.married);
          e && o(e);
        },
      },
      "Family Feud": { when: () => a().length > 0 },
      "Retirement Party": {
        when: (a) => e(a) >= 58,
        happen: (e) => {
          e.prof && (e.prof.job = FL_I18N.L("FAMILY_EVENTS_RETIRED"));
        },
      },
      "Big Birthday": {
        when: (a) => ("grandparent" === a.kind ? e(a) >= 70 && e(a) % 10 == 9 : s(59, 60)(a)),
      },
      "Midlife Crisis": { when: s(40, 58) },
      "Summer Job": { when: () => state.age >= 14 },
      "Investment Pitch": { when: () => state.age >= 18 },
      Babysitter: { when: () => state.age <= 11 },
      "Needs a Place": { when: () => state.age >= 21 },
      "Bad Word": { when: l },
      "Grade Rivalry": { when: h(s(6, 18), () => a().length > 0) },
      "Hand-Me-Downs": { when: l },
      "Cousin's Car": { when: s(16, 20) },
      "College Visit": { when: s(18, 23) },
      "Job Connection": { when: s(16, 40) },
      "Prom Date": { when: h(s(16, 18), () => state.age >= 16) },
      "Sports Rivalry": { when: s(14, 18) },
      "Cousin's Party": { when: s(4, 19) },
      "Cousin's Wedding": {
        when: (e) => s(20, 60)(e) && !n(e),
        happen: (e) => {
          o(e);
        },
      },
      "Bachelor Party": { when: (e) => s(21, 50)(e) && !n(e) },
      "Cousin's Kids": { when: (e) => t(e) > 0 || (s(26, 50)(e) && n(e) && (e.kids = 1)) },
      Roommate: { when: (e) => s(19, 40)(e) && !n(e) },
      Startup: { when: s(22, 60) },
      "Cousin Loan": { when: s(20, 80) },
    }),
      (window.FAMILY_FACTS = { married: n, kids: t, birth: d, wed: o, unwed: i });
  })();
