/* [mod] Football Career: more events, and most of them are NOT about football.
 *
 * Adds 36 events to window.FL_FUTBOL_EVENTS (must load after futbol-events.js). Events with `life: true` are the
 * life outside the pitch (family, friends, love, money, neighbours, school, health, the internet); futbol.js
 * mixes them in so a season is no longer a string of dressing-room stories.
 * Same format as futbol-events.js: choices with `e` effects (skill, fit, fame, money, hap, coach, club, form, hype),
 * `msg`, and an optional `risk` / `riskE` / `riskMsg`.
 */
(() => {
  "use strict";
  const EV = window.FL_FUTBOL_EVENTS;
  if (!EV || window.__FL_FB_LIFE) return;
  window.__FL_FB_LIFE = true;

  const L = (o) => EV.push({ tier: "any", w: 4, life: true, ...o });

  // ------------------------------------------------------------------ family and friends
  L({
    id: "l_grandma", min: 14, title: FL_I18N.L("FUTBOL_EVENTS_GRANDMA_S_KITCHEN"), icon: "1f475",
    text: () => FL_I18N.L("FUTBOL_EVENTS_YOUR_GRANDMOTHER_CALLS_SHE_MADE"),
    choices: [
      { t: FL_I18N.L("FUTBOL_EVENTS_GO_AND_EAT_EVERYTHING"), e: { hap: 7, fit: -2 }, msg: FL_I18N.L("FUTBOL_EVENTS_THREE_PLATES_LATER_YOU_ARE") },
      { t: FL_I18N.L("FUTBOL_EVENTS_GO_BUT_EAT_LIGHT"), e: { hap: 5, fit: 1 }, msg: FL_I18N.L("FUTBOL_EVENTS_YOU_SIT_WITH_HER_FOR") },
      { t: FL_I18N.L("FUTBOL_EVENTS_SKIP_IT_FOR_REST"), e: { fit: 3, hap: -4 }, msg: FL_I18N.L("FUTBOL_EVENTS_YOU_REST_SHE_SAYS_SHE") },
    ],
  });
  L({
    id: "l_friend_wedding", min: 20, title: FL_I18N.L("FUTBOL_EVENTS_A_BEST_FRIEND_S_WEDDING"), icon: "1f492",
    text: () => FL_I18N.L("FUTBOL_EVENTS_YOUR_OLDEST_FRIEND_IS_GETTING"),
    choices: [
      { t: FL_I18N.L("LIFE1900_GO_TO_THE_WEDDING"), e: { hap: 8, coach: -3 }, msg: FL_I18N.L("FUTBOL_EVENTS_YOU_DANCE_UNTIL_TWO_IN") },
      { t: FL_I18N.L("FUTBOL_EVENTS_ASK_THE_CLUB_FOR_THE"), e: { hap: 4, club: -2 }, msg: FL_I18N.L("FUTBOL_EVENTS_THE_CLUB_GRANTS_IT_WITH"), risk: 0.35, riskE: { hap: -3, club: -5 }, riskMsg: FL_I18N.L("FUTBOL_EVENTS_THE_CLUB_SAYS_NO_YOU") },
      { t: FL_I18N.L("FUTBOL_EVENTS_STAY_FOR_THE_MATCH"), e: { form: 3, hap: -6 }, msg: FL_I18N.L("FUTBOL_EVENTS_YOU_PLAY_WELL_AND_YOUR") },
    ],
  });
  L({
    id: "l_friend_money", min: 18, title: FL_I18N.L("FUTBOL_EVENTS_A_FRIEND_ASKS_FOR_MONEY"), icon: "1f4b5",
    text: () => FL_I18N.L("FUTBOL_EVENTS_AN_OLD_FRIEND_FROM_THE"),
    choices: [
      { t: FL_I18N.L("FUTBOL_EVENTS_LEND_HIM_THE_MONEY"), e: { money: -3000, hap: 2 }, msg: FL_I18N.L("FUTBOL_EVENTS_HE_PAYS_BACK_HALF_AND"), risk: 0.5, riskE: { money: -3000, hap: -3 }, riskMsg: FL_I18N.L("FUTBOL_EVENTS_HE_NEVER_MENTIONS_IT_AGAIN") },
      { t: FL_I18N.L("FUTBOL_EVENTS_GIVE_HIM_A_SMALLER_GIFT"), e: { money: -800, hap: 3 }, msg: FL_I18N.L("FUTBOL_EVENTS_YOU_TELL_HIM_IT_IS") },
      { t: FL_I18N.L("FUTBOL_EVENTS_SAY_NO_KINDLY"), e: { hap: -2 }, msg: FL_I18N.L("FUTBOL_EVENTS_HE_SAYS_HE_UNDERSTANDS_THE") },
    ],
  });
  L({
    id: "l_sibling_game", min: 14, max: 40, title: FL_I18N.L("FUTBOL_EVENTS_YOUR_LITTLE_COUSIN_WANTS_TO"), icon: "1f9d2",
    text: () => FL_I18N.L("FUTBOL_EVENTS_YOUR_YOUNG_COUSIN_HAS_SEEN"),
    choices: [
      { t: FL_I18N.L("FUTBOL_EVENTS_SPEND_THE_AFTERNOON_WITH_HIM"), e: { hap: 6, fame: 1 }, msg: FL_I18N.L("FUTBOL_EVENTS_HE_TRIES_EVERY_TRICK_ON") },
      { t: FL_I18N.L("FUTBOL_EVENTS_INVITE_HIM_TO_TRAINING"), e: { hap: 4, club: 3 }, msg: FL_I18N.L("FUTBOL_EVENTS_THE_STAFF_LOVE_THE_KID") },
      { t: FL_I18N.L("FUTBOL_EVENTS_PROMISE_NEXT_TIME"), e: { hap: -2 }, msg: FL_I18N.L("FUTBOL_EVENTS_HE_NODS_BRAVELY_YOU_BOTH") },
    ],
  });
  L({
    id: "l_parent_visit", min: 15, max: 30, title: FL_I18N.L("FUTBOL_EVENTS_YOUR_PARENTS_WANT_TO_MOVE"), icon: "1f3e0",
    text: () => FL_I18N.L("FUTBOL_EVENTS_YOUR_PARENTS_ARE_TIRED_OF"),
    choices: [
      { t: FL_I18N.L("FUTBOL_EVENTS_HELP_THEM_MOVE"), e: { money: -6000, hap: 7 }, msg: FL_I18N.L("FUTBOL_EVENTS_A_FAMILY_DINNER_ON_A") },
      { t: FL_I18N.L("FUTBOL_EVENTS_VISIT_WHEN_YOU_CAN"), e: { hap: 1 }, msg: FL_I18N.L("FUTBOL_EVENTS_THEY_SAY_THAT_IS_FINE") },
      { t: FL_I18N.L("FUTBOL_EVENTS_SAY_IT_WOULD_BE_A"), e: { hap: -5, skill: 1 }, msg: FL_I18N.L("FUTBOL_EVENTS_YOU_WIN_A_LOT_OF") },
    ],
  });
  L({
    id: "l_old_coach", min: 20, title: FL_I18N.L("FUTBOL_EVENTS_YOUR_FIRST_COACH_CALLS"), icon: "1f9d1-200d-1f3eb",
    text: () => FL_I18N.L("FUTBOL_EVENTS_THE_MAN_WHO_TAUGHT_YOU"),
    choices: [
      { t: FL_I18N.L("FUTBOL_EVENTS_GO_AND_GIVE_A_SPEECH"), e: { hap: 7, fame: 2 }, msg: FL_I18N.L("FUTBOL_EVENTS_YOU_THANK_HIM_IN_FRONT") },
      { t: FL_I18N.L("WARD_GO_QUIETLY"), e: { hap: 5 }, msg: FL_I18N.L("FUTBOL_EVENTS_YOU_SIT_AT_THE_BACK") },
      { t: FL_I18N.L("LIFE1900_SEND_A_GIFT"), e: { money: -500, hap: 1 }, msg: FL_I18N.L("FUTBOL_EVENTS_HE_CALLS_TO_THANK_YOU") },
    ],
  });
  L({
    id: "l_reunion", min: 25, title: FL_I18N.L("FUTBOL_EVENTS_SCHOOL_REUNION"), icon: "1f393",
    text: () => FL_I18N.L("FUTBOL_EVENTS_YOUR_OLD_SCHOOL_IS_CELEBRATING"),
    choices: [
      { t: FL_I18N.L("DIRECTOR_DATA_GO_AND_SIGN_AUTOGRAPHS"), e: { hap: 5, fame: 2 }, msg: FL_I18N.L("FUTBOL_EVENTS_A_TEACHER_WHO_GAVE_YOU") },
      { t: FL_I18N.L("FUTBOL_EVENTS_GO_AS_JUST_YOURSELF"), e: { hap: 6 }, msg: FL_I18N.L("FUTBOL_EVENTS_YOU_SIT_AT_A_TABLE") },
      { t: FL_I18N.L("MILEV_GENERAL_SKIP_IT"), e: { hap: -2 }, msg: FL_I18N.L("FUTBOL_EVENTS_YOU_HAVE_A_GOOD_REASON") },
    ],
  });

  // ------------------------------------------------------------------ love and home
  L({
    id: "l_date", min: 17, title: FL_I18N.L("FUTBOL_EVENTS_A_FIRST_DATE"), icon: "1f490",
    text: () => FL_I18N.L("FUTBOL_EVENTS_SOMEONE_YOU_MET_AT_A"),
    choices: [
      { t: FL_I18N.L("FUTBOL_EVENTS_DINNER_AT_A_QUIET_PLACE"), e: { hap: 6 }, msg: FL_I18N.L("FUTBOL_EVENTS_FOUR_HOURS_GO_BY_LIKE") },
      { t: FL_I18N.L("FUTBOL_EVENTS_INVITE_THEM_TO_A_MATCH"), e: { hap: 4, fame: 1 }, msg: FL_I18N.L("FUTBOL_EVENTS_THEY_HAVE_NEVER_SEEN_A"), risk: 0.3, riskE: { hap: -2 }, riskMsg: FL_I18N.L("FUTBOL_EVENTS_THEY_ARE_BORED_BY_HALFTIME") },
      { t: FL_I18N.L("FUTBOL_EVENTS_CANCEL_YOU_ARE_TOO_BUSY"), e: { hap: -3, skill: 1 }, msg: FL_I18N.L("FUTBOL_EVENTS_YOU_TELL_YOURSELF_YOU_WILL") },
    ],
  });
  L({
    id: "l_breakup", min: 19, title: FL_I18N.L("FUTBOL_EVENTS_A_HARD_CONVERSATION"), icon: "1f494",
    text: () => "Your partner says they are tired of how little time you have. It is not an argument; it is a quiet kitchen table and a long silence.",
    choices: [
      { t: FL_I18N.L("DEATH_AND_PROMISE_TO_CHANGE"), e: { hap: 3, form: -2 }, msg: FL_I18N.L("FUTBOL_EVENTS_YOU_TAKE_A_FULL_WEEKEND"), risk: 0.4, riskE: { hap: -6, form: -3 }, riskMsg: FL_I18N.L("FUTBOL_EVENTS_THE_WEEKEND_OFF_DOES_NOT") },
      { t: FL_I18N.L("FUTBOL_EVENTS_BE_HONEST_ABOUT_THE_CAREER"), e: { hap: -2, skill: 1 }, msg: FL_I18N.L("FUTBOL_EVENTS_YOU_EXPLAIN_WHAT_IT_TAKES") },
      { t: FL_I18N.L("FUTBOL_EVENTS_THROW_YOURSELF_INTO_TRAINING"), e: { skill: 2, hap: -6 }, msg: FL_I18N.L("FUTBOL_EVENTS_YOU_WIN_THE_ARGUMENT_BY") },
    ],
  });
  L({
    id: "l_house", min: 21, title: FL_I18N.L("FUTBOL_EVENTS_BUY_A_HOUSE"), icon: "1f3e1",
    text: () => FL_I18N.L("FUTBOL_EVENTS_A_REAL_ESTATE_AGENT_SHOWS"),
    choices: [
      { t: FL_I18N.L("MILEV_GREENBERETS_BUY_IT"), e: { money: -25000, hap: 8 }, msg: FL_I18N.L("FUTBOL_EVENTS_YOU_SIGN_ON_A_MONDAY") },
      { t: FL_I18N.L("FUTBOL_EVENTS_RENT_FOR_NOW"), e: { money: -1500, hap: 2 }, msg: FL_I18N.L("FUTBOL_EVENTS_YOU_KEEP_YOUR_OPTIONS_OPEN") },
      { t: FL_I18N.L("FUTBOL_EVENTS_INVEST_THE_MONEY_INSTEAD"), e: { money: 2500, hap: 1 }, msg: FL_I18N.L("FUTBOL_EVENTS_YOUR_ADVISOR_SMILES_THE_NUMBERS") },
    ],
  });
  L({
    id: "l_pet", min: 16, title: FL_I18N.L("FUTBOL_EVENTS_A_STRAY_AT_THE_TRAINING"), icon: "1f436",
    text: () => FL_I18N.L("FUTBOL_EVENTS_A_THIN_SCRUFFY_DOG_HAS"),
    choices: [
      { t: FL_I18N.L("FUTBOL_EVENTS_ADOPT_HIM"), e: { hap: 8, money: -300 }, msg: FL_I18N.L("FUTBOL_EVENTS_HE_SLEEPS_ON_YOUR_COUCH") },
      { t: FL_I18N.L("FUTBOL_EVENTS_FIND_HIM_A_GOOD_HOME"), e: { hap: 4, club: 2 }, msg: FL_I18N.L("FUTBOL_EVENTS_A_TEAMMATE_S_KIDS_FALL") },
      { t: FL_I18N.L("FUTBOL_EVENTS_LEAVE_HIM_TO_THE_GROUNDSKEEPER"), e: { hap: -1 }, msg: FL_I18N.L("FUTBOL_EVENTS_HE_LOOKS_AT_YOU_FROM") },
    ],
  });

  // ------------------------------------------------------------------ money, neighbors, daily life
  L({
    id: "l_traffic", min: 18, title: FL_I18N.L("FUTBOL_EVENTS_FLASHING_LIGHTS_IN_THE_MIRROR"), icon: "1f6a8",
    text: () => FL_I18N.L("FUTBOL_EVENTS_A_POLICE_CAR_PULLS_YOU"),
    choices: [
      { t: FL_I18N.L("FUTBOL_EVENTS_TAKE_THE_TICKET_POLITELY"), e: { money: -400, hap: -1 }, msg: FL_I18N.L("FUTBOL_EVENTS_HE_GIVES_YOU_THE_TICKET") },
      { t: FL_I18N.L("FUTBOL_EVENTS_TRY_TO_TALK_YOUR_WAY"), e: { fame: 1 }, msg: FL_I18N.L("FUTBOL_EVENTS_HE_LETS_YOU_GO_WITH"), risk: 0.45, riskE: { money: -900, fame: -2 }, riskMsg: FL_I18N.L("FUTBOL_EVENTS_HE_DOES_NOT_APPRECIATE_THE") },
      { t: FL_I18N.L("FUTBOL_EVENTS_SAY_NOTHING_AND_SHRINK_IN"), e: { money: -400 }, msg: FL_I18N.L("FUTBOL_EVENTS_A_QUIET_TICKET_A_VERY") },
    ],
  });
  L({
    id: "l_neighbors", min: 19, title: FL_I18N.L("FUTBOL_EVENTS_THE_NEIGHBORS_COMPLAIN"), icon: "1f3d8-fe0f",
    text: () => FL_I18N.L("FUTBOL_EVENTS_THE_NEIGHBORS_SAY_YOUR_FRIENDS"),
    choices: [
      { t: FL_I18N.L("FUTBOL_EVENTS_APOLOGIZE_WITH_A_GIFT_BASKET"), e: { hap: 3, money: -100 }, msg: FL_I18N.L("FUTBOL_EVENTS_THEY_END_UP_INVITING_YOU") },
      { t: FL_I18N.L("FUTBOL_EVENTS_TELL_YOUR_FRIENDS_TO_KEEP"), e: { hap: -1, fit: 1 }, msg: FL_I18N.L("FUTBOL_EVENTS_THE_NOTE_DISAPPEARS_SO_DO") },
      { t: FL_I18N.L("MILEV_GENERAL_IGNORE_IT"), e: { hap: -2 }, msg: FL_I18N.L("FUTBOL_EVENTS_A_FORMAL_COMPLAINT_ARRIVES_IN") },
    ],
  });
  L({
    id: "l_burglar", min: 20, title: FL_I18N.L("FUTBOL_EVENTS_SOMEONE_BROKE_INTO_YOUR_HOME"), icon: "1f6aa",
    text: () => FL_I18N.L("FUTBOL_EVENTS_YOU_COME_BACK_FROM_AN"),
    choices: [
      { t: FL_I18N.L("FUTBOL_EVENTS_CALL_THE_POLICE_AND_THE"), e: { money: -300, hap: -2 }, msg: FL_I18N.L("FUTBOL_EVENTS_A_SLOW_BORING_PROCESS_THEY") },
      { t: FL_I18N.L("FUTBOL_EVENTS_HIRE_PRIVATE_SECURITY"), e: { money: -4000, hap: 3 }, msg: FL_I18N.L("FUTBOL_EVENTS_CAMERAS_A_GATE_A_GUARD") },
      { t: FL_I18N.L("FAMILY_EVENTS_SHRUG_IT_OFF"), e: { hap: -4 }, msg: FL_I18N.L("FUTBOL_EVENTS_YOU_TELL_EVERYONE_YOU_DO") },
    ],
  });
  L({
    id: "l_inheritance", min: 22, title: FL_I18N.L("FUTBOL_EVENTS_A_SURPRISE_IN_THE_MAIL"), icon: "1f4e7",
    text: () => FL_I18N.L("FUTBOL_EVENTS_A_LAWYER_S_LETTER_A"),
    choices: [
      { t: FL_I18N.L("MILEV_GENERAL_ACCEPT_IT"), e: { money: 6000, hap: 3 }, msg: FL_I18N.L("FUTBOL_EVENTS_IT_IS_NOT_A_FORTUNE") },
      { t: FL_I18N.L("FUTBOL_EVENTS_GIVE_IT_TO_YOUR_PARENTS"), e: { hap: 7 }, msg: FL_I18N.L("FUTBOL_EVENTS_YOUR_MOTHER_CRIES_ON_THE") },
      { t: FL_I18N.L("FUTBOL_EVENTS_DONATE_IT_TO_A_LOCAL"), e: { fame: 2, hap: 5, club: 2 }, msg: FL_I18N.L("FUTBOL_EVENTS_THE_LOCAL_KIDS_TEAM_GETS") },
    ],
  });
  L({
    id: "l_charityrun", min: 16, title: FL_I18N.L("FUTBOL_EVENTS_A_CHARITY_RUN"), icon: "1f3c3",
    text: () => FL_I18N.L("FUTBOL_EVENTS_A_LOCAL_HOSPITAL_ORGANIZES_A"),
    choices: [
      { t: FL_I18N.L("FUTBOL_EVENTS_RUN_THE_WHOLE_THING"), e: { hap: 5, fit: 3, fame: 2 }, msg: FL_I18N.L("FUTBOL_EVENTS_YOU_FINISH_AHEAD_OF_THE") },
      { t: FL_I18N.L("FUTBOL_EVENTS_START_IT_AND_CHEER"), e: { hap: 3, fame: 1 }, msg: FL_I18N.L("FUTBOL_EVENTS_YOU_BLOW_THE_WHISTLE_SIGN") },
      { t: FL_I18N.L("MILEV_DELTA_DECLINE_POLITELY"), e: { hap: -1 }, msg: FL_I18N.L("FUTBOL_EVENTS_YOU_SEND_A_SIGNED_BALL") },
    ],
  });
  L({
    id: "l_vacation", min: 18, title: FL_I18N.L("FUTBOL_EVENTS_A_REAL_VACATION"), icon: "1f3d6-fe0f",
    text: () => "You finally have two weeks with nothing on the calendar. A friend suggests an island; your mother suggests staying home.",
    choices: [
      { t: FL_I18N.L("FUTBOL_EVENTS_GO_TO_THE_ISLAND"), e: { hap: 8, fit: 1, money: -3500 }, msg: FL_I18N.L("FUTBOL_EVENTS_SAND_SUN_AND_NO_ONE") },
      { t: FL_I18N.L("FUTBOL_EVENTS_STAY_HOME_WITH_THE_FAMILY"), e: { hap: 6, money: -200 }, msg: FL_I18N.L("FUTBOL_EVENTS_LONG_MEALS_LONG_WALKS_YOU") },
      { t: FL_I18N.L("FUTBOL_EVENTS_TRAIN_A_LITTLE_EACH_DAY"), e: { fit: 3, hap: 1, skill: 1 }, msg: FL_I18N.L("FUTBOL_EVENTS_A_VACATION_SORT_OF_YOUR") },
    ],
  });
  L({
    id: "l_hobby", min: 15, title: FL_I18N.L("FUTBOL_EVENTS_A_NEW_HOBBY"), icon: "1f3a8",
    text: () => FL_I18N.L("FUTBOL_EVENTS_YOU_START_DOING_SOMETHING_THAT"),
    choices: [
      { t: FL_I18N.L("SPEND_EVENTS_LEARN_TO_COOK"), e: { hap: 5, fit: 2 }, msg: FL_I18N.L("FUTBOL_EVENTS_WITHIN_A_MONTH_YOU_MAKE") },
      { t: FL_I18N.L("FUTBOL_EVENTS_PICK_UP_A_GUITAR"), e: { hap: 6, fame: 1 }, msg: FL_I18N.L("FUTBOL_EVENTS_THREE_CHORDS_ONE_BADLY_SUNG") },
      { t: FL_I18N.L("FUTBOL_EVENTS_PLAY_VIDEO_GAMES_ALL_NIGHT"), e: { hap: 4, fit: -3 }, msg: FL_I18N.L("FUTBOL_EVENTS_IT_IS_FUN_UNTIL_YOU") },
    ],
  });

  // ------------------------------------------------------------------ the internet and the town
  L({
    id: "l_troll", min: 16, title: FL_I18N.L("FUTBOL_EVENTS_A_TROLL_TARGETS_YOU"), icon: "1f4f1",
    text: () => FL_I18N.L("FUTBOL_EVENTS_AN_ANONYMOUS_ACCOUNT_HAS_SPENT"),
    choices: [
      { t: FL_I18N.L("FUTBOL_EVENTS_BLOCK_AND_MOVE_ON"), e: { hap: 2 }, msg: FL_I18N.L("FUTBOL_EVENTS_THREE_CLICKS_AND_THE_NOISE") },
      { t: FL_I18N.L("FUTBOL_EVENTS_ANSWER_WITH_HUMOR"), e: { fame: 3, hap: 2 }, msg: FL_I18N.L("FUTBOL_EVENTS_YOUR_REPLY_GETS_A_HUNDRED"), risk: 0.3, riskE: { fame: -2, hap: -3 }, riskMsg: FL_I18N.L("FUTBOL_EVENTS_IT_GOES_WRONG_THE_REPLY") },
      { t: FL_I18N.L("FUTBOL_EVENTS_DELETE_THE_APP_FOR_A"), e: { hap: 3, fit: 1 }, msg: FL_I18N.L("FUTBOL_EVENTS_A_WEEK_OF_REAL_LIFE") },
    ],
  });
  L({
    id: "l_fan_letter", min: 15, title: FL_I18N.L("FUTBOL_EVENTS_A_LETTER_FROM_A_SICK"), icon: "1f48c",
    text: () => FL_I18N.L("FUTBOL_EVENTS_A_CLUB_STAFF_MEMBER_HANDS"),
    choices: [
      { t: FL_I18N.L("DRIFT_VISIT_HIM"), e: { hap: 8, fame: 3, club: 2 }, msg: FL_I18N.L("FUTBOL_EVENTS_HE_IS_SMALLER_THAN_YOU") },
      { t: FL_I18N.L("FUTBOL_EVENTS_SEND_A_SIGNED_SHIRT_AND"), e: { hap: 5, fame: 1 }, msg: FL_I18N.L("FUTBOL_EVENTS_HIS_MOTHER_WRITES_BACK_WITH") },
      { t: FL_I18N.L("FUTBOL_EVENTS_REPLY_WITH_A_SHORT_NOTE"), e: { hap: 2 }, msg: FL_I18N.L("FUTBOL_EVENTS_YOU_WRITE_WHAT_YOU_CAN") },
    ],
  });
  L({
    id: "l_mural", min: 20, title: FL_I18N.L("FUTBOL_EVENTS_A_MURAL_OF_YOU"), icon: "1f3a8",
    text: () => FL_I18N.L("FUTBOL_EVENTS_AN_ARTIST_IN_YOUR_OLD"),
    choices: [
      { t: FL_I18N.L("FUTBOL_EVENTS_SHOW_UP_FOR_THE_UNVEILING"), e: { hap: 8, fame: 3 }, msg: FL_I18N.L("FUTBOL_EVENTS_THE_STREET_IS_FULL_OF") },
      { t: FL_I18N.L("FUTBOL_EVENTS_DONATE_TO_THE_NEIGHBORHOOD"), e: { money: -2500, hap: 6, fame: 2 }, msg: FL_I18N.L("FUTBOL_EVENTS_THE_MONEY_GOES_TO_A") },
      { t: FL_I18N.L("MILEV_GENERAL_KEEP_IT_LOW_KEY"), e: { hap: 3 }, msg: FL_I18N.L("FUTBOL_EVENTS_YOU_WALK_PAST_IT_IN") },
    ],
  });
  L({
    id: "l_exam2", min: 15, max: 23, title: FL_I18N.L("FUTBOL_EVENTS_AN_EXAM_WEEK"), icon: "1f4da",
    text: () => FL_I18N.L("FUTBOL_EVENTS_YOUR_SCHOOL_WANTS_YOU_TO"),
    choices: [
      { t: FL_I18N.L("MILEV_SEALS_STUDY_EVERY_NIGHT"), e: { hap: -2, form: -2 }, msg: FL_I18N.L("FUTBOL_EVENTS_YOU_PASS_TIRED_BUT_PROUD") },
      { t: FL_I18N.L("FUTBOL_EVENTS_ASK_FOR_A_SPECIAL_EXAM"), e: { hap: 1, club: 1 }, msg: FL_I18N.L("FUTBOL_EVENTS_THE_SCHOOL_AGREES_BUT_ONLY") },
      { t: FL_I18N.L("FUTBOL_EVENTS_FOCUS_ON_FOOTBALL_AND_HOPE"), e: { form: 3, hap: -4 }, msg: FL_I18N.L("FUTBOL_EVENTS_YOU_PLAY_THE_TOURNAMENT_OF"), risk: 0.5, riskE: { form: 1, hap: -6 }, riskMsg: FL_I18N.L("FUTBOL_EVENTS_YOUR_MOTHER_TAKES_YOUR_PHONE") },
    ],
  });
  L({
    id: "l_local_politics", min: 24, title: FL_I18N.L("FUTBOL_EVENTS_THE_MAYOR_S_INVITATION"), icon: "1f3db-fe0f",
    text: () => FL_I18N.L("FUTBOL_EVENTS_THE_MAYOR_INVITES_YOU_TO"),
    choices: [
      { t: FL_I18N.L("FUTBOL_EVENTS_ACCEPT_THE_AMBASSADOR_ROLE"), e: { fame: 4, hap: 3, money: 1500 }, msg: FL_I18N.L("FUTBOL_EVENTS_IT_COMES_WITH_A_BANNER") },
      { t: FL_I18N.L("FUTBOL_EVENTS_OPEN_IT_BUT_STAY_OUT"), e: { fame: 2, hap: 3 }, msg: FL_I18N.L("FUTBOL_EVENTS_A_POLITE_RIBBON_CUTTING_EVERYONE") },
      { t: FL_I18N.L("MILEV_GREENBERETS_DECLINE"), e: { hap: -1 }, msg: FL_I18N.L("FUTBOL_EVENTS_HE_SAYS_HE_UNDERSTANDS_HIS") },
    ],
  });
  L({
    id: "l_health", min: 18, title: FL_I18N.L("FUTBOL_EVENTS_A_STRANGE_PAIN"), icon: "1fa7a",
    text: () => FL_I18N.L("FUTBOL_EVENTS_YOU_HAVE_HAD_A_HEADACHE"),
    choices: [
      { t: FL_I18N.L("FUTBOL_EVENTS_SEE_A_DOCTOR_TODAY"), e: { hap: -1, fit: 2, money: -300 }, msg: FL_I18N.L("FUTBOL_EVENTS_IT_IS_STRESS_AND_BAD") },
      { t: FL_I18N.L("FUTBOL_EVENTS_TRY_TO_SLEEP_IT_OFF"), e: { fit: -2 }, msg: FL_I18N.L("FUTBOL_EVENTS_IT_GOES_AWAY_ON_THE"), risk: 0.3, riskE: { fit: -6, hap: -3 }, riskMsg: FL_I18N.L("FUTBOL_EVENTS_IT_COMES_BACK_HARDER_AND") },
      { t: FL_I18N.L("FUTBOL_EVENTS_TELL_THE_CLUB_PHYSIO"), e: { club: 2, fit: 3 }, msg: FL_I18N.L("FUTBOL_EVENTS_HE_CATCHES_IT_EARLY_YOU") },
    ],
  });
  L({
    id: "l_mentor_kid", min: 21, title: FL_I18N.L("FUTBOL_EVENTS_A_TEENAGER_ASKS_FOR_ADVICE"), icon: "1f9d1",
    text: () => FL_I18N.L("FUTBOL_EVENTS_A_16_YEAR_OLD_FROM"),
    choices: [
      { t: FL_I18N.L("MILEV_GENERAL_TELL_HIM_THE_TRUTH"), e: { hap: 4, fame: 1 }, msg: FL_I18N.L("FUTBOL_EVENTS_YOU_DO_NOT_SUGARCOAT_IT") },
      { t: FL_I18N.L("FUTBOL_EVENTS_OFFER_TO_MEET_IN_PERSON"), e: { hap: 6, fame: 2 }, msg: FL_I18N.L("FUTBOL_EVENTS_TWO_HOURS_AND_A_LONG") },
      { t: FL_I18N.L("FUTBOL_EVENTS_WISH_HIM_LUCK"), e: { hap: -1 }, msg: FL_I18N.L("FUTBOL_EVENTS_HE_NEVER_REPLIES_YOU_HOPE") },
    ],
  });
  L({
    id: "l_wedding_invite", min: 22, title: FL_I18N.L("FUTBOL_EVENTS_YOUR_OWN_WEDDING"), icon: "1f48d", w: 2,
    text: () => FL_I18N.L("FUTBOL_EVENTS_YOUR_PARTNER_ASKS_IN_THE"),
    choices: [
      { t: FL_I18N.L("FUTBOL_EVENTS_SAY_YES_RIGHT_NOW"), e: { hap: 9, money: -8000 }, msg: FL_I18N.L("FUTBOL_EVENTS_A_SMALL_CEREMONY_AND_A") },
      { t: FL_I18N.L("FUTBOL_EVENTS_SAY_YES_BUT_WAIT_FOR"), e: { hap: 6, money: -5000 }, msg: FL_I18N.L("FUTBOL_EVENTS_EVERYONE_AGREES_IT_IS_THE") },
      { t: FL_I18N.L("FUTBOL_EVENTS_SAY_NOT_YET"), e: { hap: -5 }, msg: FL_I18N.L("FUTBOL_EVENTS_THEY_NOD_AND_SMILE_WITH") },
    ],
  });
  L({
    id: "l_baby", min: 21, title: FL_I18N.L("FUTBOL_EVENTS_A_SURPRISE_AT_THE_CLINIC"), icon: "1f476", w: 2,
    text: () => FL_I18N.L("FUTBOL_EVENTS_YOU_AND_YOUR_PARTNER_FIND"),
    choices: [
      { t: FL_I18N.L("FUTBOL_EVENTS_CELEBRATE_WITH_THE_FAMILY"), e: { hap: 9, money: -700 }, msg: FL_I18N.L("FUTBOL_EVENTS_EVERYBODY_CRIES_SOMEBODY_DROPS_A") },
      { t: FL_I18N.L("FUTBOL_EVENTS_PLAN_THE_NEXT_FIVE_YEARS"), e: { hap: 4, skill: 1, money: 800 }, msg: FL_I18N.L("FUTBOL_EVENTS_A_NOTEBOOK_A_SPREADSHEET_A") },
      { t: FL_I18N.L("FUTBOL_EVENTS_PANIC_QUIETLY"), e: { hap: -2, form: -2 }, msg: FL_I18N.L("FUTBOL_EVENTS_YOU_DO_NOT_TELL_ANYONE") },
    ],
  });

  // ------------------------------------------------------------------ football, but small and human
  EV.push(
    {
      id: "f_kit", w: 4, min: 16, tier: "pro", title: FL_I18N.L("FUTBOL_EVENTS_THE_NEW_KIT_LAUNCH"),
      text: () => FL_I18N.L("FUTBOL_EVENTS_THE_CLUB_PRESENTS_NEXT_SEASON"),
      choices: [
        { t: FL_I18N.L("FUTBOL_EVENTS_POSE_WITH_A_BIG_SMILE"), e: { fame: 3, hap: 3, club: 2 }, msg: FL_I18N.L("FUTBOL_EVENTS_YOU_LOOK_GOOD_AND_EVERYONE") },
        { t: FL_I18N.L("FUTBOL_EVENTS_MAKE_A_FACE_ON_PURPOSE"), e: { fame: 4, hap: 2, club: -1 }, msg: FL_I18N.L("FUTBOL_EVENTS_THE_PHOTO_GOES_VIRAL_THE") },
        { t: FL_I18N.L("FUTBOL_EVENTS_SEND_A_TEAMMATE_INSTEAD"), e: { hap: -1, club: -1 }, msg: FL_I18N.L("FUTBOL_EVENTS_THE_PHOTOGRAPHER_TAKES_IT_FINE") },
      ],
    },
    {
      id: "f_tour", w: 4, min: 17, tier: "pro", title: FL_I18N.L("FUTBOL_EVENTS_A_PRE_SEASON_TOUR"),
      text: () => FL_I18N.L("FUTBOL_EVENTS_THE_CLUB_PLANS_A_PRE"),
      choices: [
        { t: FL_I18N.L("MILEV_PARARESCUE_EMBRACE_IT"), e: { hap: 5, fame: 2, fit: -2 }, msg: FL_I18N.L("FUTBOL_EVENTS_YOU_LEARN_THREE_PHRASES_AND") },
        { t: FL_I18N.L("FUTBOL_EVENTS_STAY_IN_THE_HOTEL_AND"), e: { fit: 3, hap: -2 }, msg: FL_I18N.L("FUTBOL_EVENTS_YOU_REST_PLAY_YOUR_MINUTES") },
        { t: FL_I18N.L("FUTBOL_EVENTS_ASK_TO_SKIP_IT"), e: { club: -3, fit: 4 }, msg: FL_I18N.L("FUTBOL_EVENTS_THE_COACH_SAYS_IT_IS") },
      ],
    },
    {
      id: "f_bench", w: 4, min: 17, tier: "pro", title: FL_I18N.L("FUTBOL_EVENTS_ON_THE_BENCH_AGAIN"),
      text: () => FL_I18N.L("FUTBOL_EVENTS_FOUR_MATCHES_IN_A_ROW"),
      choices: [
        { t: FL_I18N.L("MILEV_GENERAL_ASK_HIM_DIRECTLY"), e: { coach: 4, hap: 1 }, msg: FL_I18N.L("FUTBOL_EVENTS_HE_TELLS_YOU_THE_TRUTH"), risk: 0.3, riskE: { coach: -3, hap: -3 }, riskMsg: FL_I18N.L("FUTBOL_EVENTS_HE_TAKES_IT_BADLY_AND") },
        { t: FL_I18N.L("FUTBOL_EVENTS_PROVE_IT_IN_TRAINING"), e: { skill: 2, coach: 2, fit: -2 }, msg: FL_I18N.L("FUTBOL_EVENTS_YOU_HIT_EVERY_DRILL_BY") },
        { t: FL_I18N.L("FUTBOL_EVENTS_TALK_TO_YOUR_AGENT"), e: { hype: 2, club: -2 }, msg: FL_I18N.L("FUTBOL_EVENTS_YOUR_AGENT_MAKES_SOME_CALLS") },
      ],
    },
    {
      id: "f_derby_prep", w: 3, min: 17, tier: "pro", title: FL_I18N.L("FUTBOL_EVENTS_DERBY_WEEK"),
      text: () => FL_I18N.L("FUTBOL_EVENTS_THE_WHOLE_CITY_IS_TALKING"),
      choices: [
        { t: FL_I18N.L("FUTBOL_EVENTS_STAY_INSIDE_AND_FOCUS"), e: { form: 4, hap: -1 }, msg: FL_I18N.L("FUTBOL_EVENTS_A_QUIET_WEEK_YOU_PLAY") },
        { t: FL_I18N.L("FUTBOL_EVENTS_VISIT_THE_FAN_ZONE"), e: { fame: 3, hap: 3, club: 2 }, msg: FL_I18N.L("FUTBOL_EVENTS_THE_FANS_SING_YOUR_NAME") },
        { t: FL_I18N.L("FUTBOL_EVENTS_DO_NOT_LET_IT_GET"), e: { form: 2, hap: 1 }, msg: FL_I18N.L("FUTBOL_EVENTS_A_NORMAL_WEEK_IT_WORKS") },
      ],
    },
    {
      id: "f_presidentvisit", w: 3, min: 18, tier: "pro", title: FL_I18N.L("FUTBOL_EVENTS_THE_PRESIDENT_WANTS_A_COFFEE"),
      text: () => FL_I18N.L("FUTBOL_EVENTS_THE_CLUB_PRESIDENT_INVITES_YOU"),
      choices: [
        { t: FL_I18N.L("FUTBOL_EVENTS_BE_HUMBLE_AND_LISTEN"), e: { club: 5, hap: 2 }, msg: FL_I18N.L("FUTBOL_EVENTS_HE_WANTS_TO_KNOW_HOW") },
        { t: FL_I18N.L("FUTBOL_EVENTS_ASK_FOR_A_PAY_RAISE"), e: { money: 1000, club: -2, hype: 1 }, msg: FL_I18N.L("FUTBOL_EVENTS_HE_SAYS_HE_WILL_THINK"), risk: 0.5, riskE: { club: -5, hap: -3 }, riskMsg: FL_I18N.L("FUTBOL_EVENTS_HE_SAYS_THE_CLUB_DOES") },
        { t: FL_I18N.L("FUTBOL_EVENTS_MENTION_A_BETTER_STADIUM"), e: { club: 3, fame: 1 }, msg: FL_I18N.L("FUTBOL_EVENTS_HE_LAUGHS_WRITES_IT_DOWN") },
      ],
    },
    {
      id: "f_teammate_injured", w: 4, min: 16, tier: "any", title: FL_I18N.L("FUTBOL_EVENTS_A_TEAMMATE_GOES_DOWN"),
      text: () => FL_I18N.L("FUTBOL_EVENTS_A_TEAMMATE_IS_CARRIED_OFF"),
      choices: [
        { t: FL_I18N.L("SERIAL_KILLER_VISIT_HIM_IN_THE_HOSPITAL"), e: { hap: 3, club: 3, coach: 1 }, msg: FL_I18N.L("FUTBOL_EVENTS_HE_APPRECIATES_IT_MORE_THAN") },
        { t: FL_I18N.L("FUTBOL_EVENTS_DEDICATE_THE_NEXT_GOAL_TO"), e: { form: 3, fame: 1, hap: 2 }, msg: FL_I18N.L("FUTBOL_EVENTS_YOU_DO_NOT_SCORE_YOU") },
        { t: FL_I18N.L("WW_KEEP_YOUR_HEAD_DOWN"), e: { hap: -2, form: -1 }, msg: FL_I18N.L("FUTBOL_EVENTS_YOU_TELL_YOURSELF_YOU_ARE") },
      ],
    },
    {
      id: "f_fan_selfie", w: 4, min: 15, tier: "any", title: FL_I18N.L("FUTBOL_EVENTS_THE_SELFIE_QUEUE"),
      text: () => FL_I18N.L("FUTBOL_EVENTS_AFTER_A_MATCH_FORTY_FANS"),
      choices: [
        { t: FL_I18N.L("FUTBOL_EVENTS_TAKE_EVERY_PHOTO"), e: { fame: 3, hap: 3, fit: -1 }, msg: FL_I18N.L("FUTBOL_EVENTS_YOU_ARE_SOAKED_THEY_ARE") },
        { t: FL_I18N.L("FUTBOL_EVENTS_TAKE_A_FEW_AND_LEAVE"), e: { fame: 1, hap: 1 }, msg: FL_I18N.L("FUTBOL_EVENTS_FAIR_ENOUGH_YOU_WAVE_FROM") },
        { t: FL_I18N.L("FUTBOL_EVENTS_WALK_STRAIGHT_TO_THE_CAR"), e: { fame: -2 }, msg: FL_I18N.L("FUTBOL_EVENTS_SOMEONE_FILMS_IT_TOO_BIG") },
      ],
    },
    {
      id: "f_boot_sponsor2", w: 3, min: 18, tier: "pro", title: FL_I18N.L("FUTBOL_EVENTS_FREE_BOOTS_STRANGE_OFFER"),
      text: () => FL_I18N.L("FUTBOL_EVENTS_A_SMALL_BRAND_SENDS_YOU"),
      choices: [
        { t: FL_I18N.L("DRIFT_WEAR_THEM"), e: { money: 1200, hype: 1 }, msg: FL_I18N.L("FUTBOL_EVENTS_THEY_ARE_SURPRISINGLY_GOOD_THE"), risk: 0.3, riskE: { form: -3, hap: -2 }, riskMsg: FL_I18N.L("FUTBOL_EVENTS_THEY_GIVE_YOU_BLISTERS_THE") },
        { t: FL_I18N.L("FUTBOL_EVENTS_STICK_WITH_YOUR_OWN"), e: { form: 1 }, msg: FL_I18N.L("FUTBOL_EVENTS_NOBODY_NOTICES_THE_BRAND_IS") },
        { t: FL_I18N.L("FUTBOL_EVENTS_TELL_YOUR_MAIN_SPONSOR"), e: { club: 1, money: 500 }, msg: FL_I18N.L("FUTBOL_EVENTS_YOUR_MAIN_SPONSOR_IS_TOUCHED") },
      ],
    },
    {
      id: "f_youth_visit", w: 3, min: 20, tier: "pro", title: FL_I18N.L("FUTBOL_EVENTS_VISIT_THE_ACADEMY"),
      text: () => FL_I18N.L("FUTBOL_EVENTS_THE_CLUB_ASKS_YOU_TO"),
      choices: [
        { t: FL_I18N.L("FUTBOL_EVENTS_PLAY_A_GAME_WITH_THEM"), e: { hap: 6, fame: 2, club: 2 }, msg: FL_I18N.L("FUTBOL_EVENTS_A_NINE_YEAR_OLD_NUTMEGS") },
        { t: FL_I18N.L("FUTBOL_EVENTS_GIVE_A_SERIOUS_TALK"), e: { hap: 3, club: 3 }, msg: FL_I18N.L("FUTBOL_EVENTS_YOU_TELL_THEM_IT_IS") },
        { t: FL_I18N.L("MILEV_RAIDERS_KEEP_IT_SHORT"), e: { hap: 0 }, msg: FL_I18N.L("FUTBOL_EVENTS_A_FEW_PHOTOS_AND_A") },
      ],
    },
    {
      id: "f_new_stadium", w: 3, min: 18, tier: "pro", title: FL_I18N.L("FUTBOL_EVENTS_THE_NEW_STADIUM_TOUR"),
      text: () => FL_I18N.L("FUTBOL_EVENTS_THE_CLUB_SHOWS_THE_PLAYERS"),
      choices: [
        { t: FL_I18N.L("FUTBOL_EVENTS_KICK_A_BALL_ON_THE"), e: { hap: 5, club: 2 }, msg: FL_I18N.L("FUTBOL_EVENTS_YOUR_FIRST_GOAL_IN_IT") },
        { t: FL_I18N.L("FUTBOL_EVENTS_STAND_IN_THE_STANDS_AND"), e: { hap: 4, form: 1 }, msg: FL_I18N.L("FUTBOL_EVENTS_EIGHTY_THOUSAND_EMPTY_SEATS_YOU") },
        { t: FL_I18N.L("FUTBOL_EVENTS_ASK_WHERE_THE_PARKING_IS"), e: { hap: 1 }, msg: FL_I18N.L("FUTBOL_EVENTS_EVERYONE_LAUGHS_IT_IS_A") },
      ],
    },
  );
})();
