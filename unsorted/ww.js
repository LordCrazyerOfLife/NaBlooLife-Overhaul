/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
(() => {
  const e = () => state.birthYear + state.age,
    t = {
      ww1: {
        name: L("WW_THE_GREAT_WAR"),
        short: L("FAMILY_TREE_WORLD_WAR_I"),
        from: 1914,
        to: 1918,
        fight: {
          us: [1917, 1918],
          gb: [1914, 1918],
          fr: [1914, 1918],
          de: [1914, 1918],
          it: [1915, 1918],
          ca: [1914, 1918],
          au: [1914, 1918],
          nz: [1914, 1918],
          ru: [1914, 1917],
          at: [1914, 1918],
          tr: [1914, 1918],
          be: [1914, 1918],
          in: [1914, 1918],
        },
        draft: {
          us: (e) => (1917 === e ? [21, 30] : 1918 === e ? [18, 45] : null),
          gb: (e) => (e >= 1916 && e <= 1918 ? [18, 41] : null),
          fr: () => [20, 48],
          de: () => [17, 45],
          it: () => [18, 44],
          ca: (e) => (1918 === e ? [20, 32] : null),
          ru: (e) => (e <= 1917 ? [21, 43] : null),
          at: () => [19, 42],
          tr: () => [20, 45],
          be: () => [19, 40],
        },
        foe: { de: L("WW_THE_ALLIES"), at: L("WW_THE_ALLIES"), tr: L("WW_THE_ALLIES"), default: L("WW_THE_CENTRAL_POWERS") },
        where: {
          us: FL_I18N.L("WW_FRANCE"),
          gb: L("WW_THE_WESTERN_FRONT"),
          fr: L("WW_THE_WESTERN_FRONT"),
          de: L("WW_THE_WESTERN_FRONT"),
          it: L("WW_THE_ALPS"),
          ru: L("WW_THE_EASTERN_FRONT"),
          at: L("WW_THE_EASTERN_FRONT"),
          tr: FL_I18N.L("WW_GALLIPOLI"),
          default: L("WW_THE_WESTERN_FRONT"),
        },
      },
      ww2: {
        name: L("WW_THE_SECOND_WORLD_WAR"),
        short: L("FAMILY_TREE_WORLD_WAR_II"),
        from: 1939,
        to: 1945,
        fight: {
          us: [1942, 1945],
          gb: [1939, 1945],
          fr: [1939, 1940],
          de: [1939, 1945],
          it: [1940, 1943],
          jp: [1941, 1945],
          ca: [1939, 1945],
          au: [1939, 1945],
          nz: [1939, 1945],
          ru: [1941, 1945],
          pl: [1939, 1939],
          be: [1940, 1940],
          in: [1939, 1945],
        },
        draft: {
          us: (e) => (e >= 1940 && e <= 1941 ? [21, 35] : e >= 1942 && e <= 1945 ? [18, 37] : null),
          gb: () => [18, 41],
          fr: (e) => (e <= 1940 ? [20, 45] : null),
          de: () => [18, 45],
          it: (e) => (e <= 1943 ? [18, 40] : null),
          jp: () => [20, 40],
          ca: (e) => (e >= 1940 ? [21, 45] : null),
          au: (e) => (e >= 1940 ? [18, 35] : null),
          nz: (e) => (e >= 1940 ? [18, 45] : null),
          ru: (e) => (e >= 1941 ? [18, 50] : null),
          pl: () => [21, 42],
        },
        foe: { de: L("WW_THE_ALLIES"), it: L("WW_THE_ALLIES"), jp: L("WW_THE_ALLIES"), default: L("WW_THE_AXIS_POWERS") },
        where: {
          us: L("WW_EUROPE_AND_THE_PACIFIC"),
          jp: L("WW_THE_PACIFIC"),
          ru: L("WW_THE_EASTERN_FRONT"),
          de: FL_I18N.L("WW_EUROPE"),
          default: FL_I18N.L("WW_EUROPE"),
        },
      },
    },
    a = (a = e()) => Object.entries(t).find(([, e]) => a >= e.from && a <= e.to),
    o = (t, a = state.country, o = e()) => {
      const r = t.fight[a];
      return r && o >= r[0] && o <= r[1];
    },
    r = () =>
      !(!state.job || !(state.job.mil1800 || ("undefined" != typeof MIL_RANKS && MIL_RANKS[state.job.c]))),
    n = () =>
      !(
        !state.job ||
        !(
          (state.job.mil1800 && /navy|revenue/.test(state.job.mil1800.k)) ||
          /Navy|Coast Guard/.test(state.job.c || "")
        )
      ),
    s = () => (COUNTRIES[state.country] || [L("WAR_AND_YOUR_COUNTRY")])[0],
    i = () => "us" === state.country,
    h = new Set([
      L("WW_BELLEAU_WOOD"),
      "Meuse-Argonne",
      L("WW_THE_LOST_BATTALION"),
      L("WW_PEARL_HARBOR"),
      L("WW_BATTLE_OF_MIDWAY"),
      FL_I18N.L("WW_BATAAN"),
      FL_I18N.L("WW_GUADALCANAL"),
      L("WW_IWO_JIMA"),
      FL_I18N.L("WW_OKINAWA"),
      L("WW_D_DAY_OMAHA_BEACH"),
      L("WW_BATTLE_OF_THE_BULGE"),
      L("WW_BOMBING_RAID_OVER_GERMANY"),
    ]),
    d = {
      "Christmas Truce": [1914, 1914],
      "Gas Attack": [1915, 1918],
      "Dogfight Overhead": [1915, 1918],
      "Tanks!": [1916, 1918],
      "Armistice Morning": [1918, 1918],
      "Spanish Flu in the Camp": [1918, 1918],
      "Belleau Wood": [1918, 1918],
      "Meuse-Argonne": [1918, 1918],
      "The Lost Battalion": [1918, 1918],
      "Battle of Jutland": [1916, 1916],
      "D-Day: Omaha Beach": [1944, 1944],
      "Hedgerows of Normandy": [1944, 1944],
      "Paratrooper Jump": [1944, 1944],
      "Battle of the Bulge": [1944, 1945],
      "Monte Cassino": [1944, 1944],
      "Desert Tank Battle": [1940, 1943],
      Guadalcanal: [1942, 1943],
      Bataan: [1942, 1942],
      "Iwo Jima": [1945, 1945],
      Okinawa: [1945, 1945],
      "Crossing the Rhine": [1945, 1945],
      "V-E Day": [1945, 1945],
      "Liberating a Camp": [1945, 1945],
      "Pearl Harbor": [1941, 1941],
      "Battle of Midway": [1942, 1942],
      "Kamikaze!": [1944, 1945],
      "Tank Commander": [1943, 1945],
      "Bombing Raid Over Germany": [1942, 1945],
      "Wolf Pack": [1939, 1943],
    },
    u = new Set([
      ...h,
      L("WW_D_DAY_OMAHA_BEACH"),
      L("WW_BATTLE_OF_THE_BULGE"),
      L("WW_HEDGEROWS_OF_NORMANDY"),
      L("WW_MONTE_CASSINO"),
      L("WW_PARATROOPER_JUMP"),
      L("WW_LIBERATING_A_CAMP"),
      L("WW_CROSSING_THE_RHINE"),
      L("WW_BOMBING_RAID_OVER_GERMANY"),
      L("WW_V_E_DAY"),
      L("MY_JOB_TANK_COMMANDER"),
      L("WW_DESERT_TANK_BATTLE"),
      FL_I18N.L("WW_KAMIKAZE"),
      L("WW_WOLF_PACK"),
      "U-Boat!",
      L("WW_CONVOY_DUTY"),
    ]),
    l = [
      [
        "ww1",
        "army",
        L("WW_OVER_THE_TOP"),
        "shot",
        L("WW_GOING_OVER_THE_TOP_IN"),
        L("WW_THE_WHISTLE_BLOWS_YOUR_COMPANY"),
        [
          [
            L("WW_CHARGE_WITH_YOUR_SQUAD"),
            0.8,
            L("WW_YOU_MADE_IT_ACROSS_AND"),
            L("WW_HALF_YOUR_PLATOON_FELL_IN"),
          ],
          [
            L("WW_CRAWL_FROM_SHELL_HOLE_TO"),
            0.45,
            L("WW_YOU_CREPT_FORWARD_SLOWLY_AND"),
            L("WW_YOU_WERE_PINNED_IN_A"),
          ],
          [
            L("WW_STAY_LOW_BY_THE_WIRE"),
            0.25,
            L("WW_THE_ATTACK_WAS_CALLED_OFF"),
            L("WW_AN_OFFICER_CAUGHT_YOU_HANGING"),
          ],
        ],
      ],
      [
        "ww1",
        "army",
        L("WW_GAS_ATTACK"),
        "boom",
        L("WW_A_POISON_GAS_ATTACK"),
        L("WW_SOMEONE_SCREAMS_GAS_A_YELLOW"),
        [
          [
            L("WW_GET_YOUR_MASK_ON_FAST"),
            0.3,
            L("WW_YOU_PULLED_THE_MASK_ON"),
            L("WW_YOU_GOT_A_LUNGFUL_BEFORE"),
          ],
          [
            L("WW_HELP_A_BUDDY_WITH_HIS"),
            0.6,
            L("WW_YOU_GOT_HIS_MASK_ON"),
            L("WW_YOU_BOTH_SWALLOWED_SOME_GAS"),
          ],
          [
            L("WW_RUN_FOR_HIGHER_GROUND"),
            0.5,
            L("WW_YOU_SCRAMBLED_OUT_OF_THE"),
            L("WW_YOU_RAN_STRAIGHT_INTO_MACHINE"),
          ],
        ],
      ],
      [
        "ww1",
        "army",
        L("WW_TRENCH_RAID"),
        "shot",
        L("WW_A_NIGHT_TRENCH_RAID"),
        L("WW_YOUR_SERGEANT_PICKS_YOU_FOR"),
        [
          [
            L("WW_LEAD_THE_WAY_THROUGH_THE"),
            0.8,
            L("WW_YOU_SLIPPED_THROUGH_THE_WIRE"),
            L("WW_A_FLARE_WENT_UP_AND"),
          ],
          [
            L("WW_COVER_THE_RAIDERS_FROM_A"),
            0.4,
            L("WW_YOU_HELD_THE_FLANK_AND"),
            L("WW_YOUR_POSITION_WAS_SPOTTED_AND"),
          ],
          [
            L("WW_CUT_THE_WIRE_AND_WAIT"),
            0.3,
            L("WW_YOU_CUT_A_CLEAN_GAP"),
            L("WW_THE_WIRE_TWANGED_AND_THE"),
          ],
        ],
      ],
      [
        "ww1",
        "army",
        L("WW_ARTILLERY_BARRAGE"),
        "boom",
        L("WW_AN_ARTILLERY_BARRAGE"),
        L("WW_THE_GROUND_SHAKES_FOR_HOURS"),
        [
          [
            L("WW_SIT_IT_OUT_IN_THE"),
            0.25,
            L("WW_THE_DUGOUT_HELD_YOU_CRAWLED"),
            L("WW_A_SHELL_BURIED_THE_ENTRANCE"),
          ],
          [
            L("WW_MAN_THE_FIRESTEP_FOR_THE"),
            0.7,
            L("WW_WHEN_THE_SHELLING_LIFTED_YOU"),
            L("WW_A_SHELL_LANDED_IN_THE"),
          ],
          [
            L("WW_WRITE_A_LETTER_HOME_JUST"),
            0.3,
            L("WW_YOU_FINISHED_THE_LETTER_THE"),
            L("WW_YOUR_HANDS_SHOOK_TOO_MUCH"),
          ],
        ],
      ],
      [
        "ww1",
        "army",
        L("WW_SNIPER_IN_THE_RUINS"),
        "shot",
        L("WW_A_SNIPER_S_BULLET"),
        L("WW_MEN_IN_YOUR_TRENCH_KEEP"),
        [
          [
            L("WW_USE_A_PERISCOPE_TO_FIND"),
            0.35,
            L("WW_YOU_SPOTTED_THE_GLINT_AND"),
            L("WW_HE_SHOT_THE_PERISCOPE_RIGHT"),
          ],
          [
            L("WW_RAISE_A_HELMET_ON_A"),
            0.45,
            L("WW_HE_FIRED_AT_THE_HELMET"),
            L("WW_HE_DIDN_T_FALL_FOR"),
          ],
          [
            L("WW_KEEP_YOUR_HEAD_DOWN"),
            0.15,
            L("WW_YOU_KEPT_LOW_UNTIL_YOUR"),
            L("WW_DAYS_OF_KEEPING_LOW_WORE"),
          ],
        ],
      ],
      [
        "ww1",
        "army",
        L("WW_TRENCH_FOOT"),
        "",
        "",
        L("WW_YOU_VE_STOOD_IN_FREEZING"),
        [
          [
            L("WW_RUB_ON_WHALE_OIL_AND"),
            0.1,
            L("WW_DRY_SOCKS_AND_WHALE_OIL"),
            L("MILEV_DELTA_IT_GOT_WORSE_BEFORE_IT"),
          ],
          [
            L("WW_REPORT_TO_THE_AID_STATION"),
            0.15,
            L("WW_THE_MEDICS_TREATED_YOU_AND"),
            L("WW_THE_MEDIC_SAID_YOU_WERE"),
          ],
          [
            L("WW_IGNORE_IT_AND_KEEP_GOING"),
            0.3,
            L("WW_YOU_TOUGHED_IT_OUT_SOMEHOW"),
            L("WW_YOU_COULD_BARELY_WALK_BY"),
          ],
        ],
      ],
      [
        "ww1",
        "army",
        L("WW_CHRISTMAS_TRUCE"),
        "",
        "",
        L("WW_IT_S_CHRISTMAS_EVE_FROM"),
        [
          [
            L("WW_CLIMB_OUT_AND_MEET_THEM"),
            0.2,
            L("WW_YOU_TRADED_CIGARETTES_AND_BUTTONS"),
            L("WW_AN_OFFICER_SAW_YOU_AND"),
          ],
          [
            L("WW_SING_BACK_FROM_YOUR_TRENCH"),
            0.05,
            L("WW_BOTH_SIDES_SANG_CAROLS_ALL"),
            L("WW_SOMEONE_ON_YOUR_SIDE_FIRED"),
          ],
          [
            L("WW_STAY_ON_WATCH"),
            0.1,
            L("WW_YOU_KEPT_WATCH_THROUGH_THE"),
            L("WW_YOU_SPENT_CHRISTMAS_COLD_AND"),
          ],
        ],
      ],
      [
        "ww1",
        "army",
        L("WW_RATS_IN_THE_TRENCH"),
        "",
        "",
        L("WW_RATS_THE_SIZE_OF_CATS"),
        [
          [
            L("WW_ORGANIZE_A_RAT_HUNT"),
            0.05,
            L("WW_YOU_AND_YOUR_MATES_KILLED"),
            L("WW_THERE_WERE_TOO_MANY_THEY"),
          ],
          [L("WW_HANG_YOUR_FOOD_FROM_THE"), 0.05, L("WW_YOUR_RATIONS_STAYED_SAFE"), L("WW_THEY_GOT_IT_ANYWAY")],
          [L("KID_EVENTS_IGNORE_THEM"), 0.05, L("WW_YOU_GOT_USED_TO_THEM"), L("WW_ONE_BIT_YOU_IN_YOUR")],
        ],
      ],
      [
        "ww1",
        "army",
        FL_I18N.L("WW_TANKS"),
        "boom",
        L("WW_ENEMY_FIRE_DURING_A_TANK"),
        L("WW_STRANGE_ARMORED_MACHINES_ARE_CLANKING"),
        [
          [
            L("WW_FOLLOW_CLOSE_BEHIND_THE_TANK"),
            0.5,
            L("WW_THE_TANK_CRUSHED_THE_WIRE"),
            L("WW_THE_TANK_BROKE_DOWN_AND"),
          ],
          [
            L("WW_SPREAD_OUT_IN_THE_OPEN"),
            0.6,
            L("WW_YOU_TOOK_THE_OBJECTIVE_WHILE"),
            L("WW_YOU_WERE_CAUGHT_IN_THE"),
          ],
          [
            L("WW_RIDE_ON_THE_TANK_S"),
            0.8,
            L("WW_YOU_RODE_RIGHT_INTO_THE"),
            L("WW_YOU_WERE_THROWN_OFF_WHEN"),
          ],
        ],
      ],
      [
        "ww1",
        "army",
        L("WW_SHELL_SHOCK"),
        "",
        "",
        L("WW_THE_MAN_NEXT_TO_YOU"),
        [
          [
            L("WW_TELL_THE_DOCTOR"),
            0.05,
            L("WW_THE_DOCTOR_SENT_YOU_BACK"),
            L("WW_HE_CALLED_IT_COWARDICE_AND"),
          ],
          [
            L("WW_LOOK_AFTER_YOUR_FRIEND"),
            0.1,
            L("WW_TAKING_CARE_OF_HIM_GAVE"),
            L("WW_WATCHING_HIM_GOT_TO_YOU"),
          ],
          [
            L("MILEV_GENERAL_BOTTLE_IT_UP"),
            0.1,
            L("WW_YOU_PUSHED_IT_DOWN_AND"),
            L("WW_IT_CAME_BACK_IN_NIGHTMARES"),
          ],
        ],
      ],
      [
        "ww1",
        "army",
        L("WW_BELLEAU_WOOD"),
        "shot",
        L("WW_MACHINE_GUN_FIRE_IN_BELLEAU"),
        L("WW_YOUR_UNIT_IS_ORDERED_TO"),
        [
          [
            L("WW_CHARGE_THE_MACHINE_GUNS"),
            0.9,
            L("WW_YOU_OVERRAN_THE_NEST_AND"),
            L("WW_THE_CHARGE_WAS_CUT_DOWN"),
          ],
          [
            L("WW_FLANK_THROUGH_THE_TREES"),
            0.55,
            L("WW_YOU_SLIPPED_AROUND_THE_SIDE"),
            L("WW_YOU_GOT_LOST_IN_THE"),
          ],
          [L("WW_THROW_GRENADES_FROM_COVER"), 0.4, L("WW_YOUR_GRENADES_KNOCKED_OUT_THE"), L("WW_THEY_THREW_THEM_BACK")],
        ],
      ],
      [
        "ww1",
        "army",
        "Meuse-Argonne",
        "boom",
        L("WW_THE_MEUSE_ARGONNE_OFFENSIVE"),
        L("WW_THE_BIGGEST_AMERICAN_OFFENSIVE_OF"),
        [
          [
            L("WW_PUSH_FORWARD_THROUGH_THE_FOG"),
            0.7,
            L("WW_YOUR_UNIT_PUSHED_MILES_FORWARD"),
            L("WW_THE_FOG_LIFTED_AND_YOU"),
          ],
          [
            L("WW_CARRY_MESSAGES_BETWEEN_UNITS"),
            0.5,
            L("WW_YOU_RAN_MESSAGES_THROUGH_THE"),
            L("WW_A_SHELL_LANDED_NEAR_YOU"),
          ],
          [
            L("WW_HOLD_THE_CAPTURED_TRENCH"),
            0.35,
            L("WW_YOU_HELD_AGAINST_THE_COUNTERATTACK"),
            L("WW_THE_COUNTERATTACK_NEARLY_OVERRAN_YOU"),
          ],
        ],
      ],
      [
        "ww1",
        "army",
        L("WW_THE_LOST_BATTALION"),
        "shot",
        L("WW_BEING_CUT_OFF_AND_SURROUNDED"),
        L("WW_YOUR_BATTALION_PUSHED_TOO_FAR"),
        [
          [
            L("WW_SEND_A_CARRIER_PIGEON_FOR"),
            0.3,
            L("WW_THE_PIGEON_GOT_THROUGH_RELIEF"),
            L("WW_THE_PIGEON_WAS_SHOT_DOWN"),
          ],
          [
            L("WW_TRY_TO_BREAK_OUT"),
            0.8,
            L("WW_YOU_FOUGHT_YOUR_WAY_BACK"),
            L("WW_THE_BREAKOUT_FAILED_WITH_HEAVY"),
          ],
          [
            L("WW_DIG_IN_AND_HOLD"),
            0.5,
            L("WW_YOU_HELD_OUT_FOR_DAYS"),
            L("WW_DAYS_WITHOUT_FOOD_TOOK_EVERYTHING"),
          ],
        ],
      ],
      [
        "ww1",
        "army",
        L("MY_JOB_MAIL_CALL"),
        "",
        "",
        L("WW_A_SACK_OF_LETTERS_ARRIVES"),
        [
          [
            L("WW_READ_IT_RIGHT_AWAY"),
            0.02,
            L("WW_NEWS_FROM_HOME_YOU_READ"),
            L("WW_BAD_NEWS_FROM_HOME_IT"),
          ],
          [
            L("WW_SAVE_IT_FOR_A_QUIET"),
            0.02,
            L("WW_YOU_READ_IT_THAT_NIGHT"),
            L("WW_IT_GOT_SOAKED_IN_THE"),
          ],
        ],
      ],
      [
        "ww1",
        "army",
        L("WW_SPANISH_FLU_IN_THE_CAMP"),
        "",
        L("FAMILY_TREE_THE_SPANISH_FLU"),
        L("WW_MEN_ARE_FALLING_SICK_BY"),
        [
          [
            L("WW_STAY_AWAY_FROM_THE_SICK"),
            0.2,
            L("WW_YOU_KEPT_APART_AND_STAYED"),
            L("WW_YOU_CAUGHT_IT_ANYWAY_AND"),
          ],
          [
            L("WW_VOLUNTEER_IN_THE_HOSPITAL_TENT"),
            0.6,
            L("WW_YOU_NURSED_THE_SICK_AND"),
            L("WW_YOU_CAUGHT_THE_FLU_YOURSELF"),
          ],
        ],
      ],
      [
        "ww1",
        "army",
        L("WW_DOGFIGHT_OVERHEAD"),
        "shot",
        L("WW_BEING_STRAFED_BY_AN_ENEMY"),
        L("WW_TWO_BIPLANES_ARE_TWISTING_IN"),
        [
          [
            L("WW_FIRE_YOUR_RIFLE_AT_IT"),
            0.5,
            L("WW_THE_PLANE_TRAILED_SMOKE_AND"),
            L("WW_IT_CAME_AROUND_FOR_ANOTHER"),
          ],
          [
            L("WW_DIVE_FOR_THE_DUGOUT"),
            0.2,
            L("WW_YOU_MADE_THE_DUGOUT_THE"),
            L("WW_YOU_TWISTED_YOUR_ANKLE_DIVING"),
          ],
        ],
      ],
      [
        "ww1",
        "army",
        L("WW_STRETCHER_BEARER"),
        "shot",
        L("WW_CARRYING_WOUNDED_MEN_UNDER_FIRE"),
        L("WW_WOUNDED_MEN_ARE_CRYING_OUT"),
        [
          [
            L("WW_GO_OUT_AND_BRING_THEM"),
            0.8,
            L("WW_YOU_CARRIED_THREE_MEN_BACK"),
            L("WW_YOU_WERE_HIT_ON_THE"),
          ],
          [
            L("WW_GUIDE_THEM_WITH_A_ROPE"),
            0.4,
            L("WW_THE_ROPE_HELPED_MEN_CRAWL"),
            L("WW_ONLY_A_FEW_MADE_IT"),
          ],
          [
            L("MILEV_RESCUESWIMMERS_STAY_PUT"),
            0.1,
            L("WW_YOU_STAYED_IN_THE_TRENCH"),
            L("WW_THE_CRIES_HAUNTED_YOU_FOR"),
          ],
        ],
      ],
      [
        "ww1",
        "army",
        L("WW_ARMISTICE_MORNING"),
        "shot",
        L("WW_THE_LAST_MINUTES_OF_THE"),
        L("WW_WORD_COMES_THAT_THE_WAR"),
        [
          [
            L("WW_GO_BUT_SLOWLY"),
            0.4,
            L("WW_YOU_ADVANCED_SLOWLY_AT_11"),
            L("WW_MEN_DIED_IN_THE_LAST"),
          ],
          [
            L("WW_REFUSE_THE_ORDER"),
            0.15,
            L("WW_YOU_REFUSED_AND_WAITED_AT"),
            L("WW_YOU_WERE_PUT_ON_REPORT"),
          ],
        ],
      ],
      [
        "ww1",
        "navy",
        "U-Boat!",
        "boom",
        L("WW_A_U_BOAT_TORPEDO"),
        L("WW_YOUR_CONVOY_IS_CROSSING_THE"),
        [
          [
            L("WW_MAN_THE_DECK_GUN"),
            0.6,
            L("WW_YOUR_GUN_CREW_FORCED_THE"),
            L("WW_THE_TORPEDO_HIT_YOU_WERE"),
          ],
          [
            L("WW_DROP_DEPTH_CHARGES"),
            0.5,
            L("WW_DEPTH_CHARGES_DROVE_THE_U"),
            L("WW_THE_U_BOAT_GOT_AWAY"),
          ],
          [
            L("WW_BRACE_AND_GRAB_A_LIFEJACKET"),
            0.2,
            L("WW_THE_TORPEDO_PASSED_ASTERN_EVERYONE"),
            L("WW_THE_BLAST_THREW_YOU_ACROSS"),
          ],
        ],
      ],
      [
        "ww1",
        "navy",
        L("WW_MINE_IN_THE_NORTH_SEA"),
        "boom",
        L("WW_A_NAVAL_MINE"),
        L("WW_YOUR_SHIP_IS_SWEEPING_A"),
        [
          [
            L("WW_SHOOT_IT_FROM_A_DISTANCE"),
            0.3,
            L("WW_THE_MINE_BLEW_UP_HARMLESSLY"),
            L("WW_IT_WENT_OFF_CLOSER_THAN"),
          ],
          [
            L("WW_STEER_THE_SHIP_AROUND_IT"),
            0.2,
            L("WW_THE_HELMSMAN_EASED_PAST_IT"),
            L("WW_THERE_WAS_A_SECOND_MINE"),
          ],
        ],
      ],
      [
        "ww1",
        "navy",
        L("WW_BATTLE_OF_JUTLAND"),
        "boom",
        L("WW_THE_BATTLE_OF_JUTLAND"),
        L("WW_THE_TWO_GREAT_BATTLE_FLEETS"),
        [
          [
            L("WW_KEEP_PASSING_SHELLS_TO_THE"),
            0.7,
            L("WW_YOUR_TURRET_KEPT_FIRING_ALL"),
            L("WW_A_HIT_NEAR_THE_TURRET"),
          ],
          [
            L("WW_FLOOD_THE_MAGAZINE_BEFORE_IT"),
            0.85,
            L("WW_YOU_FLOODED_THE_MAGAZINE_AND"),
            L("WW_THE_FIRE_REACHED_YOU_BEFORE"),
          ],
          [
            L("WW_TEND_THE_WOUNDED_BELOW"),
            0.4,
            L("WW_YOU_KEPT_A_DOZEN_MEN"),
            L("WW_A_SHELL_BURST_THROUGH_THE"),
          ],
        ],
      ],
      [
        "ww1",
        "navy",
        L("WW_CONVOY_DUTY"),
        "",
        L("WW_A_WINTER_STORM_AT_SEA"),
        L("WW_YOUR_SHIP_IS_ESCORTING_A"),
        [
          [
            L("WW_CHIP_THE_ICE_OFF_THE"),
            0.35,
            L("WW_YOU_KEPT_THE_GUNS_CLEAR"),
            L("WW_A_WAVE_SWEPT_YOU_ACROSS"),
          ],
          [
            L("WW_KEEP_LOOKOUT_FOR_PERISCOPES"),
            0.2,
            L("WW_YOU_SPOTTED_A_PERISCOPE_AND"),
            L("WW_YOU_FROZE_THROUGH_THE_NIGHT"),
          ],
        ],
      ],
      [
        "ww2",
        "army",
        L("WW_D_DAY_OMAHA_BEACH"),
        "boom",
        L("WW_STORMING_OMAHA_BEACH"),
        L("WW_THE_LANDING_CRAFT_RAMP_DROPS"),
        [
          [
            L("WW_RUN_STRAIGHT_FOR_THE_SEAWALL"),
            0.85,
            L("WW_YOU_MADE_IT_TO_THE"),
            L("WW_YOU_WERE_HIT_IN_THE"),
          ],
          [
            L("WW_TAKE_COVER_BEHIND_THE_OBSTACLES"),
            0.55,
            L("WW_YOU_MOVED_OBSTACLE_TO_OBSTACLE"),
            L("WW_YOU_WERE_PINNED_DOWN_FOR"),
          ],
          [
            L("WW_HELP_THE_WOUNDED_IN_THE"),
            0.7,
            L("WW_YOU_PULLED_THREE_MEN_FROM"),
            L("WW_THE_TIDE_AND_THE_GUNS"),
          ],
        ],
      ],
      [
        "ww2",
        "army",
        L("WW_BATTLE_OF_THE_BULGE"),
        "shot",
        L("WW_THE_BATTLE_OF_THE_BULGE"),
        L("WW_GERMAN_TANKS_BURST_OUT_OF"),
        [
          [
            L("WW_HOLD_THE_LINE"),
            0.75,
            L("WW_YOU_HELD_PATTON_S_TANKS"),
            L("WW_FROSTBITE_AND_GERMAN_ATTACKS_TOOK"),
          ],
          [
            L("WW_FIGHT_FROM_THE_HOUSES"),
            0.55,
            L("WW_YOU_TURNED_THE_TOWN_INTO"),
            L("WW_A_TANK_SHELL_COLLAPSED_YOUR"),
          ],
          [
            L("WW_SCOUT_FOR_AN_ESCAPE_ROUTE"),
            0.5,
            L("WW_YOU_FOUND_A_WAY_THROUGH"),
            L("WW_YOU_RAN_INTO_A_GERMAN"),
          ],
        ],
      ],
      [
        "ww2",
        "army",
        L("WW_HEDGEROWS_OF_NORMANDY"),
        "shot",
        L("WW_FIGHTING_IN_THE_NORMANDY_HEDGEROWS"),
        L("WW_EVERY_FIELD_IN_NORMANDY_IS"),
        [
          [
            L("WW_BLOW_A_HOLE_WITH_EXPLOSIVES"),
            0.6,
            L("WW_YOU_BLASTED_THROUGH_AND_SURPRISED"),
            L("WW_THE_BLAST_DREW_FIRE_FROM"),
          ],
          [
            L("WW_CLIMB_OVER_THE_TOP"),
            0.8,
            L("WW_YOU_WENT_OVER_AND_CLEARED"),
            L("WW_YOU_WERE_SILHOUETTED_ON_TOP"),
          ],
          [
            L("WW_WAIT_FOR_A_TANK_WITH"),
            0.35,
            L("WW_A_TANK_WITH_A_HEDGE"),
            L("WW_THE_TANK_NEVER_CAME"),
          ],
        ],
      ],
      [
        "ww2",
        "army",
        L("WW_MONTE_CASSINO"),
        "boom",
        L("WW_THE_BATTLE_FOR_MONTE_CASSINO"),
        L("WW_THE_ANCIENT_MONASTERY_ON_THE"),
        [
          [
            L("WW_CLIMB_THE_RUBBLE_AT_NIGHT"),
            0.7,
            L("WW_YOU_REACHED_THE_RIDGE_UNDER"),
            L("WW_FLARES_LIT_YOU_UP_HALFWAY"),
          ],
          [
            L("WW_CARRY_SUPPLIES_UP_THE_MOUNTAIN"),
            0.45,
            L("WW_YOU_HAULED_AMMO_AND_WATER"),
            L("WW_MORTARS_CAUGHT_YOUR_MULE_TRAIN"),
          ],
        ],
      ],
      [
        "ww2",
        "army",
        L("WW_DESERT_TANK_BATTLE"),
        "boom",
        L("WW_A_TANK_BATTLE_IN_THE"),
        L("WW_ENEMY_PANZERS_ARE_ROLLING_ACROSS"),
        [
          [
            L("WW_HOLD_FIRE_UNTIL_THEY_RE"),
            0.7,
            L("WW_YOU_KNOCKED_OUT_TWO_TANKS"),
            L("WW_THEY_SPOTTED_YOUR_GUN_FIRST"),
          ],
          [
            L("WW_FIRE_AT_LONG_RANGE"),
            0.4,
            L("WW_YOUR_SHOTS_KEPT_THEM_AT"),
            L("WW_YOUR_SHOTS_BOUNCED_OFF_THEIR"),
          ],
        ],
      ],
      [
        "ww2",
        "army",
        L("WW_PARATROOPER_JUMP"),
        "shot",
        L("WW_A_NIGHT_PARACHUTE_DROP"),
        L("WW_IT_S_MIDNIGHT_OVER_NORMANDY"),
        [
          [
            L("WW_JUMP_AND_FIND_YOUR_UNIT"),
            0.7,
            L("WW_YOU_LANDED_IN_A_FIELD"),
            L("WW_YOU_LANDED_FAR_FROM_THE"),
          ],
          [
            L("WW_HELP_THE_STUCK_JUMPER_FIRST"),
            0.6,
            L("WW_YOU_FREED_HIS_LINES_AND"),
            L("WW_THE_PLANE_WAS_HIT_WHILE"),
          ],
        ],
      ],
      [
        "ww2",
        "army",
        L("WW_STREET_FIGHTING"),
        "shot",
        "house-to-house fighting",
        L("WW_YOUR_SQUAD_HAS_TO_CLEAR"),
        [
          [
            L("WW_GO_THROUGH_THE_WALLS_NOT"),
            0.5,
            L("WW_YOU_BLEW_HOLES_THROUGH_THE"),
            L("WW_A_WALL_COLLAPSED_ON_YOUR"),
          ],
          [L("WW_THROW_A_GRENADE_IN_FIRST"), 0.55, L("WW_THE_GRENADE_CLEARED_THE_ROOM"), L("WW_IT_WAS_A_DUD")],
          [
            L("WW_COVER_THE_STREET_FROM_A"),
            0.35,
            L("WW_YOU_HELD_THE_STREET_WHILE"),
            L("WW_A_SNIPER_HAD_THE_SAME"),
          ],
        ],
      ],
      [
        "ww2",
        "army",
        L("WW_LIBERATING_A_CAMP"),
        "",
        "",
        L("WW_YOUR_UNIT_OPENS_THE_GATES"),
        [
          [
            L("WW_SHARE_YOUR_RATIONS"),
            0.05,
            L("WW_YOU_GAVE_EVERYTHING_YOU_HAD"),
            L("WW_THE_FOOD_MADE_SOME_OF"),
          ],
          [
            L("WW_HELP_CARRY_THE_SICK_TO"),
            0.15,
            L("WW_YOU_CARRIED_PEOPLE_TO_THE"),
            L("WW_YOU_CAUGHT_TYPHUS_FROM_THE"),
          ],
          [
            L("WW_WRITE_DOWN_WHAT_YOU_SAW"),
            0.02,
            L("WW_YOUR_NOTES_BECAME_EVIDENCE_AT"),
            L("WW_YOU_COULDN_T_BRING_YOURSELF"),
          ],
        ],
      ],
      [
        "ww2",
        "army",
        FL_I18N.L("WW_GUADALCANAL"),
        "shot",
        L("WW_JUNGLE_FIGHTING_ON_GUADALCANAL"),
        L("WW_THE_JUNGLE_IS_HOT_WET"),
        [
          [
            L("WW_PATROL_INTO_THE_JUNGLE"),
            0.7,
            L("WW_YOUR_PATROL_FOUND_AND_BROKE"),
            L("WW_YOUR_PATROL_WAS_AMBUSHED_IN"),
          ],
          [
            L("WW_HOLD_THE_PERIMETER_AT_NIGHT"),
            0.55,
            L("WW_YOU_HELD_OFF_A_NIGHT"),
            L("WW_THE_NIGHT_ATTACK_CAME_STRAIGHT"),
          ],
          [
            L("WW_TAKE_YOUR_QUININE_AND_REST"),
            0.2,
            L("WW_YOU_STAYED_HEALTHY_WHILE_OTHERS"),
            L("WW_YOU_CAUGHT_MALARIA_ANYWAY"),
          ],
        ],
      ],
      [
        "ww2",
        "army",
        L("WW_IWO_JIMA"),
        "boom",
        L("WW_THE_BATTLE_OF_IWO_JIMA"),
        L("WW_THE_BLACK_VOLCANIC_SAND_MAKES"),
        [
          [
            L("WW_CLEAR_THE_BUNKERS_WITH_A"),
            0.85,
            L("WW_YOU_CLEARED_BUNKER_AFTER_BUNKER"),
            L("WW_A_HIDDEN_GUN_OPENED_UP"),
          ],
          [
            L("WW_ADVANCE_UP_THE_BEACH"),
            0.7,
            L("WW_YOU_FOUGHT_YOUR_WAY_OFF"),
            L("WW_MORTARS_WALKED_ACROSS_THE_SAND"),
          ],
          [
            L("WW_CARRY_AMMUNITION_FORWARD"),
            0.45,
            L("WW_YOU_KEPT_THE_FRONT_LINE"),
            L("WW_A_SHELL_LANDED_AMONG_THE"),
          ],
        ],
      ],
      [
        "ww2",
        "army",
        FL_I18N.L("WW_OKINAWA"),
        "shot",
        L("WW_THE_BATTLE_OF_OKINAWA"),
        L("WW_RAIN_MUD_AND_CAVES_EVERY"),
        [
          [L("WW_ASSAULT_THE_RIDGE"), 0.85, L("WW_YOUR_COMPANY_TOOK_THE_RIDGE"), L("WW_THE_RIDGE_CHANGED_HANDS_FOUR")],
          [L("WW_CLEAR_THE_CAVES"), 0.7, L("WW_YOU_CLEARED_THE_CAVES_ONE"), L("WW_A_CAVE_COLLAPSED_AROUND_YOU")],
        ],
      ],
      [
        "ww2",
        "army",
        FL_I18N.L("WW_BATAAN"),
        "shot",
        L("WW_THE_FALL_OF_BATAAN"),
        L("WW_YOUR_UNIT_IS_TRAPPED_ON"),
        [
          [
            L("WW_ESCAPE_INTO_THE_HILLS"),
            0.6,
            L("WW_YOU_SLIPPED_AWAY_AND_JOINED"),
            L("WW_YOU_WERE_CAPTURED_ON_THE"),
          ],
          [
            L("WW_STAY_WITH_YOUR_MEN"),
            0.7,
            L("WW_YOU_KEPT_YOUR_MEN_TOGETHER"),
            L("WW_THE_DEATH_MARCH_WAS_A"),
          ],
        ],
      ],
      [
        "ww2",
        "army",
        L("WW_BOMBING_RAID_OVER_GERMANY"),
        "boom",
        L("WW_BEING_SHOT_DOWN_OVER_GERMANY"),
        L("WW_YOU_RE_A_GUNNER_ON"),
        [
          [
            L("WW_KEEP_FIRING_AT_THE_FIGHTERS"),
            0.7,
            L("WW_YOU_SHOT_DOWN_A_FIGHTER"),
            L("WW_A_FIGHTER_RAKED_YOUR_POSITION"),
          ],
          [
            L("WW_HELP_THE_WOUNDED_CREWMAN"),
            0.5,
            L("WW_YOU_KEPT_HIM_ALIVE_UNTIL"),
            L("WW_FLAK_HIT_THE_PLANE_WHILE"),
          ],
          [
            L("WW_BAIL_OUT_WHEN_THE_ENGINE"),
            0.6,
            L("WW_YOU_PARACHUTED_OUT_AND_WERE"),
            L("WW_YOU_WERE_CAPTURED_AND_SENT"),
          ],
        ],
      ],
      [
        "ww2",
        "army",
        L("WW_PRISONER_OF_WAR"),
        "",
        "",
        L("WW_YOU_VE_BEEN_CAPTURED_AND"),
        [
          [
            L("WW_JOIN_THE_ESCAPE_TUNNEL"),
            0.5,
            L("WW_YOU_CRAWLED_OUT_UNDER_THE"),
            L("WW_THE_TUNNEL_WAS_DISCOVERED_YOU"),
          ],
          [
            L("WW_KEEP_YOUR_HEAD_DOWN_UNTIL"),
            0.2,
            L("WW_YOU_SURVIVED_ON_RED_CROSS"),
            L("WW_HUNGER_WORE_YOU_TO_THE"),
          ],
        ],
      ],
      [
        "ww2",
        "army",
        L("WW_WINTER_FOXHOLE"),
        "",
        L("WW_FREEZING_IN_A_WINTER_FOXHOLE"),
        L("WW_IT_S_TEN_BELOW_ZERO"),
        [
          [
            L("WW_SHARE_BODY_HEAT_WITH_YOUR"),
            0.15,
            L("WW_YOU_KEPT_EACH_OTHER_ALIVE"),
            L("WW_YOU_BOTH_GOT_FROSTBITTEN_TOES"),
          ],
          [L("WW_LIGHT_A_SMALL_FIRE"), 0.45, L("WW_THE_FIRE_SAVED_YOUR_FEET"), L("WW_THE_SMOKE_GAVE_AWAY_YOUR")],
        ],
      ],
      [
        "ww2",
        "army",
        L("WW_RESCUE_A_DOWNED_PILOT"),
        "shot",
        L("WW_A_RESCUE_UNDER_FIRE"),
        L("WW_A_PILOT_PARACHUTED_INTO_THE"),
        [
          [L("WW_RUN_OUT_AND_GET_HIM"), 0.8, L("WW_YOU_DRAGGED_HIM_BACK_TO"), L("WW_ENEMY_FIRE_RAKED_THE_FIELD")],
          [L("MILEV_RAIDERS_LAY_DOWN_COVERING_FIRE"), 0.4, L("WW_YOUR_FIRE_LET_HIM_CRAWL"), L("WW_HE_DIDN_T_MAKE_IT")],
        ],
      ],
      [
        "ww2",
        "army",
        L("WW_CROSSING_THE_RHINE"),
        "boom",
        L("WW_CROSSING_THE_RHINE_UNDER_FIRE"),
        L("WW_YOUR_BOAT_PUSHES_OFF_INTO"),
        [
          [
            L("WW_PADDLE_HARD"),
            0.6,
            L("WW_YOU_MADE_THE_FAR_BANK"),
            L("WW_YOUR_BOAT_WAS_HOLED_AND"),
          ],
          [
            L("WW_KEEP_YOUR_RIFLE_ON_THE"),
            0.5,
            L("WW_YOU_SPOTTED_AND_SILENCED_A"),
            L("WW_THE_BOAT_NEXT_TO_YOU"),
          ],
        ],
      ],
      [
        "ww2",
        "army",
        L("WW_LETTER_FROM_HOME"),
        "",
        "",
        L("WW_A_LETTER_ARRIVES_WITH_YOUR"),
        [
          [
            L("WW_READ_IT_IN_YOUR_FOXHOLE"),
            0.02,
            L("WW_GOOD_NEWS_FROM_HOME_YOU"),
            L("WW_A_DEAR_JOHN_LETTER_IT"),
          ],
          [
            L("WW_WRITE_BACK_RIGHT_AWAY"),
            0.02,
            L("WW_YOU_WROTE_THREE_PAGES_BY"),
            L("WW_YOUR_LETTER_CAME_BACK_STAMPED"),
          ],
        ],
      ],
      [
        "ww2",
        "army",
        L("WW_BOOBY_TRAPPED_VILLAGE"),
        "boom",
        L("WW_A_BOOBY_TRAP"),
        L("WW_YOUR_SQUAD_ENTERS_AN_ABANDONED"),
        [
          [L("WW_CHECK_EVERY_DOORWAY_CAREFULLY"), 0.3, L("WW_YOU_FOUND_AND_DISARMED_THREE"), L("WW_YOU_MISSED_ONE")],
          [
            L("MY_JOB_GO_AROUND_THE_VILLAGE"),
            0.2,
            L("WW_YOU_WENT_AROUND_AND_LOST"),
            L("WW_THE_DETOUR_RAN_INTO_A"),
          ],
        ],
      ],
      [
        "ww2",
        "army",
        L("MY_JOB_TANK_COMMANDER"),
        "boom",
        L("WW_BEING_HIT_IN_A_TANK"),
        L("WW_YOU_RE_COMMANDING_A_SHERMAN"),
        [
          [
            L("WW_FLANK_AROUND_TO_HIT_ITS"),
            0.7,
            L("WW_YOU_HIT_ITS_SIDE_ARMOR"),
            L("WW_ITS_GUN_TURNED_TOWARD_YOU"),
          ],
          [
            L("WW_CALL_IN_ARTILLERY"),
            0.35,
            L("WW_ARTILLERY_FORCED_IT_TO_RETREAT"),
            L("WW_THE_ARTILLERY_MISSED_AND_THE"),
          ],
        ],
      ],
      [
        "ww2",
        "army",
        L("WW_V_E_DAY"),
        "",
        "",
        L("WW_WORD_ARRIVES_GERMANY_HAS_SURRENDERED"),
        [
          [
            L("WW_CELEBRATE_WITH_YOUR_UNIT"),
            0.02,
            L("WW_YOU_CELEBRATED_ALL_NIGHT_WITH"),
            L("WW_YOU_CELEBRATED_A_LITTLE_TOO"),
          ],
          [
            L("WW_THINK_OF_THE_FRIENDS_YOU"),
            0.02,
            L("WW_YOU_TOOK_A_QUIET_MOMENT"),
            L("WW_THE_MEMORIES_HIT_HARD"),
          ],
        ],
      ],
      [
        "ww2",
        "navy",
        L("WW_PEARL_HARBOR"),
        "boom",
        L("WW_THE_ATTACK_ON_PEARL_HARBOR"),
        L("WW_SUNDAY_MORNING_JAPANESE_PLANES_ARE"),
        [
          [
            L("WW_MAN_AN_ANTI_AIRCRAFT_GUN"),
            0.8,
            L("WW_YOU_SHOT_DOWN_A_PLANE"),
            L("WW_A_BOMB_HIT_NEAR_YOUR"),
          ],
          [
            L("WW_PULL_MEN_OUT_OF_THE"),
            0.7,
            L("WW_YOU_PULLED_SAILORS_FROM_THE"),
            L("WW_THE_FIRE_SPREAD_ACROSS_THE"),
          ],
          [L("WW_FIGHT_THE_FIRES"), 0.5, L("WW_YOUR_CREW_SAVED_THE_SHIP"), L("WW_AN_EXPLOSION_ROCKED_THE_DECK")],
        ],
      ],
      [
        "ww2",
        "navy",
        L("WW_BATTLE_OF_MIDWAY"),
        "boom",
        L("WW_THE_BATTLE_OF_MIDWAY"),
        L("WW_JAPANESE_DIVE_BOMBERS_ARE_ATTACKING"),
        [
          [
            L("WW_LOAD_BOMBS_ON_THE_FLIGHT"),
            0.6,
            L("WW_YOUR_PLANES_LAUNCHED_AND_SANK"),
            L("WW_A_BOMB_HIT_THE_FLIGHT"),
          ],
          [
            L("WW_FIGHT_FIRES_BELOW_DECK"),
            0.7,
            L("WW_YOU_KEPT_THE_FIRES_FROM"),
            L("WW_SMOKE_FILLED_THE_PASSAGEWAYS"),
          ],
        ],
      ],
      [
        "ww2",
        "navy",
        FL_I18N.L("WW_KAMIKAZE"),
        "boom",
        L("WW_A_KAMIKAZE_ATTACK"),
        L("WW_A_JAPANESE_PLANE_IS_DIVING"),
        [
          [
            L("WW_KEEP_FIRING_UNTIL_THE_LAST"),
            0.8,
            L("WW_YOU_SHOT_IT_DOWN_JUST"),
            L("WW_IT_CRASHED_INTO_THE_SHIP"),
          ],
          [
            L("MILEV_GENERAL_DIVE_FOR_COVER"),
            0.4,
            L("WW_IT_HIT_THE_WATER_BESIDE"),
            L("WW_THE_EXPLOSION_THREW_YOU_ACROSS"),
          ],
        ],
      ],
      [
        "ww2",
        "navy",
        L("WW_WOLF_PACK"),
        "boom",
        L("WW_A_U_BOAT_ATTACK_ON"),
        L("WW_YOUR_CONVOY_IS_CROSSING_THE_2"),
        [
          [
            L("WW_HUNT_THE_U_BOATS_WITH"),
            0.6,
            L("WW_YOUR_DEPTH_CHARGES_SANK_A"),
            L("WW_A_TORPEDO_STRUCK_YOUR_SHIP"),
          ],
          [
            L("WW_RESCUE_SURVIVORS_FROM_THE_TANKER"),
            0.7,
            L("WW_YOU_PULLED_DOZENS_OF_SAILORS"),
            L("WW_YOUR_SHIP_WAS_A_SITTING"),
          ],
        ],
      ],
      [
        "ww2",
        "navy",
        L("WW_SHIP_SINKING"),
        "boom",
        L("WW_GOING_DOWN_WITH_THE_SHIP"),
        L("WW_A_TORPEDO_SLAMS_INTO_YOUR"),
        [
          [
            L("WW_HELP_OTHERS_INTO_THE_LIFEBOATS"),
            0.7,
            L("WW_YOU_GOT_MEN_INTO_THE"),
            L("WW_YOU_WERE_TRAPPED_BELOW_AS"),
          ],
          [
            L("WW_JUMP_AND_SWIM_FOR_IT"),
            0.5,
            L("WW_YOU_SWAM_TO_A_RAFT"),
            L("WW_YOU_SPENT_DAYS_IN_THE"),
          ],
        ],
      ],
      [
        "ww2",
        "navy",
        L("MILEV_GENERAL_TYPHOON_AT_SEA"),
        "",
        L("WW_A_TYPHOON_AT_SEA"),
        L("WW_A_TYPHOON_IS_TEARING_THROUGH"),
        [
          [
            L("WW_SECURE_THE_GEAR_ON_DECK"),
            0.5,
            L("WW_YOU_LASHED_EVERYTHING_DOWN_AND"),
            L("WW_A_WAVE_NEARLY_WASHED_YOU"),
          ],
          [
            L("WW_STAY_BELOW_AND_HOLD_ON"),
            0.2,
            L("WW_YOU_RODE_OUT_THE_STORM"),
            L("WW_YOU_WERE_THROWN_AGAINST_A"),
          ],
        ],
      ],
    ].map(([e, t, a, o, r, n, s]) => ({ w: e, b: t, t: a, snd: o, cause: r, d: n, c: s })),
    c = {
      ww1: [
        [
          1915,
          L("WW_THE_LUSITANIA"),
          "freelife/apple/1f6a2.png",
          L("WW_A_GERMAN_U_BOAT_HAS"),
          [L("WW_DEMAND_WAR"), { Happiness: -2 }],
          [L("WW_HOPE_FOR_PEACE"), {}],
        ],
        [
          1917,
          L("WW_AMERICA_DECLARES_WAR"),
          "freelife/apple/1f4f0.png",
          L("WW_CONGRESS_HAS_DECLARED_WAR_ON"),
          [L("WW_CHEER_THE_NEWS"), {}],
          [L("WW_WORRY_ABOUT_THE_DRAFT"), { Happiness: -3 }],
        ],
        [
          0,
          L("WW_LIBERTY_BONDS"),
          "freelife/apple/1f4b5.png",
          L("WW_BOND_DRIVES_ARE_EVERYWHERE_MOVIE"),
          [L("WW_BUY_A_LIBERTY_BOND"), { bond: 50 }],
          [L("WW_CAN_T_SPARE_THE_MONEY"), { Respect: -1 }],
        ],
        [
          0,
          L("WW_MEATLESS_MONDAYS"),
          "freelife/apple/1f331.png",
          L("WW_THE_GOVERNMENT_ASKS_FAMILIES_TO"),
          [L("WW_DO_YOUR_PART"), { Respect: 2 }],
          [L("WW_EAT_WHAT_YOU_LIKE"), { Happiness: 1, Respect: -2 }],
        ],
        [
          0,
          L("WW_KNITTING_FOR_THE_TROOPS"),
          "freelife/apple/1f4f0.png",
          L("WW_EVERYONE_IS_KNITTING_SOCKS_SCARVES"),
          [L("WW_KNIT_SOCKS_FOR_THE_SOLDIERS"), { Respect: 2 }],
          [L("WW_LEAVE_IT_TO_OTHERS"), {}],
        ],
        [
          0,
          L("WW_CASUALTY_LISTS"),
          "freelife/apple/1f4f0.png",
          L("WW_EVERY_MORNING_THE_NEWSPAPER_PRINTS"),
          [L("WW_READ_THE_LISTS"), { Happiness: -3 }],
          [L("WW_STOP_READING_THE_PAPER"), {}],
        ],
        [
          1918,
          L("WW_THE_SPANISH_FLU"),
          "freelife/apple/1f912.png",
          L("WW_A_TERRIBLE_FLU_IS_SWEEPING"),
          [L("WW_WEAR_A_MASK_AND_STAY"), { flu: 0.03 }],
          [L("WW_CARRY_ON_AS_USUAL"), { flu: 0.15 }],
        ],
        [
          1918,
          L("WW_THE_ARMISTICE"),
          "freelife/apple/1f389.png",
          L("WW_AT_THE_ELEVENTH_HOUR_OF"),
          [L("WW_CELEBRATE_IN_THE_STREETS"), { Happiness: 8 }],
          [L("WW_REMEMBER_THE_FALLEN"), { Happiness: 3 }],
        ],
      ],
      ww2: [
        [
          1941,
          L("WW_PEARL_HARBOR"),
          "freelife/apple/1f525.png",
          L("WW_ON_THE_RADIO_JAPAN_HAS"),
          [L("WW_LINE_UP_TO_ENLIST"), { enlist: 1 }],
          [L("WW_LISTEN_TO_THE_PRESIDENT_ON"), {}],
        ],
        [
          0,
          L("WW_RATION_BOOKS"),
          "freelife/apple/1f4b5.png",
          L("WW_EVERY_FAMILY_HAS_A_RATION"),
          [L("WW_FOLLOW_THE_RULES"), { Respect: 2, Happiness: -2 }],
          [L("WW_BUY_ON_THE_BLACK_MARKET"), { money: -60, Happiness: 3, Respect: -4 }],
        ],
        [
          0,
          L("WW_WAR_BONDS"),
          "freelife/apple/1f4b5.png",
          L("WW_BOND_DRIVES_ARE_EVERYWHERE_MOVIE_2"),
          [L("WW_BUY_A_WAR_BOND"), { bond: 75 }],
          [L("WW_CAN_T_SPARE_THE_MONEY"), { Respect: -1 }],
        ],
        [
          0,
          L("WW_VICTORY_GARDEN"),
          "freelife/apple/1f331.png",
          L("WW_THE_GOVERNMENT_IS_ASKING_EVERYONE"),
          [L("WW_PLANT_ONE_IN_THE_YARD"), { Health: 3, Respect: 2 }],
          [L("WW_NO_TIME_FOR_GARDENING"), {}],
        ],
        [
          0,
          L("WW_SCRAP_DRIVE"),
          "freelife/apple/1f3ed.png",
          L("WW_THERE_S_A_SCRAP_METAL"),
          [L("WW_DONATE_YOUR_OLD_METAL"), { Respect: 3 }],
          [L("WW_KEEP_YOUR_THINGS"), { Respect: -1 }],
        ],
        [
          0,
          L("WW_BLACKOUT_DRILL"),
          "freelife/apple/1f6a8.png",
          L("WW_THE_AIR_RAID_SIRENS_WAIL"),
          [L("WW_COVER_EVERY_WINDOW"), { Respect: 1 }],
          [L("WW_LEAVE_A_LAMP_ON"), { Respect: -3 }],
        ],
        [
          0,
          L("WW_FACTORY_WORK"),
          "freelife/apple/1f3ed.png",
          L("WW_WITH_THE_MEN_AWAY_WAR"),
          [L("WW_TAKE_A_FACTORY_JOB"), { money: 400, Health: -2, Respect: 3 }],
          [L("WW_STAY_WHERE_YOU_ARE"), {}],
        ],
        [
          1944,
          "D-Day",
          "freelife/apple/1f4f0.png",
          L("WW_THE_RADIO_SAYS_ALLIED_TROOPS"),
          [L("WW_GO_TO_CHURCH_AND_PRAY"), { Happiness: 2 }],
          [L("WW_LISTEN_TO_THE_RADIO_ALL"), {}],
        ],
        [
          1945,
          L("WW_VICTORY"),
          "freelife/apple/1f389.png",
          L("WW_GERMANY_AND_THEN_JAPAN_HAVE"),
          [L("WW_CELEBRATE_IN_THE_STREETS"), { Happiness: 10 }],
          [L("WW_REMEMBER_THE_FALLEN"), { Happiness: 4 }],
        ],
      ],
    },
    f = /^(America Declares War|Liberty Bonds|Meatless Mondays|Pearl Harbor)$/,
    p = {
      "The Armistice": [
        1918,
        FL_I18N.L("CRIME_AND_DEFEAT"),
        "freelife/apple/1f4f0.png",
        L("WW_THE_GUNS_HAVE_FALLEN_SILENT"),
        [L("WW_MOURN_THE_FALLEN"), { Happiness: -4 }],
        [L("WW_BE_GLAD_IT_S_OVER"), { Happiness: 2 }],
      ],
      "Victory!": [
        1945,
        FL_I18N.L("TIMBER_METALS_SURRENDER"),
        "freelife/apple/1f4f0.png",
        L("WW_YOUR_COUNTRY_HAS_SURRENDERED_THE"),
        [L("WW_MOURN_THE_FALLEN"), { Happiness: -6 }],
        [L("WW_START_REBUILDING"), { Respect: 2 }],
      ],
    },
    m = {
      1914: L("WW_THE_STOCK_EXCHANGE_CLOSED_FOR"),
      1915: L("WW_WAR_ORDERS_SENT_FACTORY_STOCKS"),
      1917: L("WW_STOCKS_FELL_SHARPLY_AS_AMERICA"),
      1918: L("WW_PRICES_FOR_FOOD_AND_GOODS"),
      1939: L("WW_MARKETS_ARE_NERVOUS_ABOUT_THE"),
      1941: L("WW_STOCKS_FELL_AFTER_PEARL_HARBOR"),
      1942: L("WW_PRICES_ARE_FROZEN_BY_THE"),
      1945: L("WW_WITH_THE_WAR_OVER_EVERYONE"),
    },
    w = {
      gb: FL_I18N.L("INVEST_BRITISH"),
      fr: FL_I18N.L("INVEST_FRENCH"),
      de: FL_I18N.L("INVEST_GERMAN"),
      it: FL_I18N.L("INVEST_ITALIAN"),
      ca: FL_I18N.L("INVEST_CANADIAN"),
      au: FL_I18N.L("INVEST_AUSTRALIAN"),
      nz: L("INVEST_NEW_ZEALAND"),
      ru: FL_I18N.L("INVEST_RUSSIAN"),
      at: "Austro-Hungarian",
      tr: FL_I18N.L("WW_OTTOMAN"),
      be: FL_I18N.L("INVEST_BELGIAN"),
      in: FL_I18N.L("INVEST_INDIAN"),
      jp: L("WW_IMPERIAL_JAPANESE"),
      pl: FL_I18N.L("INVEST_POLISH"),
    },
    g = ["gb", "ca", "au", "nz", "in"],
    y = () => `flags/${state.country}.png`,
    b = (e) =>
      queuePopup(() => {
        const t = runPopupQueue.auto;
        runPopupQueue.auto = !1;
        try {
          e();
        } finally {
          runPopupQueue.auto = t;
        }
      }),
    k = (e, t, a) =>
      jCard({
        tag: L("WW_WORLD_WAR"),
        iconSrc: y(),
        title: e,
        lead: t,
        ok: () => {
          a && a();
        },
      });
  function v() {
    if (state.dead || state.prison || !isOldEra() || "m" !== PG() || r()) return;
    const t = a();
    if (!t) return;
    const [o, n] = t,
      s = e(),
      h = ((t, a = e()) => {
        const o = t.draft[state.country];
        return o ? o(a) : null;
      })(n, s);
    if (!h || state.age < h[0] || state.age > h[1]) return;
    const d = (state.wwDraft ||= {});
    "served" !== d[o] &&
      "exempt" !== d[o] &&
      d[`${o}y`] !== s &&
      chance(i() ? 0.45 : 0.6) &&
      ((d[`${o}y`] = s), b(() => T(o, n)));
  }
  function Y(a, o, r) {
    (state.wwDraft ||= {})[a] = "served";
    const n = mil1800Branches().find((e) => e.k === (o ? "navy" : "army")) || mil1800Branches()[0],
      h = w[state.country] || s(),
      d = (e) => e.map(([e, t]) => [e, eraCash(t)]),
      u = i()
        ? n
        : {
            ...n,
            ico: y(),
            name: o
              ? g.includes(state.country)
                ? L("WW_ROYAL_NAVY", { VALUE: "gb" === state.country ? "" : h + " " })
                : FL_I18N.L("WW_NAVY", { H: h })
              : FL_I18N.L("WW_ARMY", { H: h }),
            en: d(n.en),
            off: d(n.off),
            ...(n.eng ? { eng: d(n.eng) } : {}),
          },
      l = window.mil1800Unit;
    i() ||
      (window.mil1800Unit = (e, t) =>
        o
          ? g.includes(state.country)
            ? FL_I18N.L("WW_HMS", { PICK_R: pickR([FL_I18N.L("WW_WARSPITE"), L("WW_IRON_DUKE"), FL_I18N.L("PETS_LION"), FL_I18N.L("WW_VALIANT"), FL_I18N.L("WW_BARHAM"), FL_I18N.L("WW_MALAYA"), FL_I18N.L("WW_REPULSE"), FL_I18N.L("WW_RENOWN")]) })
            : L("WW_THE_FLEET", { H: h })
          : l(e, t).replace(/\bU\.S\. /g, `${h} `));
    try {
      mil1800Join(u, !1, o ? FL_I18N.L("JOBS_AND_DECK") : FL_I18N.L("JOBS_AND_INFANTRY"), !1, !r);
    } finally {
      window.mil1800Unit = l;
    }
    state.job &&
      state.job.mil1800 &&
      (state.job.mil1800.end = Math.max(state.job.mil1800.end, state.age + t[a].to + 1 - e()));
  }
  function T(e, t) {
    (state.wwDraft ||= {}), "function" == typeof marchSnd && marchSnd();
    const a = !(
        !state.job ||
        !/Farmer|Farm Hand|Steelworker|Assembly Line|Coal Miner|Doctor|Surgeon|Clergyman|Priest|Railway|Electrician|Aviator|Rocket|Engineer/.test(
          state.job.t,
        )
      ),
      r = (state.family || []).some((e) => "child" === e.kind && !e.dead);
    jCard({
      tag: FL_I18N.L("AVATAR_AND_MILITARY"),
      iconSrc: y(),
      title: "ww1" === e && i() ? L("WW_UNCLE_SAM_WANTS_YOU") : FL_I18N.L("MY_JOB_DRAFTED"),
      lead: `${i() ? L("WW_YOUR_NUMBER_WAS_DRAWN_IN") : L("WW_IS_CALLING_UP_EVERY_MAN", { S: s() })} ${o(t) ? L("WW_YOU_HAVE_BEEN_ORDERED_TO", { SHORT: t.short }) : L("WW_AMERICA_ISN_T_IN_THE")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      choices: [
        [L("MY_JOB_REPORT_FOR_DUTY"), () => Y(e, !1)],
        [L("WW_VOLUNTEER_FOR_THE_NAVY_INSTEAD"), () => Y(e, !0, !0)],
        ...(a || r || (state.spouse && !state.spouse.dead)
          ? [
              [
                L("WW_CLAIM_A_DEFERMENT"),
                () => {
                  if (chance(a ? 0.75 : r ? 0.55 : 0.3))
                    return (
                      (state.wwDraft[e] = "exempt"),
                      say(
                        L("WW_I_WAS_DEFERRED_FROM_THE", { VALUE: a ? FL_I18N.L("WW_BECAUSE_THE_WAR_EFFORT_NEEDS", { VALUE: /^[AEIOU]/.test(state.job.t) ? "an" : "a", TO_LOWER_CASE: state.job.t.toLowerCase() }) : FL_I18N.L("WW_TO_SUPPORT_MY_FAMILY") }),
                      ),
                      k(FL_I18N.L("WW_DEFERRED"), L("WW_THE_DRAFT_BOARD_GRANTED_YOUR"), null)
                    );
                  say(L("WW_THE_DRAFT_BOARD_TURNED_DOWN")),
                    k(L("WW_DEFERMENT_DENIED"), L("WW_THE_DRAFT_BOARD_TURNED_YOU"), () =>
                      Y(e, !1),
                    );
                },
              ],
            ]
          : []),
        [
          L("WW_BECOME_A_CONSCIENTIOUS_OBJECTOR"),
          () => (
            (state.wwDraft[e] = "exempt"),
            eraFx({ Respect: -6 }),
            "ww2" === e && i()
              ? (say(
                  L("WW_I_REFUSED_TO_FIGHT_AS"),
                ),
                k(
                  L("WW_CONSCIENTIOUS_OBJECTOR"),
                  L("WW_YOU_WERE_SENT_TO_A"),
                  null,
                ))
              : chance(0.4)
                ? (say(L("WW_I_REFUSED_TO_FIGHT_AS_2")),
                  setTimeout(() => arrest(L("WW_REFUSING_MILITARY_SERVICE")), 300))
                : (say(L("WW_I_REFUSED_TO_FIGHT_AS_3")),
                  void k(
                    L("WW_CONSCIENTIOUS_OBJECTOR"),
                    L("WW_YOU_WERE_ASSIGNED_WORK_ON"),
                    null,
                  ))
          ),
        ],
        [
          L("MY_JOB_DODGE_THE_DRAFT"),
          () => {
            if (chance(0.35))
              return (
                say(L("WW_I_WAS_CAUGHT_DODGING_THE")),
                (state.wwDraft[e] = "exempt"),
                eraFx({ Respect: -8 }),
                setTimeout(() => arrest(L("WW_DRAFT_EVASION")), 300)
              );
            (state.wwDraft[e] = "exempt"),
              eraFx({ Respect: -6, Happiness: -3 }),
              say(L("WW_I_DODGED_THE_DRAFT_AND")),
              k(
                L("WW_DRAFT_DODGER"),
                L("WW_YOU_SLIPPED_AWAY_AND_AVOIDED"),
                null,
              );
          },
        ],
      ],
    });
  }
  function A() {
    if (state.dead || state.prison || !isOldEra() || !r()) return;
    const t = a();
    if (!t) return;
    const [s, c] = t,
      f = e(),
      p = i() && "ww2" === s && 1941 === f && n();
    if (!o(c) && !p) return;
    const m = (state.wwTour ||= {});
    if (m.y === f) return;
    const w = !!c.foe[state.country],
      g = "ww1" === s && "it" === state.country,
      v = (e) =>
        w
          ? e
              .replace(/\bGermans\b/g, "the enemy")
              .replace(/\b(German|Japanese)\b/g, "enemy")
              .replace(/\ba enemy\b/g, "an enemy")
          : g
            ? e.replace(/\bGerman/g, "Austrian")
            : e,
      Y = n(),
      T = l.filter(
        (e) =>
          e.w === s &&
          e.b === (Y ? "navy" : "army") &&
          ((e, t) => !d[e.t] || (t >= d[e.t][0] && t <= d[e.t][1]))(e, f) &&
          (!p || "Pearl Harbor" === e.t) &&
          (i() || !h.has(e.t)) &&
          !(w && u.has(e.t)),
      ),
      A = new Set(),
      S = Math.min(3, T.length);
    if (!S) return;
    m.y = f;
    const B = p
        ? L("WW_PEARL_HARBOR")
        : Y
          ? "ww1" === s
            ? pickR([L("WW_THE_NORTH_SEA"), L("WW_THE_ATLANTIC"), L("WW_THE_MEDITERRANEAN")])
            : "jp" === state.country || (i() && chance(0.6))
              ? L("WW_THE_PACIFIC")
              : pickR([L("WW_THE_ATLANTIC"), L("WW_THE_MEDITERRANEAN"), L("WW_THE_ARCTIC_CONVOYS")])
          : c.where[state.country] || c.where.default,
      C = c.foe[state.country] || c.foe.default,
      I = "ww1" === s ? 1.1 : 1;
    let R = !1,
      H = 0;
    const j = () => {
        if (H >= S) return W();
        const e = T.filter((e) => !A.has(e.t)),
          t = pickR(e.length ? e : T);
        A.add(t.t),
          H++,
          "shot" === t.snd &&
            "function" == typeof crimeSnd &&
            [0, 160, 340].forEach((e) => setTimeout(() => crimeSnd(FL_I18N.L("WAR_AND_GUNSHOT")), e)),
          "boom" === t.snd && "function" == typeof crimeSnd && crimeSnd("MineExplosion"),
          jCard({
            tag: c.short,
            iconSrc: y(),
            title: `${t.t} (${H}/${S})`,
            surprise: !0,
            lead: `${FL_I18N.L("WW_AGAINST", { B: B, C: C })}<br><br>${v(t.d)}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
            choices: t.c.map(([e, a, o, r]) => [
              e,
              () => {
                const e = chance(0.45 + 0.3 * a - (R ? 0.1 : 0));
                return t.cause && a > 0.05 && chance(0.035 * a * I * (e ? 0.6 : 1.4))
                  ? (say(L("WW_I_WAS_KILLED_IN", { SHORT: c.short, CAUSE: t.cause })),
                    setTimeout(() => die(`${t.cause} in ${c.short}`), 300))
                  : "the Spanish flu" === t.cause && !e && chance(0.08)
                    ? (say(L("WW_I_DIED_OF_THE_SPANISH")),
                      setTimeout(() => die(L("FAMILY_TREE_THE_SPANISH_FLU")), 300))
                    : !e && a > 0.2 && chance(0.4 * a)
                      ? ((R = !0),
                        "function" == typeof hurt && hurt(),
                        eraFx({ Health: -rint(15, 35), Happiness: -rint(4, 10) }),
                        say(L("WW_I_WAS_WOUNDED_IN", { SHORT: c.short })),
                        k(
                          FL_I18N.L("WAR_AND_WOUNDED"),
                          `${v(r)}<br><br>${FL_I18N.L("WW_YOU_WERE_WOUNDED_AND_SPENT")}`,
                          () => setTimeout(j, 250),
                        ))
                      : (eraFx(e ? { Respect: 2, Happiness: rint(0, 2) } : { Happiness: -rint(2, 6) }),
                        state.job &&
                          (state.job.perf = clamp((state.job.perf ?? 50) + (e ? rint(2, 5) : -rint(0, 3)))),
                        say(
                          v(e ? o : r)
                            .replace(/\bYou and your (\w+)/g, "My $1 and I")
                            .replace(/\bYou both\b/g, "We both")
                            .replace(/\bYou kept each other\b/g, "We kept each other")
                            .replace(/\byourself\b/g, "myself")
                            .replace(/\byou barely\b/g, "I barely")
                            .replace(/\byou both\b/g, "we both")
                            .replace(/\band you\b/g, "and I")
                            .replace(/\bYou were\b/g, "I was")
                            .replace(/\byou were\b/g, "I was")
                            .replace(/\bYou're\b/g, "I'm")
                            .replace(/\byou (could|were|had|was|did|never|made|got|went)\b/g, "I $1")
                            .replace(/\bYou\b/g, "I")
                            .replace(/\byou\b/g, "me")
                            .replace(/\bYour\b/g, "My")
                            .replace(/\byour\b/g, "my")
                            .replace(/\bYou'd\b/g, "I'd")
                            .replace(/^(I [^.]*?) and were\b/, "$1 and was")
                            .replace(/\bI were\b/g, "I was"),
                        ),
                        void k(e ? FL_I18N.L("WAR_AND_SURVIVED") : FL_I18N.L("WAR_AND_SETBACK"), v(e ? o : r), () => setTimeout(j, 250)));
              },
            ]),
          });
      },
      W = () => {
        R &&
          i() &&
          "ww2" === s &&
          ((state.medals ||= []),
          state.medals.push({
            name: L("WAR_AND_PURPLE_HEART"),
            ico: "medal-purpleheart",
            age: state.age,
            year: e(),
            branch: state.job ? state.job.c : FL_I18N.L("JOBS_ARMY"),
            rank: state.job ? state.job.t : "",
            value: 0,
            where: B,
          })),
          say(L("WW_I_SURVIVED_ANOTHER_YEAR_OF", { SHORT: c.short }));
      };
    b(() =>
      jCard({
        tag: c.short,
        iconSrc: y(),
        title: p ? L("WW_DECEMBER_7_1941") : L("WW_SHIPPING_OUT"),
        lead: p
          ? L("WW_YOUR_SHIP_IS_MOORED_AT")
          : `${FL_I18N.L("WW_YOUR_HAS_ORDERS_FOR", { VALUE: Y ? "ship" : "unit", B: B, L: Y ? L("WW_THE_HARBOR_FADES_BEHIND_YOU") : "ww1" === s ? L("WW_YOU_RE_HEADING_FOR_THE") : L("WW_THIS_IS_THE_REAL_THING") })}<br><br>${FL_I18N.L("WW_SAY_YOUR_GOODBYES")}`,
        ok: () => setTimeout(j, 250),
      }),
    );
  }
  function S() {
    if (state.dead || !isOldEra()) return;
    const a = e();
    for (const [e, o] of Object.entries(t)) {
      if (a !== o.to + 1 || !r() || (state.wwEnd ||= {})[e]) continue;
      if (((state.wwEnd[e] = !0), !state.wwDraft || "served" !== state.wwDraft[e])) continue;
      const t = !!o.foe[state.country],
        n = i()
          ? ("ww1" === e ? L("FAMILY_TREE_WORLD_WAR_I") : L("FAMILY_TREE_WORLD_WAR_II")) + FL_I18N.L("WW_VICTORY_MEDAL_2")
          : t
            ? "ww1" === e && "de" === state.country
              ? L("WW_HONOUR_CROSS_OF_THE_WORLD")
              : ""
            : "ww1" === e
              ? L("WW_VICTORY_MEDAL")
              : FL_I18N.L("WW_WAR_MEDAL_1939_1945");
      n &&
        ((state.medals ||= []),
        state.medals.push({
          name: n,
          ico: "medal-military",
          age: state.age,
          year: a,
          branch: state.job ? state.job.c : FL_I18N.L("JOBS_ARMY"),
          rank: state.job ? state.job.t : "",
          value: 0,
        })),
        b(() =>
          jCard({
            tag: o.short,
            iconSrc: y(),
            title: L("WW_COMING_HOME"),
            lead: `${FL_I18N.L("WW_IS_OVER", { SHORT: o.short, VALUE: t ? FL_I18N.L("WW_YOUR_SIDE_LOST_AND_THE") : "", VALUE_2: n ? FL_I18N.L("WW_YOU_EARNED_THE", { N: n }) : "", VALUE_3: "ww2" === e && i() ? `<br><br>${FL_I18N.L("WW_THE_NEW_GI_BILL_WILL")}` : "" })}<br><br>${FL_I18N.L("WW_WILL_YOU_STAY_IN_THE")}`,
            choices: [
              [
                L("MILEV_PARARESCUE_GO_HOME"),
                () => {
                  say(L("WW_I_WAS_DISCHARGED_AND_CAME", { SHORT: o.short })),
                    (state.veteran1800 = state.job
                      ? state.job.mil1800
                        ? state.job.mil1800.name
                        : state.job.c
                      : FL_I18N.L("JOBS_ARMY")),
                    (state.veteran = {
                      ...(state.veteran || {}),
                      branch: state.job ? state.job.c : FL_I18N.L("JOBS_ARMY"),
                      end: state.age,
                    }),
                    (state.job = null),
                    eraFx({ Happiness: 10, Respect: 5 }),
                    "ww2" === e && i() && (state.giBill = !0);
                },
              ],
              [
                L("WW_STAY_IN_THE_SERVICE"),
                () => {
                  say(L("WW_I_DECIDED_TO_STAY_IN")), eraFx({ Respect: 3 });
                },
              ],
            ],
          }),
        );
    }
  }
  function B() {
    if (state.dead || !isOldEra()) return;
    const e = a();
    if (!e) return;
    const [t, r] = e;
    if (!o(r)) return;
    const n = (state.family || []).filter(
        (e) =>
          !e.dead &&
          "m" === e.g &&
          ("child" === e.kind || "sibling" === e.kind) &&
          relAge(e) >= 18 &&
          relAge(e) <= 40,
      ),
      s = state.spouse && !state.spouse.dead && "m" === state.spouse.g ? [state.spouse] : [];
    for (const e of [...n, ...s]) {
      if (!chance(0.02)) continue;
      const a = e === state.spouse ? "husband" : relTitle(e).toLowerCase();
      e === state.spouse
        ? ((e.dead = !0), (e.diedAt = state.age))
        : ((e.dead = !0), (e.diedAt = state.age), (e.diedAge = relAge(e)));
      const o = state.country,
        n = pickR(
          "ww1" === t
            ? "tr" === o
              ? [FL_I18N.L("WW_GALLIPOLI"), FL_I18N.L("WW_PALESTINE"), FL_I18N.L("WW_MESOPOTAMIA")]
              : "it" === o
                ? [L("WW_THE_ISONZO"), FL_I18N.L("WW_CAPORETTO"), L("WW_THE_ALPS")]
                : "ru" === o || "at" === o
                  ? [FL_I18N.L("WW_GALICIA"), FL_I18N.L("WW_POLAND"), L("WW_THE_CARPATHIANS")]
                  : "de" === o
                    ? [FL_I18N.L("WW_VERDUN"), L("WW_THE_SOMME"), FL_I18N.L("WW_FLANDERS"), FL_I18N.L("MY_JOB_RUSSIA")]
                    : i()
                      ? [FL_I18N.L("WW_FRANCE"), L("WW_THE_ARGONNE_FOREST"), L("WW_BELLEAU_WOOD")]
                      : [FL_I18N.L("WW_FRANCE"), FL_I18N.L("WW_BELGIUM"), L("WW_THE_SOMME"), FL_I18N.L("WW_FLANDERS")]
            : "de" === o
              ? [FL_I18N.L("MY_JOB_RUSSIA"), FL_I18N.L("WW_STALINGRAD"), FL_I18N.L("WW_FRANCE"), FL_I18N.L("WW_ITALY"), L("WW_NORTH_AFRICA")]
              : "jp" === o
                ? [FL_I18N.L("WW_BURMA"), FL_I18N.L("MY_JOB_CHINA"), L("RELATIONSHIPS_AND_THE_PHILIPPINES"), FL_I18N.L("WW_OKINAWA"), FL_I18N.L("WW_GUADALCANAL")]
                : "it" === o
                  ? [L("WW_NORTH_AFRICA"), FL_I18N.L("WW_GREECE"), FL_I18N.L("MY_JOB_RUSSIA")]
                  : "ru" === o
                    ? [FL_I18N.L("WW_STALINGRAD"), FL_I18N.L("WW_LENINGRAD"), FL_I18N.L("WW_KURSK"), FL_I18N.L("FAMILY_TREE_BERLIN")]
                    : [
                        FL_I18N.L("WW_FRANCE"),
                        FL_I18N.L("WW_BELGIUM"),
                        FL_I18N.L("WW_ITALY"),
                        FL_I18N.L("WW_GERMANY"),
                        L("WW_NORTH_AFRICA"),
                        ...(i() || "au" === o
                          ? [FL_I18N.L("WW_OKINAWA"), L("RELATIONSHIPS_AND_THE_PHILIPPINES"), L("WW_IWO_JIMA"), FL_I18N.L("WW_GUADALCANAL")]
                          : []),
                      ],
        );
      eraFx({ Happiness: -rint(15, 25) }),
        say(L("WW_MY_WAS_KILLED_IN_ACTION", { A: a, FIRST: e.first, SHORT: r.short })),
        b(() =>
          jCard({
            tag: FL_I18N.L("MONEY_AND_TELEGRAM"),
            iconSrc: "freelife/apple/2709-fe0f.png",
            title: i() ? L("WW_WESTERN_UNION") : FL_I18N.L("MONEY_AND_TELEGRAM"),
            lead: `${FL_I18N.L("WW_A_BOY_ON_A_BICYCLE")}<br><br><i>${FL_I18N.L("WW_THAT_YOUR_WAS_KILLED_IN", { L: i() ? L("WW_THE_SECRETARY_OF_WAR_DESIRES") : L("WW_IT_IS_MY_PAINFUL_DUTY"), A: a, FIRST: e.first, N: n })}</i>`,
            choices: [
              [L("WW_COLLAPSE_IN_GRIEF"), () => eraFx({ Happiness: -3 })],
              [i() ? L("WW_HANG_A_GOLD_STAR_IN") : L("WW_WEAR_A_BLACK_ARMBAND"), () => eraFx({ Respect: 4 })],
            ],
          }),
        );
      break;
    }
  }
  function C() {
    if (state.dead || !isOldEra() || state.age < 6) return;
    const t = e(),
      n = a();
    if (!n) return;
    const [s, h] = n;
    if (!h.fight[state.country] && !i()) return;
    const d = !!h.foe[state.country],
      u = (state.wwHome ||= {}),
      l = c[s]
        .map((e) => (d && p[e[1]] ? p[e[1]] : e))
        .filter((e) => (i() || !f.test(e[1])) && ("The Lusitania" !== e[1] || i() || "gb" === state.country))
        .filter((e) => (0 === e[0] && o(h)) || e[0] === t)
        .filter((e) => !u[e[1]] || 0 === e[0]),
      w = l.filter((e) => e[0] === t && !u[e[1]]),
      g = w.length ? w[0] : l.filter((e) => 0 === e[0] && null == u[`${e[1]}|${t}`]),
      y = Array.isArray(g[0]) ? pickR(g) : g;
    if (!y || (!w.length && !chance(0.55))) return;
    (u[y[1]] = !0), (u[`${y[1]}|${t}`] = !0);
    const v = m[t] ? `<br><br><i>${m[t]}</i>` : "";
    b(() =>
      jCard({
        tag: L("WW_HOME_FRONT"),
        iconSrc: y[2],
        title: y[1],
        lead: y[3] + v,
        choices: [y[4], y[5]].map(([e, t]) => [
          e,
          () => {
            const { bond: a, flu: o, enlist: n, money: h, ...d } = t;
            if (a) {
              const e = eraCash(2 * a);
              if (state.money < e) return k(L("MY_JOB_NOT_ENOUGH_MONEY"), L("WW_YOU_CAN_T_AFFORD_A"), null);
              (state.money = cents(state.money - e)),
                (state.warBonds ||= []).push({ paid: e, at: state.age, due: state.age + 10 }),
                say(L("WW_I_BOUGHT_A_FOR", { VALUE: "ww1" === s && i() ? L("WW_LIBERTY_BOND") : L("WW_WAR_BOND"), USD: usd(e) }));
            }
            if ((h && (state.money = cents(Math.max(0, state.money + eraCash(h)))), o)) {
              if (chance(o))
                return chance(0.12)
                  ? (say(L("WW_I_CAUGHT_THE_SPANISH_FLU")), setTimeout(() => die(L("FAMILY_TREE_THE_SPANISH_FLU")), 300))
                  : (say(L("WW_I_CAUGHT_THE_SPANISH_FLU_2")),
                    eraFx({ Health: -rint(15, 30) }),
                    k(
                      L("WW_SPANISH_FLU"),
                      L("WW_YOU_CAME_DOWN_WITH_THE"),
                      null,
                    ));
              say(L("WW_I_STAYED_HEALTHY_THROUGH_THE"));
            }
            if (n)
              return "m" === PG() && state.age >= 18 && state.age <= 37 && !r()
                ? Y(s, !1, !0)
                : void say(L("WW_I_LINED_UP_TO_ENLIST"));
            eraFx(d), a || o || say(L("WW_I_CHOSE_TO", { Y: y[1], VALUE: e.charAt(0).toLowerCase() + e.slice(1) }));
          },
        ]),
      }),
    );
  }
  const I = document.getElementById("ageBtn");
  I.addEventListener("click", () =>
    setTimeout(() => {
      v(),
        S(),
        B(),
        C(),
        (function () {
          if (state.dead || !state.warBonds) return;
          const e = state.warBonds.filter((e) => state.age >= e.due);
          if (!e.length) return;
          state.warBonds = state.warBonds.filter((e) => state.age < e.due);
          const t = cents(e.reduce((e, t) => e + 1.34 * t.paid, 0));
          (state.money = cents(state.money + t)), say(L("WW_MY_WAR_BONDS_MATURED_AND", { USD: usd(t) }));
        })();
    }, 150),
  ),
    I.addEventListener("click", () => setTimeout(A, 450)),
    (window.WW = {
      WARS: t,
      events: l,
      home: c,
      draftCard: T,
      warTour: A,
      homeFront: C,
      warEnd: S,
      familyWar: B,
      draftCheck: v,
    });
})();
