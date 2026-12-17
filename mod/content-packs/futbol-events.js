/* [mod] Football Career — event pack.
 *
 * Pure data for futbol.js: 40 off-pitch and dressing-room events, each with
 * three choices and stat-based consequences. No DOM access here, so the list
 * stays JSON-ish and easy to extend.
 *
 * Effect keys: skill, fit, fame, money, hap, coach, club, form, hype, injury
 * (weeks), ban (matches), wagePct. `run(f, api)` can override anything.
 */
(() => {
  "use strict";
  if (window.FL_FUTBOL_EVENTS) return;

  const EV = [
    {
      id: "injury",
      w: 9,
      min: 14,
      tier: "any",
      title: L("FUTBOL_EVENTS_THE_KNEE_GOES"),
      text: (f) =>
        f.pro
          ? L("FUTBOL_EVENTS_A_LATE_TACKLE_IN_TRAINING")
          : L("FUTBOL_EVENTS_YOU_PLANT_YOUR_FOOT_WRONG"),
      choices: [
        {
          t: L("BASKETBALL_PLAY_THROUGH_THE_PAIN"),
          e: { fit: -14, coach: 8, club: 6, fame: 1 },
          msg: L("FUTBOL_EVENTS_YOU_TAPE_IT_UP_AND"),
          risk: 0.35,
          riskE: { injury: 8, fit: -12, hap: -6 },
          riskMsg: L("FUTBOL_EVENTS_THE_KNEE_GIVES_WAY_COMPLETELY"),
        },
        {
          t: L("FUTBOL_EVENTS_GET_THE_SCAN_IMMEDIATELY"),
          e: { fit: -6, money: -1800, coach: -2 },
          msg: L("FUTBOL_EVENTS_YOU_MISS_TWO_WEEKS_BUT"),
        },
        {
          t: L("FUTBOL_EVENTS_HIDE_IT_AND_KEEP_TRAINING"),
          e: { skill: 1, fit: -9, coach: -6, club: -5 },
          msg: L("FUTBOL_EVENTS_NOBODY_FINDS_OUT_YOU_KEEP"),
          risk: 0.5,
          riskE: { injury: 10, fit: -18, hap: -8, coach: -10 },
          riskMsg: L("FUTBOL_EVENTS_IT_TEARS_IN_A_MATCH"),
        },
      ],
    },
    {
      id: "party",
      w: 8,
      min: 14,
      max: 22,
      tier: "any",
      title: L("FUTBOL_EVENTS_SECRET_PARTY"),
      text: () =>
        L("FUTBOL_EVENTS_THE_WHOLE_SQUAD_IS_GOING"),
      choices: [
        {
          t: L("FUTBOL_EVENTS_GO_AND_ENJOY_IT"),
          e: { fame: 2, hap: 8, fit: -10, coach: -8 },
          msg: L("FUTBOL_EVENTS_YOU_GET_HOME_AT_4AM"),
          risk: 0.3,
          riskE: { coach: -12, club: -8, fit: -6 },
          riskMsg: L("FUTBOL_EVENTS_THE_MANAGER_SEES_THE_PHOTOS"),
        },
        {
          t: L("FUTBOL_EVENTS_SHOW_UP_FOR_AN_HOUR"),
          e: { hap: 4, fame: 1, fit: -4, coach: -2 },
          msg: L("FUTBOL_EVENTS_YOU_MAKE_AN_APPEARANCE_TAKE"),
        },
        {
          t: L("FUTBOL_EVENTS_STAY_HOME_AND_SLEEP"),
          e: { fit: 6, coach: 6, club: 2, hap: -3 },
          msg: L("FUTBOL_EVENTS_YOU_SLEEP_NINE_HOURS_THE"),
        },
      ],
    },
    {
      id: "coach",
      w: 8,
      min: 17,
      tier: "pro",
      title: L("FUTBOL_EVENTS_TOUCHLINE_ARGUMENT"),
      text: () =>
        L("FUTBOL_EVENTS_THE_MANAGER_HOOKS_YOU_AT"),
      choices: [
        {
          t: L("FUTBOL_EVENTS_APOLOGISE_AND_LISTEN"),
          e: { coach: 9, skill: 2, hap: -4 },
          msg: L("FUTBOL_EVENTS_YOU_TAKE_IT_NOD_AND"),
        },
        {
          t: L("FIGHT_EVENTS_SCREAM_BACK"),
          e: { coach: -16, club: -6, fame: 3, hap: 3 },
          msg: L("FUTBOL_EVENTS_YOU_TELL_HIM_THE_TACTICS"),
          risk: 0.45,
          riskE: { coach: -14, club: -12, ban: 2 },
          riskMsg: L("FUTBOL_EVENTS_HE_DROPS_YOU_FROM_THE"),
        },
        {
          t: L("FUTBOL_EVENTS_SAY_NOTHING_AND_LEAVE"),
          e: { coach: -6, hap: -2, fame: 1 },
          msg: L("FUTBOL_EVENTS_YOU_WALK_OUT_WITHOUT_A"),
        },
      ],
    },
    {
      id: "sponsor",
      w: 7,
      min: 18,
      tier: "pro",
      title: L("FUTBOL_EVENTS_SPONSOR_OFFER"),
      text: () =>
        L("FUTBOL_EVENTS_A_DRINKS_COMPANY_WANTS_YOUR"),
      choices: [
        {
          t: L("FIGHTER_SIGN_THE_DEAL"),
          e: { money: 120000, fame: 5, hap: 4 },
          msg: L("FUTBOL_EVENTS_YOU_SIGN_THE_BILLBOARD_GOES"),
        },
        {
          t: L("DRIFT_NEGOTIATE_FOR_MORE"),
          e: { money: 70000, fame: 3, hap: 3 },
          msg: L("FUTBOL_EVENTS_YOU_PUSH_FOR_A_BIGGER"),
          risk: 0.3,
          riskE: { fame: -2, hap: -3 },
          riskMsg: L("FUTBOL_EVENTS_THEY_GET_OFFENDED_AND_WALK"),
        },
        {
          t: L("MILEV_RAIDERS_TURN_IT_DOWN"),
          e: { coach: 4, club: 4, hap: 2, fame: -1 },
          msg: L("FUTBOL_EVENTS_YOU_PASS_THE_CLUB_LOVES"),
        },
      ],
    },
    {
      id: "fixing",
      w: 5,
      min: 19,
      tier: "pro",
      title: L("FUTBOL_EVENTS_A_MAN_WITH_A_BRIEFCASE"),
      text: () =>
        L("FUTBOL_EVENTS_AFTER_TRAINING_A_MAN_IN"),
      choices: [
        {
          t: L("MILEV_GREENBERETS_TAKE_THE_MONEY"),
          e: { money: 250000, club: -14, coach: -8, hap: -6 },
          msg: L("FUTBOL_EVENTS_YOU_TAKE_IT_EVERY_PASS"),
          risk: 0.55,
          riskE: { ban: 18, fame: -25, club: -30, money: -200000 },
          riskMsg: L("FUTBOL_EVENTS_THE_FEDERATION_OPENS_AN_INVESTIGATION"),
        },
        {
          t: L("MILEV_GENERAL_REPORT_HIM"),
          e: { club: 16, coach: 10, fame: 4, hap: 5 },
          msg: L("FUTBOL_EVENTS_YOU_REPORT_HIM_TO_THE"),
        },
        {
          t: L("FUTBOL_EVENTS_WALK_AWAY_QUIETLY"),
          e: { hap: -2, club: 3 },
          msg: L("FUTBOL_EVENTS_YOU_SAY_NOTHING_AND_LEAVE"),
        },
      ],
    },
    {
      id: "doping",
      w: 4,
      min: 19,
      tier: "pro",
      title: L("FUTBOL_EVENTS_THE_NEEDLE"),
      text: () =>
        L("FUTBOL_EVENTS_A_DOCTOR_CONNECTED_TO_THE"),
      choices: [
        {
          t: L("MILEV_GREENBERETS_TAKE_IT"),
          e: { fit: 18, skill: 2, hap: -6, club: -2 },
          msg: L("FUTBOL_EVENTS_YOU_FEEL_INCREDIBLE_FOR_THREE"),
          risk: 0.4,
          riskE: { ban: 24, fame: -30, club: -25, money: -300000 },
          riskMsg: L("FUTBOL_EVENTS_YOU_TEST_POSITIVE_TWO_YEARS"),
        },
        {
          t: L("FUTBOL_EVENTS_REFUSE_AND_REPORT_THE_DOCTOR"),
          e: { club: 10, coach: 6, fit: -2, hap: 4 },
          msg: L("FUTBOL_EVENTS_YOU_REFUSE_AND_TELL_THE"),
          risk: 0.2,
          riskE: { club: -6, fame: -3 },
          riskMsg: L("FUTBOL_EVENTS_THE_DOCTOR_HAS_FRIENDS_THE"),
        },
        {
          t: L("MILEV_SEALS_REFUSE_POLITELY"),
          e: { fit: -3, hap: 2 },
          msg: L("FUTBOL_EVENTS_YOU_SAY_NO_AND_MOVE"),
        },
      ],
    },
    {
      id: "fight",
      w: 6,
      min: 15,
      tier: "any",
      title: L("FUTBOL_EVENTS_LOCKER_ROOM_FIGHT"),
      text: () =>
        L("FUTBOL_EVENTS_A_TEAMMATE_MOCKS_YOUR_FAMILY"),
      choices: [
        {
          t: FL_I18N.L("BOOTCAMP_SWING"),
          e: { club: -10, coach: -8, fame: 4, hap: 2 },
          msg: L("FUTBOL_EVENTS_YOU_LAND_ONE_BEFORE_THREE"),
          risk: 0.35,
          riskE: { club: -10, coach: -10, ban: 3, hap: -4 },
          riskMsg: L("FUTBOL_EVENTS_HE_HAS_A_CUT_OVER"),
        },
        {
          t: L("MILEV_GREENBERETS_WALK_AWAY"),
          e: { coach: 7, club: 4, hap: -2 },
          msg: L("FUTBOL_EVENTS_YOU_WALK_OUT_THE_MANAGER"),
        },
        {
          t: L("FUTBOL_EVENTS_ANSWER_WITH_A_GOAL"),
          e: { skill: 2, fame: 2, coach: 5 },
          msg: L("FUTBOL_EVENTS_YOU_SAY_NOTHING_AND_SCORE"),
        },
      ],
    },
    {
      id: "rumor",
      w: 7,
      min: 18,
      tier: "pro",
      title: L("FUTBOL_EVENTS_PRESS_RUMOUR"),
      text: () =>
        L("FUTBOL_EVENTS_A_TABLOID_PRINTS_THAT_YOU"),
      choices: [
        {
          t: L("FUTBOL_EVENTS_DENY_EVERYTHING_PUBLICLY"),
          e: { fame: 3, coach: 5, club: 4 },
          msg: L("FUTBOL_EVENTS_YOU_RELEASE_A_SHORT_STATEMENT"),
        },
        {
          t: L("MILEV_GENERAL_IGNORE_IT"),
          e: { fame: -2, hap: -3 },
          msg: L("FUTBOL_EVENTS_YOU_SAY_NOTHING_THE_STORY"),
        },
        {
          t: L("DIRECTOR_DATA_LEAN_INTO_IT"),
          e: { fame: 8, coach: -6, club: -6, hap: 3 },
          msg: L("FUTBOL_EVENTS_YOU_POST_A_CRYPTIC_EMOJI"),
          risk: 0.3,
          riskE: { coach: -8, club: -8, fame: 4 },
          riskMsg: L("FUTBOL_EVENTS_THE_CLUB_ISSUES_A_FORMAL"),
        },
      ],
    },
    {
      id: "penalty",
      w: 7,
      min: 17,
      tier: "pro",
      title: L("FUTBOL_EVENTS_PENALTY_DUTY"),
      text: () =>
        L("FUTBOL_EVENTS_THE_MANAGER_NAMES_YOU_THE"),
      choices: [
        {
          t: L("MILEV_PARARESCUE_EMBRACE_IT"),
          e: { skill: 2, fame: 4, coach: 6 },
          msg: L("FUTBOL_EVENTS_YOU_START_STAYING_AFTER_TRAINING"),
        },
        {
          t: L("FUTBOL_EVENTS_ASK_TO_SHARE_THE_DUTY"),
          e: { coach: -3, club: -1, hap: 2 },
          msg: L("FUTBOL_EVENTS_YOU_SUGGEST_THE_BEST_FINISHER"),
        },
        {
          t: L("FUTBOL_EVENTS_SAY_YOU_ARE_NOT_READY"),
          e: { coach: -8, fame: -2, hap: 1 },
          msg: L("FUTBOL_EVENTS_YOU_TURN_IT_DOWN_THE"),
        },
      ],
    },
    {
      id: "disrespect",
      w: 6,
      min: 17,
      tier: "pro",
      title: L("FUTBOL_EVENTS_RIVAL_DISRESPECT"),
      text: () =>
        L("FUTBOL_EVENTS_A_RIVAL_STAR_POINTS_AT"),
      choices: [
        {
          t: L("FUTBOL_EVENTS_ANSWER_ON_THE_PITCH"),
          e: { skill: 2, fame: 3, form: 4 },
          msg: L("FUTBOL_EVENTS_YOU_SCORE_IN_THE_RETURN"),
        },
        {
          t: L("FUTBOL_EVENTS_FIRE_BACK_IN_THE_INTERVIEW"),
          e: { fame: 5, coach: -3, hap: 3 },
          msg: L("FUTBOL_EVENTS_YOU_CALL_HIS_CAREER_A"),
        },
        {
          t: L("FUTBOL_EVENTS_IGNORE_HIM_COMPLETELY"),
          e: { coach: 4, hap: 2, fame: -1 },
          msg: L("FUTBOL_EVENTS_YOU_SAY_NOTHING_HE_SPENDS"),
        },
      ],
    },
    {
      id: "agent",
      w: 6,
      min: 18,
      tier: "pro",
      title: L("FUTBOL_EVENTS_CORRUPT_AGENT"),
      text: () =>
        L("FUTBOL_EVENTS_AN_AGENT_OFFERS_TO_FIND"),
      choices: [
        {
          t: L("FIGHTER_SIGN_WITH_HIM"),
          e: { money: -40000, fame: 4, hype: 12 },
          msg: L("FUTBOL_EVENTS_HE_BRINGS_YOU_TWO_OFFERS"),
          risk: 0.4,
          riskE: { money: -120000, hap: -6, club: -4 },
          riskMsg: L("FUTBOL_EVENTS_HE_DISAPPEARS_WITH_YOUR_SIGNING"),
        },
        {
          t: L("FUTBOL_EVENTS_USE_HIM_FOR_ONE_DEAL"),
          e: { hype: 8, fame: 2, hap: 2 },
          msg: L("FUTBOL_EVENTS_YOU_GET_ONE_DEAL_OUT"),
        },
        {
          t: L("FUTBOL_EVENTS_STICK_WITH_FAMILY"),
          e: { money: -5000, hap: 4, club: 4 },
          msg: L("FUTBOL_EVENTS_YOU_HIRE_YOUR_COUSIN_HE"),
        },
      ],
    },
    {
      id: "exotic",
      w: 5,
      min: 25,
      tier: "pro",
      title: L("FUTBOL_EVENTS_THE_EXOTIC_LEAGUE"),
      text: () =>
        L("FUTBOL_EVENTS_A_CLUB_IN_A_DESERT"),
      choices: [
        {
          t: L("MILEV_GREENBERETS_TAKE_THE_MONEY"),
          e: { money: 900000, fame: -4, fit: -4, hap: 6 },
          msg: L("FUTBOL_EVENTS_YOU_SIGN_THE_VILLA_IS"),
        },
        {
          t: L("FUTBOL_EVENTS_ASK_FOR_A_SPORTING_PROJECT"),
          e: { club: 4, hype: 6, hap: 2 },
          msg: L("FUTBOL_EVENTS_YOU_ASK_WHO_ELSE_THEY"),
        },
        {
          t: L("FUTBOL_EVENTS_REJECT_AND_STAY"),
          e: { club: 8, coach: 5, money: 0 },
          msg: L("FUTBOL_EVENTS_YOU_STAY_WHERE_THE_FOOTBALL"),
        },
      ],
    },
    {
      id: "criticism",
      w: 7,
      min: 17,
      tier: "any",
      title: L("FUTBOL_EVENTS_FANS_TURN"),
      text: (f) =>
        L("FUTBOL_EVENTS_A_SECTION_OF_THE_SUPPORT", { NAME: f.club.name }),
      choices: [
        {
          t: L("FUTBOL_EVENTS_WIN_THEM_BACK"),
          e: { skill: 2, coach: 5, form: 5, hap: -2 },
          msg: L("FUTBOL_EVENTS_YOU_STAY_LATE_WORK_HARDER"),
        },
        {
          t: L("COWORKER_EVENTS_CLAP_BACK"),
          e: { fame: 3, club: -6, hap: 4 },
          msg: L("FUTBOL_EVENTS_YOU_POINT_AT_THE_BANNER"),
          risk: 0.25,
          riskE: { club: -8, coach: -5, hap: -3 },
          riskMsg: L("FUTBOL_EVENTS_A_GROUP_OF_FANS_WAITS"),
        },
        {
          t: L("FUTBOL_EVENTS_LET_YOUR_AGENT_LEAK_A"),
          e: { hype: 10, club: -8, coach: -4, fame: 2 },
          msg: L("FUTBOL_EVENTS_YOUR_AGENT_PLANTS_A_STORY"),
        },
      ],
    },
    {
      id: "teammate",
      w: 6,
      min: 14,
      tier: "any",
      title: L("FUTBOL_EVENTS_THE_TEAMMATE_GOES_DOWN"),
      text: () =>
        L("FUTBOL_EVENTS_YOUR_CLOSEST_FRIEND_IN_THE"),
      choices: [
        {
          t: L("FUTBOL_EVENTS_SUPPORT_HIM_FULLY"),
          e: { club: 5, hap: 4, fit: 2 },
          msg: L("FUTBOL_EVENTS_YOU_DRIVE_HIM_TO_THE"),
        },
        {
          t: L("FUTBOL_EVENTS_FOCUS_ON_TAKING_HIS_PLACE"),
          e: { skill: 3, coach: 6, form: 4, hap: -3 },
          msg: L("FUTBOL_EVENTS_YOU_TRAIN_LIKE_A_MACHINE"),
        },
        {
          t: L("FUTBOL_EVENTS_VISIT_HIM_AND_ASK_FOR"),
          e: { skill: 1, club: 3, hap: 5, coach: 2 },
          msg: L("FUTBOL_EVENTS_HE_LAUGHS_AND_SHOWS_YOU"),
        },
      ],
    },
    {
      id: "legend",
      w: 5,
      min: 14,
      tier: "any",
      title: L("FUTBOL_EVENTS_EXTRA_TRAINING_WITH_A_LEGEND"),
      text: (f) =>
        L("FUTBOL_EVENTS_A_FORMER_CLUB_LEGEND_S", { NAME: f.club.name }),
      choices: [
        {
          t: L("FUTBOL_EVENTS_SAY_YES_EVERY_DAY"),
          e: { skill: 4, fit: -3, coach: 3, legend: 1 },
          msg: L("FUTBOL_EVENTS_THREE_WEEKS_OF_EXTRA_SESSIONS"),
        },
        {
          t: L("FUTBOL_EVENTS_SAY_YES_ONCE_A_WEEK"),
          e: { skill: 2, fit: 1, coach: 1, legend: 1 },
          msg: L("FUTBOL_EVENTS_YOU_KEEP_IT_BALANCED_HE"),
        },
        {
          t: L("MILEV_GENERAL_POLITELY_DECLINE"),
          e: { fit: 3, legend: -1, coach: -2 },
          msg: L("FUTBOL_EVENTS_YOU_PROTECT_YOUR_LEGS_HE"),
        },
      ],
    },
    {
      id: "investment",
      w: 5,
      min: 20,
      tier: "any",
      title: L("FUTBOL_EVENTS_YOUR_COUSIN_HAS_A_PLAN"),
      text: () =>
        L("FUTBOL_EVENTS_YOUR_COUSIN_HAS_A_GUARANTEED"),
      choices: [
        {
          t: L("FUTBOL_EVENTS_INVEST_EVERYTHING"),
          e: { money: -50000, hap: 5, fame: 1 },
          msg: L("FUTBOL_EVENTS_THE_FIRST_SHOP_OPENS_THE"),
          risk: 0.5,
          riskE: { money: -50000, hap: -8 },
          riskMsg: L("FUTBOL_EVENTS_THE_LANDLORD_TAKES_THE_CHAIRS"),
          good: true,
        },
        {
          t: L("FUTBOL_EVENTS_INVEST_A_SMALL_AMOUNT"),
          e: { money: -10000, hap: 3 },
          msg: L("FUTBOL_EVENTS_YOU_PUT_IN_A_LITTLE"),
        },
        {
          t: L("FUTBOL_EVENTS_INVEST_IN_YOUR_OWN_TRAINING"),
          e: { money: -12000, skill: 3, fit: 2 },
          msg: L("FUTBOL_EVENTS_YOU_SPEND_THE_MONEY_ON"),
        },
      ],
    },
    {
      id: "callup",
      w: 5,
      min: 19,
      tier: "pro",
      title: L("FUTBOL_EVENTS_LAST_MINUTE_CALL_UP"),
      text: () =>
        L("FUTBOL_EVENTS_THE_NATIONAL_TEAM_CALLS_THEIR"),
      choices: [
        {
          t: L("FUTBOL_EVENTS_GO_IMMEDIATELY"),
          e: { fame: 6, fit: -6, hap: 8, hype: 10, national: 1 },
          msg: L("FUTBOL_EVENTS_YOU_GO_THE_FIRST_SESSION"),
        },
        {
          t: L("FUTBOL_EVENTS_ASK_FOR_ONE_DAY"),
          e: { fit: 4, coach: -2, national: 0 },
          msg: L("FUTBOL_EVENTS_YOU_ARRIVE_RESTED_AND_SHARP"),
        },
        {
          t: L("FUTBOL_EVENTS_DECLARE_YOURSELF_INJURED"),
          e: { coach: 2, club: 4, national: -2, hap: -3 },
          msg: L("FUTBOL_EVENTS_YOU_STAY_WITH_THE_CLUB"),
        },
      ],
    },
    {
      id: "dive",
      w: 6,
      min: 17,
      tier: "pro",
      title: L("FUTBOL_EVENTS_THE_TEMPTATION"),
      text: () =>
        L("FUTBOL_EVENTS_WITH_THE_SCORE_LEVEL_IN"),
      choices: [
        {
          t: L("MILEV_PARARESCUE_GO_DOWN"),
          e: { fame: 2, club: -4, hap: -3, form: 3 },
          msg: L("FUTBOL_EVENTS_THE_WHISTLE_BLOWS_YOU_WIN"),
          risk: 0.35,
          riskE: { club: -8, fame: -6, coach: -5, ban: 2 },
          riskMsg: L("FUTBOL_EVENTS_THE_VAR_CATCHES_IT_YOU"),
        },
        {
          t: L("FUTBOL_EVENTS_STAY_ON_YOUR_FEET"),
          e: { club: 8, coach: 5, fame: 1, hap: 4 },
          msg: L("FUTBOL_EVENTS_YOU_STAY_UP_AND_THE"),
        },
        {
          t: L("FUTBOL_EVENTS_TRY_A_SHOT_ANYWAY"),
          e: { skill: 1, fame: 3, form: 3 },
          msg: L("FUTBOL_EVENTS_YOU_SHOOT_THROUGH_THE_CONTACT"),
        },
      ],
    },
    {
      id: "weight",
      w: 5,
      min: 15,
      max: 30,
      tier: "any",
      title: L("FUTBOL_EVENTS_HOLIDAY_WEIGHT"),
      text: () =>
        L("FUTBOL_EVENTS_SIX_WEEKS_OFF_FOUR_FAMILY"),
      choices: [
        {
          t: L("FUTBOL_EVENTS_OWN_IT_AND_WORK_IT"),
          e: { fit: 8, skill: 1, hap: -4, coach: 3 },
          msg: L("FUTBOL_EVENTS_YOU_RUN_EVERY_MORNING_FOR"),
        },
        {
          t: L("FUTBOL_EVENTS_HIDE_IT_WITH_BAGGY_CLOTHES"),
          e: { fit: -6, coach: -3, hap: 2 },
          msg: L("FUTBOL_EVENTS_YOU_WEAR_A_BAGGY_TOP"),
        },
        {
          t: L("FUTBOL_EVENTS_BLAME_THE_CLUB_NUTRITIONIST"),
          e: { coach: -6, club: -4, hap: 3 },
          msg: L("FUTBOL_EVENTS_YOU_THROW_THE_NUTRITIONIST_UNDER"),
        },
      ],
    },
    {
      id: "position",
      w: 4,
      min: 18,
      tier: "pro",
      title: L("FUTBOL_EVENTS_POSITION_CHANGE"),
      text: () =>
        L("FUTBOL_EVENTS_THE_MANAGER_THINKS_YOUR_FUTURE"),
      choices: [
        {
          t: L("FUTBOL_EVENTS_EMBRACE_THE_CHANGE"),
          e: { skill: 3, coach: 8, form: 3, hap: -2 },
          msg: L("FUTBOL_EVENTS_YOU_LEARN_THE_ROLE_TWO"),
        },
        {
          t: FL_I18N.L("MILEV_GENERAL_REFUSE"),
          e: { coach: -10, club: -4, hap: 3 },
          msg: L("FUTBOL_EVENTS_YOU_SAY_YOU_ARE_A"),
        },
        {
          t: L("FUTBOL_EVENTS_ASK_FOR_A_TRIAL_PERIOD"),
          e: { skill: 2, coach: 3, hap: 1 },
          msg: L("FUTBOL_EVENTS_YOU_AGREE_TO_TRY_IT"),
        },
      ],
    },
    {
      id: "scouts",
      w: 6,
      min: 15,
      tier: "any",
      title: L("FUTBOL_EVENTS_EUROPEAN_SCOUTS"),
      text: () =>
        L("FUTBOL_EVENTS_THREE_MEN_IN_CLUB_JACKETS"),
      choices: [
        {
          t: L("FUTBOL_EVENTS_PLAY_FOR_THE_SCOUTS"),
          e: { fame: 3, form: 3, coach: -3, hype: 12 },
          msg: L("FUTBOL_EVENTS_YOU_TRY_THE_SPECTACULAR_EVERY"),
        },
        {
          t: L("FUTBOL_EVENTS_PLAY_YOUR_NORMAL_GAME"),
          e: { skill: 2, coach: 4, hype: 8 },
          msg: L("FUTBOL_EVENTS_YOU_KEEP_IT_SIMPLE_AND"),
        },
        {
          t: L("FUTBOL_EVENTS_DO_NOT_EVEN_LOOK_AT"),
          e: { form: 2, coach: 6, hype: 3, hap: 2 },
          msg: L("FUTBOL_EVENTS_YOU_FOCUS_ON_THE_MATCH"),
        },
      ],
    },
    {
      id: "strike",
      w: 4,
      min: 20,
      tier: "pro",
      title: L("FUTBOL_EVENTS_PLAYER_STRIKE"),
      text: () =>
        L("FUTBOL_EVENTS_THE_SQUAD_HAS_NOT_BEEN"),
      choices: [
        {
          t: L("LIFE_AND_JOIN_THE_STRIKE"),
          e: { club: -10, coach: 2, fame: 4, hap: 3 },
          msg: L("FUTBOL_EVENTS_YOU_STAND_WITH_THE_SQUAD"),
          risk: 0.3,
          riskE: { club: -10, ban: 2, money: -20000 },
          riskMsg: L("FUTBOL_EVENTS_THE_BOARD_FINES_THE_RINGLEADERS"),
        },
        {
          t: L("FUTBOL_EVENTS_PLAY_AND_STAY_QUIET"),
          e: { club: 6, coach: -2, hap: -4 },
          msg: L("FUTBOL_EVENTS_YOU_PLAY_THE_FANS_DO"),
        },
        {
          t: L("FUTBOL_EVENTS_NEGOTIATE_BETWEEN_THE_SIDES"),
          e: { club: 8, coach: 5, fame: 3, hap: 2 },
          msg: L("FUTBOL_EVENTS_YOU_GET_BOTH_SIDES_INTO"),
        },
      ],
    },
    {
      id: "rival",
      w: 6,
      min: 16,
      tier: "any",
      title: L("FUTBOL_EVENTS_THE_KID_BEHIND_YOU"),
      text: () =>
        L("FUTBOL_EVENTS_A_SIXTEEN_YEAR_OLD_FROM"),
      choices: [
        {
          t: L("MILEV_RANGERS_MENTOR_HIM"),
          e: { club: 6, coach: 5, hap: 3, skill: 1 },
          msg: L("FUTBOL_EVENTS_YOU_TAKE_HIM_UNDER_YOUR"),
        },
        {
          t: L("FUTBOL_EVENTS_COMPETE_HARDER"),
          e: { skill: 3, fit: -3, coach: 4, form: 3 },
          msg: L("FUTBOL_EVENTS_YOU_RAISE_YOUR_LEVEL_THE"),
        },
        {
          t: L("FUTBOL_EVENTS_MAKE_HIS_LIFE_DIFFICULT"),
          e: { club: -6, coach: -4, hap: 2, fame: -1 },
          msg: L("FUTBOL_EVENTS_YOU_SMASH_HIM_IN_TRAINING"),
        },
      ],
    },
    {
      id: "invader",
      w: 3,
      min: 14,
      tier: "any",
      title: L("FUTBOL_EVENTS_PITCH_INVADER"),
      text: () =>
        L("FUTBOL_EVENTS_A_FAN_RUNS_ONTO_THE"),
      choices: [
        {
          t: L("FUTBOL_EVENTS_SIGN_SOMETHING"),
          e: { fame: 3, hap: 4, club: 1 },
          msg: L("FUTBOL_EVENTS_YOU_SIGN_HIS_SHIRT_HE"),
        },
        {
          t: L("FUTBOL_EVENTS_POINT_HIM_OUT_TO_SECURITY"),
          e: { club: 4, coach: 2, hap: 1 },
          msg: L("FUTBOL_EVENTS_YOU_WAVE_THE_STEWARDS_OVER"),
        },
        {
          t: L("FUTBOL_EVENTS_TAKE_A_SELFIE_WITH_HIM"),
          e: { fame: 6, club: -2, hap: 5 },
          msg: L("FUTBOL_EVENTS_YOU_TAKE_THE_SELFIE_IT"),
        },
      ],
    },
    {
      id: "playinghurt",
      w: 5,
      min: 18,
      tier: "pro",
      title: L("FUTBOL_EVENTS_THE_FINAL_IS_SUNDAY"),
      text: () =>
        L("FUTBOL_EVENTS_YOUR_ANKLE_IS_SWOLLEN_AND"),
      choices: [
        {
          t: FL_I18N.L("KID_EVENTS_PLAY"),
          e: { club: 10, coach: 8, fame: 4, fit: -10 },
          msg: L("FUTBOL_EVENTS_YOU_PLAY_EVERY_SPRINT_BURNS"),
          risk: 0.4,
          riskE: { injury: 10, fit: -14, hap: -6 },
          riskMsg: L("FUTBOL_EVENTS_THE_ANKLE_GOES_IN_THE"),
        },
        {
          t: L("FUTBOL_EVENTS_START_ON_THE_BENCH"),
          e: { club: 4, coach: 2, fit: 2, hap: -2 },
          msg: L("FUTBOL_EVENTS_YOU_START_ON_THE_BENCH"),
        },
        {
          t: L("WALMART_ROLE_SIT_IT_OUT"),
          e: { fit: 6, coach: -8, club: -6, hap: -6 },
          msg: L("FUTBOL_EVENTS_YOU_WATCH_FROM_THE_STANDS"),
        },
      ],
    },
    {
      id: "cover",
      w: 4,
      min: 19,
      tier: "pro",
      title: L("FUTBOL_EVENTS_VIDEO_GAME_COVER"),
      text: () =>
        L("FUTBOL_EVENTS_A_FOOTBALL_GAME_WANTS_YOU"),
      choices: [
        {
          t: L("DRIFT_DO_THE_SHOOT"),
          e: { money: 200000, fame: 12, fit: -4, coach: -5 },
          msg: L("FUTBOL_EVENTS_YOU_FLY_OUT_SHOOT_FOR"),
        },
        {
          t: L("FUTBOL_EVENTS_SEND_A_BODY_DOUBLE"),
          e: { money: 120000, fame: 6, coach: 0 },
          msg: L("FUTBOL_EVENTS_THE_GAME_USES_A_MODEL"),
        },
        {
          t: L("FUTBOL_EVENTS_TURN_IT_DOWN_UNTIL_SUMMER"),
          e: { coach: 6, club: 4, fame: -2 },
          msg: L("FUTBOL_EVENTS_YOU_ASK_THEM_TO_WAIT"),
        },
      ],
    },
    {
      id: "scandal",
      w: 5,
      min: 18,
      tier: "pro",
      title: L("FUTBOL_EVENTS_SOCIAL_MEDIA_SCANDAL"),
      text: () =>
        L("FUTBOL_EVENTS_A_FIVE_YEAR_OLD_TWEET"),
      choices: [
        {
          t: L("FUTBOL_EVENTS_APOLOGISE_SINCERELY"),
          e: { fame: 2, club: 4, hap: -4, coach: 3 },
          msg: L("FUTBOL_EVENTS_YOU_POST_A_SHORT_APOLOGY"),
        },
        {
          t: L("FUTBOL_EVENTS_DOUBLE_DOWN"),
          e: { fame: 7, club: -8, coach: -6, hap: 3 },
          msg: L("FUTBOL_EVENTS_YOU_CALL_IT_A_JOKE"),
          risk: 0.3,
          riskE: { club: -10, fame: -8, money: -50000 },
          riskMsg: L("FUTBOL_EVENTS_A_SPONSOR_DROPS_YOU_AND"),
        },
        {
          t: L("FUTBOL_EVENTS_DELETE_EVERYTHING_AND_GO_DARK"),
          e: { fame: -5, hap: 2, coach: 2 },
          msg: L("FUTBOL_EVENTS_YOU_DELETE_EVERY_POST_AND"),
        },
      ],
    },
    {
      id: "captain",
      w: 4,
      min: 20,
      tier: "pro",
      title: L("FUTBOL_EVENTS_THE_ARMBAND"),
      text: () =>
        L("FUTBOL_EVENTS_THE_CAPTAIN_IS_LEAVING_THE"),
      choices: [
        {
          t: L("MILEV_GREENBERETS_TAKE_IT"),
          e: { coach: 8, club: 7, fame: 5, hap: 4, captain: 1 },
          msg: L("FUTBOL_EVENTS_YOU_TAKE_THE_ARMBAND_THE"),
        },
        {
          t: L("FUTBOL_EVENTS_ASK_FOR_A_VOTE"),
          e: { club: 8, coach: 4, hap: 3, captain: 1 },
          msg: L("FUTBOL_EVENTS_THE_SQUAD_VOTES_YOU_WIN"),
        },
        {
          t: L("MILEV_RAIDERS_TURN_IT_DOWN"),
          e: { coach: -4, hap: -2, club: 2 },
          msg: L("FUTBOL_EVENTS_YOU_SAY_YOU_PREFER_TO"),
        },
      ],
    },
    {
      id: "retirement",
      w: 3,
      min: 30,
      tier: "pro",
      title: L("FUTBOL_EVENTS_THE_EASY_WAY_OUT"),
      text: () =>
        L("FUTBOL_EVENTS_A_CLUB_IN_A_SMALL"),
      choices: [
        {
          t: L("ACTING_TAKE_THE_DEAL"),
          e: { money: 600000, fame: -6, hap: 6, fit: -6, coach: 0 },
          msg: L("FUTBOL_EVENTS_YOU_SIGN_THE_FOOTBALL_IS"),
        },
        {
          t: L("FUTBOL_EVENTS_STAY_AND_FIGHT_FOR_YOUR"),
          e: { club: 6, coach: 4, fit: -3, hap: 2 },
          msg: L("FUTBOL_EVENTS_YOU_STAY_THE_LEGS_ARE"),
        },
        {
          t: L("FUTBOL_EVENTS_ASK_TO_COACH_HERE_WHEN"),
          e: { club: 10, coach: 5, hap: 4 },
          msg: L("FUTBOL_EVENTS_YOU_TELL_THE_BOARD_YOU"),
        },
      ],
    },
    {
      id: "testimonial",
      w: 3,
      min: 28,
      tier: "pro",
      title: L("FUTBOL_EVENTS_TESTIMONIAL_MATCH"),
      text: () =>
        L("FUTBOL_EVENTS_THE_CLUB_OFFERS_YOU_A"),
      choices: [
        {
          t: L("FUTBOL_EVENTS_TAKE_EVERY_PENNY"),
          e: { money: 400000, fame: 4, hap: 4, club: -2 },
          msg: L("FUTBOL_EVENTS_THE_STADIUM_SELLS_OUT_YOU"),
        },
        {
          t: L("FUTBOL_EVENTS_GIVE_IT_TO_THE_ACADEMY"),
          e: { club: 14, fame: 8, hap: 8, money: 0 },
          msg: L("FUTBOL_EVENTS_YOU_DONATE_THE_GATE_TO"),
        },
        {
          t: L("FUTBOL_EVENTS_SPLIT_IT_WITH_THE_OLD"),
          e: { money: 200000, club: 6, hap: 6, fame: 3 },
          msg: L("FUTBOL_EVENTS_YOU_SPLIT_THE_PROCEEDS_WITH"),
        },
      ],
    },
    {
      id: "charity",
      w: 4,
      min: 20,
      tier: "any",
      title: FL_I18N.L("FUTBOL_EVENTS_FOUNDATION"),
      text: () =>
        L("FUTBOL_EVENTS_YOUR_TEAM_WANTS_TO_LAUNCH"),
      choices: [
        {
          t: L("FUTBOL_EVENTS_LAUNCH_IT_PROPERLY"),
          e: { money: -100000, fame: 8, hap: 7, club: 6 },
          msg: L("FUTBOL_EVENTS_YOU_FUND_IT_WITH_REAL"),
        },
        {
          t: L("FUTBOL_EVENTS_DO_THE_PHOTOS_AND_LEAVE"),
          e: { fame: 3, hap: -2, club: 1 },
          msg: L("FUTBOL_EVENTS_YOU_ATTEND_THE_LAUNCH_TAKE"),
          risk: 0.3,
          riskE: { fame: -6, club: -4, hap: -4 },
          riskMsg: L("FUTBOL_EVENTS_A_JOURNALIST_FINDS_THE_FOUNDATION"),
        },
        {
          t: L("FUTBOL_EVENTS_SUPPORT_AN_EXISTING_CHARITY_INSTEAD"),
          e: { money: -30000, fame: 4, hap: 5, club: 3 },
          msg: L("FUTBOL_EVENTS_YOU_PUT_YOUR_NAME_BEHIND"),
        },
      ],
    },
    {
      id: "clause",
      w: 4,
      min: 20,
      tier: "pro",
      title: L("FUTBOL_EVENTS_RELEASE_CLAUSE"),
      text: () =>
        L("FUTBOL_EVENTS_A_SUPERCLUB_WANTS_YOU_THEY"),
      choices: [
        {
          t: L("FUTBOL_EVENTS_FORCE_THE_MOVE"),
          e: { club: -14, coach: -8, fame: 5, hype: 15, wagePct: 60 },
          msg: L("FUTBOL_EVENTS_YOU_TELL_THE_CLUB_YOU"),
        },
        {
          t: L("FUTBOL_EVENTS_SIGN_THE_NEW_DEAL"),
          e: { club: 10, coach: 6, money: 150000, wagePct: 25 },
          msg: L("FUTBOL_EVENTS_YOU_SIGN_THE_CLAUSE_GOES"),
        },
        {
          t: L("FUTBOL_EVENTS_LET_THE_SEASON_FINISH_FIRST"),
          e: { club: 6, coach: 4, hap: 3, hype: 6 },
          msg: L("FUTBOL_EVENTS_YOU_TELL_BOTH_SIDES_TO"),
        },
      ],
    },
    {
      id: "boots",
      w: 5,
      min: 17,
      tier: "any",
      title: L("FUTBOL_EVENTS_BOOT_DEAL"),
      text: () =>
        L("FUTBOL_EVENTS_A_SPORTSWEAR_GIANT_WANTS_YOU"),
      choices: [
        {
          t: L("FUTBOL_EVENTS_SIGN_AND_WEAR_THEM"),
          e: { money: 90000, fame: 5, fit: -2, skill: -1 },
          msg: L("FUTBOL_EVENTS_YOU_WEAR_THE_ORANGE_BOOTS"),
        },
        {
          t: L("FUTBOL_EVENTS_NEGOTIATE_A_CUSTOM_PAIR"),
          e: { money: 50000, fame: 3, skill: 1 },
          msg: L("FUTBOL_EVENTS_THEY_MAKE_A_CUSTOM_PAIR"),
        },
        {
          t: L("FUTBOL_EVENTS_STAY_LOYAL_TO_YOUR_OLD"),
          e: { club: 3, hap: 3, money: 0, fame: -1 },
          msg: L("FUTBOL_EVENTS_YOU_KEEP_THE_BOOTS_THAT"),
        },
      ],
    },
    {
      id: "hotel",
      w: 3,
      min: 18,
      tier: "pro",
      title: L("FUTBOL_EVENTS_HAUNTED_HOTEL"),
      text: () =>
        L("FUTBOL_EVENTS_THE_TEAM_HOTEL_IS_A"),
      choices: [
        {
          t: FL_I18N.L("MILEV_GENERAL_INVESTIGATE"),
          e: { hap: -6, fame: 4, fit: -4, courage: 1 },
          msg: L("FUTBOL_EVENTS_YOU_FIND_A_NIGHT_PORTER"),
        },
        {
          t: L("FUTBOL_EVENTS_SWITCH_ROOMS"),
          e: { fit: 3, hap: 1, fame: -1 },
          msg: L("FUTBOL_EVENTS_YOU_SLEEP_IN_THE_TEAM"),
        },
        {
          t: L("FUTBOL_EVENTS_FILM_IT_FOR_CONTENT"),
          e: { fame: 7, fit: -4, hap: 3, club: -2 },
          msg: L("FUTBOL_EVENTS_THE_VIDEO_GETS_TWO_MILLION"),
        },
      ],
    },
    {
      id: "refbribe",
      w: 3,
      min: 19,
      tier: "pro",
      title: L("FUTBOL_EVENTS_A_WORD_WITH_THE_REFEREE"),
      text: () =>
        L("FUTBOL_EVENTS_A_FIXER_SAYS_HE_KNOWS"),
      choices: [
        {
          t: L("MILEV_GENERAL_REPORT_HIM"),
          e: { club: 10, coach: 6, fame: 3, hap: 4 },
          msg: L("FUTBOL_EVENTS_YOU_REPORT_THE_APPROACH_THE"),
        },
        {
          t: L("CHURCH_IGNORE_HIM"),
          e: { hap: -2 },
          msg: L("FUTBOL_EVENTS_YOU_WALK_AWAY_SUNDAY_S"),
        },
        {
          t: L("FUTBOL_EVENTS_PLAY_ALONG_TO_GATHER_EVIDENCE"),
          e: { fame: 4, hap: -4, club: 4 },
          msg: L("FUTBOL_EVENTS_YOU_STRING_HIM_ALONG_AND"),
          risk: 0.35,
          riskE: { ban: 6, fame: -10, club: -10 },
          riskMsg: L("FUTBOL_EVENTS_THE_RECORDING_IS_INCOMPLETE_YOU"),
        },
      ],
    },
    {
      id: "proposal",
      w: 3,
      min: 18,
      tier: "any",
      title: L("FUTBOL_EVENTS_MARRY_ME"),
      text: () =>
        L("FUTBOL_EVENTS_A_FAN_HAS_BROUGHT_A"),
      choices: [
        {
          t: L("FUTBOL_EVENTS_SAY_YES_AS_A_JOKE"),
          e: { fame: 8, hap: 6, club: -2 },
          msg: L("FUTBOL_EVENTS_YOU_POINT_AT_HER_AND"),
        },
        {
          t: L("FUTBOL_EVENTS_INVITE_HER_TO_THE_TRAINING"),
          e: { fame: 4, club: 3, hap: 4 },
          msg: L("FUTBOL_EVENTS_YOU_SIGN_A_SHIRT_AND"),
        },
        {
          t: L("FUTBOL_EVENTS_IGNORE_THE_BANNER"),
          e: { fame: -1, hap: -1, club: 1 },
          msg: L("FUTBOL_EVENTS_YOU_KEEP_YOUR_EYES_ON"),
        },
      ],
    },
    {
      id: "crypto",
      w: 4,
      min: 20,
      tier: "pro",
      title: L("FUTBOL_EVENTS_CRYPTO_ENDORSEMENT"),
      text: () =>
        L("FUTBOL_EVENTS_A_CRYPTO_EXCHANGE_OFFERS_SIX"),
      choices: [
        {
          t: L("ACTING_TAKE_THE_DEAL"),
          e: { money: 180000, fame: 4, hap: 3 },
          msg: L("FUTBOL_EVENTS_YOU_POST_THE_LOGO_SIX"),
          risk: 0.45,
          riskE: { fame: -12, money: -50000, hap: -6 },
          riskMsg: L("FUTBOL_EVENTS_THE_EXCHANGE_COLLAPSES_FANS_WHO"),
        },
        {
          t: L("FUTBOL_EVENTS_ASK_FOR_PAYMENT_UPFRONT"),
          e: { money: 120000, fame: 2 },
          msg: L("FUTBOL_EVENTS_YOU_TAKE_THE_MONEY_UPFRONT"),
        },
        {
          t: L("MILEV_RAIDERS_TURN_IT_DOWN"),
          e: { club: 4, hap: 3, fame: -1 },
          msg: L("FUTBOL_EVENTS_YOU_PASS_THE_CLUB_S"),
        },
      ],
    },
    {
      id: "crash",
      w: 3,
      min: 18,
      tier: "pro",
      title: L("FUTBOL_EVENTS_CAR_CRASH"),
      text: () =>
        L("FUTBOL_EVENTS_YOU_FALL_ASLEEP_AT_THE"),
      choices: [
        {
          t: L("FUTBOL_EVENTS_TELL_THE_CLUB"),
          e: { club: 3, coach: 2, money: -30000, fit: -4, hap: -5 },
          msg: L("FUTBOL_EVENTS_YOU_REPORT_IT_IMMEDIATELY_THE"),
        },
        {
          t: L("MILEV_RAIDERS_FIX_IT_QUIETLY"),
          e: { money: -60000, hap: -3, club: -2 },
          msg: L("FUTBOL_EVENTS_YOU_PAY_A_GARAGE_TO"),
          risk: 0.35,
          riskE: { club: -8, coach: -4, fame: -4 },
          riskMsg: L("FUTBOL_EVENTS_THE_PHOTO_REACHES_A_JOURNALIST"),
        },
        {
          t: L("FUTBOL_EVENTS_BLAME_THE_OTHER_DRIVER"),
          e: { fame: 2, club: -2, hap: 2 },
          msg: L("FUTBOL_EVENTS_YOU_GIVE_A_STATEMENT_BLAMING"),
          risk: 0.5,
          riskE: { club: -8, fame: -8, money: -40000 },
          riskMsg: L("FUTBOL_EVENTS_THE_DASHCAM_FOOTAGE_LEAKS_YOU"),
        },
      ],
    },
    {
      id: "brother",
      w: 4,
      min: 18,
      tier: "pro",
      title: L("FUTBOL_EVENTS_YOUR_BROTHER_WANTS_IN"),
      text: () =>
        L("FUTBOL_EVENTS_YOUR_BROTHER_HAS_DECIDED_HE"),
      choices: [
        {
          t: L("DRUGS_HIRE_HIM"),
          e: { hap: 7, money: -20000, hype: 4 },
          msg: L("FUTBOL_EVENTS_HE_GETS_YOU_ONE_GOOD"),
        },
        {
          t: L("FUTBOL_EVENTS_GIVE_HIM_A_SMALLER_ROLE"),
          e: { hap: 4, club: 2, money: -5000 },
          msg: L("FUTBOL_EVENTS_HE_HANDLES_YOUR_SOCIAL_MEDIA"),
        },
        {
          t: L("CHESS_EVENTS_TELL_HIM_NO"),
          e: { hap: -5, fame: 1, money: 0 },
          msg: L("FUTBOL_EVENTS_HE_TAKES_IT_BADLY_AND_2"),
        },
      ],
    },
    {
      id: "pundit",
      w: 5,
      min: 18,
      tier: "pro",
      title: L("FUTBOL_EVENTS_PUNDIT_FEUD"),
      text: () =>
        L("FUTBOL_EVENTS_A_RETIRED_PUNDIT_CALLS_YOU"),
      choices: [
        {
          t: L("FUTBOL_EVENTS_INVITE_HIM_TO_THE_TRAINING"),
          e: { fame: 5, hap: 6, coach: 2 },
          msg: L("FUTBOL_EVENTS_HE_TURNS_UP_WATCHES_A"),
        },
        {
          t: L("FUTBOL_EVENTS_REPLY_WITH_A_CELEBRATION"),
          e: { fame: 6, coach: -2, hap: 4 },
          msg: L("FUTBOL_EVENTS_YOU_SCORE_AND_DO_HIS"),
        },
        {
          t: L("FUTBOL_EVENTS_TAKE_THE_CRITICISM_SERIOUSLY"),
          e: { skill: 2, coach: 4, hap: -3 },
          msg: L("FUTBOL_EVENTS_YOU_WATCH_THE_CLIP_TEN"),
        },
      ],
    },
  ];

  // Extra youth-only flavour: first-team debut nerves, exam week, etc.
  EV.push(
    {
      id: "exams",
      w: 6,
      min: 14,
      max: 18,
      tier: "any",
      title: L("FUTBOL_EVENTS_EXAM_WEEK"),
      text: () =>
        L("FUTBOL_EVENTS_YOU_HAVE_THREE_EXAMS_AND"),
      choices: [
        {
          t: L("MILEV_SEALS_STUDY_EVERY_NIGHT"),
          e: { skill: -2, coach: -4, hap: 3 },
          msg: L("FUTBOL_EVENTS_YOU_PASS_EVERYTHING_THE_COACH"),
        },
        {
          t: L("FUTBOL_EVENTS_TRAIN_AND_WING_THE_EXAMS"),
          e: { skill: 3, coach: 5, hap: -4 },
          msg: L("FUTBOL_EVENTS_YOU_PLAY_THE_SEMI_FINAL"),
        },
        {
          t: L("FUTBOL_EVENTS_ASK_THE_CLUB_FOR_HELP"),
          e: { club: 5, coach: 3, hap: 2 },
          msg: L("FUTBOL_EVENTS_THE_CLUB_SENDS_A_TUTOR"),
        },
      ],
    },
    {
      id: "firstteam",
      w: 6,
      min: 16,
      max: 20,
      tier: "youth",
      title: L("FUTBOL_EVENTS_FIRST_TEAM_TRAINING"),
      text: () =>
        L("FUTBOL_EVENTS_THE_MANAGER_CALLS_YOU_UP"),
      choices: [
        {
          t: L("FUTBOL_EVENTS_TRY_TO_IMPRESS_EVERY_SECOND"),
          e: { skill: 3, fit: -4, coach: 4, fame: 1 },
          msg: L("FUTBOL_EVENTS_YOU_GO_FULL_SPEED_FOR"),
        },
        {
          t: L("FUTBOL_EVENTS_KEEP_IT_SIMPLE"),
          e: { coach: 6, club: 4, skill: 1 },
          msg: L("FUTBOL_EVENTS_YOU_DO_THE_BASICS_PERFECTLY"),
        },
        {
          t: L("FUTBOL_EVENTS_ASK_THE_SENIOR_PROS_FOR"),
          e: { skill: 2, club: 6, hap: 4 },
          msg: L("FUTBOL_EVENTS_YOU_ASK_QUESTIONS_ALL_WEEK"),
        },
      ],
    },
    {
      id: "homesick",
      w: 4,
      min: 15,
      max: 21,
      tier: "any",
      title: FL_I18N.L("CHURCH_HOMESICK"),
      text: () =>
        L("FUTBOL_EVENTS_THE_ACADEMY_DORM_IS_QUIET"),
      choices: [
        {
          t: L("FUTBOL_EVENTS_CALL_HOME_EVERY_NIGHT"),
          e: { hap: 5, fit: 2, skill: -1 },
          msg: L("FUTBOL_EVENTS_YOUR_FAMILY_KEEPS_YOU_SANE"),
        },
        {
          t: L("FUTBOL_EVENTS_THROW_YOURSELF_INTO_TRAINING"),
          e: { skill: 3, fit: 2, hap: -5 },
          msg: L("FUTBOL_EVENTS_YOU_TRAIN_UNTIL_YOU_ARE"),
        },
        {
          t: L("FUTBOL_EVENTS_ASK_THE_CLUB_FOR_A"),
          e: { club: 6, hap: 6, coach: 3 },
          msg: L("FUTBOL_EVENTS_AN_OLDER_PLAYER_TAKES_YOU"),
        },
      ],
    },
    {
      id: "agentkid",
      w: 3,
      min: 14,
      max: 18,
      tier: "any",
      title: L("FUTBOL_EVENTS_A_STRANGER_WITH_A_CONTRACT"),
      text: () =>
        L("FUTBOL_EVENTS_A_MAN_OUTSIDE_THE_TRAINING"),
      choices: [
        {
          t: L("MILEV_GENERAL_SIGN_IT"),
          e: { fame: 2, money: -2000, hap: 2, hype: 6 },
          msg: L("FUTBOL_EVENTS_YOUR_PARENTS_FIND_OUT_AND"),
          risk: 0.5,
          riskE: { money: -10000, hap: -6, club: -2 },
          riskMsg: L("FUTBOL_EVENTS_HE_TAKES_A_REGISTRATION_FEE"),
        },
        {
          t: L("FUTBOL_EVENTS_SHOW_YOUR_PARENTS"),
          e: { club: 4, hap: 5, coach: 2 },
          msg: L("FUTBOL_EVENTS_YOUR_PARENTS_READ_EVERY_LINE"),
        },
        {
          t: L("MILEV_GREENBERETS_WALK_AWAY"),
          e: { hap: 2, club: 2 },
          msg: L("FUTBOL_EVENTS_YOU_KEEP_WALKING_HE_SHOUTS"),
        },
      ],
    },
  );

  window.FL_FUTBOL_EVENTS = EV;
})();
