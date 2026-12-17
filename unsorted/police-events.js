/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
(() => {
  Object.assign(CHARGES, {
    "disturbing the peace": [1, 1],
    "reckless driving": [1, 2],
    "public intoxication": [1, 1],
    theft: [1, 3],
    "resisting arrest": [1, 2],
    "unpaid fines": [1, 1],
  });
  const e = (e, o, t, a, i) => () => {
      if (chance(e))
        return say(a), notice(L("POLICE_EVENTS_COPS_CALLED"), `${t}<br><br>${FL_I18N.L("POLICE_EVENTS_THE_POLICE_ARE_ON_THEIR")}`, () => arrest(o), !0);
      say(i[0]), notice(i[1], i[2], null, !0);
    },
    o = (e, o, t, a) => () => {
      a && fx(a, ""), say(e), notice(o, t, null, !0);
    },
    t = [
      {
        min: 16,
        icon: "emoji/1f50a.png",
        title: L("POLICE_EVENTS_NOISE_COMPLAINT"),
        lead: `${FL_I18N.L("POLICE_EVENTS_YOUR_NEIGHBOR_IS_BANGING_ON")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        choices: [
          [
            L("MILEV_RAIDERS_TURN_IT_DOWN"),
            o(
              L("POLICE_EVENTS_I_TURNED_MY_MUSIC_DOWN"),
              L("POLICE_EVENTS_PEACE_AND_QUIET"),
              L("POLICE_EVENTS_YOU_TURNED_THE_MUSIC_DOWN"),
            ),
          ],
          [
            L("POLICE_EVENTS_TELL_THEM_TO_GET_LOST"),
            e(
              0.45,
              L("POLICE_EVENTS_DISTURBING_THE_PEACE"),
              L("POLICE_EVENTS_YOUR_NEIGHBOR_CALLED_THE_POLICE"),
              L("POLICE_EVENTS_I_TOLD_MY_NEIGHBOR_TO"),
              [
                L("POLICE_EVENTS_I_TOLD_MY_NEIGHBOR_TO_2"),
                L("POLICE_EVENTS_GET_LOST"),
                L("POLICE_EVENTS_YOU_SLAMMED_THE_DOOR_IN"),
              ],
            ),
          ],
          [
            L("POLICE_EVENTS_CRANK_IT_UP_LOUDER"),
            e(
              0.65,
              L("POLICE_EVENTS_DISTURBING_THE_PEACE"),
              L("POLICE_EVENTS_YOUR_NEIGHBOR_CALLED_THE_POLICE"),
              L("POLICE_EVENTS_I_CRANKED_MY_MUSIC_UP"),
              [
                L("POLICE_EVENTS_I_CRANKED_MY_MUSIC_UP_2"),
                L("POLICE_EVENTS_PARTY_ON"),
                L("POLICE_EVENTS_YOU_CRANKED_THE_VOLUME_TO"),
              ],
            ),
          ],
        ],
      },
      {
        min: 16,
        icon: "emoji/1f697.png",
        title: L("FIGHT_EVENTS_ROAD_RAGE"),
        lead: `${FL_I18N.L("POLICE_EVENTS_ANOTHER_DRIVER_CUT_YOU_OFF")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        choices: [
          [
            L("MILEV_GENERAL_LET_IT_GO"),
            o(
              L("POLICE_EVENTS_SOMEONE_CUT_ME_OFF_IN"),
              L("POLICE_EVENTS_ZEN_MASTER"),
              L("POLICE_EVENTS_YOU_TOOK_A_DEEP_BREATH"),
              { Happiness: 1 },
            ),
          ],
          [
            L("POLICE_EVENTS_TAILGATE_THEM"),
            e(
              0.35,
              L("POLICE_EVENTS_RECKLESS_DRIVING"),
              L("POLICE_EVENTS_A_WITNESS_REPORTED_YOUR_LICENSE"),
              L("POLICE_EVENTS_I_TAILGATED_A_DRIVER_WHO"),
              [
                L("POLICE_EVENTS_I_TAILGATED_A_DRIVER_WHO_2"),
                L("ACCOUNT_MARKET_BACK_OFF"),
                L("POLICE_EVENTS_YOU_RODE_THEIR_BUMPER_FOR"),
              ],
            ),
          ],
          [
            L("POLICE_EVENTS_GET_OUT_AND_CONFRONT_THEM"),
            e(
              0.6,
              "assault",
              L("POLICE_EVENTS_THE_CONFRONTATION_GOT_PHYSICAL_AND"),
              L("POLICE_EVENTS_I_GOT_OUT_OF_MY"),
              [
                L("POLICE_EVENTS_I_GOT_OUT_OF_MY_2"),
                L("POLICE_EVENTS_WORDS_WERE_EXCHANGED"),
                L("POLICE_EVENTS_YOU_YELLED_AT_EACH_OTHER"),
              ],
            ),
          ],
        ],
      },
      {
        min: 10,
        icon: "emoji/1f6cd-fe0f.png",
        title: L("POLICE_EVENTS_STORE_SECURITY"),
        lead: `${FL_I18N.L("POLICE_EVENTS_A_STORE_SECURITY_GUARD_STOPS")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        choices: [
          [
            L("POLICE_EVENTS_SHOW_THEM_YOUR_RECEIPT"),
            o(
              L("POLICE_EVENTS_A_STORE_GUARD_ACCUSED_ME"),
              L("ACCOUNT_SECURITY_ALL_GOOD"),
              L("POLICE_EVENTS_YOU_SHOWED_YOUR_RECEIPT_AND"),
            ),
          ],
          [
            L("POLICE_EVENTS_ARGUE_WITH_THE_GUARD"),
            e(
              0.25,
              "shoplifting",
              L("POLICE_EVENTS_THE_GUARD_DIDN_T_LIKE"),
              L("POLICE_EVENTS_I_ARGUED_WITH_A_STORE"),
              [
                L("POLICE_EVENTS_I_ARGUED_WITH_A_STORE_2"),
                L("POLICE_EVENTS_WALKED_OUT"),
                L("POLICE_EVENTS_YOU_ARGUED_UNTIL_THE_MANAGER"),
              ],
            ),
          ],
          [
            L("WARD_MAKE_A_RUN_FOR_IT"),
            e(
              0.7,
              "shoplifting",
              L("POLICE_EVENTS_RUNNING_MADE_YOU_LOOK_GUILTY"),
              L("POLICE_EVENTS_I_RAN_FROM_A_STORE"),
              [
                L("POLICE_EVENTS_I_RAN_FROM_A_STORE_2"),
                L("MARKET_HORSES_GOT_AWAY"),
                L("POLICE_EVENTS_YOU_SPRINTED_OUT_OF_THE"),
              ],
            ),
          ],
        ],
      },
      {
        min: 18,
        icon: "emoji/1f37a.png",
        title: L("MILEV_GREENBERETS_BAR_FIGHT"),
        lead: `${FL_I18N.L("POLICE_EVENTS_A_DRUNK_GUY_AT_THE")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        choices: [
          [
            L("MILEV_GREENBERETS_WALK_AWAY"),
            o(
              L("POLICE_EVENTS_A_DRUNK_GUY_AT_A"),
              L("POLICE_EVENTS_BIGGER_PERSON"),
              L("POLICE_EVENTS_YOU_WALKED_AWAY_AND_FINISHED"),
            ),
          ],
          [
            L("POLICE_EVENTS_SHOVE_HIM_BACK"),
            e(
              0.45,
              "assault",
              L("POLICE_EVENTS_THE_BARTENDER_CALLED_THE_POLICE"),
              L("POLICE_EVENTS_I_GOT_INTO_A_SHOVING"),
              [
                L("POLICE_EVENTS_I_SHOVED_A_DRUNK_GUY"),
                FL_I18N.L("SCHOOL_EVENTS_SHOVED"),
                L("POLICE_EVENTS_YOU_SHOVED_HIM_BACK_HIS"),
              ],
            ),
          ],
          [
            L("POLICE_EVENTS_THROW_A_PUNCH"),
            e(
              0.75,
              "assault",
              L("POLICE_EVENTS_YOU_KNOCKED_HIM_OUT_COLD"),
              L("POLICE_EVENTS_I_PUNCHED_A_GUY_AT"),
              [
                L("POLICE_EVENTS_I_PUNCHED_A_GUY_AT_2"),
                L("POLICE_EVENTS_SLIPPED_AWAY"),
                L("POLICE_EVENTS_YOU_DECKED_HIM_AND_SLIPPED"),
              ],
            ),
          ],
        ],
      },
      {
        min: 18,
        icon: "emoji/1f3ab.png",
        title: L("POLICE_EVENTS_UNPAID_TICKETS"),
        lead: `${FL_I18N.L("POLICE_EVENTS_YOU_HAVE_A_PILE_OF")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        fine: !0,
        choices: [
          [L("POLICE_EVENTS_PAY_THEM_OFF"), null],
          [
            L("MILEV_GENERAL_IGNORE_IT"),
            e(
              0.4,
              L("POLICE_EVENTS_UNPAID_FINES"),
              L("POLICE_EVENTS_A_WARRANT_WENT_OUT_FOR"),
              L("POLICE_EVENTS_I_IGNORED_MY_UNPAID_PARKING"),
              [
                L("POLICE_EVENTS_I_IGNORED_MY_UNPAID_PARKING_2"),
                L("POLICE_EVENTS_OUT_OF_SIGHT"),
                L("POLICE_EVENTS_YOU_TOSSED_THE_NOTICE_IN"),
              ],
            ),
          ],
        ],
      },
      {
        min: 16,
        icon: "emoji/1f575-fe0f.png",
        title: L("POLICE_EVENTS_MISTAKEN_IDENTITY"),
        lead: `${FL_I18N.L("POLICE_EVENTS_THE_POLICE_STOP_YOU_ON")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        choices: [
          [
            FL_I18N.L("DEATH_AND_COOPERATE"),
            e(
              0.12,
              "theft",
              L("POLICE_EVENTS_THE_VICTIM_POINTED_AT_YOU"),
              L("POLICE_EVENTS_THE_POLICE_STOPPED_ME_BECAUSE"),
              [
                L("POLICE_EVENTS_THE_POLICE_STOPPED_ME_BUT"),
                FL_I18N.L("MINING_AND_CLEARED"),
                L("POLICE_EVENTS_THE_OFFICERS_CHECKED_YOUR_ID"),
              ],
            ),
          ],
          [
            FL_I18N.L("SCHOOL_EVENTS_RUN"),
            e(
              0.75,
              L("POLICE_EVENTS_RESISTING_ARREST"),
              L("POLICE_EVENTS_THE_OFFICERS_CHASED_YOU_DOWN"),
              L("POLICE_EVENTS_I_RAN_FROM_THE_POLICE"),
              [L("POLICE_EVENTS_I_RAN_FROM_THE_POLICE_2"), L("MARKET_HORSES_GOT_AWAY"), L("POLICE_EVENTS_YOU_DUCKED_INTO_AN_ALLEY")],
            ),
          ],
        ],
      },
      {
        min: 12,
        icon: "emoji/1f3da-fe0f.png",
        title: L("POLICE_EVENTS_ABANDONED_BUILDING"),
        lead: `${FL_I18N.L("POLICE_EVENTS_YOU_FIND_AN_ABANDONED_BUILDING")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        choices: [
          [L("MILEV_GREENBERETS_KEEP_WALKING"), o(L("POLICE_EVENTS_I_WALKED_PAST_AN_ABANDONED"), L("LIFE_AND_MOVING_ON"), L("POLICE_EVENTS_YOU_KEPT_WALKING"))],
          [
            L("POLICE_EVENTS_EXPLORE_INSIDE"),
            e(
              0.4,
              "trespassing",
              L("POLICE_EVENTS_A_SECURITY_GUARD_SPOTTED_YOU"),
              L("POLICE_EVENTS_I_SNUCK_INTO_AN_ABANDONED"),
              [
                L("POLICE_EVENTS_I_EXPLORED_AN_ABANDONED_BUILDING"),
                L("POLICE_EVENTS_URBAN_EXPLORER"),
                L("POLICE_EVENTS_YOU_EXPLORED_THE_BUILDING_AND"),
              ],
            ),
          ],
        ],
      },
      {
        min: 18,
        icon: "emoji/1f943.png",
        title: L("SPEND_EVENTS_NIGHT_OUT"),
        lead: `${FL_I18N.L("POLICE_EVENTS_YOU_HAD_WAY_TOO_MUCH")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        choices: [
          [
            L("POLICE_EVENTS_CALL_A_CAB"),
            o(
              L("POLICE_EVENTS_I_TOOK_A_CAB_HOME"),
              L("POLICE_EVENTS_SAFE_RIDE"),
              L("POLICE_EVENTS_YOU_TOOK_A_CAB_HOME"),
            ),
          ],
          [
            L("POLICE_EVENTS_WALK_HOME_SINGING"),
            e(
              0.35,
              L("POLICE_EVENTS_PUBLIC_INTOXICATION"),
              L("POLICE_EVENTS_A_NEIGHBOR_CALLED_THE_POLICE"),
              L("POLICE_EVENTS_I_WALKED_HOME_DRUNK_SINGING"),
              [L("POLICE_EVENTS_I_WALKED_HOME_DRUNK_SINGING_2"), FL_I18N.L("POLICE_EVENTS_ENCORE"), L("POLICE_EVENTS_YOU_SERENADED_THE_WHOLE_STREET")],
            ),
          ],
          [
            L("POLICE_EVENTS_CLIMB_A_STATUE"),
            e(
              0.7,
              L("POLICE_EVENTS_PUBLIC_INTOXICATION"),
              L("POLICE_EVENTS_A_CROWD_GATHERED_AND_SOMEONE"),
              L("POLICE_EVENTS_I_CLIMBED_A_STATUE_WHILE"),
              [
                L("POLICE_EVENTS_I_CLIMBED_A_STATUE_WHILE"),
                L("POLICE_EVENTS_KING_OF_THE_HILL"),
                L("POLICE_EVENTS_YOU_CLIMBED_THE_STATUE_AND"),
              ],
            ),
          ],
        ],
      },
      {
        min: 16,
        icon: "emoji/1f333.png",
        title: L("POLICE_EVENTS_NEIGHBOR_DISPUTE"),
        lead: `${FL_I18N.L("POLICE_EVENTS_YOUR_NEIGHBOR_S_TREE_KEEPS")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        choices: [
          [
            L("POLICE_EVENTS_TALK_IT_OUT"),
            o(
              L("POLICE_EVENTS_I_TALKED_TO_MY_NEIGHBOR"),
              FL_I18N.L("CHURCH_DIPLOMACY"),
              L("POLICE_EVENTS_YOU_TALKED_IT_OUT_AND"),
            ),
          ],
          [
            L("POLICE_EVENTS_CUT_IT_DOWN_YOURSELF"),
            e(
              0.5,
              "vandalism",
              L("POLICE_EVENTS_YOUR_NEIGHBOR_CALLED_THE_POLICE_2"),
              L("POLICE_EVENTS_I_CUT_DOWN_MY_NEIGHBOR"),
              [
                L("POLICE_EVENTS_I_CUT_DOWN_MY_NEIGHBOR"),
                FL_I18N.L("TIMBER_METALS_TIMBER_2"),
                L("POLICE_EVENTS_YOU_CUT_IT_DOWN_YOUR"),
              ],
            ),
          ],
          [
            L("MAFIA_KEY_THEIR_CAR"),
            e(
              0.6,
              "vandalism",
              L("POLICE_EVENTS_THEIR_DOORBELL_CAMERA_CAUGHT_YOU"),
              L("POLICE_EVENTS_I_KEYED_MY_NEIGHBOR_S"),
              [L("POLICE_EVENTS_I_KEYED_MY_NEIGHBOR_S"), FL_I18N.L("POLICE_EVENTS_PETTY"), L("POLICE_EVENTS_YOU_LEFT_A_LONG_SCRATCH")],
            ),
          ],
        ],
      },
      {
        min: 10,
        icon: "emoji/1f45b.png",
        title: L("COWORKER_EVENTS_LOST_WALLET"),
        lead: `${FL_I18N.L("POLICE_EVENTS_YOU_FIND_A_WALLET_STUFFED")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        wallet: !0,
        choices: [
          [
            L("SALON_SURGERY_RETURN_IT"),
            o(
              L("POLICE_EVENTS_I_RETURNED_A_LOST_WALLET"),
              L("SPIRITS_AND_GOOD_SAMARITAN"),
              L("POLICE_EVENTS_YOU_RETURNED_THE_WALLET_THE"),
              { Happiness: 3 },
            ),
          ],
          [L("SALON_SURGERY_KEEP_THE_CASH"), null],
        ],
      },
    ];
  function a() {
    const o = t.filter((e) => state.age >= e.min);
    if (!o.length) return;
    const a = any(o),
      i = a.choices.map(([e, o]) => [e, o || null]);
    if (a.fine) {
      const e = Math.round(localPrice(rint(150, 900)));
      i[0] = [
        L("POLICE_EVENTS_PAY_THEM_OFF_2", { USD: usd(e) }),
        () => {
          if (state.money < e) return notice(L("HOUSING_CARS_FLAT_BROKE"), L("POLICE_EVENTS_YOU_CAN_T_AFFORD_TO"), null, !0);
          (state.money -= e),
            renderStats(),
            say(L("POLICE_EVENTS_I_PAID_OFF_IN_PARKING", { USD: usd(e) })),
            notice(L("POLICE_EVENTS_PAID_UP"), L("POLICE_EVENTS_YOU_PAID_IN_PARKING_TICKETS", { USD: usd(e) }), null, !0);
        },
      ];
    }
    if (a.wallet) {
      const o = Math.round(localPrice(rint(40, 600)));
      i[1] = [
        L("SALON_SURGERY_KEEP_THE_CASH"),
        () => {
          (state.money += o),
            renderStats(),
            e(
              0.25,
              "theft",
              L("POLICE_EVENTS_THE_OWNER_TRACKED_YOU_DOWN"),
              L("POLICE_EVENTS_I_KEPT_FROM_A_WALLET", { USD: usd(o) }),
              [L("POLICE_EVENTS_I_KEPT_FROM_A_WALLET", { USD: usd(o) }), L("SPIRITS_AND_FINDERS_KEEPERS"), L("POLICE_EVENTS_YOU_POCKETED", { USD: usd(o) })],
            )();
        },
      ];
    }
    jCard({ tag: FL_I18N.L("ACCOUNT_SECURITY_POLICE"), iconSrc: a.icon, title: a.title, lead: a.lead, surprise: !0, choices: i });
  }
  ageBtnEl.addEventListener("click", () => {
    state.dead || state.prison || state.age < 10 || (chance(0.07) && queueRoll(a));
  }),
    (window.POLICE_EVENTS = { run: a, EVENTS: t });
})();
