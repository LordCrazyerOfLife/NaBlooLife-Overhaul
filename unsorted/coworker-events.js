/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
const CW = (e, t, i, r) => ({ i: e, p: "cw", t: t, d: i, c: r });
window.COWORKER_EVENTS = [
  CW("1f382", L("COWORKER_EVENTS_OFFICE_BIRTHDAY"), "It's {first}'s birthday and someone brought a cake.", [
    [L("COWORKER_EVENTS_SING_LOUDLY"), { h: 4, r: 8 }, "I sang happy birthday to {first}."],
    ["Give {him} a gift", { m: -20, r: 14 }, "I gave {first} a birthday gift."],
    [L("COWORKER_EVENTS_SKIP_THE_PARTY"), { r: -4 }, "I skipped {first}'s birthday party."],
  ]),
  CW("2615", L("COWORKER_EVENTS_COFFEE_RUN"), "{first} offers to grab you a coffee.", [
    [L("COWORKER_EVENTS_SAY_YES_THANKS"), { h: 3, r: 6 }, "{first} brought me a coffee."],
    ["Offer to buy {his} too", { m: -6, r: 10 }, "I bought {first} a coffee."],
    [L("KID_EVENTS_NO_THANKS"), {}, "I passed on a coffee from {first}."],
  ]),
  CW("1f374", L("COWORKER_EVENTS_LUNCH_INVITE"), "{first} invites you to grab lunch together.", [
    [L("COWORKER_EVENTS_GO_TO_LUNCH"), { m: -15, h: 4, r: 10 }, "I had lunch with my coworker {first}."],
    [L("COWORKER_EVENTS_BRING_MY_OWN_AND_JOIN"), { r: 7 }, "I ate lunch with {first} in the break room."],
    [L("COWORKER_EVENTS_EAT_ALONE"), { r: -3 }, L("COWORKER_EVENTS_I_ATE_LUNCH_ALONE")],
  ]),
  CW("1f92b", L("COWORKER_EVENTS_OFFICE_GOSSIP"), "{first} leans in with juicy gossip about the boss.", [
    [L("COWORKER_EVENTS_LISTEN_EAGERLY"), { h: 3, r: 6 }, "{first} told me some juicy gossip."],
    [L("MILEV_DELTA_CHANGE_THE_SUBJECT"), { w: 2 }, "I avoided office gossip with {first}."],
    [L("COWORKER_EVENTS_REPORT_IT_TO_THE_BOSS"), { w: 4, r: -20 }, "I told the boss about {first}'s gossip."],
  ]),
  CW("1f62d", L("COWORKER_EVENTS_BAD_DAY"), "You find {first} crying quietly in the break room.", [
    ["Comfort {him}", { r: 14, h: 2 }, "I comforted {first} after a bad day."],
    ["Give {him} space", { r: 2 }, "I gave {first} some space."],
    [L("COWORKER_EVENTS_PRETEND_I_DIDN_T_SEE"), { r: -5 }, "I ignored {first} crying."],
  ]),
  CW("1f4bc", L("COWORKER_EVENTS_CREDIT_STEALER"), "{first} took credit for your work in front of the boss.", [
    ["Confront {him} privately", { w: 2, r: -6 }, "I confronted {first} for stealing credit."],
    ["Call {him} out publicly", { w: 5, r: -18 }, "I called out {first} in front of everyone."],
    [L("MILEV_DELTA_LET_IT_SLIDE"), { h: -4 }, "I let {first} take credit for my work."],
  ]),
  CW("1f48c", L("COWORKER_EVENTS_OFFICE_CRUSH"), "You think {first} has a crush on you.", [
    [
      "Ask {him} out",
      { h: 8, r: 15 },
      "{first} and I went on a date!",
      0.6,
      { h: -6, r: -8 },
      "{first} turned me down. Awkward.",
    ],
    [L("WORK_EVENTS_KEEP_IT_PROFESSIONAL"), { w: 2 }, "I kept things professional with {first}."],
  ]),
  CW("1f4b8", L("COWORKER_EVENTS_BORROWING_MONEY"), "{first} asks to borrow $50 until payday.", [
    [
      L("FAMILY_EVENTS_LEND_IT"),
      { m: -50, r: 10 },
      "I lent {first} $50.",
      0.7,
      { m: -50, r: -5 },
      "{first} never paid me back.",
    ],
    [L("COWORKER_EVENTS_SAY_NO_POLITELY"), { r: -4 }, "I didn't lend {first} money."],
  ]),
  CW("1f3c3", L("COWORKER_EVENTS_COVERING_SHIFT"), "{first} begs you to cover their shift this weekend.", [
    [L("MILEV_RANGERS_COVER_IT"), { w: 3, m: 80, r: 12, h: -2 }, "I covered {first}'s weekend shift."],
    [FL_I18N.L("MILEV_GREENBERETS_DECLINE"), { r: -6 }, "I wouldn't cover {first}'s shift."],
  ]),
  CW("1f634", L("COWORKER_EVENTS_NAPPING_COWORKER"), "{first} is asleep at their station.", [
    ["Wake {him} up", { r: 8 }, "I woke {first} before the boss saw."],
    [L("COWORKER_EVENTS_TAKE_A_FUNNY_PHOTO"), { h: 3, r: -8 }, "I snapped a photo of {first} sleeping."],
    ["Report {him}", { w: 4, r: -20 }, "I reported {first} for sleeping on the job."],
  ]),
  CW("1f381", L("COWORKER_EVENTS_SECRET_SANTA"), "You drew {first} for Secret Santa.", [
    [L("COWORKER_EVENTS_BUY_A_THOUGHTFUL_GIFT"), { m: -30, r: 14 }, "I got {first} a thoughtful Secret Santa gift."],
    [L("FAMILY_EVENTS_REGIFT_SOMETHING"), { r: -4, h: 2 }, "I regifted something to {first} for Secret Santa."],
    [
      L("COWORKER_EVENTS_GIVE_A_GAG_GIFT"),
      { h: 4 },
      "I gave {first} a gag gift.",
      0.6,
      { r: -8 },
      "{first} didn't laugh at my gag gift.",
    ],
  ]),
  CW("1f4f1", L("COWORKER_EVENTS_PHONE_NUMBER"), "{first} asks for your phone number.", [
    [L("KID_EVENTS_SHARE_IT"), { r: 8 }, "I gave {first} my number."],
    [L("COWORKER_EVENTS_GIVE_A_FAKE_ONE"), { h: 2, r: -10 }, "I gave {first} a fake phone number."],
  ]),
  CW("1f3b5", L("COWORKER_EVENTS_LOUD_MUSIC"), "{first} keeps blasting music from their phone.", [
    [L("COWORKER_EVENTS_ASK_NICELY_TO_TURN_IT"), { r: -2 }, "I asked {first} to turn down the music."],
    [L("KID_SOCIAL_SING_ALONG"), { h: 4, r: 6 }, "I sang along to {first}'s music."],
    [L("COWORKER_EVENTS_COMPLAIN_TO_THE_BOSS"), { w: 2, r: -12 }, "I complained about {first}'s music."],
  ]),
  CW("1f37f", L("COWORKER_EVENTS_MICROWAVE_FISH"), "{first} microwaved fish in the break room. The smell is unbearable.", [
    [L("COWORKER_EVENTS_SAY_SOMETHING"), { r: -5 }, "I told {first} to stop microwaving fish."],
    [L("COWORKER_EVENTS_LEAVE_A_PASSIVE_AGGRESSIVE_NOTE"), { h: 3, r: -8 }, L("COWORKER_EVENTS_I_LEFT_A_NOTE_ABOUT")],
    [L("COWORKER_EVENTS_SUFFER_IN_SILENCE"), { h: -3 }, L("COWORKER_EVENTS_I_SUFFERED_THROUGH_THE_FISH")],
  ]),
  CW("1f4a1", L("COWORKER_EVENTS_GREAT_IDEA"), "{first} shares a brilliant idea with you before a meeting.", [
    ["Encourage {him} to share it", { r: 12 }, "I encouraged {first} to pitch {his} idea."],
    [
      L("COWORKER_EVENTS_STEAL_THE_IDEA"),
      { w: 6, r: -20 },
      "I pitched {first}'s idea as my own.",
      0.6,
      { w: -10, r: -25 },
      "Everyone found out I stole {first}'s idea.",
    ],
  ]),
  CW("1f697", FL_I18N.L("COWORKER_EVENTS_CARPOOL"), "{first} lives nearby and suggests carpooling.", [
    [L("COWORKER_EVENTS_CARPOOL_TOGETHER"), { m: 40, r: 10 }, "I started carpooling with {first}."],
    [L("COWORKER_EVENTS_KEEP_DRIVING_ALONE"), {}, L("COWORKER_EVENTS_I_KEPT_DRIVING_TO_WORK")],
  ]),
  CW("1f3c0", L("COWORKER_EVENTS_AFTER_WORK_GAME"), "{first} invites you to a pickup basketball game after work.", [
    [
      FL_I18N.L("KID_EVENTS_PLAY"),
      { he: 3, h: 4, r: 9 },
      "I played basketball with {first} after work.",
      0.85,
      { he: -6, hit: 1 },
      "I twisted my ankle playing basketball with {first}.",
    ],
    [L("MILEV_PARARESCUE_GO_HOME"), {}, L("COWORKER_EVENTS_I_SKIPPED_THE_AFTER_WORK")],
  ]),
  CW("1f37b", L("COWORKER_EVENTS_HAPPY_HOUR"), "{first} wants you to come to happy hour.", [
    [L("COWORKER_EVENTS_GO_AND_HAVE_A_FEW"), { m: -30, h: 5, he: -1, r: 10 }, "I went to happy hour with {first}."],
    [L("COWORKER_EVENTS_GO_BUT_DRINK_SODA"), { m: -8, r: 7 }, "I went to happy hour with {first} and drank soda."],
    [L("MILEV_GENERAL_SKIP_IT"), { r: -3 }, L("COWORKER_EVENTS_I_SKIPPED_HAPPY_HOUR")],
  ]),
  CW("1f4ac", L("COWORKER_EVENTS_RUMOR_ABOUT_YOU"), "You hear {first} has been spreading rumors about you.", [
    [
      "Confront {him}",
      { r: -8 },
      "I confronted {first} about spreading rumors.",
      0.5,
      { he: -4, r: -15, hit: 1 },
      "Confronting {first} turned into a shoving match.",
    ],
    [L("COWORKER_EVENTS_SPREAD_A_RUMOR_BACK"), { h: 2, r: -15 }, "I spread a rumor about {first}."],
    [L("COWORKER_EVENTS_RISE_ABOVE_IT"), { w: 2 }, "I ignored {first}'s rumors."],
  ]),
  CW("1f91d", L("COWORKER_EVENTS_NEW_HIRE"), "{first} just started and looks totally lost.", [
    ["Show {him} around", { w: 3, r: 14 }, "I showed the new hire, {first}, around."],
    ["Let {him} figure it out", { r: -4 }, "I let {first} figure things out alone."],
  ]),
  CW("1f4dd", L("COWORKER_EVENTS_MISTAKE_SPOTTED"), "You notice a big mistake in {first}'s work.", [
    ["Quietly tell {him}", { r: 10, w: 2 }, "I helped {first} fix a mistake quietly."],
    [L("COWORKER_EVENTS_TELL_THE_BOSS"), { w: 4, r: -14 }, "I reported {first}'s mistake to the boss."],
    [L("MILEV_RANGERS_SAY_NOTHING"), {}, "I said nothing about {first}'s mistake."],
  ]),
  CW("1f604", L("COWORKER_EVENTS_INSIDE_JOKE"), "{first} cracks a joke only the two of you get.", [
    [L("COWORKER_EVENTS_LAUGH_HYSTERICALLY"), { h: 5, r: 8 }, "{first} and I have an inside joke now."],
    [L("COWORKER_EVENTS_SMILE_POLITELY"), { r: 2 }, "I smiled at {first}'s joke."],
  ]),
  CW("1f3c6", FL_I18N.L("COWORKER_EVENTS_COMPETITION"), "{first} challenges you to see who can work the hardest this week.", [
    [
      L("COWORKER_EVENTS_ACCEPT_THE_CHALLENGE"),
      { w: 7, r: 5 },
      "I beat {first} in a work competition.",
      0.5,
      { w: 4, r: 5 },
      "{first} beat me in a work competition.",
    ],
    [FL_I18N.L("MILEV_GREENBERETS_DECLINE"), {}, "I declined {first}'s challenge."],
  ]),
  CW("1f621", L("COWORKER_EVENTS_RUDE_COMMENT"), "{first} makes a rude comment about your outfit.", [
    [L("COWORKER_EVENTS_CLAP_BACK"), { h: 4, r: -10 }, "I clapped back at {first}'s rude comment."],
    [L("MILEV_GENERAL_LAUGH_IT_OFF"), { r: 2 }, "I laughed off {first}'s comment."],
    [L("COWORKER_EVENTS_TELL_HR"), { w: 2, r: -12 }, "I reported {first} to HR."],
  ]),
  CW("1f36a", L("COWORKER_EVENTS_HOMEMADE_TREATS"), "{first} brought homemade cookies for everyone.", [
    ["Eat a bunch and compliment {him}", { h: 4, r: 10 }, "{first} made amazing cookies."],
    [L("COWORKER_EVENTS_TAKE_ONE_POLITELY"), { r: 4 }, "I tried one of {first}'s cookies."],
    [L("COWORKER_EVENTS_SAY_THEY_RE_DRY"), { h: 1, r: -12 }, "I told {first} the cookies were dry."],
  ]),
  CW("1f4f8", L("COWORKER_EVENTS_EMBARRASSING_PHOTO"), "{first} posted an embarrassing photo of you online.", [
    ["Ask {him} to take it down", { r: -3 }, "I asked {first} to delete an embarrassing photo."],
    ["Post one of {him} back", { h: 4, r: -8 }, "I got revenge on {first} with a photo."],
  ]),
  CW("1f912", L("COWORKER_EVENTS_SICK_COWORKER"), "{first} came to work sick and keeps coughing near you.", [
    ["Tell {him} to go home", { r: -3, he: 1 }, "I told {first} to go home sick."],
    [
      "Bring {him} some tea",
      { r: 10 },
      "I brought sick {first} some tea.",
      0.6,
      { he: -6, r: 10 },
      "I caught {first}'s cold.",
    ],
  ]),
  CW("1f3ae", L("COWORKER_EVENTS_GAMING_BUDDY"), "{first} plays the same video game as you.", [
    [L("COWORKER_EVENTS_PLAY_ONLINE_TOGETHER_TONIGHT"), { h: 5, r: 12 }, "I played video games online with {first}."],
    [L("COWORKER_EVENTS_KEEP_WORK_AND_GAMES_SEPARATE"), {}, L("COWORKER_EVENTS_I_KEPT_GAMING_SEPARATE_FROM")],
  ]),
  CW("1f4b5", L("COWORKER_EVENTS_RAISE_RUMOR"), "{first} says {he} got a bigger raise than you.", [
    [
      L("COWORKER_EVENTS_ASK_THE_BOSS_ABOUT_IT"),
      { w: 2 },
      L("COWORKER_EVENTS_I_ASKED_THE_BOSS_ABOUT"),
      0.4,
      { m: 1e3 },
      L("COWORKER_EVENTS_THE_BOSS_GAVE_ME_A"),
    ],
    [L("FAMILY_EVENTS_GET_JEALOUS"), { h: -4, r: -6 }, "I got jealous of {first}'s raise."],
    ["Congratulate {him}", { r: 8 }, "I congratulated {first} on {his} raise."],
  ]),
  CW("1f97a", L("COWORKER_EVENTS_HELP_ME_MOVE"), "{first} asks you to help {him} move apartments this weekend.", [
    [FL_I18N.L("COWORKER_EVENTS_HELP"), { he: -2, r: 15 }, "I helped {first} move apartments."],
    [L("FAMILY_EVENTS_MAKE_AN_EXCUSE"), { r: -6 }, "I made an excuse not to help {first} move."],
  ]),
  CW("1f6ab", L("COWORKER_EVENTS_LUNCH_THIEF"), "Someone keeps stealing your lunch from the fridge. You suspect {first}.", [
    [
      "Confront {him}",
      { r: -8 },
      "I accused {first} of stealing my lunch.",
      0.5,
      { h: 4, r: -12 },
      "{first} admitted to eating my lunch.",
    ],
    [L("COWORKER_EVENTS_LEAVE_A_SPICY_DECOY_LUNCH"), { h: 6, r: -5 }, L("COWORKER_EVENTS_I_CAUGHT_THE_LUNCH_THIEF")],
  ]),
  CW("1f392", L("COWORKER_EVENTS_KID_AT_WORK"), "{first} had to bring {his} kid to work today.", [
    [L("COWORKER_EVENTS_ENTERTAIN_THE_KID"), { h: 4, r: 10 }, "I kept {first}'s kid entertained at work."],
    [L("COWORKER_EVENTS_COMPLAIN_ABOUT_IT"), { r: -8 }, "I complained about {first}'s kid being at work."],
  ]),
  CW("1f9d1-200d-1f4bb", L("PARENT_EVENTS_TECH_HELP"), "{first} can't figure out how to use the new computer system.", [
    ["Teach {him}", { r: 10, s: 1 }, "I taught {first} the new computer system."],
    ["Do it for {him}", { r: 6, w: -1 }, "I did {first}'s computer work for {him}."],
    ["Laugh at {him}", { h: 2, r: -10 }, "I laughed at {first} for struggling with computers."],
  ]),
  CW("1f47b", L("COWORKER_EVENTS_HAUNTED_BREAK_ROOM"), "{first} swears the break room is haunted.", [
    [L("COWORKER_EVENTS_INVESTIGATE_TOGETHER"), { h: 4, r: 8 }, '{first} and I investigated the "haunted" break room.'],
    [L("COWORKER_EVENTS_MAKE_SPOOKY_NOISES_LATER"), { h: 5, r: -4 }, "I scared {first} with spooky noises."],
  ]),
  CW("1f3a4", L("COWORKER_EVENTS_KARAOKE_NIGHT"), "{first} invites you to karaoke night with the team.", [
    [L("COWORKER_EVENTS_SING_A_POWER_BALLAD"), { h: 6, r: 10 }, "I belted a power ballad at karaoke with {first}."],
    [L("KID_EVENTS_JUST_WATCH"), { h: 2, r: 4 }, L("COWORKER_EVENTS_I_WATCHED_MY_COWORKERS_DO")],
    [L("KID_EVENTS_STAY_HOME"), {}, L("COWORKER_EVENTS_I_SKIPPED_KARAOKE_NIGHT")],
  ]),
  CW("1f454", L("COWORKER_EVENTS_INTERVIEW_ADVICE"), "{first} is interviewing for a job elsewhere and asks for advice.", [
    ["Help {him} prep", { r: 12 }, "I helped {first} prep for a job interview."],
    [L("COWORKER_EVENTS_TELL_THE_BOSS"), { w: 3, r: -20 }, "I told the boss {first} was job hunting."],
  ]),
  CW("1f4d6", L("COWORKER_EVENTS_BOOK_CLUB"), "{first} wants to start a book club at work.", [
    [L("COWORKER_EVENTS_JOIN_IT"), { s: 3, r: 8 }, "I joined {first}'s work book club."],
    [FL_I18N.L("MILEV_GREENBERETS_PASS"), {}, L("COWORKER_EVENTS_I_PASSED_ON_THE_BOOK")],
  ]),
  CW("1f3c8", L("COWORKER_EVENTS_FANTASY_LEAGUE"), "{first} invites you to the office fantasy football league.", [
    [
      L("COWORKER_EVENTS_JOIN_FOR_20"),
      { m: -20, h: 3, r: 8 },
      L("COWORKER_EVENTS_I_JOINED_THE_OFFICE_FANTASY"),
      0.3,
      { m: 200 },
      L("COWORKER_EVENTS_I_WON_THE_OFFICE_FANTASY"),
    ],
    [FL_I18N.L("MILEV_GREENBERETS_PASS"), {}, L("COWORKER_EVENTS_I_SKIPPED_THE_FANTASY_LEAGUE")],
  ]),
  CW("1f62a", FL_I18N.L("MILEV_RANGERS_BURNOUT"), "{first} confides that {he}'s completely burned out.", [
    ["Listen and support {him}", { r: 12 }, "I supported {first} through burnout."],
    ["Suggest {he} take time off", { r: 8 }, "I encouraged {first} to take a break."],
  ]),
  CW("1f9fc", L("COWORKER_EVENTS_MESSY_WORKSPACE"), "{first}'s workspace is a disgusting mess next to yours.", [
    [L("COWORKER_EVENTS_OFFER_TO_HELP_CLEAN"), { r: 6 }, "I helped {first} clean {his} workspace."],
    [L("COWORKER_EVENTS_COMPLAIN_LOUDLY"), { r: -10 }, "I complained about {first}'s mess."],
  ]),
  CW("1f4a5", L("COWORKER_EVENTS_HEATED_ARGUMENT"), "You and {first} get into a heated argument about work.", [
    [L("COWORKER_EVENTS_APOLOGIZE_FIRST"), { r: 6 }, "I apologized to {first} after an argument."],
    [
      L("FAMILY_EVENTS_KEEP_ARGUING"),
      { h: 2, r: -12 },
      "I kept arguing with {first}.",
      0.7,
      { he: -6, r: -18, hit: 1 },
      "My argument with {first} got physical.",
    ],
  ]),
  CW("1f61c", L("COWORKER_EVENTS_PRANK_WAR"), "{first} filled your locker with balloons. It's a prank war.", [
    [
      "Prank {him} back",
      { h: 6, r: 8 },
      "I got {first} back in our prank war.",
      0.7,
      { w: -5 },
      L("COWORKER_EVENTS_THE_BOSS_SHUT_DOWN_OUR"),
    ],
    [L("COWORKER_EVENTS_DECLARE_A_TRUCE"), { r: 4 }, L("COWORKER_EVENTS_I_DECLARED_A_TRUCE_IN")],
  ]),
  CW("1f4c5", L("COWORKER_EVENTS_VACATION_SWAP"), "{first} wants the same vacation week you requested.", [
    ["Let {him} have it", { r: 12, h: -3 }, "I gave {first} the vacation week."],
    [L("FAMILY_EVENTS_KEEP_IT"), { h: 3, r: -6 }, L("COWORKER_EVENTS_I_KEPT_MY_VACATION_WEEK")],
  ]),
  CW("1f64f", L("MILEV_DELTA_FAMILY_EMERGENCY"), "{first} has a family emergency and needs to leave immediately.", [
    ["Cover {his} work", { w: 2, r: 15 }, "I covered {first}'s work during a family emergency."],
    [L("COWORKER_EVENTS_LET_THE_BOSS_HANDLE_IT"), { r: -2 }, "I left {first}'s emergency to the boss."],
  ]),
  CW("1f4f0", L("FAMILY_EVENTS_WEDDING_INVITE"), "{first} invited you to {his} wedding.", [
    [L("FAMILY_EVENTS_ATTEND_WITH_A_GIFT"), { m: -75, h: 6, r: 16 }, "I went to {first}'s wedding."],
    [L("FAMILY_EVENTS_SEND_A_CARD"), { r: 3 }, "I sent {first} a wedding card."],
    [FL_I18N.L("MILEV_GREENBERETS_DECLINE"), { r: -6 }, "I skipped {first}'s wedding."],
  ]),
  CW("1f476", L("FAMILY_EVENTS_NEW_BABY"), "{first} just had a baby and is passing around photos.", [
    [L("COWORKER_EVENTS_GUSH_OVER_THE_PHOTOS"), { r: 10 }, "I gushed over {first}'s baby photos."],
    [L("COWORKER_EVENTS_CHIP_IN_FOR_A_GIFT"), { m: -20, r: 12 }, "I chipped in for {first}'s baby gift."],
  ]),
  CW("1f644", "Know-It-All", "{first} keeps correcting everything you do.", [
    ["Thank {him} sarcastically", { h: 3, r: -6 }, "I sarcastically thanked {first} for correcting me."],
    [L("COWORKER_EVENTS_ACTUALLY_LISTEN"), { s: 2, w: 2 }, "I learned something from {first}."],
    ["Snap at {him}", { r: -12 }, "I snapped at {first}."],
  ]),
  CW("1f381", L("COWORKER_EVENTS_THANK_YOU_GIFT"), "{first} left a thank-you note and candy on your desk.", [
    ["Thank {him} back", { h: 4, r: 10 }, "{first} left me a thank-you note."],
  ]),
  CW("1f3c3", L("WORK_EVENTS_RUNNING_LATE"), "{first} asks you to clock {him} in because {he}'s running late.", [
    [
      L("MILEV_RANGERS_DO_IT"),
      { r: 10 },
      "I clocked {first} in early.",
      0.6,
      { w: -12, r: 5 },
      "We got caught clocking {first} in. I was written up.",
    ],
    [FL_I18N.L("MILEV_GENERAL_REFUSE"), { r: -8, w: 1 }, "I refused to clock {first} in."],
  ]),
  CW("1f60d", L("COWORKER_EVENTS_OFFICE_ROMANCE"), "You catch {first} kissing another coworker in the supply closet.", [
    [L("KID_EVENTS_KEEP_THE_SECRET"), { r: 12 }, "I kept {first}'s office romance a secret."],
    [L("KID_EVENTS_TELL_EVERYONE"), { h: 4, r: -20 }, "I told everyone about {first}'s office romance."],
  ]),
  CW("1f455", L("COWORKER_EVENTS_MATCHING_OUTFITS"), "You and {first} showed up wearing the exact same outfit.", [
    [L("COWORKER_EVENTS_TAKE_A_PHOTO_TOGETHER"), { h: 5, r: 8 }, "{first} and I accidentally wore matching outfits."],
    [L("KID_SOCIAL_GO_HOME_AND_CHANGE"), { w: -2 }, "I changed clothes to avoid matching {first}."],
  ]),
  CW("1f4a4", L("COWORKER_EVENTS_LONG_MEETING"), "{first} keeps whispering jokes during a long meeting.", [
    [
      L("PARENT_EVENTS_LAUGH_ALONG"),
      { h: 4, r: 6 },
      "I laughed at {first}'s jokes during a meeting.",
      0.6,
      { w: -5 },
      L("COWORKER_EVENTS_WE_GOT_CAUGHT_LAUGHING_DURING"),
    ],
    ["Shush {him}", { w: 2, r: -4 }, "I shushed {first} in a meeting."],
  ]),
  CW("1f4aa", L("COWORKER_EVENTS_GYM_PARTNER"), "{first} asks you to be {his} gym partner.", [
    [L("COWORKER_EVENTS_START_WORKING_OUT_TOGETHER"), { he: 5, l: 2, r: 10 }, "I started working out with {first}."],
    [FL_I18N.L("MILEV_GREENBERETS_DECLINE"), {}, "I declined to be {first}'s gym partner."],
  ]),
  CW("1f6ac", L("COWORKER_EVENTS_SMOKE_BREAK"), "{first} invites you on a smoke break.", [
    [L("COWORKER_EVENTS_GO_AND_CHAT_NO_SMOKING"), { r: 6 }, "I hung out with {first} on {his} smoke break."],
    [L("COWORKER_EVENTS_SMOKE_ONE_TOO"), { he: -4, r: 8 }, "I smoked a cigarette with {first}."],
    [L("MILEV_GENERAL_STAY_INSIDE"), {}, L("COWORKER_EVENTS_I_STAYED_INSIDE_DURING_THE")],
  ]),
  CW("1f62c", L("COWORKER_EVENTS_AWKWARD_ELEVATOR"), "You get stuck in an awkward silence with {first}.", [
    [L("COWORKER_EVENTS_MAKE_SMALL_TALK"), { r: 5 }, "I made small talk with {first}."],
    [L("COWORKER_EVENTS_STARE_AT_MY_PHONE"), {}, "I avoided small talk with {first}."],
  ]),
  CW("1f4b0", L("COWORKER_EVENTS_PYRAMID_SCHEME"), '{first} is pitching you a "business opportunity" selling essential oils.', [
    [
      L("COWORKER_EVENTS_BUY_IN_FOR_200"),
      { m: -200 },
      "I bought into {first}'s essential oils business.",
      0.15,
      { m: 600 },
      "Surprisingly, {first}'s oil business made me money!",
    ],
    [L("MILEV_GENERAL_POLITELY_DECLINE"), { r: -3 }, "I declined {first}'s pyramid scheme."],
  ]),
  CW("1f92a", L("COWORKER_EVENTS_DANCE_BATTLE"), "{first} challenges you to a dance battle at the company party.", [
    [
      L("COWORKER_EVENTS_BUST_A_MOVE"),
      { h: 7, r: 10 },
      "I won a dance battle against {first}!",
      0.5,
      { h: 2, r: 6 },
      "{first} out-danced me at the party.",
    ],
    [FL_I18N.L("MILEV_GREENBERETS_DECLINE"), {}, L("COWORKER_EVENTS_I_SAT_OUT_THE_DANCE")],
  ]),
  CW("1f975", L("COWORKER_EVENTS_THERMOSTAT_WAR"), "{first} keeps cranking the thermostat to 80 degrees.", [
    [L("COWORKER_EVENTS_TURN_IT_BACK_DOWN"), { r: -5 }, "I fought {first} over the thermostat."],
    [L("COWORKER_EVENTS_COMPROMISE_AT_72"), { r: 6 }, "I compromised with {first} on the thermostat."],
  ]),
  CW("1f3c5", L("COWORKER_EVENTS_AWARD_CEREMONY"), "{first} won Employee of the Month.", [
    ["Congratulate {him}", { r: 10 }, "I congratulated {first} on Employee of the Month."],
    [FL_I18N.L("KID_SOCIAL_SULK"), { h: -3, r: -4 }, "I was jealous of {first}'s award."],
  ]),
  CW("1f915", L("COWORKER_EVENTS_WORKPLACE_ACCIDENT"), "{first} slipped and hurt {his} wrist.", [
    ["Help {him} get first aid", { w: 3, r: 12 }, "I helped {first} after {he} got hurt."],
    [L("COWORKER_EVENTS_KEEP_WORKING"), { r: -6 }, "I kept working after {first} got hurt."],
  ]),
  CW("1f4ac", L("NAME_FAMILY_GROUP_CHAT"), "{first} added you to the coworkers group chat.", [
    [L("COWORKER_EVENTS_SEND_FUNNY_MEMES"), { h: 4, r: 6 }, L("COWORKER_EVENTS_I_BECAME_THE_MEME_LORD")],
    [L("COWORKER_EVENTS_MUTE_IT"), {}, L("COWORKER_EVENTS_I_MUTED_THE_WORK_GROUP")],
  ]),
  CW("1f97e", L("COWORKER_EVENTS_HIKING_TRIP"), "{first} invites you on a weekend hiking trip with coworkers.", [
    [L("PARENT_EVENTS_GO_HIKING"), { he: 4, h: 5, r: 12 }, "I went hiking with {first} and the team."],
    [L("KID_EVENTS_STAY_HOME"), {}, L("COWORKER_EVENTS_I_SKIPPED_THE_HIKING_TRIP")],
  ]),
  CW("1f4be", L("COWORKER_EVENTS_LOST_WORK"), "{first} accidentally deleted a whole day of your work.", [
    ["Forgive {him}", { r: 8, h: -3 }, "I forgave {first} for deleting my work."],
    ["Yell at {him}", { r: -14 }, "I yelled at {first} for deleting my work."],
  ]),
  CW("1f9e9", L("COWORKER_EVENTS_PUZZLE_LUNCH"), "{first} is doing a jigsaw puzzle in the break room.", [
    [L("FAMILY_EVENTS_HELP_FINISH_IT"), { s: 2, r: 8 }, "I helped {first} finish a break room puzzle."],
    [L("COWORKER_EVENTS_HIDE_ONE_PIECE"), { h: 4, r: -6 }, "I hid the last piece of {first}'s puzzle."],
  ]),
  CW("1f6b4", L("COWORKER_EVENTS_BIKE_TO_WORK"), "{first} wants to start a bike-to-work challenge.", [
    [L("COWORKER_EVENTS_JOIN_THE_CHALLENGE"), { he: 5, r: 8 }, "I joined {first}'s bike-to-work challenge."],
    [L("COWORKER_EVENTS_KEEP_DRIVING"), {}, L("COWORKER_EVENTS_I_PASSED_ON_THE_BIKE")],
  ]),
  CW("1f60e", L("COWORKER_EVENTS_COOL_SHADES"), "{first} wears sunglasses indoors all day.", [
    [L("COWORKER_EVENTS_WEAR_MINE_TOO"), { h: 4, r: 8 }, "{first} and I wore sunglasses indoors all day."],
    ["Make fun of {him}", { h: 2, r: -8 }, "I teased {first} about indoor sunglasses."],
  ]),
  CW("1f9c1", L("COWORKER_EVENTS_BAKE_OFF"), "{first} challenges you to a workplace bake-off.", [
    [
      L("COWORKER_EVENTS_BAKE_MY_BEST"),
      { m: -15, h: 5, r: 8 },
      "I won the work bake-off against {first}!",
      0.5,
      { h: 2, r: 6 },
      "{first} won the work bake-off.",
    ],
    [L("COWORKER_EVENTS_BOW_OUT"), {}, L("COWORKER_EVENTS_I_BOWED_OUT_OF_THE")],
  ]),
  CW("1f3ac", L("MILEV_RAIDERS_MOVIE_NIGHT"), "{first} invites you to see a movie this weekend.", [
    [L("MILEV_RANGERS_GO"), { m: -15, h: 5, r: 10 }, "I saw a movie with {first}."],
    [L("FAMILY_EVENTS_CAN_T_MAKE_IT"), { r: -2 }, "I couldn't make movie night with {first}."],
  ]),
  CW("1f6ae", FL_I18N.L("COWORKER_EVENTS_LITTERBUG"), "You see {first} toss trash on the floor instead of the bin.", [
    ["Pick it up for {him}", { w: 2 }, "I picked up {first}'s trash."],
    ["Call {him} out", { r: -6 }, "I called out {first} for littering."],
  ]),
  CW("1f4e2", L("COWORKER_EVENTS_BIG_ANNOUNCEMENT"), "{first} announces {he}'s quitting next month.", [
    ["Throw {him} a goodbye party", { m: -25, r: 15 }, "I threw {first} a goodbye party."],
    ["Wish {him} luck", { r: 6 }, "I wished {first} luck."],
  ]),
  CW("1f9d8", L("COWORKER_EVENTS_MEDITATION_BREAK"), "{first} invites you to a 5-minute meditation break.", [
    [L("KID_EVENTS_JOIN_IN"), { h: 4, he: 2, r: 6 }, "I meditated with {first} at work."],
    [L("COWORKER_EVENTS_KEEP_WORKING"), { w: 2 }, L("COWORKER_EVENTS_I_SKIPPED_MEDITATION_TO_KEEP")],
  ]),
  CW("1f914", L("FAMILY_EVENTS_ADVICE_NEEDED"), "{first} asks for your advice on a personal problem.", [
    [L("COWORKER_EVENTS_GIVE_THOUGHTFUL_ADVICE"), { r: 12, s: 1 }, "I gave {first} good advice."],
    ["Tell {him} to toughen up", { r: -6 }, "I told {first} to toughen up."],
  ]),
  CW("1f455", L("COWORKER_EVENTS_UGLY_SWEATER"), "The team is having an ugly sweater contest. {first} is your rival.", [
    [
      L("MILEV_GENERAL_GO_ALL_OUT"),
      { m: -25, h: 6, r: 6 },
      L("COWORKER_EVENTS_I_WON_THE_UGLY_SWEATER"),
      0.5,
      { h: 2 },
      "{first} won the ugly sweater contest.",
    ],
    [L("COWORKER_EVENTS_WEAR_A_NORMAL_SWEATER"), {}, L("COWORKER_EVENTS_I_WORE_A_NORMAL_SWEATER")],
  ]),
  CW("1f46f", L("COWORKER_EVENTS_BEST_FRIENDS"), "You and {first} have become close friends.", [
    [L("COWORKER_EVENTS_HANG_OUT_OUTSIDE_WORK"), { h: 6, r: 15 }, "{first} and I became best friends outside work."],
    [L("COWORKER_EVENTS_KEEP_IT_AT_WORK"), { r: 3 }, "I kept my friendship with {first} at work."],
  ]),
  CW("1f915", L("KID_EVENTS_FAKING_SICK"), "{first} asks you to lie that {he}'s sick so {he} can go to a concert.", [
    [
      "Cover for {him}",
      { r: 12 },
      "I covered for {first}'s fake sick day.",
      0.7,
      { w: -8, r: 5 },
      "The boss found out I lied for {first}.",
    ],
    [FL_I18N.L("MILEV_GENERAL_REFUSE"), { r: -8 }, "I refused to lie for {first}."],
  ]),
  CW("1f4e6", L("COWORKER_EVENTS_MYSTERY_PACKAGE"), "A package for {first} is delivered to your desk by mistake.", [
    ["Deliver it to {him}", { r: 6 }, "I delivered a mix-up package to {first}."],
    [
      L("COWORKER_EVENTS_PEEK_INSIDE"),
      { h: 3 },
      "I peeked inside {first}'s package.",
      0.6,
      { r: -12 },
      "{first} caught me snooping in {his} package.",
    ],
  ]),
  CW("1f6b0", L("COWORKER_EVENTS_WATER_COOLER_CHAT"), "{first} wants to chat at the water cooler.", [
    [L("COWORKER_EVENTS_CHAT_FOR_A_WHILE"), { h: 3, r: 6, w: -1 }, "I chatted with {first} at the water cooler."],
    [L("MILEV_RAIDERS_KEEP_IT_SHORT"), { w: 1, r: 1 }, "I kept water cooler talk with {first} short."],
  ]),
  CW("1f921", L("COWORKER_EVENTS_CLASS_CLOWN"), "{first} does an impression of the boss. It's hilarious.", [
    [
      FL_I18N.L("KID_SOCIAL_LAUGH"),
      { h: 5, r: 8 },
      "{first} did a hilarious impression of the boss.",
      0.7,
      { w: -6 },
      "The boss walked in during {first}'s impression.",
    ],
    ["Warn {him} the boss is coming", { r: 10 }, "I saved {first} from getting caught."],
  ]),
  CW("1f61f", L("COWORKER_EVENTS_LAYOFF_FEARS"), "Rumors of layoffs have {first} panicking.", [
    ["Reassure {him}", { r: 10 }, "I calmed {first} down about layoff rumors."],
    [L("COWORKER_EVENTS_PANIC_TOGETHER"), { h: -5, r: 6 }, "{first} and I panicked about layoffs."],
  ]),
  CW("1f4af", FL_I18N.L("COWORKER_EVENTS_TEAMWORK"), "You and {first} are paired on a big task.", [
    [L("COWORKER_EVENTS_WORK_AS_A_TEAM"), { w: 7, r: 10 }, "{first} and I crushed a team project."],
    [L("COWORKER_EVENTS_DO_IT_ALL_MYSELF"), { w: 5, r: -6 }, "I did the whole project without {first}."],
  ]),
  CW("1f5e3-fe0f", L("COWORKER_EVENTS_TALKS_TOO_MUCH"), "{first} won't stop talking while you're trying to work.", [
    [L("COWORKER_EVENTS_PUT_HEADPHONES_ON"), { w: 2, r: -3 }, "I put on headphones to escape {first}'s chatter."],
    [L("COWORKER_EVENTS_CHAT_BACK"), { h: 2, r: 6, w: -3 }, "I chatted with {first} all afternoon."],
  ]),
  CW("1f4b3", L("COWORKER_EVENTS_LOST_WALLET"), "{first} lost {his} wallet and can't afford lunch.", [
    ["Buy {him} lunch", { m: -12, r: 12 }, "I bought {first} lunch when {he} lost {his} wallet."],
    [L("KID_SOCIAL_SHARE_MY_SNACKS"), { r: 8 }, "I shared my snacks with {first}."],
  ]),
  CW("1f3b2", L("COWORKER_EVENTS_OFFICE_POOL"), "{first} is organizing an office betting pool.", [
    [L("COWORKER_EVENTS_BET_10"), { m: -10 }, L("COWORKER_EVENTS_I_BET_10_IN_THE"), 0.15, { m: 150 }, L("COWORKER_EVENTS_I_WON_THE_OFFICE_POOL")],
    [L("MILEV_PARARESCUE_STAY_OUT"), {}, L("COWORKER_EVENTS_I_STAYED_OUT_OF_THE")],
  ]),
  CW("1f436", L("COWORKER_EVENTS_PET_PHOTOS"), "{first} won't stop showing you photos of {his} dog.", [
    [L("COWORKER_EVENTS_SHOW_OFF_MY_OWN_PET"), { h: 4, r: 10 }, "{first} and I bonded over pet photos."],
    [L("COWORKER_EVENTS_FAKE_INTEREST"), { r: 2 }, "I pretended to care about {first}'s dog photos."],
  ]),
  CW("1f617", FL_I18N.L("COWORKER_EVENTS_WHISTLER"), "{first} whistles the same tune all day long.", [
    [L("COWORKER_EVENTS_WHISTLE_ALONG"), { h: 3, r: 6 }, "I whistled along with {first}."],
    ["Ask {him} to stop", { r: -5 }, "I asked {first} to stop whistling."],
  ]),
  CW("1f97d", L("COWORKER_EVENTS_SAFETY_GOGGLES"), "{first} forgot safety gear and almost got hurt.", [
    ["Lend {him} mine", { r: 10 }, "I lent {first} my safety gear."],
    [L("MILEV_GENERAL_REPORT_IT"), { w: 3, r: -8 }, "I reported {first} for a safety violation."],
  ]),
  CW("1f60a", FL_I18N.L("COWORKER_EVENTS_COMPLIMENT"), "{first} compliments you on how hard you've been working.", [
    ["Thank {him}", { h: 5, r: 8 }, "{first} complimented my hard work."],
  ]),
  CW("1f9d1-200d-1f373", L("COWORKER_EVENTS_POTLUCK_DISASTER"), "{first}'s potluck dish made half the team sick.", [
    ["Tell {him} kindly", { r: 2 }, "I kindly told {first} about {his} potluck dish."],
    [
      L("COWORKER_EVENTS_POST_ABOUT_IT_IN_THE"),
      { h: 3, r: -14 },
      "I roasted {first}'s potluck dish in the group chat.",
    ],
  ]),
  CW("1f4e3", L("COWORKER_EVENTS_SPEAKING_UP"), "The boss is unfairly blaming {first} for a mistake you made.", [
    [L("COWORKER_EVENTS_ADMIT_IT_WAS_ME"), { w: -3, r: 16 }, "I admitted a mistake to protect {first}."],
    [L("MILEV_GENERAL_STAY_QUIET"), { r: -10, h: -3 }, "I let {first} take the blame for my mistake."],
  ]),
  CW("1f3a8", L("COWORKER_EVENTS_ART_PROJECT"), "{first} drew a hilarious cartoon of the team.", [
    [L("COWORKER_EVENTS_HANG_IT_UP"), { h: 5, r: 8 }, "We hung {first}'s cartoon in the break room."],
    [L("COWORKER_EVENTS_ADD_MYSELF_AS_A_SUPERHERO"), { h: 4, r: 5 }, "I added myself to {first}'s cartoon as a superhero."],
  ]),
  CW("1f3a3", L("FAMILY_EVENTS_FISHING_TRIP"), "{first} invites you fishing on the weekend.", [
    [L("FAMILY_EVENTS_GO_FISHING"), { h: 5, r: 12 }, "I went fishing with {first}."],
    [L("FAMILY_EVENTS_SLEEP_IN"), {}, L("COWORKER_EVENTS_I_SLEPT_IN_INSTEAD_OF")],
  ]),
  CW("1f6cb-fe0f", L("COWORKER_EVENTS_COUCH_CRASH"), "{first} needs a place to stay for a few nights.", [
    ["Let {him} crash on my couch", { r: 16, h: -2 }, "{first} crashed on my couch for a few nights."],
    [L("KID_EVENTS_SAY_NO_2"), { r: -8 }, "I couldn't let {first} stay with me."],
  ]),
  CW("1f62e", L("COWORKER_EVENTS_BIG_SECRET"), "{first} tells you {he}'s secretly applying to be your boss.", [
    ["Wish {him} luck", { r: 10 }, "{first} told me {he} was applying to be the boss."],
    [L("COWORKER_EVENTS_APPLY_TOO"), { w: 3, r: -10 }, "I competed with {first} for a promotion."],
  ]),
  CW("1f911", L("COWORKER_EVENTS_LOTTERY_WIN"), "{first} won $1,000 on a scratch ticket.", [
    ["Ask {him} to celebrate", { h: 4, r: 8 }, "{first} treated me after {his} lottery win."],
    [L("COWORKER_EVENTS_ASK_FOR_A_LOAN"), { r: -6 }, "I asked {first} for a cut of {his} winnings."],
  ]),
  CW("1f9f3", L("COWORKER_EVENTS_VACATION_SOUVENIR"), "{first} brought you a souvenir from vacation.", [
    ["Thank {him}", { h: 4, r: 10 }, "{first} brought me a souvenir from vacation."],
  ]),
  CW("1f50a", L("COWORKER_EVENTS_LOUD_PHONE_CALL"), "{first} takes a loud personal call right next to you.", [
    [L("COWORKER_EVENTS_MOVE_AWAY"), {}, "I moved away from {first}'s loud call."],
    ["Shush {him}", { r: -5 }, "I shushed {first}'s phone call."],
  ]),
  CW("1f9e0", L("COWORKER_EVENTS_TRIVIA_NIGHT"), "{first} wants you on {his} pub trivia team.", [
    [
      L("COWORKER_EVENTS_JOIN_THE_TEAM"),
      { s: 3, h: 4, r: 10 },
      "I joined {first}'s trivia team.",
      0.4,
      { m: 100 },
      L("COWORKER_EVENTS_OUR_TRIVIA_TEAM_WON_100"),
    ],
    [FL_I18N.L("MILEV_GREENBERETS_PASS"), {}, L("COWORKER_EVENTS_I_SKIPPED_TRIVIA_NIGHT")],
  ]),
  CW("1f62d", FL_I18N.L("COWORKER_EVENTS_BREAKUP"), "{first} just went through a bad breakup.", [
    ["Take {him} out to cheer up", { m: -25, r: 14 }, "I cheered up {first} after {his} breakup."],
    [L("COWORKER_EVENTS_SEND_A_SUPPORTIVE_TEXT"), { r: 6 }, "I texted {first} after {his} breakup."],
  ]),
  CW("1f9f9", L("COWORKER_EVENTS_CLEANING_DUTY"), "{first} conveniently disappears every time cleanup starts.", [
    ["Call {him} out", { r: -6, w: 2 }, "I called out {first} for dodging cleanup."],
    [L("PARENT_EVENTS_DO_IT_MYSELF"), { w: 3, h: -2 }, "I did cleanup while {first} hid."],
  ]),
  CW("1f4a1", FL_I18N.L("COWORKER_EVENTS_MENTORSHIP"), "{first} is very experienced and offers to mentor you.", [
    [FL_I18N.L("MILEV_RANGERS_ACCEPT"), { s: 3, w: 6, r: 12 }, "{first} became my mentor at work."],
    [FL_I18N.L("MILEV_GREENBERETS_DECLINE"), {}, "I declined {first}'s mentorship."],
  ]),
  CW("1f914", FL_I18N.L("COWORKER_EVENTS_SNITCH"), "Someone reported you for a long break. You think it was {first}.", [
    ["Confront {him}", { r: -10 }, "I confronted {first} about snitching."],
    [L("MILEV_GENERAL_LET_IT_GO"), { h: -2 }, L("COWORKER_EVENTS_I_LET_IT_GO_WHEN")],
  ]),
  CW("1f3b3", L("COWORKER_EVENTS_BOWLING_LEAGUE"), "{first} invites you to join the company bowling league.", [
    [FL_I18N.L("KID_EVENTS_JOIN"), { h: 5, r: 10 }, "I joined the company bowling league with {first}."],
    [FL_I18N.L("MILEV_GREENBERETS_PASS"), {}, L("COWORKER_EVENTS_I_PASSED_ON_THE_BOWLING")],
  ]),
];
