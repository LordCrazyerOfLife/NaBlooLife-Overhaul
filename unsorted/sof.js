/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
window.SOF_DATA = {
  "Green Berets": {
    req: { age: [20, 36], yrs: 1, health: 60, smarts: 50, test: L("SOF_GT_SCORE_OF_107_SMARTS") },
    how: L("SOF_YOU_TALK_TO_THE_SPECIAL"),
    quit: L("SOF_VOLUNTARILY_WITHDRAW"),
    pass: L("SOF_YOU_WALK_ACROSS_THE_STAGE"),
    stages: [
      {
        t: L("SOF_SFAS_LAND_NAVIGATION"),
        d: L("SOF_DAY_4_NIGHT_LAND_NAV"),
        c: [
          [
            L("SOF_SHOOT_A_CAREFUL_AZIMUTH_AND"),
            0.12,
            L("SOF_YOU_FOUND_EVERY_POINT_WITH"),
            L("SOF_YOU_MISSED_A_POINT_BY"),
          ],
          [
            L("SOF_USE_THE_ROAD_TO_MOVE"),
            -0.12,
            L("SOF_YOU_MOVED_FAST_ON_THE"),
            L("SOF_CADRE_CAUGHT_YOU_ON_A"),
          ],
        ],
      },
      {
        t: L("SOF_SFAS_TEAM_WEEK"),
        d: L("SOF_YOUR_TEAM_HAS_TO_MOVE"),
        c: [
          [
            L("SOF_LEAD_QUIETLY_AND_CARRY_MORE"),
            0.15,
            L("SOF_THE_CADRE_WROTE_SOMETHING_DOWN"),
            L("SOF_YOU_BURNED_YOURSELF_OUT_AND"),
          ],
          [
            L("SOF_TAKE_CHARGE_LOUDLY"),
            -0.05,
            L("SOF_YOUR_TEAM_FOLLOWED_YOU_IT"),
            L("SOF_PEERS_RATED_YOU_AS_A"),
          ],
        ],
      },
      {
        t: L("SOF_SFAS_THE_LONG_RUCK"),
        d: L("SOF_RUCK_MARCH_WITH_NO_KNOWN"),
        c: [
          [
            L("SOF_KEEP_MOVING_DON_T_ASK"),
            0.1,
            L("SOF_YOU_KEPT_GOING_WITHOUT_A"),
            L("SOF_YOUR_FEET_GAVE_OUT_WITH"),
          ],
          [
            L("SOF_ASK_HOW_MUCH_FARTHER"),
            -0.15,
            L("SOF_KEEP_MOVING_CANDIDATE_YOU_KEPT"),
            L("SOF_THE_CADRE_NOTED_IT_SELECTION"),
          ],
        ],
      },
      {
        t: L("SOF_Q_COURSE_SERE"),
        d: L("SOF_SURVIVAL_EVASION_RESISTANCE_AND_ESCAPE"),
        c: [
          [
            L("SOF_STICK_TO_NAME_RANK_AND"),
            0.12,
            L("SOF_YOU_HELD_OUT_THE_INSTRUCTORS"),
            L("SOF_THEY_BROKE_YOU_YOU_GAVE"),
          ],
          [
            L("SOF_TRY_TO_ESCAPE"),
            0,
            L("SOF_YOU_SLIPPED_OUT_DURING_A"),
            L("SOF_THEY_CAUGHT_YOU_AND_THE"),
          ],
        ],
      },
      {
        t: L("MY_JOB_ROBIN_SAGE"),
        d: L("SOF_THE_FINAL_EXERCISE_IN_THE"),
        c: [
          [
            L("SOF_BUILD_RAPPORT_EAT_HIS_FOOD"),
            0.15,
            L("SOF_THE_GUERRILLA_CHIEF_VOUCHED_FOR"),
            L("SOF_HE_DIDN_T_TRUST_YOU"),
          ],
          [
            L("SOF_PUSH_HIM_TO_FOLLOW_YOUR"),
            -0.1,
            L("SOF_HE_WENT_ALONG_WITH_IT"),
            L("SOF_HE_KICKED_YOUR_TEAM_OUT"),
          ],
        ],
      },
    ],
  },
  "75th Ranger Regiment": {
    req: { age: [18, 35], yrs: 0, health: 55, smarts: 35, test: L("SOF_GT_SCORE_OF_105_SMARTS") },
    how: L("SOF_YOU_VOLUNTEER_WITH_AN_OPTION"),
    quit: L("SOF_DROP_ON_REQUEST"),
    pass: L("SOF_YOU_EARN_THE_TAN_BERET"),
    stages: [
      {
        t: L("SOF_RASP_WEEK_ONE"),
        d: L("SOF_SMOKE_SESSIONS_AT_ALL_HOURS"),
        c: [
          [
            L("SOF_STAY_QUIET_AND_KEEP_GOING"),
            0.12,
            L("SOF_YOU_MADE_IT_THROUGH_THE"),
            L("SOF_YOU_FELL_OUT_OF_A"),
          ],
          [
            L("SOF_COMPLAIN_TO_THE_GUY_NEXT"),
            -0.15,
            L("SOF_NOBODY_HEARD_YOU_LUCKY"),
            L("SOF_A_CADRE_MEMBER_HEARD_YOU"),
          ],
        ],
      },
      {
        t: L("SOF_RASP_RUCK_MARCHES"),
        d: L("SOF_12_MILES_WITH_A_HEAVY"),
        c: [
          [
            L("SOF_PACE_YOURSELF_AND_FINISH_STRONG"),
            0.12,
            L("SOF_YOU_FINISHED_WITH_MINUTES_TO"),
            L("SOF_YOU_MISSED_THE_TIME_HACK"),
          ],
          [L("SOF_SPRINT_THE_FIRST_HALF"), -0.1, L("SOF_YOU_SOMEHOW_HELD_ON"), L("SOF_YOU_BURNED_OUT_AT_MILE")],
        ],
      },
      {
        t: L("SOF_RASP_THE_RANGER_CREED"),
        d: L("SOF_AT_3_A_M_YOU"),
        c: [
          [
            L("SOF_RECITE_IT_PERFECTLY"),
            0.1,
            L("SOF_RECOGNIZING_THAT_I_VOLUNTEERED_AS"),
            L("SOF_YOU_BLANKED_ON_THE_FOURTH"),
          ],
          [L("LIFE_AND_MUMBLE_THROUGH_IT"), -0.1, L("SOF_THEY_DIDN_T_NOTICE"), L("SOF_THEY_NOTICED_EVERYONE_STARTED_OVER")],
        ],
      },
      {
        t: L("MY_JOB_RANGER_SCHOOL"),
        d: L("SOF_SIXTY_ONE_DAYS_OF_PATROLS"),
        c: [
          [
            L("SOF_LEAD_YOUR_PATROL_WELL_WHEN"),
            0.15,
            L("SOF_YOUR_PATROL_HIT_THE_OBJECTIVE"),
            L("SOF_YOUR_PATROL_GOT_LOST_NO"),
          ],
          [
            L("SOF_HELP_YOUR_EXHAUSTED_BUDDY"),
            0.05,
            L("SOF_YOUR_PEERS_RATED_YOU_HIGH"),
            L("SOF_YOU_FELL_BEHIND_HELPING_HIM"),
          ],
        ],
      },
    ],
  },
  "Delta Force": {
    req: {
      age: [21, 40],
      yrs: 3,
      health: 70,
      smarts: 55,
      test: L("SOF_GT_SCORE_OF_110_SMARTS"),
      prior: [L("MY_JOB_GREEN_BERETS"), L("MY_JOB_75TH_RANGER_REGIMENT")],
    },
    how: L("SOF_DELTA_DOESN_T_RECRUIT_PUBLICLY"),
    quit: FL_I18N.L("MILEV_DELTA_WITHDRAW"),
    pass: L("SOF_YOU_RE_ACCEPTED_INTO_1ST"),
    stages: [
      {
        t: L("SOF_SELECTION_LAND_NAVIGATION"),
        d: L("SOF_YOU_NAVIGATE_SOLO_THROUGH_THE"),
        c: [
          [
            L("SOF_MOVE_AS_FAST_AS_YOU"),
            0.1,
            L("SOF_YOU_HIT_EVERY_POINT_NOBODY"),
            L("SOF_YOU_DIDN_T_MAKE_THE"),
          ],
          [L("SOF_CONSERVE_ENERGY_FOR_LATER_DAYS"), -0.05, L("SOF_IT_WORKED"), L("SOF_YOU_WERE_TOO_SLOW")],
        ],
      },
      {
        t: L("MY_JOB_THE_LONG_WALK"),
        d: L("SOF_40_MILES_OVER_MOUNTAINS_WITH"),
        c: [
          [
            L("SOF_PUSH_THROUGH_THE_PAIN"),
            0.12,
            L("SOF_YOU_FINISHED_YOUR_BODY_IS"),
            L("SOF_YOU_WERE_PULLED_OFF_THE"),
          ],
          [L("SOF_TAKE_A_LONG_BREAK_AT"), -0.12, L("SOF_SOMEHOW_YOU_STILL_MADE_IT"), L("MILEV_PARARESCUE_TOO_SLOW")],
        ],
      },
      {
        t: L("SOF_COMMANDER_S_BOARD"),
        d: L("SOF_A_ROOM_FULL_OF_OPERATORS"),
        c: [
          [
            L("SOF_BE_COMPLETELY_HONEST"),
            0.15,
            L("SOF_THEY_NODDED_HONESTY_IS_EVERYTHING"),
            L("SOF_YOUR_HONESTY_RAISED_RED_FLAGS"),
          ],
          [L("SOF_GIVE_THE_RIGHT_ANSWERS"), -0.15, L("SOF_THEY_BELIEVED_YOU"), L("SOF_THEY_SAW_RIGHT_THROUGH_YOU")],
        ],
      },
    ],
  },
  "Navy SEALs": {
    req: {
      age: [18, 28],
      yrs: 0,
      health: 60,
      smarts: 40,
      test: L("SOF_PASS_THE_PHYSICAL_SCREENING_TEST"),
    },
    how: L("SOF_YOU_PASS_THE_PHYSICAL_SCREENING"),
    quit: L("MILEV_SEALS_RING_THE_BELL"),
    pass: L("SOF_YOU_PIN_ON_THE_GOLD"),
    stages: [
      {
        t: L("SOF_FIRST_PHASE_SURF_TORTURE"),
        d: L("SOF_YOU_LINK_ARMS_IN_THE"),
        c: [
          [
            L("SOF_STAY_IN_THE_WATER_AND"),
            0.12,
            L("SOF_YOU_SHIVERED_THROUGH_IT_WITH"),
            L("SOF_HYPOTHERMIA_THE_MEDICS_PULLED_YOU"),
          ],
          [
            L("SOF_FOCUS_ON_THE_NEXT_FIVE"),
            0.15,
            L("SOF_SMALL_GOALS_GOT_YOU_THROUGH"),
            L("SOF_YOUR_BODY_GAVE_OUT_ANYWAY"),
          ],
        ],
      },
      {
        t: L("MY_JOB_HELL_WEEK"),
        d: L("SOF_FIVE_AND_A_HALF_DAYS"),
        c: [
          [
            L("SOF_KEEP_GOING_FOR_YOUR_BOAT"),
            0.12,
            L("SOF_SECURE_FROM_HELL_WEEK_YOUR"),
            L("SOF_YOUR_LEGS_STOPPED_WORKING_ON"),
          ],
          [
            L("SOF_JOKE_WITH_YOUR_CREW_TO"),
            0.1,
            L("SOF_YOUR_CREW_LAUGHED_THROUGH_THE"),
            L("SOF_YOUR_JOKING_ANNOYED_THE_INSTRUCTORS"),
          ],
        ],
      },
      {
        t: L("SOF_SECOND_PHASE_POOL_COMP"),
        d: L("SOF_UNDERWATER_INSTRUCTORS_ATTACK_YOU_THEY"),
        c: [
          [
            L("SOF_STAY_CALM_AND_WORK_THE"),
            0.15,
            L("SOF_YOU_UNTIED_EVERY_KNOT_AND"),
            L("SOF_YOU_PANICKED_AND_BOLTED_TO"),
          ],
          [L("SOF_HOLD_YOUR_BREATH_AND_RUSH"), -0.1, L("SOF_YOU_GOT_LUCKY"), L("SOF_YOU_BLACKED_OUT_UNDERWATER")],
        ],
      },
      {
        t: L("SOF_THIRD_PHASE_LAND_WARFARE"),
        d: L("SOF_WEAPONS_DEMOLITIONS_AND_SMALL_UNIT"),
        c: [
          [
            L("SOF_TREAT_EVERY_DRILL_LIKE_IT"),
            0.1,
            L("SOF_THE_INSTRUCTORS_NOTICED_YOUR_DISCIPLINE"),
            L("SOF_A_SAFETY_VIOLATION_GOT_YOU"),
          ],
          [
            L("SOF_RELY_ON_YOUR_BUDDY"),
            0,
            L("SOF_YOU_WORKED_WELL_AS_A"),
            L("SOF_YOUR_BUDDY_S_MISTAKE_BECAME"),
          ],
        ],
      },
    ],
  },
  "Marine Raiders": {
    req: { age: [21, 36], yrs: 2, health: 60, smarts: 45, test: L("SOF_PASS_THE_SWIM_QUALIFICATION_AND") },
    how: L("SOF_YOU_SCREEN_WITH_A_MARSOC"),
    quit: L("SOF_DROP_OUT"),
    pass: L("SOF_YOU_EARN_THE_0372_CRITICAL"),
    stages: [
      {
        t: L("MY_JOB_A_S_PHASE_1"),
        d: L("SOF_RUCKS_SWIMS_AND_LAND_NAV"),
        c: [
          [
            L("SOF_GIVE_EVERYTHING_ON_EVERY_EVENT"),
            0.12,
            L("SOF_YOU_MADE_THE_CUT_FOR"),
            L("SOF_YOU_DIDN_T_SCORE_HIGH"),
          ],
          [L("SOF_SAVE_ENERGY_FOR_PHASE_2"), -0.1, L("SOF_IT_WORKED_OUT"), L("SOF_YOU_GOT_CUT")],
        ],
      },
      {
        t: L("MY_JOB_A_S_PHASE_2"),
        d: L("SOF_UNKNOWN_DISTANCE_EVENTS_TEAM_PROBLEMS"),
        c: [
          [L("SOF_STAY_STEADY_AND_CALM"), 0.12, L("SOF_YOU_WERE_SELECTED"), L("SOF_YOU_WEREN_T_SELECTED")],
          [L("SOF_TRY_TO_STAND_OUT"), -0.05, L("SOF_THEY_NOTICED_YOU"), L("SOF_THEY_NOTICED_YOU_FOR_THE")],
        ],
      },
      {
        t: L("MY_JOB_INDIVIDUAL_TRAINING_COURSE"),
        d: L("SOF_NINE_MONTHS_CLOSE_QUARTERS_BATTLE"),
        c: [
          [L("SOF_STUDY_HARD_AND_TRAIN_HARDER"), 0.12, L("SOF_YOU_GRADUATED_ITC"), L("SOF_YOU_FAILED_AN_EVALUATION")],
          [L("SOF_COAST_THROUGH"), -0.15, L("SOF_YOU_BARELY_MADE_IT"), L("SOF_YOU_GOT_DROPPED")],
        ],
      },
    ],
  },
  Pararescue: {
    req: {
      age: [17, 39],
      yrs: 0,
      health: 65,
      smarts: 45,
      test: L("SOF_PASS_THE_PAST_TEST_SWIM"),
    },
    how: L("SOF_YOU_PASS_THE_PHYSICAL_ABILITY"),
    quit: "Self-eliminate",
    pass: L("SOF_YOU_EARN_THE_MAROON_BERET"),
    stages: [
      {
        t: FL_I18N.L("MY_JOB_INDOC"),
        d: L("SOF_UNDERWATER_CONFIDENCE_DRILLS_WITH_YOUR"),
        c: [
          [
            L("SOF_STAY_CALM_UNDERWATER"),
            0.15,
            L("SOF_YOU_PASSED_THE_WATER_CONFIDENCE"),
            L("SOF_YOU_PANICKED_UNDERWATER"),
          ],
          [L("SOF_MUSCLE_THROUGH_IT"), -0.05, L("SOF_IT_WORKED"), L("SOF_YOU_RAN_OUT_OF_AIR")],
        ],
      },
      {
        t: L("SOF_COMBAT_DIVE_SCHOOL"),
        d: L("SOF_LONG_UNDERWATER_SWIMS_AND_NIGHT"),
        c: [
          [L("SOF_TRUST_YOUR_TRAINING"), 0.12, L("SOF_YOU_PASSED_COMBAT_DIVE"), L("SOF_YOU_FAILED_A_POOL_TEST")],
          [L("SOF_RUSH_THE_SWIMS"), -0.1, L("SOF_FAST_AND_LUCKY"), L("SOF_YOU_GOT_A_CRAMP_AND")],
        ],
      },
      {
        t: L("MILEV_PARARESCUE_PARAMEDIC_COURSE"),
        d: L("SOF_MONTHS_OF_MEDICAL_TRAINING_YOU"),
        c: [
          [L("MILEV_SEALS_STUDY_EVERY_NIGHT"), 0.15, L("SOF_YOU_PASSED_THE_PARAMEDIC_EXAM"), L("SOF_YOU_FAILED_THE_EXAM")],
          [L("SOF_CRAM_AT_THE_END"), -0.15, L("SOF_YOU_SOMEHOW_PASSED"), L("SOF_YOU_FAILED")],
        ],
      },
    ],
  },
  "Rescue Swimmers": {
    req: { age: [18, 35], yrs: 0, health: 60, smarts: 35, test: L("SOF_PASS_THE_COAST_GUARD_SWIMMER") },
    how: L("SOF_YOU_PASS_THE_SWIMMER_PHYSICAL"),
    quit: L("SOF_DROP_OUT"),
    pass: L("SOF_YOU_GRADUATE_AS_A_COAST"),
    stages: [
      {
        t: L("MY_JOB_POOL_PHASE"),
        d: L("SOF_BUDDY_BREATHING_UNDERWATER_TASKS_AND"),
        c: [
          [
            L("SOF_STAY_CALM_AND_CONTROL_THE"),
            0.15,
            L("SOF_YOU_RESCUED_THE_VICTIM_EVERY"),
            L("SOF_THE_VICTIM_PULLED_YOU_UNDER"),
          ],
          [L("SOF_FIGHT_BACK_HARD"), -0.05, L("SOF_IT_WORKED"), L("SOF_YOU_BURNED_OUT")],
        ],
      },
      {
        t: L("MY_JOB_OPEN_WATER"),
        d: L("SOF_RESCUES_IN_ROUGH_OPEN_WATER"),
        c: [
          [L("SOF_FOLLOW_PROCEDURE_EXACTLY"), 0.12, L("SOF_PERFECT_HOIST"), L("SOF_YOU_GOT_TANGLED_IN_THE")],
          [FL_I18N.L("SOF_IMPROVISE"), -0.1, L("SOF_IT_WORKED"), L("SOF_INSTRUCTORS_FAILED_YOU_ON_SAFETY")],
        ],
      },
      {
        t: L("MY_JOB_EMT_TRAINING"),
        d: L("SOF_YOU_BECOME_A_CERTIFIED_EMT"),
        c: [
          [L("SOF_STUDY_HARD"), 0.12, L("SOF_YOU_PASSED_THE_EMT_EXAM"), L("SOF_YOU_FAILED_THE_EXAM")],
          [L("MILEV_GREENBERETS_WING_IT"), -0.15, L("SOF_YOU_PASSED"), L("SOF_YOU_FAILED")],
        ],
      },
    ],
  },
};
