/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
window.WORK_ROLE_EVENTS = {
  Cashier: [
    {
      i: "1f4b5",
      p: "cust",
      t: L("WALMART_ROLE_COUNTERFEIT_BILL"),
      d: L("WALMART_ROLE_A_CUSTOMER_HANDS_YOU_A"),
      c: [
        [L("WALMART_ROLE_CHECK_IT_WITH_THE_PEN"), { w: 6 }, L("WALMART_ROLE_I_CAUGHT_A_COUNTERFEIT_100")],
        [
          L("WALMART_ROLE_JUST_TAKE_IT"),
          {},
          L("WALMART_ROLE_I_ACCEPTED_A_SKETCHY_100"),
          0.5,
          { w: -12 },
          L("WALMART_ROLE_MY_DRAWER_CAME_UP_100"),
        ],
      ],
    },
    {
      i: "1f4b8",
      t: L("WALMART_ROLE_DRAWER_SHORT"),
      d: L("WALMART_ROLE_YOUR_CASH_DRAWER_IS_20"),
      c: [
        [
          L("WALMART_ROLE_RECOUNT_CAREFULLY"),
          { w: 3 },
          L("WALMART_ROLE_I_RECOUNTED_MY_DRAWER_AND"),
          0.6,
          { w: -6 },
          L("WALMART_ROLE_MY_DRAWER_WAS_20_SHORT"),
        ],
        [L("WALMART_ROLE_COVER_IT_WITH_MY_OWN"), { m: -20, w: 2 }, L("WALMART_ROLE_I_PAID_20_TO_COVER")],
      ],
    },
    {
      i: "1f6d2",
      p: "cust",
      t: L("WALMART_ROLE_EXTREME_COUPONER"),
      d: L("WALMART_ROLE_A_CUSTOMER_UNLOADS_THREE_CARTS"),
      c: [
        [L("WALMART_ROLE_SCAN_EVERY_COUPON_PATIENTLY"), { w: 6, h: -3 }, L("WALMART_ROLE_I_RANG_UP_AN_EXTREME")],
        [L("WALMART_ROLE_CALL_A_MANAGER"), { w: 2 }, L("WALMART_ROLE_I_CALLED_A_MANAGER_FOR")],
      ],
    },
    {
      i: "1f476",
      p: "cust",
      t: L("WALMART_ROLE_SCREAMING_TODDLER"),
      d: L("WALMART_ROLE_A_TODDLER_IS_SCREAMING_FOR"),
      c: [
        [L("WALMART_ROLE_MAKE_FUNNY_FACES"), { h: 3, w: 2 }, L("WALMART_ROLE_I_CALMED_A_SCREAMING_TODDLER")],
        [L("WALMART_ROLE_RING_THEM_UP_FASTER"), { w: 3 }, L("WALMART_ROLE_I_RANG_UP_A_FAMILY")],
      ],
    },
    {
      i: "1f964",
      p: "cust",
      t: L("WALMART_ROLE_EXACT_CHANGE"),
      d: L("WALMART_ROLE_A_CUSTOMER_PAYS_A_47"),
      c: [
        [L("WALMART_ROLE_COUNT_EVERY_PENNY"), { w: 4, h: -3 }, L("WALMART_ROLE_I_COUNTED_4_783_PENNIES")],
        [L("WALMART_ROLE_WEIGH_THEM_ON_THE_SCALE"), { s: 2, w: 3 }, L("WALMART_ROLE_I_WEIGHED_A_BAG_OF")],
      ],
    },
    {
      i: "1f6ab",
      p: "cust",
      t: L("WALMART_ROLE_UNDERAGE_BEER"),
      d: L("WALMART_ROLE_A_NERVOUS_LOOKING_TEEN_TRIES"),
      c: [
        [L("WALMART_ROLE_REFUSE_THE_SALE"), { w: 7 }, L("WALMART_ROLE_I_REFUSED_TO_SELL_BEER")],
        [
          L("WALMART_ROLE_SELL_IT_ANYWAY"),
          { h: 2 },
          L("WALMART_ROLE_I_SOLD_BEER_TO_A"),
          0.5,
          { fire: 1 },
          L("WALMART_ROLE_IT_WAS_A_STING_OPERATION"),
        ],
      ],
    },
    {
      i: "1f97a",
      p: "cust",
      t: L("WALMART_ROLE_SHORT_ON_CASH"),
      d: L("WALMART_ROLE_AN_ELDERLY_CUSTOMER_IS_3"),
      c: [
        [L("WALMART_ROLE_PAY_THE_3_MYSELF"), { m: -3, h: 6 }, L("WALMART_ROLE_I_COVERED_3_FOR_AN")],
        [L("WALMART_ROLE_HELP_THEM_PUT_ITEMS_BACK"), { w: 2 }, L("WALMART_ROLE_I_HELPED_A_CUSTOMER_PUT")],
      ],
    },
    {
      i: "1f4f1",
      p: "cust",
      t: L("WALMART_ROLE_ON_THE_PHONE"),
      d: L("WALMART_ROLE_A_CUSTOMER_IS_HAVING_A"),
      c: [
        [L("WALMART_ROLE_WAIT_SILENTLY"), { w: 1, h: -2 }, L("WALMART_ROLE_I_WAITED_ON_A_CUSTOMER")],
        [L("WALMART_ROLE_START_SCANNING_LOUDLY"), { h: 3 }, L("WALMART_ROLE_I_SCANNED_ITEMS_EXTRA_LOUDLY")],
      ],
    },
    {
      i: "1f4a1",
      t: L("WALMART_ROLE_REGISTER_LIGHT"),
      d: L("WALMART_ROLE_YOUR_LANE_LIGHT_IS_ON"),
      c: [
        [L("WALMART_ROLE_TIDY_THE_CANDY_RACK"), { w: 4 }, L("WALMART_ROLE_I_ORGANIZED_THE_CANDY_RACK")],
        [L("WALMART_ROLE_READ_THE_TABLOIDS"), { h: 3, w: -2 }, L("WALMART_ROLE_I_READ_TABLOID_MAGAZINES_AT")],
      ],
    },
    {
      i: "1f6d2",
      p: "cust",
      t: L("WALMART_ROLE_20_ITEMS_OR_LESS"),
      d: L("WALMART_ROLE_A_CUSTOMER_WITH_60_ITEMS"),
      c: [
        [L("WALMART_ROLE_RING_THEM_UP_ANYWAY"), { w: 2 }, L("WALMART_ROLE_I_RANG_UP_60_ITEMS")],
        [
          L("WALMART_ROLE_SEND_THEM_TO_ANOTHER_LANE"),
          { w: 1 },
          L("WALMART_ROLE_I_SENT_A_CUSTOMER_OUT"),
          0.6,
          { he: -3, hit: 1 },
          L("WALMART_ROLE_A_CUSTOMER_THREW_A_BOX"),
        ],
      ],
    },
    {
      i: "1f4b3",
      p: "cust",
      t: L("WALMART_ROLE_CARD_DECLINED"),
      d: L("WALMART_ROLE_A_CUSTOMER_S_CARD_IS"),
      c: [
        [L("WALMART_ROLE_QUIETLY_SUGGEST_ANOTHER_CARD"), { w: 3 }, L("WALMART_ROLE_I_HANDLED_A_DECLINED_CARD")],
        [L("WALMART_ROLE_ANNOUNCE_IT_LOUDLY"), { h: 2, w: -6 }, L("WALMART_ROLE_I_LOUDLY_ANNOUNCED_A_CUSTOMER")],
      ],
    },
    {
      i: "1f46e",
      t: L("WALMART_ROLE_UNDERCOVER_SHOPPER"),
      d: L("WALMART_ROLE_LOSS_PREVENTION_ASKS_YOU_TO"),
      c: [
        [L("WALMART_ROLE_KEEP_A_CLOSE_EYE"), { w: 6 }, L("WALMART_ROLE_I_HELPED_LOSS_PREVENTION_CATCH")],
        [L("WALMART_ROLE_PRETEND_NOT_TO_NOTICE"), { w: -2 }, L("WALMART_ROLE_I_IGNORED_A_LOSS_PREVENTION")],
      ],
    },
    {
      i: "1f49d",
      p: "cust",
      t: L("WALMART_ROLE_FLIRTY_CUSTOMER"),
      d: L("WALMART_ROLE_A_CUSTOMER_SLIPS_YOU_THEIR"),
      c: [
        [L("WALMART_ROLE_TEXT_THEM_LATER"), { h: 7 }, L("WALMART_ROLE_A_CUSTOMER_GAVE_ME_THEIR")],
        [L("WALMART_ROLE_TOSS_IT"), {}, L("WALMART_ROLE_I_THREW_AWAY_A_CUSTOMER")],
      ],
    },
    {
      i: "1f6d1",
      t: L("WALMART_ROLE_REGISTER_CRASH"),
      d: L("WALMART_ROLE_YOUR_REGISTER_FREEZES_IN_THE"),
      c: [
        [L("WALMART_ROLE_RESTART_IT_CALMLY"), { w: 4, s: 1 }, L("WALMART_ROLE_I_FIXED_A_FROZEN_REGISTER")],
        [
          L("WALMART_ROLE_SMACK_THE_MONITOR"),
          { h: 2 },
          L("WALMART_ROLE_I_SMACKED_A_FROZEN_REGISTER"),
          0.5,
          { w: -8 },
          L("WALMART_ROLE_I_BROKE_A_REGISTER_SCREEN"),
        ],
      ],
    },
    {
      i: "1f3c6",
      t: L("WALMART_ROLE_FASTEST_SCANNER"),
      d: L("WALMART_ROLE_YOUR_MANAGER_ANNOUNCES_A_CONTEST"),
      c: [
        [
          L("WALMART_ROLE_GO_FOR_THE_RECORD"),
          { w: 8, h: 4 },
          L("WALMART_ROLE_I_WON_THE_FASTEST_CASHIER"),
          0.5,
          { h: -2 },
          L("WALMART_ROLE_I_LOST_THE_FASTEST_CASHIER"),
        ],
        [L("WALMART_ROLE_SIT_IT_OUT"), {}, L("WALMART_ROLE_I_SAT_OUT_THE_CASHIER")],
      ],
    },
  ],
  "Cart Attendant": [
    {
      i: "1f6d2",
      t: L("WALMART_ROLE_CART_TRAIN"),
      d: L("WALMART_ROLE_YOU_HAVE_40_CARTS_TO"),
      c: [
        [
          L("WALMART_ROLE_PUSH_ALL_40_AT_ONCE"),
          { w: 7 },
          L("WALMART_ROLE_I_PUSHED_A_40_CART"),
          0.6,
          { he: -6, m: -100, hit: 1 },
          L("WALMART_ROLE_MY_CART_TRAIN_CRASHED_INTO"),
        ],
        [L("WALMART_ROLE_DO_SMALLER_TRIPS"), { w: 3 }, L("WALMART_ROLE_I_SAFELY_BROUGHT_CARTS_IN")],
      ],
    },
    {
      i: "2600-fe0f",
      t: L("WORK_EVENTS_HEAT_WAVE"),
      d: L("WALMART_ROLE_IT_S_104_DEGREES_IN"),
      c: [
        [L("WALMART_ROLE_KEEP_COLLECTING_CARTS"), { he: -4, w: 6 }, L("WALMART_ROLE_I_COLLECTED_CARTS_IN_A")],
        [L("WALMART_ROLE_TAKE_A_WATER_BREAK"), { he: 2, w: -1 }, L("WALMART_ROLE_I_TOOK_A_WATER_BREAK")],
      ],
    },
    {
      i: "2744-fe0f",
      t: L("KID_EVENTS_SNOW_DAY"),
      d: L("WALMART_ROLE_THERE_S_A_FOOT_OF"),
      c: [
        [L("WALMART_ROLE_DIG_THEM_OUT"), { he: -3, w: 6 }, L("WALMART_ROLE_I_DUG_CARTS_OUT_OF")],
        [L("WALMART_ROLE_BUILD_A_SNOWMAN_FROM_THE"), { h: 5, w: -3 }, L("WALMART_ROLE_I_BUILT_A_SNOWMAN_IN")],
      ],
    },
    {
      i: "1f697",
      p: "cust",
      t: L("WALMART_ROLE_RUNAWAY_CART"),
      d: L("WALMART_ROLE_A_RUNAWAY_CART_IS_ROLLING"),
      c: [
        [
          L("WALMART_ROLE_SPRINT_AFTER_IT"),
          { w: 6 },
          L("WALMART_ROLE_I_SAVED_A_SPORTS_CAR"),
          0.7,
          { he: -5, hit: 1 },
          L("WALMART_ROLE_I_TRIPPED_CHASING_A_RUNAWAY"),
        ],
        [L("WALMART_ROLE_LET_FATE_DECIDE"), { h: 2, w: -4 }, L("WALMART_ROLE_A_RUNAWAY_CART_DENTED_A")],
      ],
    },
    {
      i: "1f4b0",
      t: L("WALMART_ROLE_QUARTER_IN_A_CART"),
      d: L("WALMART_ROLE_YOU_FIND_A_CART_WITH"),
      c: [
        [L("MILEV_GREENBERETS_TURN_IT_IN"), { w: 5 }, L("WALMART_ROLE_I_TURNED_IN_20_I")],
        [L("WALMART_ROLE_POCKET_IT"), { m: 20 }, L("WALMART_ROLE_I_FOUND_20_IN_A")],
      ],
    },
    {
      i: "1f415",
      t: L("WALMART_ROLE_PARKING_LOT_DOG"),
      d: L("WALMART_ROLE_A_DOG_IS_LOCKED_IN"),
      c: [
        [L("WALMART_ROLE_GET_THE_STORE_MANAGER"), { w: 5, h: 4 }, L("WALMART_ROLE_I_HELPED_RESCUE_A_DOG")],
        [L("WORK_EVENTS_CALL_THE_POLICE"), { h: 4 }, L("WALMART_ROLE_I_CALLED_THE_POLICE_ABOUT")],
      ],
    },
    {
      i: "1f3ce-fe0f",
      t: L("WALMART_ROLE_CART_JOYRIDE"),
      d: L("WALMART_ROLE_NOBODY_IS_WATCHING_THE_CARTS"),
      c: [
        [
          L("WALMART_ROLE_RIDE_THE_CART_DOWN_THE"),
          { h: 7 },
          L("WALMART_ROLE_I_RODE_A_SHOPPING_CART"),
          0.6,
          { he: -8, w: -5, hit: 1 },
          L("WALMART_ROLE_I_WIPED_OUT_RIDING_A"),
        ],
        [L("MILEV_SEALS_STAY_PROFESSIONAL"), { w: 2 }, L("WALMART_ROLE_I_RESISTED_RIDING_A_SHOPPING")],
      ],
    },
    {
      i: "1f327-fe0f",
      t: L("WALMART_ROLE_SUDDEN_DOWNPOUR"),
      d: L("WALMART_ROLE_A_SUDDEN_DOWNPOUR_SOAKS_YOU"),
      c: [
        [L("WALMART_ROLE_FINISH_THE_RUN"), { w: 4, he: -1 }, L("WALMART_ROLE_I_FINISHED_A_CART_RUN")],
        [L("WALMART_ROLE_RUN_FOR_COVER"), { w: -2 }, L("WALMART_ROLE_I_RAN_INSIDE_DURING_A")],
      ],
    },
    {
      i: "1f474",
      p: "cust",
      t: L("WALMART_ROLE_HEAVY_GROCERIES"),
      d: L("WALMART_ROLE_AN_ELDERLY_CUSTOMER_IS_STRUGGLING"),
      c: [
        [L("WALMART_ROLE_HELP_LOAD_THE_CAR"), { h: 5, w: 4 }, L("WALMART_ROLE_I_HELPED_AN_ELDERLY_CUSTOMER")],
        [L("WALMART_ROLE_KEEP_PUSHING_CARTS"), {}, L("WALMART_ROLE_I_KEPT_TO_MY_CARTS")],
      ],
    },
    {
      i: "1f6a7",
      t: L("WALMART_ROLE_BROKEN_CART_WHEEL"),
      d: L("WALMART_ROLE_HALF_THE_CARTS_HAVE_WOBBLY"),
      c: [
        [L("WALMART_ROLE_REPORT_THEM_TO_MAINTENANCE"), { w: 4 }, L("WALMART_ROLE_I_REPORTED_BROKEN_CARTS_TO")],
        [L("WALMART_ROLE_IGNORE_THE_SCREECHING"), { h: -2 }, L("WALMART_ROLE_I_PUSHED_SCREECHING_CARTS_ALL")],
      ],
    },
    {
      i: "1f97e",
      t: L("WALMART_ROLE_STEP_COUNT"),
      d: L("WALMART_ROLE_YOUR_PHONE_SAYS_YOU_WALKED"),
      c: [[L("WALMART_ROLE_FEEL_PROUD"), { he: 4, h: 3 }, L("WALMART_ROLE_I_WALKED_28_000_STEPS")]],
    },
    {
      i: "1f694",
      p: "cust",
      t: L("WALMART_ROLE_PARKING_LOT_FENDER_BENDER"),
      d: L("WALMART_ROLE_TWO_DRIVERS_ARE_ARGUING_AFTER"),
      c: [
        [
          L("WALMART_ROLE_CALM_THEM_DOWN"),
          { w: 5 },
          L("WALMART_ROLE_I_CALMED_DOWN_TWO_DRIVERS"),
          0.6,
          { he: -4, hit: 1 },
          L("WALMART_ROLE_A_DRIVER_SHOVED_ME_DURING"),
        ],
        [L("WALMART_ROLE_GET_A_MANAGER"), { w: 2 }, L("WALMART_ROLE_I_GOT_A_MANAGER_FOR")],
      ],
    },
    {
      i: "1f3a7",
      t: FL_I18N.L("WALMART_ROLE_EARBUDS"),
      d: L("WALMART_ROLE_YOU_RE_TEMPTED_TO_LISTEN"),
      c: [
        [
          L("WALMART_ROLE_PLAY_A_PODCAST"),
          { h: 4, s: 1 },
          L("WALMART_ROLE_I_LISTENED_TO_A_PODCAST"),
          0.7,
          { w: -5 },
          L("WALMART_ROLE_I_GOT_WRITTEN_UP_FOR"),
        ],
        [L("WALMART_ROLE_STAY_ALERT"), { w: 2 }, L("WALMART_ROLE_I_STAYED_ALERT_ON_CART")],
      ],
    },
    {
      i: "1f6cd-fe0f",
      p: "cust",
      t: L("WALMART_ROLE_FORGOTTEN_BAGS"),
      d: L("WALMART_ROLE_A_CUSTOMER_LEFT_A_FULL"),
      c: [
        [L("WALMART_ROLE_RUN_IT_TO_THEIR_CAR"), { w: 5, h: 3 }, L("WALMART_ROLE_I_RETURNED_FORGOTTEN_GROCERIES_TO")],
        [L("WALMART_ROLE_BRING_IT_TO_CUSTOMER_SERVICE"), { w: 3 }, L("WALMART_ROLE_I_TURNED_IN_FORGOTTEN_GROCERIES")],
      ],
    },
    {
      i: "1f4cb",
      t: L("WALMART_ROLE_CART_CORRAL_INSPECTION"),
      d: L("WALMART_ROLE_THE_DISTRICT_MANAGER_IS_INSPECTING"),
      c: [
        [L("WALMART_ROLE_MAKE_THEM_PERFECT"), { w: 8 }, L("WALMART_ROLE_MY_CART_CORRALS_IMPRESSED_THE")],
        [L("WALMART_ROLE_DO_THE_BARE_MINIMUM"), { w: -4 }, L("WALMART_ROLE_THE_DISTRICT_MANAGER_NOTICED_MESSY")],
      ],
    },
  ],
  Stocker: [
    {
      i: "1f4e6",
      t: L("WALMART_ROLE_TRUCK_DAY"),
      d: L("WALMART_ROLE_A_MASSIVE_TRUCK_JUST_ARRIVED"),
      c: [
        [L("WALMART_ROLE_UNLOAD_AT_FULL_SPEED"), { w: 8, he: -3 }, L("WALMART_ROLE_I_UNLOADED_A_MASSIVE_TRUCK")],
        [L("WORK_EVENTS_PACE_MYSELF"), { w: 2 }, L("WALMART_ROLE_I_UNLOADED_THE_TRUCK_AT")],
      ],
    },
    {
      i: "1fa9c",
      t: L("WALMART_ROLE_TOP_SHELF"),
      d: L("WALMART_ROLE_PRODUCT_NEEDS_TO_GO_ON"),
      c: [
        [
          L("WALMART_ROLE_CLIMB_THE_SHELVING"),
          { w: 4 },
          L("WALMART_ROLE_I_CLIMBED_THE_SHELVES_TO"),
          0.6,
          { he: -10, w: -6, hit: 1 },
          L("WALMART_ROLE_I_FELL_CLIMBING_THE_SHELVES"),
        ],
        [L("WALMART_ROLE_FIND_A_LADDER"), { w: 2 }, L("WALMART_ROLE_I_TRACKED_DOWN_A_LADDER")],
      ],
    },
    {
      i: "1f95a",
      t: L("WALMART_ROLE_EGG_AVALANCHE"),
      d: L("WALMART_ROLE_A_CASE_OF_EGGS_SLIPS"),
      c: [
        [
          L("WORK_EVENTS_TRY_TO_CATCH_IT"),
          { w: 2 },
          L("WALMART_ROLE_I_CAUGHT_A_FALLING_CASE"),
          0.4,
          { h: -4 },
          L("WALMART_ROLE_I_DROPPED_30_DOZEN_EGGS"),
        ],
        [L("WALMART_ROLE_LET_IT_FALL_AND_MOP"), { w: -3 }, L("WALMART_ROLE_A_CASE_OF_EGGS_SMASHED")],
      ],
    },
    {
      i: "1f4c5",
      t: L("WALMART_ROLE_EXPIRED_PRODUCTS"),
      d: L("WALMART_ROLE_YOU_FIND_A_SHELF_FULL"),
      c: [
        [L("WALMART_ROLE_PULL_AND_ROTATE_EVERYTHING"), { w: 6 }, L("WALMART_ROLE_I_PULLED_EXPIRED_PRODUCTS_AND")],
        [
          L("WALMART_ROLE_PUSH_THEM_TO_THE_BACK"),
          {},
          L("WALMART_ROLE_I_HID_EXPIRED_YOGURT_AT"),
          0.6,
          { w: -10 },
          L("WALMART_ROLE_A_CUSTOMER_COMPLAINED_ABOUT_EXPIRED"),
        ],
      ],
    },
    {
      i: "1f4cf",
      t: FL_I18N.L("WALMART_ROLE_PLANOGRAM"),
      d: L("WALMART_ROLE_THE_NEW_PLANOGRAM_SAYS_TO"),
      c: [
        [L("WALMART_ROLE_FOLLOW_IT_EXACTLY"), { w: 5, h: -2 }, L("WALMART_ROLE_I_RESET_THE_CEREAL_AISLE")],
        [
          L("WALMART_ROLE_EYEBALL_IT"),
          { h: 2 },
          L("WALMART_ROLE_I_EYEBALLED_THE_NEW_CEREAL"),
          0.5,
          { w: -5 },
          L("WALMART_ROLE_MY_MANAGER_MADE_ME_REDO"),
        ],
      ],
    },
    {
      i: "1f6bb",
      p: "cust",
      t: L("WALMART_ROLE_WHERE_IS_IT"),
      d: L("WALMART_ROLE_A_CUSTOMER_ASKS_WHERE_THE"),
      c: [
        [L("WALMART_ROLE_WALK_THEM_THERE"), { w: 4 }, L("WALMART_ROLE_I_WALKED_A_CUSTOMER_TO")],
        [L("WALMART_ROLE_POINT_VAGUELY"), { w: -1 }, L("WALMART_ROLE_I_POINTED_VAGUELY_TOWARD_THE")],
      ],
    },
    {
      i: "1f61b",
      t: L("WALMART_ROLE_TASTE_TEST"),
      d: L("WALMART_ROLE_A_PACKAGE_OF_COOKIES_IS"),
      c: [
        [
          L("WALMART_ROLE_EAT_ONE"),
          { h: 3 },
          L("WALMART_ROLE_I_ATE_A_COOKIE_FROM"),
          0.7,
          { w: -6 },
          L("WALMART_ROLE_I_GOT_CAUGHT_EATING_DAMAGED"),
        ],
        [L("WALMART_ROLE_MARK_IT_AS_DAMAGED"), { w: 3 }, L("WALMART_ROLE_I_MARKED_A_DAMAGED_PACKAGE")],
      ],
    },
    {
      i: "1f6aa",
      t: L("WALMART_ROLE_WALK_IN_FREEZER"),
      d: L("WALMART_ROLE_THE_WALK_IN_FREEZER_DOOR"),
      c: [
        [L("WALMART_ROLE_USE_THE_EMERGENCY_HANDLE"), { w: 1 }, L("WALMART_ROLE_I_GOT_STUCK_IN_THE")],
        [L("WALMART_ROLE_BANG_ON_THE_DOOR"), { he: -4 }, L("WALMART_ROLE_I_WAS_TRAPPED_IN_THE")],
      ],
    },
    {
      i: "1f3a7",
      p: "cw",
      t: L("WALMART_ROLE_STOCKING_BUDDY"),
      d: "{first} is stocking the same aisle and wants to race.",
      c: [
        [
          "Race {him}",
          { w: 5, r: 8 },
          "I beat {first} in a stocking race.",
          0.5,
          { r: 6 },
          "{first} beat me in a stocking race.",
        ],
        [L("WALMART_ROLE_WORK_AT_MY_OWN_PACE"), {}, L("WALMART_ROLE_I_DECLINED_A_STOCKING_RACE")],
      ],
    },
    {
      i: "1f6a7",
      t: L("WALMART_ROLE_OVERSTOCK_TOWER"),
      d: L("WALMART_ROLE_THE_OVERSTOCK_PILE_IN_THE"),
      c: [
        [L("WALMART_ROLE_RESTACK_IT_SAFELY"), { w: 6 }, L("WALMART_ROLE_I_FIXED_A_DANGEROUS_OVERSTOCK")],
        [
          L("WALMART_ROLE_WALK_PAST_QUICKLY"),
          {},
          L("WALMART_ROLE_I_WALKED_PAST_A_LEANING"),
          0.6,
          { he: -9, hit: 1 },
          L("WALMART_ROLE_THE_OVERSTOCK_PILE_COLLAPSED_ON"),
        ],
      ],
    },
    {
      i: "1f319",
      t: L("WALMART_ROLE_3_AM_SHIFT"),
      d: L("WALMART_ROLE_THE_OVERNIGHT_STOCKING_CREW_IS"),
      c: [
        [L("WALMART_ROLE_COVER_THE_OVERNIGHT"), { m: 180, he: -3, w: 6 }, L("WALMART_ROLE_I_COVERED_AN_OVERNIGHT_STOCKING")],
        [L("KID_EVENTS_SAY_NO_2"), {}, L("WALMART_ROLE_I_TURNED_DOWN_THE_OVERNIGHT")],
      ],
    },
    {
      i: "1f9c3",
      t: L("WALMART_ROLE_LEAKY_JUICE"),
      d: L("WALMART_ROLE_A_JUICE_BOX_PALLET_IS"),
      c: [
        [L("WALMART_ROLE_CLEAN_IT_ALL_UP"), { w: 4, h: -2 }, L("WALMART_ROLE_I_CLEANED_UP_A_STICKY")],
        [L("WALMART_ROLE_LEAVE_IT_FOR_THE_NEXT"), { w: -4 }, L("WALMART_ROLE_I_LEFT_A_JUICE_MESS")],
      ],
    },
    {
      i: "1f4f1",
      t: L("WALMART_ROLE_INVENTORY_APP"),
      d: L("WALMART_ROLE_THE_INVENTORY_APP_SAYS_THERE"),
      c: [
        [L("WALMART_ROLE_REPORT_THE_ERROR"), { w: 5, s: 1 }, L("WALMART_ROLE_I_REPORTED_A_MAJOR_INVENTORY")],
        [L("MILEV_GENERAL_IGNORE_IT"), {}, L("WALMART_ROLE_I_IGNORED_A_BROKEN_INVENTORY")],
      ],
    },
    {
      i: "1f9f8",
      t: L("WALMART_ROLE_TOY_AISLE_CHAOS"),
      d: L("WALMART_ROLE_KIDS_HAVE_DESTROYED_THE_TOY"),
      c: [
        [L("WALMART_ROLE_REBUILD_IT"), { w: 5 }, L("WALMART_ROLE_I_REBUILT_THE_DESTROYED_TOY")],
        [L("WALMART_ROLE_PLAY_WITH_A_TOY_FIRST"), { h: 4, w: -2 }, L("WALMART_ROLE_I_PLAYED_WITH_A_REMOTE")],
      ],
    },
    {
      i: "1f3c5",
      t: L("WALMART_ROLE_FASTEST_STOCKER"),
      d: L("WALMART_ROLE_YOUR_MANAGER_NOTICES_YOU_STOCKED"),
      c: [[L("WALMART_ROLE_ACCEPT_THE_PRAISE"), { w: 8, h: 5 }, L("WALMART_ROLE_I_WAS_RECOGNIZED_AS_THE")]],
    },
  ],
  "Sales Associate": [
    {
      i: "1f4fa",
      p: "cust",
      t: L("WALMART_ROLE_ELECTRONICS_QUESTION"),
      d: L("WALMART_ROLE_A_CUSTOMER_ASKS_YOU_TO"),
      c: [
        [L("WALMART_ROLE_EXPLAIN_HONESTLY"), { w: 4, s: 1 }, L("WALMART_ROLE_I_HELPED_A_CUSTOMER_PICK")],
        [
          L("WALMART_ROLE_PUSH_THE_EXPENSIVE_ONE"),
          { w: 6 },
          L("WALMART_ROLE_I_UPSOLD_A_CUSTOMER_TO"),
          0.6,
          { w: -4 },
          L("WALMART_ROLE_THE_CUSTOMER_RETURNED_THE_EXPENSIVE"),
        ],
      ],
    },
    {
      i: "1f455",
      t: L("WALMART_ROLE_FOLDING_STATION"),
      d: L("WALMART_ROLE_THE_CLOTHING_TABLES_LOOK_LIKE"),
      c: [
        [L("WALMART_ROLE_FOLD_EVERYTHING_PERFECTLY"), { w: 5, h: -2 }, L("WALMART_ROLE_I_REFOLDED_THE_ENTIRE_CLOTHING")],
        [L("WALMART_ROLE_FOLD_JUST_THE_FRONT"), { w: 1 }, L("WALMART_ROLE_I_FOLDED_THE_FRONT_OF")],
      ],
    },
    {
      i: "1f6d2",
      p: "cust",
      t: L("WALMART_ROLE_PRICE_MATCH"),
      d: L("WALMART_ROLE_A_CUSTOMER_WANTS_YOU_TO"),
      c: [
        [L("WALMART_ROLE_CHECK_THE_POLICY"), { w: 4 }, L("WALMART_ROLE_I_HANDLED_A_PRICE_MATCH")],
        [
          L("WALMART_ROLE_JUST_GIVE_THE_DISCOUNT"),
          { h: 2 },
          L("WALMART_ROLE_I_GAVE_A_CUSTOMER_A"),
          0.5,
          { w: -6 },
          L("WALMART_ROLE_I_GOT_IN_TROUBLE_FOR"),
        ],
      ],
    },
    {
      i: "1f4b0",
      t: L("WALMART_ROLE_CREDIT_CARD_SIGNUPS"),
      d: L("WALMART_ROLE_YOUR_MANAGER_WANTS_FIVE_STORE"),
      c: [
        [
          L("WALMART_ROLE_PITCH_EVERY_CUSTOMER"),
          { w: 6, h: -3 },
          L("WALMART_ROLE_I_HIT_MY_STORE_CARD"),
          0.5,
          { w: -2 },
          L("WALMART_ROLE_I_ONLY_GOT_ONE_CREDIT"),
        ],
        [L("WALMART_ROLE_SKIP_THE_PITCH"), { w: -3 }, L("WALMART_ROLE_I_SKIPPED_THE_CREDIT_CARD")],
      ],
    },
    {
      i: "1f3ae",
      p: "cust",
      t: L("WALMART_ROLE_GAME_CONSOLE_SHORTAGE"),
      d: L("WALMART_ROLE_A_PARENT_BEGS_YOU_TO"),
      c: [
        [L("WALMART_ROLE_CHECK_EVERY_STORE_NEARBY"), { w: 5, h: 4 }, L("WALMART_ROLE_I_FOUND_A_SOLD_OUT")],
        [L("WALMART_ROLE_SAY_IT_S_SOLD_OUT"), {}, L("WALMART_ROLE_I_TOLD_A_PARENT_THE")],
      ],
    },
    {
      i: "1f45f",
      p: "cust",
      t: L("WALMART_ROLE_SHOE_FITTING"),
      d: L("WALMART_ROLE_A_CUSTOMER_TRIES_ON_31"),
      c: [
        [L("WALMART_ROLE_STAY_PATIENT"), { w: 4, h: -2 }, L("WALMART_ROLE_I_HELPED_A_CUSTOMER_TRY")],
        [L("WORK_EVENTS_HIDE_IN_THE_STOCKROOM"), { w: -3 }, L("WALMART_ROLE_I_HID_FROM_A_SHOE")],
      ],
    },
    {
      i: "1f3a4",
      t: L("WALMART_ROLE_INTERCOM_DUTY"),
      d: L("WALMART_ROLE_YOU_RE_ASKED_TO_MAKE"),
      c: [
        [
          L("WALMART_ROLE_USE_A_RADIO_DJ_VOICE"),
          { h: 5 },
          L("WALMART_ROLE_I_MADE_THE_STORE_ANNOUNCEMENTS"),
          0.6,
          { w: -3 },
          L("WALMART_ROLE_MY_MANAGER_TOLD_ME_TO"),
        ],
        [L("WALMART_ROLE_READ_IT_NORMALLY"), { w: 2 }, L("WALMART_ROLE_I_READ_THE_STORE_ANNOUNCEMENTS")],
      ],
    },
    {
      i: "1f381",
      p: "cust",
      t: L("WALMART_ROLE_GIFT_WRAP"),
      d: L("WALMART_ROLE_A_CUSTOMER_ASKS_IF_YOU"),
      c: [
        [L("WALMART_ROLE_GIVE_IT_A_SHOT"), { h: 4, w: 3 }, L("WALMART_ROLE_I_GIFT_WRAPPED_AN_INFLATABLE")],
        [L("WALMART_ROLE_EXPLAIN_WE_DON_T_WRAP"), { w: 1 }, L("WALMART_ROLE_I_TOLD_A_CUSTOMER_WE")],
      ],
    },
    {
      i: "1f47b",
      t: L("WALMART_ROLE_HALLOWEEN_SECTION"),
      d: L("WALMART_ROLE_YOU_RE_SETTING_UP_THE"),
      c: [
        [L("FIGHT_EVENTS_SCREAM_BACK"), { h: 4 }, L("WALMART_ROLE_A_HALLOWEEN_DECORATION_SCARED_ME")],
        [L("WALMART_ROLE_STAY_CALM"), { w: 2 }, L("WALMART_ROLE_I_SET_UP_THE_HALLOWEEN")],
      ],
    },
    {
      i: "1f4f1",
      p: "cust",
      t: L("WALMART_ROLE_PHONE_UPGRADE"),
      d: L("WALMART_ROLE_A_CUSTOMER_NEEDS_HELP_SETTING"),
      c: [
        [L("WALMART_ROLE_WALK_THEM_THROUGH_IT"), { w: 5, s: 1 }, L("WALMART_ROLE_I_HELPED_A_CUSTOMER_SET")],
        [L("WALMART_ROLE_POINT_THEM_TO_THE_MANUAL"), { w: -1 }, L("WALMART_ROLE_I_POINTED_A_CUSTOMER_TO")],
      ],
    },
    {
      i: "1f6b2",
      p: "cust",
      t: L("WALMART_ROLE_BIKE_ASSEMBLY"),
      d: L("WALMART_ROLE_A_CUSTOMER_WANTS_THEIR_BIKE"),
      c: [
        [
          L("WALMART_ROLE_BUILD_IT_ON_THE_SPOT"),
          { w: 6, s: 2 },
          L("WALMART_ROLE_I_ASSEMBLED_A_BIKE_FOR"),
          0.7,
          { w: -4 },
          L("WALMART_ROLE_THE_BIKE_I_ASSEMBLED_FELL"),
        ],
        [L("WALMART_ROLE_SCHEDULE_IT_FOR_TOMORROW"), { w: 2 }, L("WALMART_ROLE_I_SCHEDULED_A_BIKE_ASSEMBLY")],
      ],
    },
    {
      i: "1f319",
      t: L("WALMART_ROLE_SALE_SIGNS"),
      d: L("WALMART_ROLE_HUNDREDS_OF_CLEARANCE_SIGNS_NEED"),
      c: [
        [L("WALMART_ROLE_STAY_LATE_AND_FINISH"), { w: 6, he: -2 }, L("WALMART_ROLE_I_STAYED_LATE_TO_PUT")],
        [L("WALMART_ROLE_FINISH_IN_THE_MORNING"), { w: -2 }, L("WALMART_ROLE_I_LEFT_THE_CLEARANCE_SIGNS")],
      ],
    },
    {
      i: "1f468-200d-1f467",
      p: "cust",
      t: L("WALMART_ROLE_BACK_TO_SCHOOL_RUSH"),
      d: L("WALMART_ROLE_PARENTS_ARE_FIGHTING_OVER_THE"),
      c: [
        [L("WALMART_ROLE_RESTOCK_FROM_THE_BACK"), { w: 6 }, L("WALMART_ROLE_I_SAVED_THE_DAY_WITH")],
        [L("WALMART_ROLE_LET_THEM_FIGHT"), { h: 3, w: -3 }, L("WALMART_ROLE_I_WATCHED_PARENTS_FIGHT_OVER")],
      ],
    },
    {
      i: "1f3b8",
      p: "cust",
      t: L("WALMART_ROLE_GUITAR_DEMO"),
      d: L("WALMART_ROLE_A_CUSTOMER_ASKS_IF_YOU_2"),
      c: [
        [
          L("WALMART_ROLE_PLAY_A_SONG"),
          { h: 6 },
          L("WALMART_ROLE_I_PLAYED_A_SONG_ON"),
          0.6,
          { w: -3 },
          L("WALMART_ROLE_MY_MANAGER_TOLD_ME_TO_2"),
        ],
        [FL_I18N.L("MILEV_GREENBERETS_DECLINE"), {}, L("WALMART_ROLE_I_DECLINED_TO_PLAY_THE")],
      ],
    },
    {
      i: "2b50",
      t: L("JOBS_MYSTERY_SHOPPER"),
      d: L("WALMART_ROLE_YOU_SUSPECT_THE_CUSTOMER_ASKING"),
      c: [
        [L("WALMART_ROLE_GIVE_FIVE_STAR_SERVICE"), { w: 9 }, L("WALMART_ROLE_I_ACED_A_CORPORATE_MYSTERY")],
        [L("WALMART_ROLE_TREAT_THEM_NORMALLY"), { w: 1 }, L("WALMART_ROLE_I_TREATED_A_MYSTERY_SHOPPER")],
      ],
    },
  ],
  "Online Grocery Picker": [
    {
      i: "1f34c",
      t: L("WALMART_ROLE_BRUISED_BANANAS"),
      d: L("WALMART_ROLE_THE_ONLY_BANANAS_LEFT_ARE"),
      c: [
        [L("WALMART_ROLE_SUBSTITUTE_WITH_ORGANIC"), { w: 5 }, L("WALMART_ROLE_I_SUBSTITUTED_BRUISED_BANANAS_WITH")],
        [L("WALMART_ROLE_SEND_THE_BRUISED_ONES"), { w: -5 }, L("WALMART_ROLE_A_CUSTOMER_COMPLAINED_ABOUT_THE")],
      ],
    },
    {
      i: "23f1-fe0f",
      t: L("WALMART_ROLE_PICK_RATE"),
      d: L("WALMART_ROLE_YOUR_HANDHELD_BEEPS_YOU_RE"),
      c: [
        [L("WALMART_ROLE_SPEED_WALK"), { w: 6, he: -1 }, L("WALMART_ROLE_I_SPED_UP_TO_HIT")],
        [L("MILEV_GENERAL_IGNORE_IT"), { w: -4 }, L("WALMART_ROLE_I_FELL_BEHIND_ON_MY")],
      ],
    },
    {
      i: "1f95a",
      t: L("WALMART_ROLE_EGG_CHECK"),
      d: L("WALMART_ROLE_YOU_OPEN_A_CARTON_TO"),
      c: [
        [L("WALMART_ROLE_SWAP_THE_CARTON"), { w: 4 }, L("WALMART_ROLE_I_CHECKED_THE_EGGS_AND")],
        [L("WALMART_ROLE_SEND_IT_ANYWAY"), { w: -6 }, L("WALMART_ROLE_A_CUSTOMER_GOT_CRACKED_EGGS")],
      ],
    },
    {
      i: "1f6d2",
      t: L("WALMART_ROLE_WOBBLY_CART"),
      d: L("WALMART_ROLE_YOUR_PICKING_CART_IS_OVERLOADED"),
      c: [
        [L("WALMART_ROLE_STOP_AND_REORGANIZE"), { w: 3 }, L("WALMART_ROLE_I_REORGANIZED_MY_OVERLOADED_CART")],
        [
          L("MILEV_GREENBERETS_PUSH_THROUGH"),
          { w: 2 },
          L("WALMART_ROLE_I_PUSHED_AN_OVERLOADED_CART"),
          0.6,
          { w: -6, h: -3 },
          L("WALMART_ROLE_MY_OVERLOADED_CART_TIPPED_OVER"),
        ],
      ],
    },
    {
      i: "1f9ca",
      t: L("WALMART_ROLE_FROZEN_FOOD_TIMING"),
      d: L("WALMART_ROLE_YOUR_ORDER_HAS_ICE_CREAM"),
      c: [
        [L("WALMART_ROLE_PICK_FROZEN_ITEMS_LAST"), { w: 5, s: 1 }, L("WALMART_ROLE_I_TIMED_FROZEN_ITEMS_PERFECTLY")],
        [L("WALMART_ROLE_GRAB_IT_NOW"), { w: -4 }, L("WALMART_ROLE_THE_ICE_CREAM_MELTED_BEFORE")],
      ],
    },
    {
      i: "1f697",
      p: "cust",
      t: L("WALMART_ROLE_CURBSIDE_PICKUP"),
      d: L("WALMART_ROLE_A_CUSTOMER_AT_CURBSIDE_SAYS"),
      c: [
        [L("WALMART_ROLE_RUN_BACK_AND_FIX_IT"), { w: 6 }, L("WALMART_ROLE_I_FIXED_A_CURBSIDE_ORDER")],
        [L("WALMART_ROLE_BLAME_THE_SYSTEM"), { w: -3 }, L("WALMART_ROLE_I_BLAMED_THE_SYSTEM_FOR")],
      ],
    },
    {
      i: "1f4b8",
      p: "cust",
      t: L("WALMART_ROLE_CURBSIDE_TIP"),
      d: L("WALMART_ROLE_A_CUSTOMER_HANDS_YOU_A_2"),
      c: [
        [L("MILEV_GENERAL_ACCEPT_IT"), { m: 10, h: 3 }, L("WALMART_ROLE_A_CURBSIDE_CUSTOMER_TIPPED_ME")],
        [L("WALMART_ROLE_POLITELY_DECLINE_POLICY"), { w: 3 }, L("WALMART_ROLE_I_POLITELY_DECLINED_A_TIP")],
      ],
    },
    {
      i: "1f345",
      t: L("WALMART_ROLE_SUBSTITUTION_PUZZLE"),
      d: L("WALMART_ROLE_THE_CUSTOMER_ORDERED_A_BRAND"),
      c: [
        [L("WALMART_ROLE_PICK_THE_CLOSEST_MATCH"), { w: 4 }, L("WALMART_ROLE_I_PICKED_A_GREAT_SUBSTITUTE")],
        [L("WALMART_ROLE_MARK_IT_UNAVAILABLE"), { w: 1 }, L("WALMART_ROLE_I_MARKED_AN_ITEM_AS")],
      ],
    },
    {
      i: "1f4e6",
      t: L("WALMART_ROLE_BAG_WEIGHT"),
      d: L("WALMART_ROLE_A_CUSTOMER_ORDERED_12_GALLONS"),
      c: [
        [L("WALMART_ROLE_LIFT_IT_ALL"), { w: 4, he: -3 }, L("WALMART_ROLE_I_HAULED_A_MASSIVE_GROCERY")],
        [L("WALMART_ROLE_USE_A_PALLET_JACK"), { w: 4 }, L("WALMART_ROLE_I_USED_A_PALLET_JACK")],
      ],
    },
    {
      i: "1f3c3",
      t: L("WALMART_ROLE_HOLIDAY_RUSH"),
      d: L("WALMART_ROLE_THANKSGIVING_WEEK_300_PICKUP_ORDERS"),
      c: [
        [L("WALMART_ROLE_WORK_THROUGH_BREAKS"), { w: 9, he: -4 }, L("WALMART_ROLE_I_PICKED_ORDERS_THROUGH_MY")],
        [L("WALMART_ROLE_TAKE_MY_BREAKS"), { w: 2 }, L("WALMART_ROLE_I_TOOK_MY_BREAKS_DURING")],
      ],
    },
    {
      i: "1f9c0",
      t: L("WALMART_ROLE_MYSTERY_CHEESE"),
      d: L("WALMART_ROLE_THE_CUSTOMER_WROTE_THE_GOOD"),
      c: [
        [
          L("WALMART_ROLE_PICK_THE_FANCY_BRIE"),
          { w: 3 },
          L("WALMART_ROLE_I_PICKED_FANCY_BRIE_FOR"),
          0.6,
          { w: -3 },
          L("WALMART_ROLE_THE_CUSTOMER_WANTED_CHEDDAR_NOT"),
        ],
        [
          L("WALMART_ROLE_PICK_PLAIN_CHEDDAR"),
          { w: 3 },
          L("WALMART_ROLE_I_PICKED_CHEDDAR_FOR_A"),
          0.6,
          { w: -3 },
          L("WALMART_ROLE_THE_CUSTOMER_WANTED_SOMETHING_FANCIER"),
        ],
      ],
    },
    {
      i: "1f4f1",
      t: L("WALMART_ROLE_SCANNER_DEAD"),
      d: L("WALMART_ROLE_YOUR_PICKING_SCANNER_DIES_WITH"),
      c: [
        [L("WALMART_ROLE_GRAB_A_SPARE"), { w: 3 }, L("WALMART_ROLE_I_SWAPPED_IN_A_SPARE")],
        [L("WALMART_ROLE_WRITE_ITEMS_DOWN_BY_HAND"), { w: 2, s: 1 }, L("WALMART_ROLE_I_FINISHED_PICKING_AN_ORDER")],
      ],
    },
    {
      i: "1f412",
      p: "cust",
      t: L("WALMART_ROLE_ODD_ORDER"),
      d: L("WALMART_ROLE_AN_ORDER_CONTAINS_30_JARS"),
      c: [
        [L("WALMART_ROLE_PICK_IT_NO_QUESTIONS"), { w: 4 }, L("WALMART_ROLE_I_PICKED_AN_EXTREMELY_WEIRD")],
        [L("WALMART_ROLE_CALL_TO_DOUBLE_CHECK"), { w: 3, s: 1 }, L("WALMART_ROLE_I_DOUBLE_CHECKED_A_WEIRD")],
      ],
    },
    {
      i: "1f9fa",
      t: L("WALMART_ROLE_FRAGILE_PACKING"),
      d: L("WALMART_ROLE_YOU_NEED_TO_BAG_GLASS"),
      c: [
        [L("WALMART_ROLE_PACK_CAREFULLY"), { w: 5, s: 1 }, L("WALMART_ROLE_I_PACKED_A_FRAGILE_ORDER")],
        [L("WALMART_ROLE_TOSS_IT_ALL_IN"), { w: -5 }, L("WALMART_ROLE_A_CUSTOMER_GOT_SQUISHED_BREAD")],
      ],
    },
    {
      i: "2b50",
      t: L("WALMART_ROLE_PERFECT_WEEK"),
      d: L("WALMART_ROLE_YOU_HAD_ZERO_MISSING_ITEMS"),
      c: [[FL_I18N.L("WALMART_ROLE_CELEBRATE"), { w: 8, h: 5 }, L("WALMART_ROLE_I_HAD_A_PERFECT_WEEK")]],
    },
  ],
  "Department Manager": [
    {
      i: "1f4c5",
      t: L("WALMART_ROLE_SCHEDULE_CHAOS"),
      d: L("WALMART_ROLE_THREE_ASSOCIATES_CALLED_OUT_SICK"),
      c: [
        [L("WALMART_ROLE_COVER_A_SHIFT_MYSELF"), { w: 6, he: -2 }, L("WALMART_ROLE_I_COVERED_A_SHIFT_WHEN")],
        [L("WALMART_ROLE_CALL_PEOPLE_IN_ON_THEIR"), { w: 3 }, L("WALMART_ROLE_I_CALLED_ASSOCIATES_IN_ON")],
      ],
    },
    {
      i: "1f4ca",
      t: L("WALMART_ROLE_SALES_GOALS"),
      d: L("WALMART_ROLE_YOUR_DEPARTMENT_IS_15_BEHIND"),
      c: [
        [
          L("WALMART_ROLE_PLAN_A_BIG_PROMOTION"),
          { w: 7, s: 2 },
          L("WALMART_ROLE_MY_DEPARTMENT_PROMOTION_BOOSTED_SALES"),
          0.6,
          { w: -3 },
          L("WALMART_ROLE_MY_DEPARTMENT_PROMOTION_FLOPPED"),
        ],
        [L("WALMART_ROLE_BLAME_THE_WEATHER"), { w: -3 }, L("WALMART_ROLE_I_BLAMED_THE_WEATHER_FOR")],
      ],
    },
    {
      i: "1f9d1",
      p: "cw",
      t: L("WALMART_ROLE_STRUGGLING_ASSOCIATE"),
      d: "{first} has been late five times this month.",
      c: [
        [L("WALMART_ROLE_TALK_PRIVATELY"), { r: 8, w: 3 }, "I had a supportive talk with {first} about being late."],
        ["Write {him} up", { w: 4, r: -12 }, "I wrote {first} up for being late."],
      ],
    },
    {
      i: "1f4e6",
      t: L("WALMART_ROLE_INVENTORY_AUDIT"),
      d: L("WALMART_ROLE_CORPORATE_IS_AUDITING_YOUR_DEPARTMENT"),
      c: [
        [L("WALMART_ROLE_PREP_ALL_NIGHT"), { w: 8, he: -3 }, L("WALMART_ROLE_MY_DEPARTMENT_PASSED_ITS_INVENTORY")],
        [
          L("MILEV_GREENBERETS_WING_IT"),
          {},
          L("WALMART_ROLE_I_WINGED_THE_INVENTORY_AUDIT"),
          0.5,
          { w: -10 },
          L("WALMART_ROLE_MY_DEPARTMENT_FAILED_ITS_INVENTORY"),
        ],
      ],
    },
    {
      i: "1f3c6",
      p: "cw",
      t: L("WALMART_ROLE_ASSOCIATE_AWARD"),
      d: L("WALMART_ROLE_YOU_GET_TO_NOMINATE_ONE"),
      c: [
        ["Nominate {first}", { r: 15, w: 3 }, "I nominated {first} for an associate award."],
        [L("WALMART_ROLE_NOMINATE_MYSELF_SOMEHOW"), { h: 2, w: -3 }, L("WALMART_ROLE_I_TRIED_TO_NOMINATE_MYSELF")],
      ],
    },
    {
      i: "1f4f2",
      t: L("WALMART_ROLE_DAY_OFF_CALL"),
      d: L("WALMART_ROLE_THE_STORE_CALLS_YOU_ON"),
      c: [
        [L("WALMART_ROLE_GO_IN"), { w: 5, h: -4 }, L("WALMART_ROLE_I_WENT_TO_WORK_ON")],
        [L("WALMART_ROLE_LET_IT_RING"), { h: 2, w: -2 }, L("WALMART_ROLE_I_IGNORED_A_WORK_CALL")],
      ],
    },
    {
      i: "1f4b5",
      t: L("MILEV_GREENBERETS_BUDGET_CUTS"),
      d: L("WALMART_ROLE_YOU_RE_TOLD_TO_CUT"),
      c: [
        [L("WALMART_ROLE_CUT_MY_OWN_HOURS_FIRST"), { w: 3, h: 2 }, L("WALMART_ROLE_I_CUT_MY_OWN_HOURS")],
        [L("WALMART_ROLE_CUT_THE_NEWEST_HIRES"), { w: 5 }, L("WALMART_ROLE_I_CUT_HOURS_FOR_THE")],
      ],
    },
    {
      i: "1f5e3-fe0f",
      p: "cw",
      t: L("WALMART_ROLE_TEAM_CONFLICT"),
      d: "{first} and another associate are refusing to work together.",
      c: [
        [L("WALMART_ROLE_MEDIATE_A_TALK"), { w: 6, s: 1 }, L("WALMART_ROLE_I_MEDIATED_A_CONFLICT_BETWEEN")],
        [L("WALMART_ROLE_SEPARATE_THEM"), { w: 3 }, L("WALMART_ROLE_I_SPLIT_UP_TWO_FEUDING")],
      ],
    },
    {
      i: "1f4cb",
      t: L("WALMART_ROLE_NEW_POLICY"),
      d: L("WALMART_ROLE_CORPORATE_SENDS_A_CONFUSING_40"),
      c: [
        [L("WALMART_ROLE_READ_EVERY_PAGE"), { s: 3, w: 4 }, L("WALMART_ROLE_I_READ_A_40_PAGE")],
        [L("WALMART_ROLE_SKIM_THE_SUMMARY"), { w: 1 }, L("WALMART_ROLE_I_SKIMMED_A_CORPORATE_POLICY")],
      ],
    },
    {
      i: "1f4bc",
      t: L("WALMART_ROLE_HIRING_INTERVIEW"),
      d: L("WALMART_ROLE_YOU_RE_INTERVIEWING_CANDIDATES_FOR"),
      c: [
        [L("WALMART_ROLE_HIRE_THE_EXPERIENCED_ONE"), { w: 5 }, L("WALMART_ROLE_I_HIRED_AN_EXPERIENCED_ASSOCIATE")],
        [L("WALMART_ROLE_HIRE_THE_ENTHUSIASTIC_ONE"), { w: 3, h: 3 }, L("WALMART_ROLE_I_HIRED_AN_ENTHUSIASTIC_NEW")],
      ],
    },
    {
      i: "1f9fe",
      p: "cust",
      t: L("WALMART_ROLE_ESCALATED_COMPLAINT"),
      d: L("WALMART_ROLE_A_FURIOUS_CUSTOMER_DEMANDS_TO"),
      c: [
        [L("WALMART_ROLE_LISTEN_AND_RESOLVE_IT"), { w: 6 }, L("WALMART_ROLE_I_CALMED_AN_ANGRY_CUSTOMER")],
        [L("WALMART_ROLE_OFFER_A_GIFT_CARD"), { w: 3 }, L("WALMART_ROLE_I_GAVE_AN_ANGRY_CUSTOMER")],
      ],
    },
    {
      i: "1f4c8",
      t: L("WALMART_ROLE_RECORD_MONTH"),
      d: L("WALMART_ROLE_YOUR_DEPARTMENT_JUST_HAD_ITS"),
      c: [
        [
          L("WALMART_ROLE_THROW_THE_TEAM_A_PIZZA"),
          { m: -60, w: 6, h: 5 },
          L("WALMART_ROLE_I_THREW_MY_TEAM_A"),
        ],
        [L("WALMART_ROLE_TAKE_THE_CREDIT"), { w: 4, h: 2 }, L("WALMART_ROLE_I_TOOK_CREDIT_FOR_MY")],
      ],
    },
    {
      i: "1f6a8",
      t: L("WALMART_ROLE_SAFETY_VIOLATION"),
      d: L("WALMART_ROLE_YOU_SPOT_AN_ASSOCIATE_USING"),
      c: [
        [L("WALMART_ROLE_STOP_IT_IMMEDIATELY"), { w: 5 }, L("WALMART_ROLE_I_STOPPED_AN_UNSAFE_LADDER")],
        [
          L("WALMART_ROLE_MENTION_IT_LATER"),
          {},
          L("WALMART_ROLE_I_IGNORED_AN_UNSAFE_LADDER"),
          0.6,
          { w: -8 },
          L("WALMART_ROLE_AN_ASSOCIATE_FELL_OFF_A"),
        ],
      ],
    },
    {
      i: "1f393",
      t: L("WALMART_ROLE_LEADERSHIP_COURSE"),
      d: L("WALMART_ROLE_THE_COMPANY_OFFERS_YOU_A"),
      c: [
        [FL_I18N.L("WALMART_ROLE_ENROLL"), { s: 4, w: 6 }, L("WALMART_ROLE_I_COMPLETED_A_LEADERSHIP_COURSE")],
        [L("MILEV_GENERAL_SKIP_IT"), {}, L("WALMART_ROLE_I_SKIPPED_THE_LEADERSHIP_COURSE")],
      ],
    },
    {
      i: "1f31f",
      t: L("WALMART_ROLE_STORE_MANAGER_VISIT"),
      d: L("WALMART_ROLE_THE_STORE_MANAGER_IS_WALKING"),
      c: [
        [L("WALMART_ROLE_SHOW_OFF_IMPROVEMENTS"), { w: 8 }, L("WALMART_ROLE_I_IMPRESSED_THE_STORE_MANAGER")],
        [L("WALMART_ROLE_POINT_OUT_PROBLEMS"), { w: 3, s: 1 }, L("WALMART_ROLE_I_HONESTLY_POINTED_OUT_PROBLEMS")],
      ],
    },
  ],
  "Store Manager": [
    {
      i: "1f454",
      t: L("WALMART_ROLE_DISTRICT_VISIT"),
      d: L("WALMART_ROLE_THE_DISTRICT_MANAGER_IS_VISITING"),
      c: [
        [
          L("WALMART_ROLE_RALLY_THE_WHOLE_TEAM"),
          { w: 8 },
          L("WALMART_ROLE_MY_STORE_WOWED_THE_DISTRICT"),
          0.7,
          { w: -4 },
          L("WALMART_ROLE_THE_DISTRICT_MANAGER_FOUND_A"),
        ],
        [L("WALMART_ROLE_ACT_LIKE_IT_S_A"), { w: 2 }, L("WALMART_ROLE_I_KEPT_THINGS_NORMAL_FOR")],
      ],
    },
    {
      i: "1f4ca",
      t: L("WALMART_ROLE_QUARTERLY_RESULTS"),
      d: L("WALMART_ROLE_YOUR_STORE_MISSED_ITS_QUARTERLY"),
      c: [
        [L("WALMART_ROLE_PRESENT_A_RECOVERY_PLAN"), { w: 6, s: 2 }, L("WALMART_ROLE_I_PRESENTED_A_RECOVERY_PLAN")],
        [L("WALMART_ROLE_BLAME_THE_ECONOMY"), { w: -4 }, L("WALMART_ROLE_I_BLAMED_THE_ECONOMY_FOR")],
      ],
    },
    {
      i: "1f4f0",
      t: L("NAME_FAMILY_LOCAL_NEWS"),
      d: L("WALMART_ROLE_A_LOCAL_NEWS_CREW_WANTS"),
      c: [
        [L("WALMART_ROLE_GIVE_A_GREAT_INTERVIEW"), { h: 5, w: 6 }, L("WALMART_ROLE_I_WAS_INTERVIEWED_ON_THE")],
        [FL_I18N.L("MILEV_GREENBERETS_DECLINE"), {}, L("WALMART_ROLE_I_DECLINED_A_LOCAL_NEWS")],
      ],
    },
    {
      i: "1f3d7-fe0f",
      t: FL_I18N.L("WALMART_ROLE_REMODEL"),
      d: L("WALMART_ROLE_CORPORATE_APPROVED_A_FULL_REMODEL"),
      c: [
        [L("WALMART_ROLE_OVERSEE_EVERY_DETAIL"), { w: 8, he: -2 }, L("WALMART_ROLE_I_OVERSAW_A_FULL_STORE")],
        [L("WALMART_ROLE_DELEGATE_IT_ALL"), { w: 3 }, L("WALMART_ROLE_I_DELEGATED_MY_STORE_REMODEL")],
      ],
    },
    {
      i: "1f4b8",
      t: L("WALMART_ROLE_SHRINK_PROBLEM"),
      d: L("WALMART_ROLE_THEFT_LOSSES_AT_YOUR_STORE"),
      c: [
        [L("WALMART_ROLE_HIRE_MORE_SECURITY"), { w: 5 }, L("WALMART_ROLE_I_CRACKED_DOWN_ON_THEFT")],
        [L("WALMART_ROLE_LOCK_UP_MORE_PRODUCTS"), { w: 3, h: -2 }, L("WALMART_ROLE_I_LOCKED_UP_PRODUCTS_TO")],
      ],
    },
    {
      i: "1f46a",
      t: L("PARENT_EVENTS_COMMUNITY_EVENT"),
      d: L("WALMART_ROLE_YOU_CAN_HOST_A_BACK"),
      c: [
        [L("WALMART_ROLE_HOST_IT"), { h: 6, w: 5 }, L("WALMART_ROLE_MY_STORE_HOSTED_A_BACK")],
        [L("WALMART_ROLE_SKIP_IT_THIS_YEAR"), {}, L("WALMART_ROLE_I_SKIPPED_THE_COMMUNITY_SUPPLY")],
      ],
    },
    {
      i: "1f4bc",
      p: "cw",
      t: L("WALMART_ROLE_PROMOTION_DECISION"),
      d: "You must promote either {first} or another strong associate to department manager.",
      c: [
        ["Promote {first}", { r: 15, w: 3 }, "I promoted {first} to department manager."],
        [L("WALMART_ROLE_PROMOTE_THE_OTHER_ONE"), { r: -10, w: 3 }, "I passed over {first} for a promotion."],
      ],
    },
    {
      i: "1f4c5",
      t: L("WALMART_ROLE_HOLIDAY_STAFFING"),
      d: L("WALMART_ROLE_YOU_NEED_40_SEASONAL_WORKERS"),
      c: [
        [L("WALMART_ROLE_RUN_A_HIRING_EVENT"), { w: 6 }, L("WALMART_ROLE_I_RAN_A_SEASONAL_HIRING")],
        [L("WALMART_ROLE_MAKE_THE_CURRENT_STAFF_WORK"), { w: 2, h: -3 }, L("WALMART_ROLE_I_MADE_MY_STAFF_COVER")],
      ],
    },
    {
      i: "1f6a8",
      t: L("WALMART_ROLE_POWER_OUTAGE"),
      d: L("WALMART_ROLE_A_STORM_KNOCKS_OUT_POWER"),
      c: [
        [L("WALMART_ROLE_KEEP_CUSTOMERS_CALM_AND_SAFE"), { w: 7 }, L("WALMART_ROLE_I_HANDLED_A_STORM_POWER")],
        [L("WALMART_ROLE_CLOSE_EARLY"), { w: 2 }, L("WALMART_ROLE_I_CLOSED_MY_STORE_EARLY")],
      ],
    },
    {
      i: "1f4b0",
      t: L("WALMART_ROLE_STORE_BONUS"),
      d: L("WALMART_ROLE_YOUR_STORE_HIT_EVERY_TARGET"),
      c: [[L("WALMART_ROLE_COLLECT_THE_BONUS"), { m: 5e3, h: 6 }, L("WALMART_ROLE_I_EARNED_A_5_000")]],
    },
    {
      i: "1f4f1",
      t: L("WALMART_ROLE_VIRAL_VIDEO"),
      d: L("WALMART_ROLE_A_VIDEO_OF_A_CHAOTIC"),
      c: [
        [L("WALMART_ROLE_ISSUE_A_PUBLIC_STATEMENT"), { w: 4 }, L("WALMART_ROLE_I_HANDLED_A_VIRAL_VIDEO")],
        [L("MILEV_GENERAL_IGNORE_IT"), { w: -4 }, L("WALMART_ROLE_A_VIRAL_VIDEO_FROM_MY")],
      ],
    },
    {
      i: "1f9fe",
      t: L("WALMART_ROLE_CORPORATE_AUDIT"),
      d: L("WALMART_ROLE_CORPORATE_AUDITORS_ARRIVE_UNANNOUNCED"),
      c: [
        [
          L("WALMART_ROLE_WELCOME_THEM_IN"),
          { w: 6 },
          L("WALMART_ROLE_MY_STORE_PASSED_A_SURPRISE"),
          0.7,
          { w: -8 },
          L("WALMART_ROLE_MY_STORE_FAILED_A_SURPRISE"),
        ],
        [
          L("WALMART_ROLE_STALL_THEM"),
          {},
          L("WALMART_ROLE_I_TRIED_TO_STALL_CORPORATE"),
          0.4,
          { fire: 1 },
          L("WALMART_ROLE_CORPORATE_CAUGHT_ME_STALLING_AN"),
        ],
      ],
    },
    {
      i: "270a",
      t: L("WALMART_ROLE_UNION_PETITION"),
      d: L("WALMART_ROLE_ASSOCIATES_DELIVERED_A_PETITION_ASKING"),
      c: [
        [L("WALMART_ROLE_MEET_WITH_THEM"), { w: 3, h: 3 }, L("WALMART_ROLE_I_MET_WITH_ASSOCIATES_ABOUT")],
        [L("WALMART_ROLE_REPORT_IT_TO_CORPORATE"), { w: 4, h: -3 }, L("WALMART_ROLE_I_FORWARDED_THE_PETITION_TO")],
      ],
    },
    {
      i: "1f3c6",
      t: L("WALMART_ROLE_STORE_OF_THE_YEAR"),
      d: L("WALMART_ROLE_YOUR_STORE_WAS_NOMINATED_FOR"),
      c: [
        [
          L("WALMART_ROLE_PUSH_FOR_THE_WIN"),
          { w: 8, h: 5 },
          L("WALMART_ROLE_MY_STORE_WON_STORE_OF"),
          0.5,
          { h: -2 },
          L("WALMART_ROLE_MY_STORE_CAME_IN_SECOND"),
        ],
        [L("MILEV_GENERAL_STAY_HUMBLE"), { w: 3 }, L("WALMART_ROLE_I_STAYED_HUMBLE_ABOUT_OUR")],
      ],
    },
    {
      i: "1f4bc",
      t: L("WALMART_ROLE_POACHING_OFFER"),
      d: L("WALMART_ROLE_A_RIVAL_RETAILER_OFFERS_YOU"),
      c: [
        [L("WALMART_ROLE_STAY_LOYAL"), { w: 5 }, L("WALMART_ROLE_I_TURNED_DOWN_A_JOB")],
        [
          L("WALMART_ROLE_USE_IT_TO_NEGOTIATE_A"),
          { m: 3e3, w: -2 },
          L("WALMART_ROLE_I_NEGOTIATED_A_RAISE_USING"),
          0.6,
          { w: -6 },
          L("WALMART_ROLE_MY_BOSSES_DIDN_T_LIKE"),
        ],
      ],
    },
  ],
};
