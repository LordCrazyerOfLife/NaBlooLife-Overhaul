// Logging timber (woodcutting, the hardware store, logs and buyers), precious metals and gold laws,
// era themes, the Activities menu, emigrating, movies, identity, lawsuits, the lottery, adoption and
// underground fight betting.
//
// HOW IT FITS IN: a plain <script> loaded with the other core files. Top-level names may be used by
// other files, so they are not renamed. Player text is kept exactly as written (translations).
//
// CONTENTS
//  1. LOGGING TIMBER (line 23)
//  2. PRECIOUS METALS (line 565)
//  3. ERA THEMES (line 967)
//  4. THE ACTIVITIES MENU (line 1274)
//  5. EMIGRATING (line 1514)
//  6. MOVIES (line 1730)
//  7. IDENTITY (line 1872)
//  8. UNDERGROUND FIGHTER LOOKS (line 2077)
//  9. LAWSUITS (line 2094)
//  10. LOTTERY (line 2244)
//  11. ADOPTION (line 2325)
//  12. FIGHT BETTING (line 2456)

// =================================================================================================
// 1. LOGGING TIMBER
// =================================================================================================
function openTimber() {
  woodSt();
  const axe = bestAxe();
  const tripsLeft = woodTripsLeft();
  const logs = state.logs || [];
  sTitle.textContent = FL_I18N.L("TIMBER_METALS_WOODCUTTING");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openActivities;
  sList.innerHTML = `${`<div class="sec">${FL_I18N.L("TIMBER_METALS_YOUR_TOOLS")}</div>` +
    (axe
      ? `<div class="row"><img src="${axe.ico}" alt=""><div class="t"><b>${axe.name}</b><span>${axe.desc}</span></div></div>`
      : `<div class="row dis"><img src="timber/axe-felling.png" alt=""><div class="t"><b>${FL_I18N.L("TIMBER_METALS_NO_AXE")}</b><span>${FL_I18N.L("TIMBER_METALS_YOU_CAN_T_FELL_A")}</span></div></div>`) +
    WOOD_TOOLS.filter((tool) => !tool.axe && hasWT(tool.id))
      .map(
        (tool) =>
          `<div class="row"><img src="${tool.ico}" alt=""><div class="t"><b>${tool.name}</b><span>${tool.desc}</span></div></div>`,
      )
      .join("")}<div class="row" data-w="shop"><img src="timber/barrel.png" alt=""><div class="t"><b>${FL_I18N.L("TIMBER_METALS_HARDWARE_STORE_2")}</b><span>${FL_I18N.L("TIMBER_METALS_AXES_SAWS_MAULS_ROPE_AND")}</span></div>${CHEV}</div><div class="sec">${FL_I18N.L("TIMBER_METALS_GO_CUTTING_YOU_CAN_HAUL", { L: tripsLeft > 0 ? L("MINING_AND_TRIP_LEFT_THIS_YEAR", { TRIPS_LEFT: tripsLeft, VALUE: tripsLeft === 1 ? "" : "s" }) : L("ERA_ACTIVITIES_NO_TRIPS_LEFT_THIS_YEAR"), TO_LOCALE_STRING: haulCap().toLocaleString() })}</div>${WOODS()
    .map(
      (wood) =>
        `<div class="row" data-wood="${wood.k}"><img src="${TREES[wood.mix[0][0]].img}" alt=""><div class="t"><b>${wood.name}${wood.far ? " <em>(far)</em>" : ""}</b><span>${[...new Set(wood.mix.map(([treeId]) => TREES[treeId].name))].join(", ")}</span></div>${DOTS}</div>`,
    )
    .join(
      "",
    )}${logs.length ? `<div class="sec">${FL_I18N.L("TIMBER_METALS_YOUR_TIMBER")}</div><div class="row" data-w="assets"><img src="timber/pile.png" alt=""><div class="t"><b>${FL_I18N.L("TIMBER_METALS_LOAD_IN_YOUR_ASSETS", { LENGTH: logs.length, VALUE: logs.length === 1 ? "" : "s" })}</b><span>${FL_I18N.L("TIMBER_METALS_SELL_TO_THE_SAWMILL_FURNITURE")}</span></div>${CHEV}</div>` : ""}`;
  sList.scrollTop = 0;
  sList.querySelectorAll("[data-w]").forEach(
    (row) =>
      (row.onclick = () => {
        play("choice");
        if (row.dataset.w === "shop") {
          openWoodShop();
        } else {
          openAssets();
        }
      }),
  );
  sList.querySelectorAll("[data-wood]").forEach(
    (row) =>
      (row.onclick = () => {
        play("choice");
        goWoods(WOODS().find((wood) => wood.k === row.dataset.wood));
      }),
  );
  screen.classList.add("open");
}
function openWoodShop() {
  sTitle.textContent = L("TIMBER_METALS_HARDWARE_STORE");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openTimber;
  sList.innerHTML = WOOD_TOOLS.map(
    (tool) =>
      `<div class="row${hasWT(tool.id) ? " dis" : ""}" data-wt="${tool.id}"><img src="${tool.ico}" alt=""><div class="t"><b>${tool.name}${hasWT(tool.id) ? " <em>(owned)</em>" : ""}</b><span>${hasWT(tool.id) ? tool.desc : `${usd(woodCash(tool.price))} · ${tool.desc}`}</span></div>${hasWT(tool.id) ? "" : DOTS}</div>`,
  ).join("");
  sList.scrollTop = 0;
  sList.querySelectorAll("[data-wt]").forEach(
    (row) =>
      (row.onclick = () => {
        const tool = WOOD_TOOLS.find((item) => item.id === row.dataset.wt);
        if (hasWT(tool.id)) {
          return;
        }
        play("choice");
        const cash = woodCash(tool.price);
        jCard({
          tag: L("TIMBER_METALS_HARDWARE_STORE_2"),
          iconSrc: tool.ico,
          title: tool.name,
          close: true,
          lead: `${tool.desc}.`,
          rows: [
            [FL_I18N.L("HOUSING_CARS_PRICE"), usd(cash)],
            ...(tool.power
              ? [
                  [
                    L("TIMBER_METALS_CHOPPING_POWER"),
                    [FL_I18N.L("MINING_AND_BASIC"), FL_I18N.L("WEB_AND_GOOD"), FL_I18N.L("ERA_ACTIVITIES_EXCELLENT")][WOOD_TOOLS.filter((axe) => axe.axe).indexOf(tool)],
                  ],
                ]
              : []),
            [L("SETUP_AND_BANK_BALANCE"), usd(state.money)],
          ],
          choices: [
            [
              L("MILEV_GREENBERETS_BUY_IT"),
              () => {
                if (state.age < 12) {
                  return notice(L("JOBS_AND_TOO_YOUNG_2"), L("TIMBER_METALS_THE_STOREKEEPER_WON_T_SELL"), null, true);
                }
                if (state.money < cash) {
                  return notice(L("MY_JOB_NOT_ENOUGH_MONEY"), L("RELATIONSHIPS_AND_THAT_COSTS", { USD: usd(cash) }), null, true);
                }
                state.money = cents(state.money - cash);
                woodSt().tools.push(tool.id);
                renderStats();
                play("coins");
                say(FL_I18N.L("TIMBER_METALS_I_BOUGHT", { VALUE: /^[AEIOU]/.test(tool.name) ? "an" : "a", TO_LOWER_CASE: tool.name.toLowerCase() }));
                notice(
                  FL_I18N.L("MARKET_HORSES_BOUGHT"),
                  L("MINING_AND_YOU_BOUGHT_FOR", { VALUE: /^[AEIOU]/.test(tool.name) ? "an" : "a", NAME: tool.name, USD: usd(cash) }),
                  openWoodShop,
                  true,
                );
                return;
              },
            ],
          ],
        });
      }),
  );
  screen.classList.add("open");
}
function goWoods(wood) {
  const woodStat = woodSt();
  const axe = bestAxe();
  if (state.age < 12) {
    return notice(L("JOBS_AND_TOO_YOUNG_2"), L("TIMBER_METALS_YOU_ARE_TOO_YOUNG_TO"), null, true);
  }
  if (!axe) {
    return notice(L("TIMBER_METALS_NO_AXE"), L("TIMBER_METALS_YOU_NEED_AN_AXE_TO"), null, true);
  }
  if (woodTripsLeft() <= 0) {
    return notice(
      L("MINING_AND_NO_MORE_TRIPS"),
      L("TIMBER_METALS_YOU_HAVE_CUT_ALL_THE"),
      null,
      true,
    );
  }
  if (wood.far && !hasHorse("ride")) {
    return notice(
      L("ERA_ACTIVITIES_TOO_FAR_TO_WALK"),
      L("MINING_AND_IS_DAYS_AWAY_YOU_NEED", { NAME: wood.name }),
      null,
      true,
    );
  }
  woodStat.trip.n++;
  if (wood.far) {
    play("gallop");
  }
  const run = {
    F: wood,
    stamina: 45 + Math.round(state.stats.Health / 2),
    haul: [],
    bf: 0,
  };
  const cap = haulCap();
  const haulText = () =>
    run.haul.length
      ? run.haul
          .map((log) =>
            log.kind === "firewood"
              ? L("TIMBER_METALS_CORD_OF_FIREWOOD", { CORDS: log.cords, VALUE: log.cords === 1 ? "" : "s" })
              : L("TIMBER_METALS_BOARD_FEET_OF", { TO_LOCALE_STRING: log.bf.toLocaleString(), TO_LOWER_CASE: TREES[log.sp].name.toLowerCase() }),
          )
          .join(", ")
      : "nothing";
  const note = (text) => {
    evWrap.classList.remove("open");
    (state.logs ||= []).push(...run.haul);
    woodStat.skill = Math.min(100, woodStat.skill + 2 + run.haul.length);
    say(
      run.haul.length
        ? L("TIMBER_METALS_I_CAME_HOME_FROM_THE", { TO_LOWER_CASE: wood.name.toLowerCase(), HAUL_TEXT: haulText() })
        : L("TIMBER_METALS_I_CAME_HOME_FROM_THE_2", { TO_LOWER_CASE: wood.name.toLowerCase() }),
    );
    renderStats();
    notice(
      wood.name,
      `${text ? text + "<br><br>" : ""}${run.haul.length ? L("TIMBER_METALS_YOU_HAULED_HOME_IT_S", { HAUL_TEXT: haulText() }) : L("TIMBER_METALS_YOU_CAME_HOME_WITH_NOTHING")}`,
      openTimber,
      true,
    );
  };
  const takeHit = (lo, hi, reason) => {
    state.stats.Health = clamp(state.stats.Health - rint(lo, hi));
    renderStats();
    hurt();
    return (
      state.stats.Health <= 0 &&
      (evWrap.classList.remove("open"), (run.haul = []), setTimeout(() => die(reason), 400), true)
    );
  };
  const finish = (text) => {
    if (state.dead) {
      return;
    }
    if (run.stamina <= 0) {
      return note(L("TIMBER_METALS_YOUR_ARMS_ARE_SPENT_YOU"));
    }
    const treeKey = eraRoll(wood.mix.map(([treeId, weight]) => [weight, treeId]))[1];
    const tree = TREES[treeKey];
    const dia = rint(...tree.dia);
    const len = Math.round(tree.len * (0.75 + Math.random() * 0.4));
    const feet = boardFeet(dia, len);
    const log = {
      sp: treeKey,
      dia: dia,
      len: len,
      bf: feet,
      hp: Math.round(dia * dia * tree.hard * 0.04),
    };
    const price = woodCash(treeKey === "dead" ? (feet * 2.5) / 500 : (tree.price * feet) / 1000);
    jCard({
      tag: wood.name,
      iconSrc: tree.img,
      title: tree.name,
      lead: `<img class="mine-scene" src="${tree.img}" alt="">${text ? text + " " : ""}You find ${/^[AEIOU]/.test(tree.name) ? "an" : "a"} ${tree.name.toLowerCase()}, ${dia} inches across and about ${len + rint(15, 30)} feet tall.`,
      rows: [
        [FL_I18N.L("TIMBER_METALS_TIMBER"), treeKey === "dead" ? L("TIMBER_METALS_FIREWOOD_ONLY") : L("TIMBER_METALS_ABOUT_BOARD_FEET", { TO_LOCALE_STRING: feet.toLocaleString() })],
        [FL_I18N.L("TIMBER_METALS_WORTH"), `about ${usd(price)}`],
        [L("TIMBER_METALS_YOUR_STRENGTH"), L("TIMBER_METALS_SWINGS_LEFT", { MAX: Math.max(0, run.stamina) })],
        [FL_I18N.L("TIMBER_METALS_HAULED"), L("TIMBER_METALS_OF_BOARD_FEET", { TO_LOCALE_STRING: run.bf.toLocaleString(), TO_LOCALE_STRING_2: cap.toLocaleString() })],
      ],
      choices: [
        [L("TIMBER_METALS_FELL_THIS_TREE"), () => addLog(log)],
        [
          L("TIMBER_METALS_LOOK_FOR_ANOTHER_TREE"),
          () => {
            run.stamina -= 3;
            finish(L("TIMBER_METALS_YOU_MOVE_ON_THROUGH_THE"));
          },
        ],
        [L("TIMBER_METALS_HEAD_HOME"), () => note("")],
      ],
    });
  };
  const addLog = (log) => {
    const tree = TREES[log.sp];
    const hp = log.hp;
    const strike = (text) =>
      jCard({
        tag: FL_I18N.L("TIMBER_METALS_FELLING"),
        iconSrc: tree.img,
        title: tree.name,
        lead: `<img class="mine-scene" src="${tree.img}" alt="">${text || L("TIMBER_METALS_CHIPS_FLY_AS_YOU_WORK", { DIA: log.dia })}`,
        bars: [
          [L("TIMBER_METALS_CUT_THROUGH"), Math.round((1 - Math.max(0, log.hp) / hp) * 100), "#c0632b"],
          [FL_I18N.L("TIMBER_METALS_STRENGTH"), Math.max(0, Math.min(100, run.stamina)), "#4caf50"],
        ],
        choices: [
          [L("TIMBER_METALS_SWING_YOUR_AXE"), () => swing(false)],
          ...(hasWT("saw") ? [[L("TIMBER_METALS_SAW_WITH_THE_CROSSCUT"), () => swing(true)]] : []),
          [L("TIMBER_METALS_GIVE_UP_ON_THIS_TREE"), () => finish(L("TIMBER_METALS_YOU_LEAVE_THE_HALF_CUT")), "gray"],
        ],
      });
    const swing = (saw) => {
      if (run.stamina <= 0) {
        return note(L("TIMBER_METALS_YOU_WERE_TOO_WORN_OUT"));
      }
      play(saw ? "sawStroke" : "axeChop");
      run.stamina -= saw ? 3 : 1;
      if (!saw && chance(0.006)) {
        if (takeHit(6, 18, L("TIMBER_METALS_AN_AXE_ACCIDENT_IN_THE"))) {
          return;
        }
        return strike(L("TIMBER_METALS_YOUR_AXE_GLANCES_OFF_A"));
      }
      if (chance(0.003)) {
        if (takeHit(8, 24, L("TIMBER_METALS_A_FALLING_BRANCH_IN_THE"))) {
          return;
        }
        return strike(L("TIMBER_METALS_A_DEAD_BRANCH_BREAKS_LOOSE"));
      }
      log.hp -= (saw ? 4.5 : bestAxe().power) * (0.8 + Math.random() * 0.6) * (1 + woodStat.skill / 200);
      if (log.hp > 0) {
        return strike(
          pickR([
            FL_I18N.L("TIMBER_METALS_THUNK"),
            FL_I18N.L("TIMBER_METALS_CHOP"),
            FL_I18N.L("TIMBER_METALS_WHACK"),
            L("TIMBER_METALS_THE_BLADE_BITES_DEEP"),
            L("TIMBER_METALS_WOOD_CHIPS_FLY"),
            L("TIMBER_METALS_THE_TRUNK_SHUDDERS"),
          ]) + (log.hp < hp * 0.25 ? FL_I18N.L("TIMBER_METALS_IT_S_STARTING_TO_CREAK") : ""),
        );
      }
      evWrap.classList.remove("open");
      play("treeFall");
      const twist = chance(hasWT("rope") ? 0.02 : 0.07);
      setTimeout(() => {
        if (twist) {
          const big = log.dia >= 30;
          if (takeHit(big ? 25 : 10, big ? 70 : 30, L("TIMBER_METALS_BEING_CRUSHED_BY_A_FALLING"))) {
            return;
          }
          woodStat.skill = Math.min(100, woodStat.skill + 1);
        }
        cutUp(
          log,
          twist
            ? L("TIMBER_METALS_THE_TRUNK_TWISTED_AS_IT")
            : pickR([
                L("TIMBER_METALS_TIMBER_THE_TREE_CRASHES_TO"),
                L("TIMBER_METALS_WITH_A_LONG_GROAN_THE"),
                L("TIMBER_METALS_TIMBER_THE_TREE_COMES_DOWN"),
              ]),
        );
      }, 900);
    };
    strike();
  };
  const cutUp = (log, text) => {
    const tree = TREES[log.sp];
    const room = cap - run.bf;
    const bfPerCord = 500 / (hasWT("maul") ? 1.3 : 1);
    const stump =
      log.sp === "spruce"
        ? "stump-snow"
        : /maple|aspen/.test(log.sp)
          ? "stump-autumn"
          : log.sp === "dead"
            ? pickR(["stump-broken", "stump-hollow"])
            : pickR(["stump1", "stump2", "stump-moss", "stump-shroom"]);
    const choices = [];
    if (log.sp !== "dead") {
      choices.push([
        room >= log.bf
          ? L("TIMBER_METALS_DRAG_THE_LOGS_OUT_BOARD", { TO_LOCALE_STRING: log.bf.toLocaleString() })
          : room > 50
            ? L("TIMBER_METALS_DRAG_OUT_WHAT_YOU_CAN", { TO_LOCALE_STRING: room.toLocaleString() })
            : L("TIMBER_METALS_TOO_MUCH_TO_HAUL_ALREADY"),
        () => {
          if (room <= 50) {
            return cutUp(
              log,
              FL_I18N.L("TIMBER_METALS_YOU_CAN_T_HAUL_ANY_2") +
                (hasHorse()
                  ? hasWT("cart")
                    ? ""
                    : L("TIMBER_METALS_A_LOG_CART_WOULD_HELP")
                  : L("TIMBER_METALS_A_HORSE_WOULD_LET_YOU")),
            );
          }
          const take = Math.min(log.bf, room);
          run.haul.push({
            kind: "log",
            sp: log.sp,
            bf: take,
            dia: log.dia,
            at: state.birthYear + state.age,
            hewn: false,
          });
          run.bf += take;
          finish(L("TIMBER_METALS_YOU_DRAG_BOARD_FEET_OF", { TO_LOCALE_STRING: take.toLocaleString(), TO_LOWER_CASE: tree.name.toLowerCase() }));
        },
      ]);
    }
    if (hasWT("bucksaw")) {
      choices.push([
        L("TIMBER_METALS_CUT_IT_INTO_FIREWOOD"),
        () => {
          if (run.stamina < 4) {
            return cutUp(log, L("TIMBER_METALS_YOU_ARE_TOO_TIRED_TO"));
          }
          run.stamina -= Math.min(12, 3 + Math.round(log.bf / 400));
          play("sawStroke");
          const cords = Math.max(0.25, Math.round((Math.min(log.bf, room) / bfPerCord) * 4) / 4);
          if (room < 50) {
            return cutUp(log, L("TIMBER_METALS_YOU_CAN_T_HAUL_ANY"));
          }
          run.haul.push({
            kind: "firewood",
            sp: log.sp,
            cords: cords,
            at: state.birthYear + state.age,
          });
          run.bf += Math.round(cords * bfPerCord);
          finish(L("TIMBER_METALS_YOU_SAW_AND_SPLIT_IT", { CORDS: cords, VALUE: cords === 1 ? "" : "s" }));
        },
      ]);
    } else if (log.sp === "dead") {
      choices.push([
        L("TIMBER_METALS_BREAK_IT_UP_FOR_FIREWOOD"),
        () => {
          const cordsCut = Math.max(0.25, Math.round((Math.min(log.bf, room) / 500 / 2) * 4) / 4);
          run.stamina -= 5;
          run.haul.push({
            kind: "firewood",
            sp: log.sp,
            cords: cordsCut,
            at: state.birthYear + state.age,
          });
          run.bf += cordsCut * 500;
          finish(
            L("TIMBER_METALS_WITHOUT_A_SAW_YOU_COULD", { CORDS_CUT: cordsCut, VALUE: cordsCut === 1 ? "" : "s" }),
          );
        },
      ]);
    }
    choices.push([L("TIMBER_METALS_LEAVE_IT_AND_MOVE_ON"), () => finish(L("TIMBER_METALS_YOU_LEAVE_THE_FALLEN_TREE")), "gray"]);
    jCard({
      tag: FL_I18N.L("TIMBER_METALS_TIMBER_2"),
      iconSrc: `timber/${stump}.png`,
      title: FL_I18N.L("TIMBER_METALS_DOWN", { NAME: tree.name }),
      lead: `<img class="mine-scene" src="timber/${stump}.png" alt="">${text}`,
      rows: [
        [
          FL_I18N.L("TIMBER_METALS_TIMBER"),
          log.sp === "dead" ? L("TIMBER_METALS_ROTTEN_WOOD_FIREWOOD_ONLY") : L("TIMBER_METALS_BOARD_FEET", { TO_LOCALE_STRING: log.bf.toLocaleString() }),
        ],
        [L("TIMBER_METALS_ROOM_TO_HAUL"), L("TIMBER_METALS_BOARD_FEET", { TO_LOCALE_STRING: Math.max(0, room).toLocaleString() })],
      ],
      choices: choices,
    });
  };
  finish(
    wood.far
      ? L("TIMBER_METALS_YOU_RIDE_INTO_THE", { NAME: wood.name })
      : L("TIMBER_METALS_YOU_HEAD_INTO_THE_WITH", { TO_LOWER_CASE: wood.name.toLowerCase(), TO_LOWER_CASE_2: axe.name.toLowerCase() }),
  );
}
function logRows() {
  const logs = state.logs || [];
  const woodState = state.wood;
  const owned = woodState ? WOOD_TOOLS.filter((tool) => woodState.tools.includes(tool.id)) : [];
  if (logs.length || owned.length) {
    return `<div class="sec">Timber${logs.length ? ` · about ${usd(cents(logs.reduce((sum, log) => sum + Math.max(...LOG_BUYERS(log).map(([, buyer]) => buyerPay(log, buyer))), 0)))}` : ""}</div>${owned.map((tool) => `<div class="row"><img src="${tool.ico}" alt=""><div class="t"><b>${tool.name}</b><span>${tool.desc}</span></div></div>`).join("")}${logs
      .map((log, index) => {
        const tree = TREES[log.sp];
        const age = state.birthYear + state.age - log.at;
        return `<div class="row" data-log="${index}"><img src="${log.kind === "firewood" ? "timber/firewood.png" : log.hewn ? "timber/planks.png" : tree.log}" alt=""><div class="t"><b>${log.kind === "firewood" ? `${FL_I18N.L("TIMBER_METALS_FIREWOOD")} <em>(${log.cords} cord${log.cords === 1 ? "" : "s"})</em>` : `${FL_I18N.L("TIMBER_METALS_LOGS", { VALUE: log.hewn ? FL_I18N.L("TIMBER_METALS_HEWN") : "", NAME: tree.name })} <em>${FL_I18N.L("TIMBER_METALS_BD_FT", { TO_LOCALE_STRING: log.bf.toLocaleString() })}</em>`}</b><span>${FL_I18N.L("TIMBER_METALS_WORTH_UP_TO", { VALUE: age >= 2 && log.kind !== "firewood" ? `<span style="color:#c62828">${FL_I18N.L("TIMBER_METALS_STARTING_TO_ROT")}</span> · ` : "", USD: usd(Math.max(...LOG_BUYERS(log).map(([, buyer]) => buyerPay(log, buyer)))) })}</span></div>${DOTS}</div>`;
      })
      .join("")}`;
  } else {
    return "";
  }
}
function logCard(index) {
  const log = (state.logs || [])[index];
  if (!log) {
    return;
  }
  const tree = TREES[log.sp];
  const refresh = () => {
    renderStats();
    openAssets();
  };
  const desc =
    log.kind === "firewood"
      ? L("TIMBER_METALS_CORD_OF_FIREWOOD", { CORDS: log.cords, VALUE: log.cords === 1 ? "" : "s" })
      : L("TIMBER_METALS_BOARD_FEET_OF_2", { TO_LOCALE_STRING: log.bf.toLocaleString(), VALUE: log.hewn ? "hewn " : "", TO_LOWER_CASE: tree.name.toLowerCase() });
  const options = LOG_BUYERS(log).map(([buyerName, buyer]) => {
    const pay = buyerPay(log, buyer);
    return [
      L("TIMBER_METALS_SELL_TO_THE", { TO_LOWER_CASE: buyerName.toLowerCase(), USD: usd(pay) }),
      () => {
        state.logs.splice(index, 1);
        state.money = cents(state.money + pay);
        play("coins");
        if (/Shipyard|Furniture|Wagon/.test(buyerName)) {
          state.respect = clamp((state.respect ?? 40) + 1);
        }
        say(L("TIMBER_METALS_I_SOLD_TO_THE_FOR", { DESC: desc, TO_LOWER_CASE: buyerName.toLowerCase(), USD: usd(pay) }));
        refresh();
      },
    ];
  });
  if (log.kind === "log" && !log.hewn && hasWT("broad")) {
    options.unshift([
      L("TIMBER_METALS_HEW_IT_INTO_SQUARE_TIMBER"),
      () => {
        log.hewn = true;
        play("axeChop");
        state.stats.Health = clamp(state.stats.Health - 2);
        say(L("TIMBER_METALS_I_HEWED_INTO_SQUARE_TIMBER", { DESC: desc }));
        logCard(index);
      },
    ]);
  }
  if (log.kind === "firewood") {
    options.push([
      L("TIMBER_METALS_BURN_IT_TO_KEEP_WARM"),
      () => {
        state.logs.splice(index, 1);
        state.stats.Health = clamp(state.stats.Health + 3);
        state.stats.Happiness = clamp(state.stats.Happiness + 3);
        say(L("TIMBER_METALS_I_BURNED_TO_KEEP_MY", { DESC: desc }));
        refresh();
      },
    ]);
  }
  options.push([
    L("ERA_ACTIVITIES_THROW_IT_AWAY"),
    () => {
      state.logs.splice(index, 1);
      say(L("TIMBER_METALS_I_GOT_RID_OF", { DESC: desc }));
      refresh();
    },
    "gray",
  ]);
  jCard({
    tag: FL_I18N.L("TIMBER_METALS_TIMBER"),
    iconSrc: log.kind === "firewood" ? "timber/firewood.png" : tree.log,
    title: log.kind === "firewood" ? FL_I18N.L("TIMBER_METALS_FIREWOOD") : FL_I18N.L("TIMBER_METALS_LOGS_2", { NAME: tree.name }),
    close: true,
    lead:
      log.kind === "firewood"
        ? L("TIMBER_METALS_SEASONED_FIREWOOD_KEEPS_FOR_YEARS")
        : L("TIMBER_METALS_SELL_YOUR_LOGS_BEFORE_THEY"),
    rows: [
      [FL_I18N.L("RELATIONSHIPS_AND_AMOUNT"), log.kind === "firewood" ? FL_I18N.L("TIMBER_METALS_CORDS", { CORDS: log.cords }) : L("TIMBER_METALS_BOARD_FEET", { TO_LOCALE_STRING: log.bf.toLocaleString() })],
      ...(log.dia ? [[FL_I18N.L("TIMBER_METALS_TRUNK"), L("TIMBER_METALS_INCHES_ACROSS", { DIA: log.dia })]] : []),
      [FL_I18N.L("TIMBER_METALS_CUT"), log.at],
    ],
    choices: options,
  });
}
document.getElementById("ageBtn").addEventListener("click", () => {
  if (state.dead || !(state.logs || []).length) {
    return;
  }
  const age = state.birthYear + state.age;
  let count = 0;
  state.logs = state.logs.filter((log) => {
    const years = age - log.at;
    if (log.kind === "firewood" ? years > 6 : years > 3) {
      count++;
      return false;
    } else {
      if (log.kind === "log" && years >= 2) {
        log.bf = Math.round(log.bf * 0.7);
      }
      return true;
    }
  });
  if (count) {
    say(
      (count === 1 ? L("TIMBER_METALS_A_LOAD_OF_MY_TIMBER") : L("TIMBER_METALS_LOADS_OF_MY_TIMBER", { COUNT: count })) +
        FL_I18N.L("TIMBER_METALS_ROTTED_AWAY_BEFORE_I_COULD"),
    );
  }
});

// =================================================================================================
// 2. PRECIOUS METALS
// =================================================================================================
const GREENBACK = {
  1862: 113,
  1863: 145,
  1864: 203,
  1865: 157,
  1866: 141,
  1867: 138,
  1868: 140,
  1869: 133,
  1870: 115,
  1871: 112,
  1872: 112,
  1873: 114,
  1874: 111,
  1875: 115,
  1876: 111,
  1877: 105,
  1878: 101,
};
const metalWobble = (x, y) => {
  const noise = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return (noise - Math.floor(noise) - 0.5) * 0.03;
};
const paperK = (year) => (state.country === "us" && GREENBACK[year] ? GREENBACK[year] / 100 : 1);
const metalUsd = (metal, year) =>
  priceAt(ORE_PRICE[metal], year) * paperK(year) * (1 + metalWobble(year, metal === "gold" ? 1 : 2));
const metalMonth = (metal, year, month) => {
  const start = metalUsd(metal, year);
  return (
    (start + (metalUsd(metal, year + 1) - start) * (month / 12)) *
    (1 + metalWobble(year * 12 + month, metal === "gold" ? 3 : 4) * 1.4)
  );
};
const metalHist = (metal, year) => {
  const list = [];
  for (let yr = year - 5; yr < year; yr++) {
    for (let m = 0; m < 12; m++) {
      list.push(metalCash(metalMonth(metal, yr, m)));
    }
  }
  list.push(metalCash(metalUsd(metal, year)));
  return list;
};
const metalChart = (metal, year) =>
  window.INVEST && INVEST.chart
    ? INVEST.chart(
        metalHist(metal, year),
        (metal === "gold" ? FL_I18N.L("ACCOUNT_MARKET_GOLD") : FL_I18N.L("AVATAR_AND_SILVER")) + FL_I18N.L("TIMBER_METALS_5_YEAR_PRICE_PER_OUNCE"),
      )
    : "";
const metalCash = (amount) =>
  isOldEra() ? eraCash(amount) : Math.max(1, Math.round(amount * (PRICE_LVL[state.country] || 1)));
const METALS = () =>
  (state.country === "us"
    ? [
        ["gdollar", L("TIMBER_METALS_GOLD_DOLLAR"), "gold", 0.04837, "coin", 1849, 1889],
        ["qeagle", L("TIMBER_METALS_QUARTER_EAGLE_2_50_GOLD"), "gold", 0.12094, "coin", 1800, 1929],
        ["heagle", L("TIMBER_METALS_HALF_EAGLE_5_GOLD_PIECE"), "gold", 0.24187, "coin", 1800, 1929],
        ["eagle", L("TIMBER_METALS_EAGLE_10_GOLD_PIECE"), "gold", 0.48375, "coin", 1800, 1933],
        ["deagle", L("TIMBER_METALS_DOUBLE_EAGLE_20_GOLD_PIECE"), "gold", 0.9675, "coin", 1850, 1933],
        ["sdollar", L("TIMBER_METALS_SILVER_DOLLAR"), "silver", 0.77344, "coin", 1800, 1935],
      ]
    : [
        ["sov", L("TIMBER_METALS_GOLD_SOVEREIGN"), "gold", 0.2354, "coin", 1817, 9999],
        ["halfsov", L("TIMBER_METALS_HALF_SOVEREIGN"), "gold", 0.1177, "coin", 1817, 9999],
        ["guinea", L("TIMBER_METALS_GOLD_GUINEA"), "gold", 0.2462, "coin", 1800, 1816],
        ["crown", L("TIMBER_METALS_SILVER_CROWN"), "silver", 0.8406, "coin", 1800, 9999],
      ]
  )
    .concat([
      ["gbar", L("TIMBER_METALS_GOLD_BAR_10_OZ"), "gold", 10, "bar", 1800, 9999],
      ["sbar", L("TIMBER_METALS_SILVER_BAR_10_OZ"), "silver", 10, "bar", 1800, 9999],
      ["sbar100", L("TIMBER_METALS_SILVER_BAR_100_OZ"), "silver", 100, "bar", 1800, 9999],
    ])
    .map(([id, name, m, oz, kind, from, to]) => ({
      id: id,
      name: name,
      m: m,
      oz: oz,
      kind: kind,
      from: from,
      to: to,
      ico:
        m === "gold"
          ? kind === "bar"
            ? "mining/gold-bar.png"
            : "mining/gold-rich.png"
          : kind === "bar"
            ? "mining/silver-bar.png"
            : "mining/silver.png",
    }));
const metalItem = (id) =>
  METALS().find((item) => item.id === id) || {
    id: id,
    name: id,
    m: /^s/.test(id) ? "silver" : "gold",
    oz: 1,
    kind: "bar",
    ico: "mining/gold-bar.png",
  };
const metalBuy = (item, year) =>
  cents(metalCash(metalUsd(item.m, year) * item.oz * (item.kind === "bar" ? 1.02 : 1.05)));
const goldBanned = (year) => state.country === "us" && year >= 1934 && year <= 1974;
const metalSell = (item, year) =>
  cents(
    metalCash(
      metalUsd(item.m, year) *
        item.oz *
        (item.kind === "bar" ? 0.98 : 0.96) *
        (item.m === "gold" && goldBanned(year) ? 0.8 : 1),
    ),
  );
const metalsWorth = () =>
  cents(
    (state.metals || []).reduce(
      (sum, held) => sum + metalSell(metalItem(held.id), state.birthYear + state.age) * held.n,
      0,
    ),
  );
function openMetals(back) {
  const year = state.birthYear + state.age;
  const held = (state.metals ||= []);
  sTitle.textContent = L("TIMBER_METALS_PRECIOUS_METALS");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = back || openAssets;
  const changeHtml = (pct) =>
    `<span style="color:${pct >= 0 ? "#2e9a45" : "#c62828"};font-weight:800">${pct >= 0 ? "▲" : "▼"} ${Math.abs(pct * 100).toFixed(1)}%</span>`;
  const priceOf = (metal) => {
    const now = metalUsd(metal, year);
    const lastYear = metalUsd(metal, year - 1);
    const fiveAgo = metalUsd(metal, year - 5);
    return L("TIMBER_METALS_AN_OUNCE_THIS_YEAR_IN", { USD: usd(cents(metalCash(now))), CHANGE_HTML: changeHtml(now / lastYear - 1), CHANGE_HTML_2: changeHtml(now / fiveAgo - 1) });
  };
  const buyList = METALS().filter(
    (metal) => year >= metal.from && year <= metal.to && (metal.m !== "gold" || !goldBanned(year)),
  );
  sList.innerHTML = `${year >= 1900 && window.OLD_STOCKS ? `<div class="sec">${FL_I18N.L("TIMBER_METALS_STOCKS")}</div><div class="row" data-ostk="1"><img src="freelife/apple/1f4c8.png" alt=""><div class="t"><b>${FL_I18N.L("TIMBER_METALS_STOCK_EXCHANGE")}</b><span>${OLD_STOCKS.worth() ? L("TIMBER_METALS_YOUR_SHARES_ARE_WORTH", { USD: usd(cents(OLD_STOCKS.worth())) }) : L("TIMBER_METALS_BUY_SHARES_IN_LISTED_COMPANIES", { LENGTH: OLD_STOCKS.listed(year).length })}</span></div>${CHEV}</div>` : ""}<div class="sec">${FL_I18N.L("TIMBER_METALS_PRICES_IN", { YEAR: year, VALUE: paperK(year) > 1 ? FL_I18N.L("TIMBER_METALS_PAID_IN_PAPER_MONEY") : "" })}</div><div class="row" data-mchart="gold"><img src="mining/gold-bar.png" alt=""><div class="t"><b>${FL_I18N.L("ACCOUNT_MARKET_GOLD")}</b><span>${priceOf("gold")}</span></div>${CHEV}</div><div class="row" data-mchart="silver"><img src="mining/silver-bar.png" alt=""><div class="t"><b>${FL_I18N.L("AVATAR_AND_SILVER")}</b><span>${priceOf("silver")}</span></div>${CHEV}</div><div style="padding:4px 10px 8px">${metalChart("gold", year)}</div>${goldBanned(year) ? `<div class="row"><img src="emoji/1f4dc.png" alt=""><div class="t"><b>${FL_I18N.L("TIMBER_METALS_OWNING_GOLD_IS_AGAINST_THE")}</b><span>${FL_I18N.L("TIMBER_METALS_THE_GOVERNMENT_BANNED_PRIVATE_GOLD")}</span></div></div>` : ""}${paperK(year) > 1 ? `<div class="row"><img src="emoji/1f4dc.png" alt=""><div class="t"><b>${FL_I18N.L("TIMBER_METALS_THE_WAR_HAS_PAPER_MONEY")}</b><span>${FL_I18N.L("TIMBER_METALS_GOLD_COSTS_MORE_IN_PAPER", { ROUND: Math.round((paperK(year) - 1) * 100) })}</span></div></div>` : ""}${held.length
      ? `<div class="sec">${FL_I18N.L("TIMBER_METALS_YOUR_VAULT_WORTH", { USD: usd(metalsWorth()) })}</div>${held
          .map((entry, index) => {
            const item = metalItem(entry.id);
            const value = metalSell(item, year) * entry.n;
            const cost = entry.paid || metalBuy(item, entry.at) * entry.n;
            return `<div class="row" data-mh="${index}"><img src="${item.ico}" alt=""><div class="t"><b>${item.name} <em>(×${entry.n})</em></b><span>${FL_I18N.L("TIMBER_METALS_WORTH_SINCE_YOU_BOUGHT_IN", { USD: usd(cents(value)), CHANGE_HTML: changeHtml(value / cost - 1), AT: entry.at })}</span></div>${DOTS}</div>`;
          })
          .join("")}`
      : ""}<div class="sec">${FL_I18N.L("TIMBER_METALS_BUY_FROM_THE_BULLION_DEALER")}</div>${buyList.map((item) => `<div class="row" data-mb="${item.id}"><img src="${item.ico}" alt=""><div class="t"><b>${item.name}</b><span>${usd(metalBuy(item, year))} · ${item.oz < 1 ? L("TIMBER_METALS_OZ_OF", { TO_FIXED: item.oz.toFixed(3), M: item.m }) : L("TIMBER_METALS_OZ_OF_2", { OZ: item.oz, M: item.m })}</span></div>${DOTS}</div>`).join("")}`;
  sList.scrollTop = 0;
  const sellAllBtn = sList.querySelector("[data-ostk]");
  if (sellAllBtn) {
    sellAllBtn.onclick = () => {
      play("choice");
      OLD_STOCKS.open(() => openMetals(back));
    };
  }
  sList.querySelectorAll("[data-mb]").forEach(
    (button) =>
      (button.onclick = () => {
        play("choice");
        const item = metalItem(button.dataset.mb);
        const price = metalBuy(item, year);
        const buy = (count) => {
          if (state.age < 16) {
            return notice(L("JOBS_AND_TOO_YOUNG_2"), L("TIMBER_METALS_THE_BULLION_DEALER_WON_T"), null, true);
          }
          if (state.money < price * count) {
            return notice(L("MY_JOB_NOT_ENOUGH_MONEY"), L("RELATIONSHIPS_AND_THAT_COSTS", { USD: usd(cents(price * count)) }), null, true);
          }
          state.money = cents(state.money - price * count);
          const found = held.find((entry) => entry.id === item.id && entry.at === year);
          if (found) {
            found.n += count;
            found.paid = cents((found.paid || 0) + price * count);
          } else {
            held.push({
              id: item.id,
              n: count,
              at: year,
              paid: cents(price * count),
            });
          }
          state.metalsLast = metalsWorth();
          renderStats();
          play("coins");
          say(
            L("TIMBER_METALS_I_BOUGHT_FOR", { VALUE: count === 1 ? `a ${item.name.toLowerCase()}` : `${count} × ${item.name.toLowerCase()}`, USD: usd(cents(price * count)) }),
          );
          openMetals(back);
        };
        jCard({
          tag: L("TIMBER_METALS_BULLION_DEALER"),
          iconSrc: item.ico,
          title: item.name,
          close: true,
          lead:
            (item.kind === "coin" ? FL_I18N.L("TIMBER_METALS_COINS") : FL_I18N.L("TIMBER_METALS_BARS")) +
            FL_I18N.L("TIMBER_METALS_HOLD_THEIR_VALUE_WHEN_BANKS"),
          rows: [
            [FL_I18N.L("HOUSING_CARS_PRICE"), usd(price)],
            [
              `${item.m[0].toUpperCase() + item.m.slice(1)}`,
              `${item.oz < 1 ? item.oz.toFixed(3) : item.oz} oz`,
            ],
            [L("SETUP_AND_BANK_BALANCE"), usd(state.money)],
          ],
          choices: [
            [L("MARKET_HORSES_BUY_1"), () => buy(1)],
            [L("MARKET_HORSES_BUY_5"), () => buy(5)],
            [L("TIMBER_METALS_BUY_20"), () => buy(20)],
          ],
        });
        const evButton = ev.querySelector(".ev-btn");
        if (evButton) {
          evButton.insertAdjacentHTML("beforebegin", metalChart(item.m, year));
        }
      }),
  );
  sList.querySelectorAll("[data-mchart]").forEach(
    (button) =>
      (button.onclick = () => {
        play("choice");
        const metal = button.dataset.mchart;
        const now = metalUsd(metal, year);
        const high = Math.max(...metalHist(metal, year));
        const low = Math.min(...metalHist(metal, year));
        jCard({
          tag: L("TIMBER_METALS_PRECIOUS_METALS_2"),
          iconSrc: `mining/${metal}-bar.png`,
          title: metal === "gold" ? FL_I18N.L("ACCOUNT_MARKET_GOLD") : FL_I18N.L("AVATAR_AND_SILVER"),
          close: true,
          lead: L("TIMBER_METALS_WHAT_AN_OUNCE_OF_HAS", { METAL: metal }),
          rows: [
            [L("TIMBER_METALS_PRICE_NOW"), L("TIMBER_METALS_AN_OUNCE", { USD: usd(cents(metalCash(now))) })],
            [L("TIMBER_METALS_THIS_YEAR"), changeHtml(now / metalUsd(metal, year - 1) - 1)],
            [L("TIMBER_METALS_5_YEAR_HIGH"), usd(cents(high))],
            [L("TIMBER_METALS_5_YEAR_LOW"), usd(cents(low))],
          ],
          ok: () => {},
        });
        const evButton = ev.querySelector(".ev-btn");
        if (evButton) {
          evButton.insertAdjacentHTML("beforebegin", metalChart(metal, year));
        }
      }),
  );
  sList.querySelectorAll("[data-mh]").forEach(
    (button) =>
      (button.onclick = () => {
        play("choice");
        const entry = held[+button.dataset.mh];
        const item = metalItem(entry.id);
        const unitValue = metalSell(item, year);
        const sell = (count) => {
          entry.n -= count;
          if (entry.n <= 0) {
            held.splice(held.indexOf(entry), 1);
          }
          state.money = cents(state.money + unitValue * count);
          state.metalsLast = metalsWorth();
          renderStats();
          play("coins");
          say(
            L("TIMBER_METALS_I_SOLD_FOR", { VALUE: count === 1 ? `a ${item.name.toLowerCase()}` : `${count} × ${item.name.toLowerCase()}`, USD: usd(cents(unitValue * count)) }),
          );
          openMetals(back);
        };
        const cost = entry.paid || metalBuy(item, entry.at) * entry.n;
        const value = unitValue * entry.n;
        jCard({
          tag: L("TIMBER_METALS_YOUR_VAULT"),
          iconSrc: item.ico,
          title: item.name,
          close: true,
          lead: L("TIMBER_METALS_YOU_BOUGHT_THESE_IN", { AT: entry.at }),
          rows: [
            [L("TIMBER_METALS_YOU_OWN"), entry.n],
            [L("MINING_AND_SELLS_FOR"), FL_I18N.L("TIMBER_METALS_EACH", { USD: usd(unitValue) })],
            [L("RELATIONSHIPS_AND_YOU_PAID"), usd(cents(cost))],
            [L("TIMBER_METALS_WORTH_NOW"), usd(cents(value))],
            [
              L("TIMBER_METALS_GAIN_OR_LOSS"),
              `${value >= cost ? "+" : "−"}${usd(cents(Math.abs(value - cost)))} (${changeHtml(value / cost - 1)})`,
            ],
          ],
          choices: [
            [
              L("TIMBER_METALS_SELL_1"),
              () => {
                entry.paid = cents((cost * (entry.n - 1)) / entry.n);
                sell(1);
              },
            ],
            ...(entry.n > 1 ? [[L("TIMBER_METALS_SELL_ALL", { N: entry.n }), () => sell(entry.n)]] : []),
          ],
        });
        const evButton = ev.querySelector(".ev-btn");
        if (evButton) {
          evButton.insertAdjacentHTML("beforebegin", metalChart(item.m, year));
        }
      }),
  );
  screen.classList.add("open");
}
function goldLaw(year) {
  const held = state.metals || [];
  const gold = held.filter((entry) => metalItem(entry.id).m === "gold");
  const law = (state.goldLaw ||= {});
  if (state.country !== "us" || (!gold.length && !law.hid)) {
    return false;
  }
  if (year >= 1933 && year <= 1974 && !law.order && gold.length) {
    law.order = true;
    const ounces = gold.reduce((sum, entry) => sum + metalItem(entry.id).oz * entry.n, 0);
    const payout = cents(metalCash(ounces * 20.67));
    queuePopup(() =>
      jCard({
        tag: L("TIMBER_METALS_EXECUTIVE_ORDER_6102"),
        iconSrc: "mining/gold-bars.png",
        title: L("TIMBER_METALS_TURN_IN_YOUR_GOLD"),
        lead: `${FL_I18N.L("TIMBER_METALS_PRESIDENT_ROOSEVELT_HAS_ORDERED_EVERY")}<br><br>${FL_I18N.L("TIMBER_METALS_RUMOR_SAYS_THE_GOVERNMENT_WILL")}`,
        rows: [
          [L("TIMBER_METALS_YOUR_GOLD"), Math.round(ounces * 100) / 100 + " oz"],
          [L("TIMBER_METALS_THE_GOVERNMENT_PAYS"), usd(payout)],
        ],
        choices: [
          [
            L("MILEV_GREENBERETS_TURN_IT_IN"),
            () => {
              gold.forEach((entry) => held.splice(held.indexOf(entry), 1));
              state.money = cents(state.money + payout);
              state.metalsLast = metalsWorth();
              renderStats();
              play("coins");
              say(L("TIMBER_METALS_I_TURNED_IN_MY_GOLD", { USD: usd(payout) }));
            },
          ],
          [
            L("TIMBER_METALS_HIDE_IT_UNDER_THE_FLOORBOARDS"),
            () => {
              law.hid = true;
              state.respect = clamp((state.respect ?? 40) - 2);
              say(L("TIMBER_METALS_I_HID_MY_GOLD_UNDER"));
            },
          ],
        ],
      }),
    );
    return true;
  }
  if (law.hid && year >= 1934 && year <= 1974 && gold.length && chance(0.03)) {
    gold.forEach((entry) => held.splice(held.indexOf(entry), 1));
    const fine = cents(Math.min(state.money, metalCash(10000)));
    state.money = cents(state.money - fine);
    state.metalsLast = metalsWorth();
    renderStats();
    say(
      L("TIMBER_METALS_TREASURY_AGENTS_FOUND_THE_GOLD", { VALUE: fine ? FL_I18N.L("TIMBER_METALS_AND_FINED_ME", { USD: usd(fine) }) : "" }),
    );
    queuePopup(() =>
      jCard({
        tag: L("TIMBER_METALS_TREASURY_AGENTS"),
        iconSrc: "mining/gold-bars.png",
        title: L("TIMBER_METALS_GOLD_SEIZED"),
        lead: L("TIMBER_METALS_TREASURY_AGENTS_SEARCHED_YOUR_HOME", { VALUE: fine ? FL_I18N.L("TIMBER_METALS_AND_FINED_YOU", { USD: usd(fine) }) : "" }),
        ok: () => {},
      }),
    );
    law.hid = false;
    return true;
  }
  return (
    !!law.hid &&
    year === 1975 &&
    !law.free &&
    ((law.free = true),
    (law.hid = false),
    say(L("TIMBER_METALS_OWNING_GOLD_BECAME_LEGAL_AGAIN")),
    queuePopup(() =>
      jCard({
        tag: L("TIMBER_METALS_PRECIOUS_METALS_2"),
        iconSrc: "mining/gold-bars.png",
        title: L("TIMBER_METALS_GOLD_IS_LEGAL_AGAIN"),
        lead: L("TIMBER_METALS_PRESIDENT_FORD_SIGNED_THE_LAW"),
        ok: () => {},
      }),
    ),
    true)
  );
}
function metalRows() {
  if (!(state.metals || []).length || isOldEra()) {
    return "";
  } else {
    return `<div class="sec">${FL_I18N.L("TIMBER_METALS_PRECIOUS_METALS_2")}</div><div class="row" data-metals="1"><img src="mining/gold-bars.png" alt=""><div class="t"><b>${FL_I18N.L("TIMBER_METALS_YOUR_VAULT")}</b><span>${FL_I18N.L("TIMBER_METALS_GOLD_AND_SILVER_WORTH", { USD: usd(metalsWorth()) })}</span></div>${CHEV}</div>`;
  }
}

// =================================================================================================
// 3. ERA THEMES
// =================================================================================================
function eraRecolor() {
  if (eraRecolor.done) {
    return;
  }
  eraRecolor.done = true;
  const rgbCss = (rv, gv, bv, av) => {
    const [hue, sat, light] = ((rr, gg, bb) => {
      rr /= 255;
      gg /= 255;
      bb /= 255;
      const max = Math.max(rr, gg, bb);
      const min = Math.min(rr, gg, bb);
      const mid = (max + min) / 2;
      const delta = max - min;
      if (delta) {
        return [
          ((max === rr
            ? ((gg - bb) / delta) % 6
            : max === gg
              ? (bb - rr) / delta + 2
              : (rr - gg) / delta + 4) *
            60 +
            360) %
            360,
          delta / (1 - Math.abs(mid * 2 - 1)),
          mid,
        ];
      } else {
        return [0, 0, mid];
      }
    })(rv, gv, bv);
    if (sat < 0.15 || hue < 165 || hue > 270) {
      return null;
    }
    const [red, green, blue] = ((hDeg, sFrac, lFrac) => {
      const chroma = (1 - Math.abs(lFrac * 2 - 1)) * sFrac;
      const second = chroma * (1 - Math.abs(((hDeg / 60) % 2) - 1));
      const offset = lFrac - chroma / 2;
      const [r1, g1, b1] =
        hDeg < 60 ? [chroma, second, 0] : hDeg < 120 ? [second, chroma, 0] : [chroma, 0, second];
      return [r1, g1, b1].map((v) => Math.round((v + offset) * 255));
    })(26 + (hue - 210) * 0.12, Math.min(0.5, sat * 0.55), light * 0.96);
    const gray = Math.round(red * 0.299 + green * 0.587 + blue * 0.114);
    const opaque = av == null || av === 1;
    return `color-mix(in srgb,${opaque ? `rgb(${red},${green},${blue})` : `rgba(${red},${green},${blue},${av})`} calc(100% - var(--egp,0%)),${opaque ? `rgb(${gray},${gray},${gray})` : `rgba(${gray},${gray},${gray},${av})`})`;
  };
  const recolorRule = (text) => {
    let changed = false;
    const result = text
      .replace(/#([0-9a-f]{3,8})\b/gi, (match, hex) => {
        if (![3, 4, 6, 8].includes(hex.length)) {
          return match;
        }
        const full = hex.length < 5 ? [...hex].map((ch) => ch + ch).join("") : hex;
        const rgb = rgbCss(
          parseInt(full.slice(0, 2), 16),
          parseInt(full.slice(2, 4), 16),
          parseInt(full.slice(4, 6), 16),
          full.length === 8 ? parseInt(full.slice(6, 8), 16) / 255 : null,
        );
        if (rgb) {
          changed = true;
        }
        return rgb || match;
      })
      .replace(
        /rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)/gi,
        (whole, redStr, greenStr, blueStr, alphaStr) => {
          const colored = rgbCss(
            +redStr,
            +greenStr,
            +blueStr,
            alphaStr == null ? null : /%$/.test(alphaStr) ? parseFloat(alphaStr) / 100 : +alphaStr,
          );
          if (colored) {
            changed = true;
          }
          return colored || whole;
        },
      );
    if (changed) {
      return result;
    } else {
      return null;
    }
  };
  const collect = (text) => {
    const parts = [];
    let depth = 0;
    let part = "";
    for (const ch of text) {
      if (ch === "(") {
        depth++;
      }
      if (ch === ")") {
        depth--;
      }
      if (ch !== "," || depth) {
        part += ch;
      } else {
        parts.push(part);
        part = "";
      }
    }
    parts.push(part);
    return parts
      .map((piece) => piece.trim())
      .filter(Boolean)
      .map((selector) =>
        /^html\b/.test(selector)
          ? selector.replace(/^html/, "html.era1800")
          : /^:root\b/.test(selector)
            ? selector.replace(/^:root/, ":root.era1800")
            : L("TIMBER_METALS_HTML_ERA1800", { SELECTOR: selector }),
      )
      .join(",");
  };
  const walk = (rules) => {
    let out = "";
    for (const rule of rules) {
      if (rule.cssRules && rule.media) {
        const inner = walk(rule.cssRules);
        if (inner) {
          out += `@media ${rule.media.mediaText}{${inner}}`;
        }
        continue;
      }
      if (!rule.style || !rule.selectorText) {
        continue;
      }
      let body = "";
      for (let i = 0; i < rule.style.length; i++) {
        const prop = rule.style[i];
        const val = rule.style.getPropertyValue(prop);
        const next = val && recolorRule(val);
        if (next) {
          body += `${prop}:${next}${rule.style.getPropertyPriority(prop) ? "!important" : ""};`;
        }
      }
      if (body) {
        out += `${collect(rule.selectorText)}{${body}}`;
      }
    }
    return out;
  };
  let css = "";
  for (const sheet of [...document.styleSheets]) {
    try {
      css += walk(sheet.cssRules);
    } catch {}
  }
  const style = document.createElement("style");
  style.id = "eraCss";
  style.textContent = css;
  document.head.append(style);
}
document.getElementById("ageBtn").addEventListener("click", () => {
  const held = state.metals || [];
  if (state.dead || !held.length) {
    return;
  }
  const year = state.birthYear + state.age;
  if (goldLaw(year) || !held.length) {
    return;
  }
  const worth = metalsWorth();
  const lastWorth = state.metalsLast ?? worth;
  state.metalsLast = worth;
  const changeHtml = (pct) =>
    `<span style="color:${pct >= 0 ? "#2e9a45" : "#c62828"};font-weight:800">${pct >= 0 ? "▲" : "▼"} ${Math.abs(pct * 100).toFixed(1)}%</span>`;
  const goldPct = metalUsd("gold", year) / metalUsd("gold", year - 1) - 1;
  const silverPct = metalUsd("silver", year) / metalUsd("silver", year - 1) - 1;
  const worthPct = lastWorth ? worth / lastWorth - 1 : 0;
  say(
    L("TIMBER_METALS_MY_GOLD_AND_SILVER_IN", { VALUE: worth >= lastWorth ? "gained" : "lost", USD: usd(cents(Math.abs(worth - lastWorth))) }),
  );
  setTimeout(
    () =>
      queuePopup(() => {
        jCard({
          tag: L("TIMBER_METALS_PRECIOUS_METALS_2"),
          iconSrc: "mining/gold-bars.png",
          title: L("TIMBER_METALS_GOLD_SILVER_IN", { YEAR: year }),
          lead:
            worth >= lastWorth
              ? L("TIMBER_METALS_YOUR_VAULT_OF_GOLD_AND")
              : L("TIMBER_METALS_YOUR_VAULT_OF_GOLD_AND_2"),
          rows: [
            [FL_I18N.L("ACCOUNT_MARKET_GOLD"), L("TIMBER_METALS_AN_OUNCE_2", { USD: usd(cents(metalCash(metalUsd("gold", year)))), CHANGE_HTML: changeHtml(goldPct) })],
            [
              FL_I18N.L("AVATAR_AND_SILVER"),
              L("TIMBER_METALS_AN_OUNCE_2", { USD: usd(cents(metalCash(metalUsd("silver", year)))), CHANGE_HTML: changeHtml(silverPct) }),
            ],
            [L("TIMBER_METALS_YOUR_VAULT"), `${usd(worth)} · ${changeHtml(worthPct)}`],
          ],
          ok: () => {},
        });
        const evButton = ev.querySelector(".ev-btn");
        if (evButton) {
          evButton.insertAdjacentHTML("beforebegin", metalChart("gold", year));
        }
      }),
    300,
  );
});
const E19_SMOKE = [
  [455, 140, 0, 7, -260, 480],
  [470, 134, 0, 7.5, -240, 520],
  [627, 122, 0, 9, -150, 380],
  [1195, 100, 0, 6.5, -160, 560],
  [1222, 92, 0, 6, -150, 600],
  [1300, 100, 0, 7, -140, 560],
  [1383, 68, 0, 6.5, -120, 520],
  [1458, 78, 0, 7, -110, 560],
  [1478, 58, 0, 6.2, -100, 600],
  [1505, 62, 0, 6.8, -120, 580],
  [1557, 70, 0, 7.4, -140, 520],
  [1302, 190, 1, 4.2, -320, 260],
];
function e19Smoke() {
  const topbar = document.querySelector(".phone > .topbar");
  if (!topbar) {
    return;
  }
  let wrap = topbar.querySelector(".e19wrap");
  if (!wrap) {
    wrap = document.createElement("div");
    wrap.className = "e19wrap";
    wrap.innerHTML = '<div class="e19box"></div>';
    topbar.prepend(wrap);
    const layer = wrap.firstChild;
    layer.innerHTML = E19_SMOKE.map(([w, h, thin, offset, top, size]) =>
      Array.from(
        {
          length: 4,
        },
        (particle, step) =>
          `<i class="${thin ? "lt" : ""}" style="left:${w / 16.98}%;top:${h / 2.5}%;--d:${offset}s;--w:${(-offset / 4) * step - Math.random()}s;--dx:${top}%;--dy:${size}%;--s:${thin ? 2.6 : 3.4}"></i>`,
      ).join(""),
    ).join("");
    const resize = () => {
      const width = topbar.clientWidth;
      const height = topbar.clientHeight;
      const scale = Math.max(width / 1698, height / 250);
      const bgW = scale * 1698;
      const bgH = scale * 250;
      Object.assign(layer.style, {
        width: `${bgW}px`,
        height: `${bgH}px`,
        left: (width - bgW) / 2 + "px",
        top: (height - bgH) / 2 + "px",
      });
    };
    resize();
    if (window.ResizeObserver) {
      new ResizeObserver(resize).observe(topbar);
    } else {
      addEventListener("resize", resize);
    }
  }
}
function eraTheme() {
  const old = isOldEra();
  const root = document.documentElement;
  const phone = document.querySelector(".phone");
  if (old) {
    e19Smoke();
  }
  if (root.classList.contains("era1800") !== old) {
    root.classList.toggle("era1800", old);
  }
  const year = state.birthYear + state.age;
  const show1900 = old && year >= 1900 ? "1" : "0";
  const gray = old && year >= 1900 ? "0.85" : "0";
  if (root.style.getPropertyValue("--e1900") !== show1900) {
    root.style.setProperty("--e1900", show1900);
  }
  if (root.style.getPropertyValue("--egray") !== gray) {
    root.style.setProperty("--egray", gray);
    root.style.setProperty("--egp", `${Math.round(gray * 100)}%`);
  }
  try {
    if (
      phone &&
      !phone.classList.contains("bl-locked") &&
      (localStorage.getItem("fl-era") === "1800s") !== old
    ) {
      localStorage.setItem("fl-era", old ? "1800s" : "");
    }
  } catch {}
  if (phone) {
    phone.classList.toggle("nosnow", old || !window.blSettings || blSettings.snow === false);
  }
  if (old && !eraRecolor.done) {
    if (document.readyState === "complete") {
      eraRecolor();
    } else {
      addEventListener("load", eraRecolor, {
        once: true,
      });
    }
  }
}

// =================================================================================================
// 4. THE ACTIVITIES MENU
// =================================================================================================
function openActivities() {
  syncProfile();
  sTitle.textContent = FL_I18N.L("TIMBER_METALS_ACTIVITIES");
  sSub.style.display = "none";
  sBack.innerHTML = X_ICON;
  sBack.onclick = () => screen.classList.remove("open");
  const counts = {
    hunting: 6,
    writebook: 10,
    visitcountry: 18,
    timemachine: 1,
    doctor: 4,
    identity: 4,
    mindbody: 6,
    movies: 6,
    pets: 6,
    crime: 8,
    social: 13,
    love: 14,
    salon: 14,
    licenses: driveAge(),
    adoption: 21,
    emigrate: 18,
    fertility: 18,
    fight: 18,
    gamble: 18,
    horse: 18,
    loan: 18,
    lawsuit: 18,
    lottery: 18,
    nightlife: 18,
    pray: 18,
    rehab: 18,
    shopping: 18,
    sweepstakes: 18,
    vacation: 18,
    will: 18,
    surgery: 18,
    therapy: 6,
  };
  const groups = [
    ["accessories", FL_I18N.L("WEB_AND_ACCESSORIES"), L("TIMBER_METALS_ACCESSORIZE_YOURSELF")],
    ["adoption", FL_I18N.L("TIMBER_METALS_ADOPTION"), L("TIMBER_METALS_ADOPT_A_CHILD_21"), 1],
    ["fame_acts", L("TIMBER_METALS_CELEBRITY_LIFE"), L("TIMBER_METALS_WRITE_BOOKS_GIVE_INTERVIEWS_FILM"), 1],
    ["crime", FL_I18N.L("SETUP_AND_CRIME"), L("TIMBER_METALS_COMMIT_A_CRIME")],
    ["currency", L("TIMBER_METALS_CURRENCY_EXCHANGE"), L("TIMBER_METALS_CHECK_EXCHANGE_RATES_AND_FOREIGN"), 1],
    ["doctor", FL_I18N.L("AVATAR_AND_DOCTOR"), L("TIMBER_METALS_VISIT_THE_DOCTOR")],
    ["emigrate", FL_I18N.L("TIMBER_METALS_EMIGRATE"), L("TIMBER_METALS_MOVE_TO_ANOTHER_COUNTRY"), 1],
    ["fertility", FL_I18N.L("RELATIONSHIPS_AND_FERTILITY"), L("TIMBER_METALS_VISIT_A_FERTILITY_CLINIC")],
    ["fight", L("TIMBER_METALS_FIGHT_BETTING"), L("TIMBER_METALS_BET_ON_AN_ULTIMATE_FIGHTING"), 1],
    ["gamble", FL_I18N.L("TIMBER_METALS_GAMBLE"), L("TIMBER_METALS_VISIT_A_LOCAL_CASINO")],
    ["horse", L("TIMBER_METALS_HORSE_RACES"), L("TIMBER_METALS_GO_TO_THE_HORSE_TRACK"), 1],
    ["hunting", L("MARKET_HORSES_HUNTING_FISHING"), L("MARKET_HORSES_HUNT_GAME_FISH_AND_SELL")],
    ["identity", FL_I18N.L("TIMBER_METALS_IDENTITY"), L("TIMBER_METALS_DEFINE_YOUR_IDENTITY")],
    ["lawsuit", FL_I18N.L("TIMBER_METALS_LAWSUIT"), L("TIMBER_METALS_SUE_SOMEONE"), 1],
    ["licenses", FL_I18N.L("SOCIAL_ACCOUNTS_LICENSES"), L("TIMBER_METALS_MANAGE_YOUR_LICENSES")],
    ["loan", FL_I18N.L("TIMBER_METALS_LOAN"), L("TIMBER_METALS_BORROW_MONEY"), 1],
    ["lottery", FL_I18N.L("SPEND_EVENTS_LOTTERY"), L("TIMBER_METALS_PLAY_THE_LOTTERY"), 1],
    ["love", FL_I18N.L("RELATIONSHIPS_AND_LOVE"), L("TIMBER_METALS_FIND_SOMEONE_TO_LOVE")],
    ["mindbody", L("TIMBER_METALS_MIND_BODY"), L("TIMBER_METALS_WORK_ON_SELF_IMPROVEMENT")],
    ["movies", L("JOBS_MOVIE_THEATER"), L("TIMBER_METALS_GO_TO_THE_MOVIES")],
    ["nightlife", FL_I18N.L("TIMBER_METALS_NIGHTLIFE"), L("TIMBER_METALS_GO_CLUBBING"), 1],
    ["pets", FL_I18N.L("RELATIONSHIPS_AND_PETS"), L("TIMBER_METALS_GET_A_PET"), 1],
    ["surgery", L("TIMBER_METALS_PLASTIC_SURGERY"), L("TIMBER_METALS_GO_UNDER_THE_KNIFE")],
    ["pray", FL_I18N.L("GAME_HTML_PRAY"), L("TIMBER_METALS_PRAY_TO_THE_NABLOOLIFE_DEVS"), 1],
    ["rehab", FL_I18N.L("TIMBER_METALS_REHAB"), L("TIMBER_METALS_BATTLE_YOUR_ADDICTIONS")],
    ["salon", L("TIMBER_METALS_SALON_SPA"), L("TIMBER_METALS_TAKE_TIME_FOR_YOURSELF")],
    ["shopping", FL_I18N.L("SPEND_EVENTS_SHOPPING"), L("PARENT_EVENTS_GO_SHOPPING"), 1],
    ["social", L("PARENT_EVENTS_SOCIAL_MEDIA"), L("TIMBER_METALS_MANAGE_YOUR_ONLINE_IDENTITY")],
    ["sweepstakes", FL_I18N.L("TIMBER_METALS_SWEEPSTAKES"), L("TIMBER_METALS_ENTER_THE_SWEEPSTAKES"), 1],
    ["therapy", FL_I18N.L("ACCOUNT_MARKET_THERAPY"), L("TIMBER_METALS_WORK_ON_YOUR_MENTAL_HEALTH"), 1],
    ["timemachine", L("TIMBER_METALS_TIME_MACHINE"), L("TIMBER_METALS_TRAVEL_BACK_IN_TIME"), 1],
    ["vacation", FL_I18N.L("TIMBER_METALS_VACATION"), L("TIMBER_METALS_GO_ON_A_VACATION")],
    ["visitcountry", L("TIMBER_METALS_VISIT_A_COUNTRY"), L("TIMBER_METALS_TRAVEL_ABROAD_FOR_A_WHILE"), 1],
    ["will", L("HOUSING_CARS_WILL_TESTAMENT"), L("TIMBER_METALS_MANAGE_YOUR_LEGACY"), 1],
    ["writebook", L("TIMBER_METALS_WRITE_A_BOOK"), L("TIMBER_METALS_WRITE_AND_PUBLISH_A_BOOK"), 1],
    ["zoo", L("KID_EVENTS_ZOO_TRIP"), L("PARENT_EVENTS_GO_TO_THE_ZOO"), 1],
  ];
  const royal = state.royal && !state.royal.abdicated;
  sList.innerHTML =
    (royal
      ? `<div class="sec">${FL_I18N.L("RELATIONSHIPS_AND_SPECIAL")}</div><div class="row" id="actRoyal"><img src="royal/crown.png"><div class="t"><b>${FL_I18N.L("TIMBER_METALS_ROYALTY")}</b><span>${FL_I18N.L("TIMBER_METALS_MANAGE_YOUR_ROYAL_LIFE")}</span></div>${CHEV}</div>`
      : "") +
    (isOldEra()
      ? '<div class="sec">1800s Activities</div>' +
        ERA_ACTS.map((act) => {
          const locked = state.age < act.age;
          return `<div class="row${locked ? " dis" : ""}" data-era="${act.k}"><img src="${act.ico}"><div class="t"><b>${act.t}</b><span>${act.s}</span></div>${locked ? "" : DOTS}</div>`;
        }).join("")
      : "") +
    `<div class="sec">${FL_I18N.L("JOBS_AND_ALL")}</div>` +
    groups
      .filter(
        (group) =>
          (group[0] !== "zoo" || !document.querySelector(".phone").classList.contains("flui")) &&
          (group[0] !== "therapy" || !window.FL_noMH || !FL_noMH()) &&
          // [Game Features v2 pack] these rows only exist while the pack is on
          ((group[0] !== "fame_acts" && group[0] !== "writebook") ||
            (!!window.FL_CELEB_ACTIVITIES && !!packOn("game-features-v2"))) &&
          (group[0] !== "currency" || (!!window.FL_CURRENCY && !!packOn("game-features-v2"))) &&
          (group[0] !== "visitcountry" || (!!window.FL_VISIT_COUNTRY && !!packOn("game-features-v2"))) &&
          (!isOldEra() ||
            !/^(social|fertility|surgery|movies|nightlife|fight|therapy|rehab|hunting|licenses)$/.test(
              group[0],
            )),
      )
      .map(([key, label, closedNow, hasSub, note]) => {
        // [Game Features v2 pack] pandemic closes some activities
        const _pl =
          !!window.FL_PANDEMIC &&
          !!packOn("game-features-v2") &&
          typeof FL_PANDEMIC.locked == "function" &&
          !!FL_PANDEMIC.locked(key);
        return `<div class="row${(note = note || _pl || state.age < (counts[key] || 0)) ? " dis" : ""}" data-act="${key}"><img src="${key === "therapy" ? "emoji/1f6cb-fe0f" : key === "hunting" ? "2018/emoji/1f98c" : key === "writebook" ? "emoji/1f4d6" : key === "visitcountry" ? "act/passport" : key === "fame_acts" ? "stat-emoji/star" : key === "currency" ? "emoji/1f4b0" : `act/${key === "emigrate" ? "passport" : key}`}.png"><div class="t"><b>${label}</b><span>${_pl ? FL_I18N.L("TIMBER_METALS_CLOSED_DURING_THE_PANDEMIC") : closedNow}</span></div>${note ? "" : hasSub ? DOTS : CHEV}</div>`;
      })
      .join("") +
    '<div class="act-surrender" id="actSurrender"><img src="act/surrender.png" alt=""><span>Surrender...</span></div>';
  if (royal) {
    document.getElementById("actRoyal").onclick = openRoyalty;
  }
  const actions = {
    crime: () => {
      play("choice");
      openCrime();
    },
    adoption: () => {
      play("choice");
      openAdoption();
    },
    accessories: openAccessories,
    horse: openHorseRaces,
    timemachine: () => {
      screen.classList.remove("open");
      openTimeMachine();
    },
    will: willCard,
    licenses: () => drivingLicenseCard(),
    fame_acts: () => window.FL_CELEB_ACTIVITIES && window.FL_CELEB_ACTIVITIES.openMenu(),
    currency: () => window.FL_CURRENCY && window.FL_CURRENCY.openConverter(),
    writebook: () => window.FL_CELEB_ACTIVITIES && FL_CELEB_ACTIVITIES.writeBook(),
    visitcountry: () => window.FL_VISIT_COUNTRY && FL_VISIT_COUNTRY.open(),
    social: () => openSocial(openActivities),
    salon: openSalon,
    pets: openPets,
    love: openLove,
    doctor: openDoctorMenu,
    nightlife: openNightlife,
    gamble: () => {
      play("choice");
      openCasinoGames();
    },
    pray: () => {
      snapClose();
      prayCard();
    },
    mindbody: openMindBodyAct,
    surgery: () => {
      play("choice");
      openSurgery();
    },
    vacation: () => {
      play("choice");
      openVacation();
    },
    emigrate: () => {
      play("choice");
      openEmigrate();
    },
    fight: () => {
      play("choice");
      openFightBetting();
    },
    identity: openIdentity,
    lottery: openLottery,
    rehab: () => {
      play("choice");
      openRehab();
    },
    movies: openMovies,
    lawsuit: openLawsuit,
    shopping: () =>
      withLoading(() => {
        syncProfile();
        sSub.style.display = "none";
        openShopping("acts");
        screen.classList.add("open");
      }),
    fertility: () => {
      play("choice");
      openFertility();
    },
    therapy: () => {
      play("choice");
      openTherapy();
    },
    hunting: () => {
      play("choice");
      openHunting();
    },
  };
  sList.querySelectorAll("[data-era]").forEach(
    (button) =>
      (button.onclick = () => {
        if (!button.classList.contains("dis")) {
          play("choice");
          eraAct(ERA_ACTS.find((item) => item.k === button.dataset.era));
        }
      }),
  );
  sList.querySelectorAll("[data-act]").forEach(
    (button) =>
      (button.onclick = () => {
        if (button.classList.contains("dis")) {
          return;
        }
        const found = groups.find((entry) => entry[0] === button.dataset.act);
        (actions[found[0]] || comingSoon)();
      }),
  );
  document.getElementById("actSurrender").onclick = () => {
    const fullName = `${state.first} ${SURNAME}`;
    const card = idCard(
      `<h4><img src="act/surrender.png" alt=""><span>${FL_I18N.L("TIMBER_METALS_SURRENDER")}</span></h4><div class="lead">${FL_I18N.L("TIMBER_METALS_DON_T_GIVE_UP_ON", { FULL_NAME: fullName })}</div>
        <button class="jm-apply ev-btn dk" id="srStay">${FL_I18N.L("TIMBER_METALS_CONTINUE_THIS_LIFE")}</button><button class="jm-apply ev-btn" id="srGo">${FL_I18N.L("TIMBER_METALS_SURRENDER")}</button>`,
      true,
    );
    document.getElementById("srStay").onclick = card;
    document.getElementById("srGo").onclick = () =>
      iosConfirm(FL_I18N.L("JOBS_AND_CONFIRM"), L("TIMBER_METALS_ARE_YOU_SURE_YOU_WANT", { FULL_NAME: fullName }), () => {
        card();
        screen.classList.remove("open");
        die("surrender");
      });
  };
  sList.scrollTop = 0;
  screen.classList.add("open");
}

// =================================================================================================
// 5. EMIGRATING
// =================================================================================================
function openEmigrate() {
  document.getElementById("nlm")?.remove();
  const overlay = document.createElement("div");
  overlay.id = "nlm";
  document.querySelector(".phone").append(overlay);
  overlay.style.opacity = 0;
  overlay.offsetWidth;
  overlay.style.transition = "opacity .25s";
  overlay.style.opacity = 1;
  const close = () => {
    overlay.style.opacity = 0;
    setTimeout(() => overlay.remove(), 250);
  };
  const others = Object.keys(COUNTRIES)
    .filter((code) => code !== state.country)
    .sort((entry, index) => COUNTRIES[entry][0].localeCompare(COUNTRIES[index][0]));
  const panel = document.createElement("div");
  panel.className = "nl-page";
  let mode = "legal";
  const hasGold = () =>
    state.goldenPassport || (typeof mktOwned === "function" && mktOwned().includes("passport"));
  const legalCost = localPrice(2500);
  const illegalCost = localPrice(800);
  const goldCost = localPrice(150000);
  panel.innerHTML = `<button class="nl-back nl-x" data-close>${X_ICON}</button>
      <div class="nl-head"><h2><img class="nl-ico" src="act/emigrate.png" alt="">${FL_I18N.L("TIMBER_METALS_EMIGRATE")}</h2><p>${FL_I18N.L("TIMBER_METALS_LEAVE_LEGALLY_ILLEGALLY_OR_WITH")}</p></div>
      <div class="lead" id="emgInfo" style="font-size:12px;min-height:48px"></div>
      <div class="sec">${FL_I18N.L("TIMBER_METALS_ROUTE")}</div>
      <button class="nl-btn c-green" data-mode="legal">${FL_I18N.L("TIMBER_METALS_LEGAL_ROUTE", { USD: usd(legalCost) })}</button>
      <button class="nl-btn c-orange" data-mode="illegal">${FL_I18N.L("TIMBER_METALS_ILLEGAL_ROUTE", { USD: usd(illegalCost) })}</button>
      <button class="nl-btn c-yellow" data-mode="golden">${hasGold() ? L("TIMBER_METALS_GOLDEN_PASSPORT_READY") : L("TIMBER_METALS_BUY_GOLDEN_PASSPORT", { USD: usd(goldCost) })}</button>
      <div class="sec">${FL_I18N.L("TIMBER_METALS_DESTINATION")}</div>${others.map((code, index) => `<button class="nl-btn c-${NL_COLS[index % NL_COLS.length]}" data-c="${code}"><img class="nl-ico" src="flags/${code}.png" alt="">${COUNTRIES[code][0]}</button>`).join("")}`;
  overlay.append(panel);
  panel.querySelector("[data-close]").onclick = () => {
    play("dismiss");
    close();
  };
  const info = () => {
    const infoEl = document.getElementById("emgInfo");
    if (infoEl) {
      infoEl.innerHTML =
        mode === "legal"
          ? L("TIMBER_METALS_LEGAL_ROUTE_PAY_AND_APPLY", { USD: usd(legalCost) })
          : mode === "illegal"
            ? L("TIMBER_METALS_ILLEGAL_ROUTE_PAY_AND_SNEAK", { USD: usd(illegalCost) })
            : hasGold()
              ? L("TIMBER_METALS_GOLDEN_PASSPORT_GUARANTEED_ENTRY_TO")
              : L("TIMBER_METALS_BUY_A_GOLDEN_PASSPORT_FOR", { USD: usd(goldCost) });
    }
  };
  const update = () => {
    panel.querySelectorAll("[data-mode]").forEach((button) => {
      const active = button.dataset.mode === mode;
      button.style.outline = active ? "2px solid #4da3ff" : "";
      button.style.opacity = active ? "1" : ".72";
    });
    info();
  };
  panel.querySelectorAll("[data-mode]").forEach(
    (button) =>
      (button.onclick = () => {
        const picked = button.dataset.mode;
        if (picked === "golden" && !hasGold()) {
          if (state.money < goldCost) {
            return notice(
              L("HOUSING_CARS_FLAT_BROKE"),
              L("TIMBER_METALS_YOU_CAN_T_AFFORD_A"),
              null,
              false,
              brokeRows(goldCost),
            );
          }
          state.money -= goldCost;
          state.goldenPassport = true;
          renderStats();
          play("choice");
          say(L("TIMBER_METALS_I_BOUGHT_A_GOLDEN_PASSPORT"));
          notice(
            L("TIMBER_METALS_GOLDEN_PASSPORT"),
            L("TIMBER_METALS_YOU_NOW_HAVE_A_GOLDEN"),
            null,
            true,
          );
          button.textContent = L("TIMBER_METALS_GOLDEN_PASSPORT_READY");
        }
        mode = picked;
        play("choice");
        update();
      }),
  );
  update();
  panel.querySelectorAll("[data-c]").forEach(
    (button) =>
      (button.onclick = () => {
        play("choice");
        const key = button.dataset.c;
        const dest = (window.CITIES && CITIES[key]) || [COUNTRIES[key][1]];
        const fromCountry = state.country;
        if (mode === "legal") {
          if (state.money < legalCost) {
            return notice(
              L("HOUSING_CARS_FLAT_BROKE"),
              L("TIMBER_METALS_YOU_CAN_T_AFFORD_THE"),
              null,
              false,
              brokeRows(legalCost),
            );
          }
          state.money -= legalCost;
          renderStats();
          if (!chance(0.75)) {
            close();
            screen.classList.remove("open");
            say(L("TIMBER_METALS_MY_APPLICATION_TO_EMIGRATE_TO", { COUNTRIES: COUNTRIES[key][0] }));
            notice(
              L("MONEY_AND_APPLICATION_DENIED"),
              L("TIMBER_METALS_YOUR_LEGAL_EMIGRATION_APPLICATION_TO", { COUNTRIES: COUNTRIES[key][0] }),
              null,
              true,
            );
            return typeof saveLife == "function" && saveLife();
          }
        } else if (mode === "illegal") {
          if (state.money < illegalCost) {
            return notice(
              L("HOUSING_CARS_FLAT_BROKE"),
              L("TIMBER_METALS_YOU_CAN_T_AFFORD_THE_2"),
              null,
              false,
              brokeRows(illegalCost),
            );
          }
          state.money -= illegalCost;
          renderStats();
          if (!chance(0.55)) {
            const fine = localPrice(5000);
            state.money = Math.max(0, state.money - fine);
            state.record = (state.record || 0) + 1;
            renderStats();
            close();
            screen.classList.remove("open");
            say(L("TIMBER_METALS_I_WAS_CAUGHT_TRYING_TO", { COUNTRIES: COUNTRIES[key][0], USD: usd(fine) }));
            notice(
              L("TIMBER_METALS_CAUGHT_AT_THE_BORDER"),
              L("TIMBER_METALS_YOU_WERE_CAUGHT_TRYING_TO", { COUNTRIES: COUNTRIES[key][0], USD: usd(fine) }),
              null,
              false,
            );
            return typeof saveLife == "function" && saveLife();
          }
        } else if (!hasGold()) {
          return notice(L("TIMBER_METALS_GOLDEN_PASSPORT_REQUIRED"), L("TIMBER_METALS_BUY_A_GOLDEN_PASSPORT_TO"), null, true);
        }
        leaveCountry(keepHousehold);
        state.country = key;
        state.city = dest[Math.floor(Math.random() * dest.length)];
        state.immigration = {
          method: mode,
          from: fromCountry,
          to: key,
          at: state.age,
        };
        const flag = document.querySelector(".phone > .profile .pflag");
        flag.src = `flags/${key}.png`;
        flag.alt = COUNTRIES[key][0];
        say(
          L("TIMBER_METALS_I_EMIGRATED_TO", { CITY: state.city, COUNTRIES: COUNTRIES[key][0], VALUE: mode === "golden" ? L("TIMBER_METALS_USING_MY_GOLDEN_PASSPORT") : mode === "legal" ? L("TIMBER_METALS_THROUGH_THE_LEGAL_ROUTE") : "illegally" }),
        );
        if (state.job) {
          say(
            L("TIMBER_METALS_I_LOST_MY_JOB_AS", { VALUE: /^[aeiou]/i.test(state.job.t) ? "an" : "a", T: state.job.t }),
          );
          if (state.job.music && state.music) {
            Object.assign(state.music, {
              signed: false,
              band: null,
              former: true,
            });
          }
          state.job = null;
          renderAvatar();
          if (typeof updateDockTab == "function") {
            updateDockTab();
          }
        }
        close();
        screen.classList.remove("open");
        saveLife();
      }),
  );
}
new MutationObserver((mutation) => {
  if (isOldEra()) {
    mutation.forEach((node) =>
      node.addedNodes.forEach((el) => {
        if (el.nodeType === 1 && el.tagName === "P" && !el.classList.contains("news")) {
          if (isModernText(el.textContent)) {
            return el.remove();
          } else {
            if (/elementary school|middle school|high school/i.test(el.textContent)) {
              el.innerHTML = el.innerHTML
                .replace(/Elementary School/g, "Primary School")
                .replace(/elementary school/g, "primary school")
                .replace(/Middle School/g, "Grammar School")
                .replace(/middle school/g, "grammar school")
                .replace(/ High School/g, " Academy")
                .replace(/from high school/g, "from the academy")
                .replace(/high school/g, "the academy");
            }
            return;
          }
        }
      }),
    );
  }
}).observe(log, {
  childList: true,
  subtree: true,
});

// =================================================================================================
// 6. MOVIES
// =================================================================================================
const THEATER = {
  comedy: {
    ico: "emoji/1f602.png",
    stat: FL_I18N.L("LIFE_EVENTS_HAPPINESS"),
    lineup: [2, 4],
    titles: [
      L("TIMBER_METALS_PETER_POONHOUND"),
      L("TIMBER_METALS_DUDE_WHERE_S_MY_KIDNEY"),
      L("TIMBER_METALS_GRANDMA_GOT_TASED"),
      L("TIMBER_METALS_THE_HANGUNDER"),
      L("TIMBER_METALS_MALL_COP_3_ESCALATION"),
      L("TIMBER_METALS_STEP_BROTHERS_IN_LAW"),
      FL_I18N.L("TIMBER_METALS_SUPERFAD"),
      L("TIMBER_METALS_NAPOLEON_DYNAMO"),
      L("TIMBER_METALS_BRIDESMAIDS_GONE_WILD"),
      L("TIMBER_METALS_MEET_THE_FOCKINGTONS"),
      FL_I18N.L("TIMBER_METALS_ZOOLANDERER"),
      L("TIMBER_METALS_HOT_TUB_TIME_MACHINE_4"),
      L("TIMBER_METALS_ANCHORMAN_THE_LEGEND_CONTINUES_AGAIN"),
      L("TIMBER_METALS_DUMB_AND_DUMBEST"),
      L("TIMBER_METALS_THE_41_YEAR_OLD_VIRGIN"),
      L("TIMBER_METALS_NACHO_LIBRE_2_EXTRA_CHEESE"),
      L("TIMBER_METALS_OFFICE_SPACE_INVADERS"),
      L("TIMBER_METALS_TALLADEGA_KNIGHTS"),
      L("TIMBER_METALS_BORAT_JR"),
      L("TIMBER_METALS_WEEKEND_AT_BERNIE_S_COUSIN"),
    ],
  },
  documentary: {
    ico: "emoji/1f9e0.png",
    stat: FL_I18N.L("LIFE_EVENTS_SMARTS"),
    lineup: [0, 2],
    titles: [
      L("TIMBER_METALS_PLANET_DIRT"),
      L("TIMBER_METALS_THE_SECRET_LIFE_OF_PIGEONS"),
      FL_I18N.L("TIMBER_METALS_BLACKFISHING"),
      L("TIMBER_METALS_MARCH_OF_THE_ACCOUNTANTS"),
      L("TIMBER_METALS_FREE_SOLO_CUP"),
      L("TIMBER_METALS_SUPERSIZE_MEAL"),
      L("TIMBER_METALS_MAKING_A_MURDERER_S_SANDWICH"),
      L("TIMBER_METALS_TIGER_PRINCE"),
      L("TIMBER_METALS_INSIDE_THE_MIND_OF_A"),
      L("TIMBER_METALS_COSMOS_BEYOND_URANUS"),
      L("TIMBER_METALS_MY_OCTOPUS_LANDLORD"),
      L("TIMBER_METALS_THE_LAST_BLOCKBUSTER_VIDEO"),
      L("TIMBER_METALS_FYRE_AND_ICE"),
      L("TIMBER_METALS_SEARCHING_FOR_SUGAR_DADDY"),
      L("TIMBER_METALS_JIRO_DREAMS_OF_PIZZA"),
      L("TIMBER_METALS_BOWLING_FOR_COLUMBUS"),
    ],
  },
};
const movieYear = () => {
  const current = state.movies;
  if (current && current.age === state.age) {
    return current;
  }
  const lineup = {};
  for (const [key, movie] of Object.entries(THEATER)) {
    lineup[key] = [...movie.titles].sort(() => Math.random() - 0.5).slice(0, rint(...movie.lineup));
  }
  return (state.movies = {
    age: state.age,
    lineup: lineup,
  });
};
function openMovies() {
  sTitle.textContent = L("TIMBER_METALS_MOVIE_THEATER");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openActivities;
  sList.innerHTML = [
    ["comedy", FL_I18N.L("RELATIONSHIPS_AND_COMEDY"), L("TIMBER_METALS_GO_SEE_A_COMEDY")],
    ["documentary", FL_I18N.L("NAME_FAMILY_DOCUMENTARY"), L("TIMBER_METALS_GO_SEE_A_DOCUMENTARY")],
  ]
    .map(
      ([key, movie, entry]) =>
        `<div class="row" data-mv="${key}"><img src="${THEATER[key].ico}"><div class="t"><b>${movie}</b><span>${entry}</span></div>${DOTS}</div>`,
    )
    .join("");
  sList
    .querySelectorAll("[data-mv]")
    .forEach((button) => (button.onclick = () => movieCard(button.dataset.mv)));
  sList.scrollTop = 0;
  screen.classList.add("open");
}
function movieCard(key) {
  const theater = THEATER[key];
  const titles = movieYear().lineup[key];
  const title = key[0].toUpperCase() + key.slice(1);
  if (!titles.length) {
    return notice(L("RELATIONSHIPS_AND_NO_LUCK"), L("TIMBER_METALS_YOU_ARE_UNABLE_TO_FIND", { KEY: key }), null, true);
  }
  const film = titles[0];
  jCard({
    tag: FL_I18N.L("JOBS_ENTERTAINMENT"),
    iconSrc: theater.ico,
    title: title,
    close: true,
    lead: L("TIMBER_METALS_BOOST_YOUR_BY_GOING_TO", { TO_LOWER_CASE: theater.stat.toLowerCase(), VALUE: key === "comedy" ? "a comedy" : "a documentary" }),
    rows: [
      [FL_I18N.L("TIMBER_METALS_MOVIE"), film],
      [FL_I18N.L("RELATIONSHIPS_AND_GENRE_2"), title],
    ],
    choices: [
      [
        L("TIMBER_METALS_GO_SEE_IT"),
        () => {
          titles.shift();
          screen.classList.remove("open");
          const score = rint(5, 100);
          const gain = Math.max(0, Math.round((score - 20) / 12));
          state.stats[theater.stat] = clamp(state.stats[theater.stat] + gain);
          if (key === "documentary") {
            state.stats.Happiness = clamp(state.stats.Happiness + (score >= 60 ? 1 : 0));
          }
          renderStats();
          say(L("TIMBER_METALS_I_WENT_TO_THE_THEATER", { FILM: film }));
          notice(
            score >= 85
              ? "5 stars"
              : score >= 65
                ? "4 stars"
                : score >= 45
                  ? "3 stars"
                  : score >= 25
                    ? "2 stars"
                    : "1 star",
            L("TIMBER_METALS_YOU_WENT_TO_THE_THEATER", { FILM: film }),
            null,
            true,
            `<div class="ev-bars nb"><b>${FL_I18N.L("RELATIONSHIPS_AND_YOUR_ENJOYMENT")}</b><i><u style="width:${score}%;background:${barCol(score)}"></u></i></div>`,
          );
        },
      ],
    ],
  });
}

// =================================================================================================
// 7. IDENTITY
// =================================================================================================
function openIdentity() {
  syncProfile();
  sTitle.textContent = FL_I18N.L("TIMBER_METALS_IDENTITY_2");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openActivities;
  const row = (id, label, desc) =>
    `<div class="row" data-id="${id}"><img src="identity/${id}.png"><div class="t"><b>${label}</b><span>${desc}</span></div>${DOTS}</div>`;
  sList.innerHTML =
    row("gender", FL_I18N.L("WAR_AND_GENDER_2"), L("TIMBER_METALS_IDENTIFY_YOUR_GENDER")) +
    row("name", L("TIMBER_METALS_NAME_CHANGE"), L("TIMBER_METALS_CHANGE_YOUR_NAME")) +
    row("sexuality", FL_I18N.L("WAR_AND_SEXUALITY"), L("TIMBER_METALS_DECLARE_YOUR_SEXUALITY"));
  sList.scrollTop = 0;
  const cards = {
    gender: genderCard,
    name: nameChangeCard,
    sexuality: sexualityCard,
  };
  sList
    .querySelectorAll("[data-id]")
    .forEach((button) => (button.onclick = () => cards[button.dataset.id]()));
  screen.classList.add("open");
}
const ID_X =
  '<svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg>';
const idCard = (html, tag) => {
  ev.classList.remove("death18");
  ev.innerHTML = `<div class="jcw"><div class="jm-x" id="idX" style="left:-14px;top:-14px">${ID_X}</div>${tag ? `<div class="ev-tag" style="margin-top:12px"><canvas class="ev-av" width="250" height="250"></canvas><span class="who">${state.first} ${SURNAME}</span><span class="kind">${FL_I18N.L("JOBS_AND_YOU")}</span></div>` : `<div class="jm-tag" style="margin-top:12px">${FL_I18N.L("TIMBER_METALS_IDENTITY")}</div>`}${html}</div>`;
  if (tag) {
    ev.querySelector("canvas.ev-av")
      .getContext("2d")
      .drawImage(document.querySelector(".phone > .profile canvas.avatar"), 0, 0);
  }
  ev.style.overflow = "visible";
  const close = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  document.getElementById("idX").onclick = () => {
    play("dismiss");
    close();
  };
  evWrap.classList.add("open");
  return close;
};
const birthGender = () => state.birthGender || PG();
const genderLean = () => {
  return (state.genderLean ??=
    (roll = Math.random()) < 0.9
      ? FL_I18N.L("TIMBER_METALS_CISGENDER")
      : roll < 0.94
        ? "Non-Binary"
        : roll < 0.97
          ? FL_I18N.L("RELATIONSHIPS_AND_GENDERQUEER")
          : FL_I18N.L("TIMBER_METALS_TRANSGENDER"));
  var roll;
};
const genderIdOf = () => state.genderId || FL_I18N.L("TIMBER_METALS_CISGENDER");
function genderCard() {
  const birth = birthGender();
  const trans = FL_I18N.L("TIMBER_METALS_TRANSGENDER_2") + (birth === "m" ? FL_I18N.L("WAR_AND_FEMALE") : FL_I18N.L("WAR_AND_MALE"));
  const options = [FL_I18N.L("TIMBER_METALS_CISGENDER"), FL_I18N.L("RELATIONSHIPS_AND_GENDERQUEER"), "Non-Binary", trans];
  const current = genderLean() === "Transgender" ? trans : genderLean();
  const genderId = genderIdOf();
  const card = idCard(
    `<h4><img src="identity/gender.png" alt=""><span>${FL_I18N.L("WAR_AND_GENDER_2")}</span></h4>
      <div class="lead">${FL_I18N.L("TIMBER_METALS_YOU_ARE_FEELING_TENDENCIES", { TO_LOWER_CASE: current.replace(/ (Fe)?male$/, "").toLowerCase() })}<br><br>${FL_I18N.L("TIMBER_METALS_HOW_DO_YOU_IDENTIFY")}</div>
      <table class="jc"><tbody><tr><td><b>${FL_I18N.L("TIMBER_METALS_BIRTH_GENDER")}</b> ${birth === "f" ? FL_I18N.L("WAR_AND_FEMALE") : FL_I18N.L("WAR_AND_MALE")}</td></tr></tbody></table>
      <label class="hr-lab">${FL_I18N.L("TIMBER_METALS_PICK_YOUR_GENDER_IDENTITY")}</label><div class="hr-sel"><select id="idGender">${options.map((value) => `<option${value === (genderId.startsWith("Transgender") ? trans : genderId) ? " selected" : ""}>${value}</option>`).join("")}</select></div>
      <button class="jm-apply ev-btn dk" id="idYes">${FL_I18N.L("TIMBER_METALS_THAT_FEELS_RIGHT")}</button><button class="jm-apply ev-btn" id="idNo">${FL_I18N.L("TIMBER_METALS_I_M_NOT_SURE")}</button>`,
  );
  document.getElementById("idNo").onclick = () => {
    card();
    say(L("TIMBER_METALS_I_M_STILL_FIGURING_OUT"));
  };
  document.getElementById("idYes").onclick = () => {
    const chosen = document.getElementById("idGender").value;
    card();
    if (chosen === genderId || (chosen === trans && genderId.startsWith("Transgender"))) {
      return notice(FL_I18N.L("WAR_AND_GENDER_2"), L("TIMBER_METALS_YOU_ALREADY_IDENTIFY_AS", { TO_LOWER_CASE: chosen.toLowerCase() }), null, true);
    }
    const wasTrans = genderId.startsWith("Transgender");
    const same = chosen === trans;
    state.birthGender = birth;
    state.genderId = chosen;
    if (wasTrans !== same) {
      state.gender = same ? (birth === "m" ? "f" : "m") : birth;
      faceKey = "";
      renderAvatar();
    }
    fx(
      {
        Happiness: chosen === current ? rint(6, 12) : -rint(2, 6),
      },
      "",
    );
    say(L("TIMBER_METALS_I_CAME_OUT_AS", { TO_LOWER_CASE: chosen.toLowerCase() }));
    notice(
      chosen === current ? L("TIMBER_METALS_FEELS_RIGHT") : FL_I18N.L("TIMBER_METALS_HMM"),
      L("TIMBER_METALS_YOU_NOW_IDENTIFY_AS", { TO_LOWER_CASE: chosen.toLowerCase(), VALUE: chosen === current ? "" : `<br><br>${FL_I18N.L("TIMBER_METALS_IT_DOESN_T_FEEL_QUITE")}` }),
      null,
      true,
    );
  };
}
function nameChangeCard() {
  if (state.age < 18) {
    return notice(L("TIMBER_METALS_NAME_CHANGE"), L("TIMBER_METALS_YOU_MUST_BE_18_TO"), null, true);
  }
  const price = localPrice(200);
  const pg = PG();
  const card = idCard(
    `<h4><img src="identity/name.png" alt=""><span>${FL_I18N.L("TIMBER_METALS_NAME_CHANGE")}</span></h4>
      <div class="lead">${FL_I18N.L("TIMBER_METALS_FILE_A_REQUEST_TO_LEGALLY")}</div>
      <table class="jc"><tbody><tr><td><b>${FL_I18N.L("RELATIONSHIPS_AND_COST")}</b> ${usd(price)}</td></tr></tbody></table>
      <label class="hr-lab">${FL_I18N.L("TIMBER_METALS_FIRST_NAME")}</label><input class="pet-name-in" id="idFirst" maxlength="20" value="${uname(pg)}"><div class="bb-rand" id="idFirstR">${FL_I18N.L("RELATIONSHIPS_AND_PICK_RANDOM")}</div>
      <label class="hr-lab" style="margin-top:14px">${FL_I18N.L("RELATIONSHIPS_AND_LAST_NAME")}</label><input class="pet-name-in" id="idLast" maxlength="20" value="${ulast()}"><div class="bb-rand" id="idLastR">${FL_I18N.L("RELATIONSHIPS_AND_PICK_RANDOM")}</div>
      <button class="jm-apply ev-btn" id="idFile" style="margin-top:22px">${FL_I18N.L("TIMBER_METALS_FILE_A_REQUEST")}</button>`,
    true,
  );
  document.getElementById("idFirstR").onclick = () => {
    document.getElementById("idFirst").value = uname(pg);
  };
  document.getElementById("idLastR").onclick = () => {
    document.getElementById("idLast").value = ulast();
  };
  document.getElementById("idFile").onclick = () => {
    const clean = (raw) =>
      (raw || "")
        .replace(/[<>"&]/g, "")
        .trim()
        .slice(0, 20);
    const first = clean(document.getElementById("idFirst").value);
    const last = clean(document.getElementById("idLast").value);
    if (!first || !last) {
      return;
    }
    card();
    if (first === state.first && last === SURNAME) {
      return notice(L("TIMBER_METALS_NAME_CHANGE"), L("TIMBER_METALS_THAT_S_ALREADY_YOUR_NAME"), null, true);
    }
    if (state.money < price) {
      return notice(
        L("HOUSING_CARS_FLAT_BROKE"),
        L("TIMBER_METALS_YOU_CAN_T_AFFORD_TO"),
        null,
        false,
        brokeRows(price),
      );
    }
    state.money -= price;
    renderStats();
    screen.classList.remove("open");
    const oldName = `${state.first} ${SURNAME}`;
    state.first = first;
    SURNAME = last;
    document.getElementById("pname").textContent = `${first} ${last}`;
    say(L("TIMBER_METALS_I_LEGALLY_CHANGED_MY_NAME", { OLD_NAME: oldName, FIRST: first, LAST: last }));
    notice(
      L("TIMBER_METALS_NEW_ME"),
      `${FL_I18N.L("TIMBER_METALS_YOUR_REQUEST_WAS_APPROVED")}<br><br>${FL_I18N.L("TIMBER_METALS_YOU_ARE_NOW_LEGALLY_KNOWN", { FIRST: first, LAST: last })}`,
      null,
      true,
    );
  };
}
const sexLean = () =>
  (state.sexLean ??=
    state.sexuality === "Gay"
      ? rint(70, 100)
      : state.sexuality === "Bisexual"
        ? rint(34, 66)
        : chance(0.9)
          ? rint(0, 20)
          : rint(21, 60));
function sexualityCard() {
  if (state.age < 13) {
    return notice(FL_I18N.L("WAR_AND_SEXUALITY"), L("TIMBER_METALS_YOU_RE_TOO_YOUNG_TO"), null, true);
  }
  const lean = sexLean();
  const label = lean <= 33 ? FL_I18N.L("WAR_AND_STRAIGHT") : lean <= 66 ? FL_I18N.L("WAR_AND_BISEXUAL") : FL_I18N.L("WAR_AND_GAY");
  const card = idCard(
    `<h4><img src="identity/sexuality.png" alt=""><span>${FL_I18N.L("WAR_AND_SEXUALITY")}</span></h4>
      <div class="lead">${FL_I18N.L("TIMBER_METALS_YOU_ARE_FEELING_TENDENCIES_2", { L: lean <= 15 ? L("TIMBER_METALS_VERY_STRONG_HETEROSEXUAL") : lean <= 33 ? "heterosexual" : lean <= 66 ? "bisexual" : lean <= 85 ? "homosexual" : L("TIMBER_METALS_VERY_STRONG_HOMOSEXUAL") })}<br><br>${FL_I18N.L("TIMBER_METALS_WHAT_ARE_YOU")}</div>
      ${[FL_I18N.L("WAR_AND_STRAIGHT"), FL_I18N.L("WAR_AND_BISEXUAL"), FL_I18N.L("WAR_AND_GAY")].map((option) => `<button class="jm-apply ev-btn${option === label ? " dk" : ""}" data-s="${option}">${FL_I18N.L("TIMBER_METALS_I_M", { TO_LOWER_CASE: option.toLowerCase() })}</button>`).join("")}`,
  );
  ev.querySelectorAll("[data-s]").forEach(
    (button) =>
      (button.onclick = () => {
        const picked = button.dataset.s;
        const current = state.sexuality || FL_I18N.L("WAR_AND_STRAIGHT");
        card();
        if (picked === current) {
          return notice(FL_I18N.L("WAR_AND_SEXUALITY"), L("TIMBER_METALS_YOU_ALREADY_IDENTIFY_AS", { TO_LOWER_CASE: picked.toLowerCase() }), null, true);
        }
        state.sexuality = picked;
        fx(
          {
            Happiness: picked === label ? rint(5, 12) : -rint(3, 8),
          },
          "",
        );
        say(L("TIMBER_METALS_I_CAME_OUT_AS", { TO_LOWER_CASE: picked.toLowerCase() }));
        notice(
          picked === label ? L("TIMBER_METALS_OUT_AND_PROUD") : FL_I18N.L("TIMBER_METALS_HMM"),
          L("TIMBER_METALS_YOU_NOW_IDENTIFY_AS", { TO_LOWER_CASE: picked.toLowerCase(), VALUE: picked === label ? "" : `<br><br>${FL_I18N.L("TIMBER_METALS_IT_DOESN_T_FEEL_QUITE")}` }),
          null,
          true,
        );
      }),
  );
}

// =================================================================================================
// 8. UNDERGROUND FIGHTER LOOKS
// =================================================================================================
const UFM = (kind) => {
  new Audio(`sounds/a16_SFX_UFM_${kind}.wav`).play().catch(() => {});
};
const UF_X =
  '<svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg>';
const ufFighter = (name) => ({
  g: name,
  first: uname(name),
  last: any(LAST),
  age: rint(21, 36),
  look: null,
  odds: rint(1, 9),
});

// =================================================================================================
// 9. LAWSUITS
// =================================================================================================
const SUIT_YEARS = 3;
function addSuit({ name: name, who: who, reason: reason, strength = 0.45, scale = 20000, org = false }) {
  if (name && !state.dead) {
    state.suits = (state.suits || []).filter((suit) => suit.name !== name || suit.reason !== reason);
    state.suits.push({
      name: name,
      who: who,
      reason: reason,
      strength: strength,
      org: org,
      scale: Math.max(1000, Math.round(scale)),
      until: state.age + SUIT_YEARS,
    });
  }
}
const openSuits = () => (state.suits || []).filter((suit) => suit.until >= state.age);
const nice = (value) => {
  const unit = 10 ** Math.max(0, Math.floor(Math.log10(value)) - 1);
  return Math.max(100, Math.round(value / unit) * unit);
};
const SUIT_FIRMS = [
  L("TIMBER_METALS_BUCKLEY_ASSOCIATES"),
  L("TIMBER_METALS_HAYES_ASSOCIATES"),
  L("TIMBER_METALS_CHISLEHURST_ASSOCIATES"),
  L("TIMBER_METALS_GOLDBERG_LAW_GROUP"),
  L("TIMBER_METALS_PIERCE_PIERCE"),
  L("TIMBER_METALS_WHITMORE_LEGAL"),
  L("TIMBER_METALS_STERLING_SONS"),
  L("TIMBER_METALS_DEWEY_CHEATHAM_HOWE"),
  L("TIMBER_METALS_RAMIREZ_LAW_OFFICES"),
  L("TIMBER_METALS_KOWALSKI_PARTNERS"),
  L("TIMBER_METALS_ABERNATHY_LOWE"),
  L("TIMBER_METALS_BLACKWOOD_LEGAL"),
];
const SUIT_WIN = [
  [L("TIMBER_METALS_WHEN_THERE_S_A_WILL"), FL_I18N.L("TIMBER_METALS_JUSTICE"), "Cha-ching", L("TIMBER_METALS_CASE_CLOSED")],
  [L("TIMBER_METALS_DON_T_CATCH_ME_IN"), FL_I18N.L("TIMBER_METALS_OBJECTION"), L("TIMBER_METALS_NOT_GUILTY"), FL_I18N.L("TIMBER_METALS_OVERRULED")],
];
const SUIT_REACT = [
  "{n} burst into tears as the verdict was read.",
  "{n} called you a gold digger on the courthouse steps.",
  "{n} laughed at you as you left the courtroom.",
  "{n} threatened to kill you as you left the courtroom.",
  "{n} stormed out of the courtroom.",
  "{n} shook your hand and apologized.",
];
function openLawsuit() {
  const suits = openSuits();
  if (!suits.length) {
    return notice(
      FL_I18N.L("TIMBER_METALS_LAWSUIT"),
      `${FL_I18N.L("TIMBER_METALS_YOU_DON_T_HAVE_ANYONE")}<br><br>${FL_I18N.L("TIMBER_METALS_WHEN_SOMEONE_WRONGS_YOU_YOU")}`,
      null,
      true,
    );
  }
  ev.classList.remove("death18");
  ev.innerHTML = `<div class="jcw"><div class="jm-x" id="lsX" style="left:-14px;top:-14px">${ID_X}</div><div class="jm-tag" style="margin-top:12px">${FL_I18N.L("HOUSING_CARS_LEGAL")}</div>
      <h4><img src="act/lawsuit.png" alt=""><span>${FL_I18N.L("TIMBER_METALS_LAWSUIT")}</span></h4>
      <div class="lead">${FL_I18N.L("TIMBER_METALS_FILE_A_LAWSUIT_AGAINST_SOMEONE")}</div>
      <label class="hr-lab">${FL_I18N.L("CRIME_AND_PICK_YOUR_TARGET")}</label><div class="hr-sel"><select id="lsWho">${suits.map((suit, index) => `<option value="${index}">${suit.name} (${suit.who})</option>`).join("")}</select></div>
      <button class="jm-apply ev-btn" id="lsGo">${FL_I18N.L("TIMBER_METALS_FIND_A_LAW_FIRM")}</button></div>`;
  ev.style.overflow = "visible";
  document.getElementById("lsX").onclick = () => {
    play("dismiss");
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  document.getElementById("lsGo").onclick = () => lawFirmCard(suits[+document.getElementById("lsWho").value]);
  evWrap.classList.add("open");
}
function lawFirmCard(suit) {
  const prices = [0.5, 1, 2, 4, 8].map((mult) =>
    localPrice(nice(suit.scale * mult * (0.9 + Math.random() * 0.2))),
  );
  const firms = [...SUIT_FIRMS].sort(() => Math.random() - 0.5).slice(0, 3);
  const ranges = [
    [0.25, 0.35],
    [0.6, 0.8],
    [1.1, 1.3],
  ].map(([lo, hi]) => localPrice(nice(prices[1] * (lo + Math.random() * (hi - lo)))));
  ev.innerHTML = `<div class="jcw"><div class="jm-x" id="lsX" style="left:-14px;top:-14px">${ID_X}</div><div class="jm-tag" style="margin-top:12px">${FL_I18N.L("HOUSING_CARS_LEGAL")}</div>
      <h4><img src="act/lawsuit.png" alt=""><span>${FL_I18N.L("JOBS_LAW_FIRM")}</span></h4>
      <div class="lead">${FL_I18N.L("TIMBER_METALS_WHICH_LOCAL_LAW_FIRM_WILL", { NAME: suit.name, REASON: suit.reason })}</div>
      <table class="jc"><tbody>${firms.map((label, index) => `<tr><td><b>${label}:</b> ${usd(ranges[index])}</td></tr>`).join("")}</tbody></table>
      <label class="hr-lab">${FL_I18N.L("TIMBER_METALS_PICK_YOUR_DAMAGES")}</label><div class="hr-sel"><select id="lsDmg">${prices.map((price, index) => `<option value="${index}"${index === 1 ? " selected" : ""}>${usd(price)}</option>`).join("")}</select></div>
      ${firms.map((firm, idx) => `<button class="jm-apply ev-btn" data-f="${idx}">${firm}</button>`).join("")}</div>`;
  const close = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  document.getElementById("lsX").onclick = () => {
    play("dismiss");
    close();
  };
  ev.querySelectorAll("[data-f]").forEach(
    (button) =>
      (button.onclick = () => {
        const firm = +button.dataset.f;
        const level = +document.getElementById("lsDmg").value;
        const fee = ranges[firm];
        const cut = prices[level];
        close();
        if (state.money < fee) {
          return notice(
            L("HOUSING_CARS_FLAT_BROKE"),
            L("TIMBER_METALS_YOU_CAN_T_AFFORD_TO_2", { FIRMS: firms[firm] }),
            null,
            false,
            brokeRows(fee),
          );
        }
        state.money -= fee;
        renderStats();
        screen.classList.remove("open");
        state.suits = state.suits.filter((other) => other !== suit);
        const odds = Math.max(
          0.05,
          Math.min(
            0.92,
            suit.strength +
              (window.FL_LAWYERS && FL_LAWYERS.civilBonus ? FL_LAWYERS.civilBonus() : 0) +
              [0, 0.12, 0.22][firm] -
              [0, 0.05, 0.1, 0.18, 0.28][level],
          ),
        );
        const who = `${/^(your|my) /i.test(suit.who) ? "" : "your "}${suit.who.toLowerCase()}, ${suit.name}`;
        say(L("TIMBER_METALS_I_HIRED_FOR_TO_SUE", { FIRMS: firms[firm], USD: usd(fee), NAME: suit.name, REASON: suit.reason }));
        if (!chance(odds)) {
          say(L("TIMBER_METALS_I_LOST_MY_LAWSUIT_AGAINST", { NAME: suit.name }));
          return notice(
            pickR(SUIT_WIN[1]),
            L("TIMBER_METALS_YOU_LOST_YOUR_LAWSUIT_AGAINST", { WHO: who, REASON: suit.reason }),
            null,
            true,
            `<table class="nt"><tr><td><b>${FL_I18N.L("TIMBER_METALS_LEGAL_FEES")}</b> ${usd(fee)}</td></tr></table>`,
          );
        }
        state.money += cut;
        renderStats();
        new Audio("sounds/a16_sndCasinoWin1.wav").play().catch(() => {});
        say(L("TIMBER_METALS_I_WON_MY_LAWSUIT_AGAINST", { NAME: suit.name, USD: usd(cut) }));
        const plaintiff = suit.org
          ? `${suit.name} ${pickR([L("TIMBER_METALS_ANNOUNCED_IT_WOULD_APPEAL_THE"), L("TIMBER_METALS_REFUSED_TO_COMMENT"), L("TIMBER_METALS_BLAMED_THE_RULING_ON_A")])}`
          : pickR(SUIT_REACT).replace("{n}", `Your ${suit.who.toLowerCase()}, ${suit.name},`);
        notice(
          pickR(SUIT_WIN[0]),
          `${FL_I18N.L("TIMBER_METALS_YOU_WON_YOUR_LAWSUIT_AGAINST", { WHO: who, REASON: suit.reason })}<br><br>${plaintiff}`,
          null,
          true,
          `<table class="nt"><tr><td><b>${FL_I18N.L("TIMBER_METALS_LEGAL_FEES")}</b> ${usd(fee)}</td></tr><tr><td><b>${FL_I18N.L("TIMBER_METALS_PAYOUT")}</b> ${usd(cut)}</td></tr></table>`,
        );
      }),
  );
}

// =================================================================================================
// 10. LOTTERY
// =================================================================================================
const LOTTO_TEN = 0.01;
const LOTTO_ONE = 0.005;
const lottoPot = () => {
  if (!state.lotto || state.lotto.age !== state.age) {
    state.lotto = {
      age: state.age,
      pot: localPrice(rint(15, 80) * 1000000 + rint(0, 999999)),
    };
  }
  return state.lotto.pot;
};
function openLottery() {
  const price = localPrice(5);
  const pot = lottoPot();
  if (state.lottoYear !== state.age) {
    state.lottoYear = state.age;
    state.lottoBought = 0;
  }
  const bought = () => state.lottoBought || 0;
  ev.classList.remove("death18");
  ev.innerHTML = `<div class="jcw"><div class="jm-x" id="ltX" style="left:-14px;top:-14px">${ID_X}</div><div class="jm-tag" style="margin-top:12px">${FL_I18N.L("TIMBER_METALS_LEISURE")}</div>
      <h4><img src="emoji/1f4b0.png" alt=""><span>${FL_I18N.L("SPEND_EVENTS_LOTTERY")}</span></h4>
      <div class="lead">${FL_I18N.L("TIMBER_METALS_BUY_A_LOTTERY_TICKET_TODAY")}</div>
      <table class="jc"><tbody><tr><td><b>${FL_I18N.L("TIMBER_METALS_TICKET_COST")}</b> ${usd(price)}</td></tr><tr><td><b>${FL_I18N.L("TIMBER_METALS_JACKPOT")}</b> ${usd(pot)}</td></tr><tr><td><b>${FL_I18N.L("TIMBER_METALS_TICKETS_THIS_YEAR")}</b> ${bought()} / 1000</td></tr></tbody></table>
      <div class="lead" style="font-size:12px">Odds: 1 ticket = 0.5%, 10+ tickets = 1%. Maximum 1,000 tickets per year.</div>
      <button class="jm-apply ev-btn" data-n="1">${FL_I18N.L("TIMBER_METALS_BUY_1_TICKET")}</button><button class="jm-apply ev-btn" data-n="10">${FL_I18N.L("TIMBER_METALS_BUY_10_TICKETS")}</button><button class="jm-apply ev-btn" data-n="50">${FL_I18N.L("TIMBER_METALS_BUY_50_TICKETS")}</button><button class="jm-apply ev-btn" data-n="100">${FL_I18N.L("TIMBER_METALS_BUY_100_TICKETS")}</button></div>`;
  ev.style.overflow = "visible";
  const close = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  document.getElementById("ltX").onclick = () => {
    play("dismiss");
    close();
  };
  ev.querySelectorAll("[data-n]").forEach(
    (button) =>
      (button.onclick = () => {
        const count = +button.dataset.n;
        const cost = price * count;
        const remaining = 1000 - bought();
        if (count > remaining) {
          close();
          return notice(
            L("TIMBER_METALS_ANNUAL_LIMIT"),
            L("TIMBER_METALS_YOU_CAN_ONLY_BUY_MORE", { REMAINING: remaining, VALUE: remaining === 1 ? "" : "s" }),
            null,
            true,
          );
        }
        close();
        if (state.money < cost) {
          return notice(
            L("HOUSING_CARS_FLAT_BROKE"),
            L("TIMBER_METALS_YOU_CAN_T_AFFORD", { VALUE: count === 1 ? L("TIMBER_METALS_A_LOTTERY_TICKET") : L("TIMBER_METALS_LOTTERY_TICKETS", { COUNT: count }) }),
            null,
            false,
            brokeRows(cost),
          );
        } else {
          state.money -= cost;
          state.lottoBought = bought() + count;
          renderStats();
          screen.classList.remove("open");
          say(count === 1 ? L("TIMBER_METALS_I_BOUGHT_A_LOTTERY_TICKET") : L("TIMBER_METALS_I_BOUGHT_LOTTERY_TICKETS", { COUNT: count }));
          if (chance(count >= 10 ? LOTTO_TEN : LOTTO_ONE)) {
            state.money += pot;
            state.lotto = null;
            state.lottoWins = (state.lottoWins || 0) + 1;
            renderStats();
            new Audio("sounds/a16_sndCasinoWin1.wav").play().catch(() => {});
            say(L("TIMBER_METALS_I_WON_THE_LOTTERY_JACKPOT", { USD: usd(pot) }));
            notice(L("TIMBER_METALS_OH_MY_GOD"), L("TIMBER_METALS_YOU_WON_THE_LOTTERY_JACKPOT", { USD: usd(pot) }), null, true);
            return;
          } else {
            return notice("Jackpot...not!", L("TIMBER_METALS_YOU_DID_NOT_WIN_THE"), null, true);
          }
        }
      }),
  );
  evWrap.classList.add("open");
}

// =================================================================================================
// 11. ADOPTION
// =================================================================================================
function openAdoption() {
  if (state.age < 21) {
    return notice(L("JOBS_AND_TOO_YOUNG_2"), L("TIMBER_METALS_YOU_MUST_BE_AT_LEAST"), null, true);
  }
  const costOf = (age) => localPrice(12000 + age * 800);
  let gender = PG() === "f" ? "f" : "m";
  let age = 6;
  let selected = 0;
  let picks = [];
  let name = uname(gender);
  const newPicks = () => {
    picks = [0, 1, 2].map(() => randomLook(gender, age));
    selected = 0;
  };
  const close = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  const draw = () => {
    ev.classList.remove("death18");
    ev.innerHTML = `<div class="jcw"><div class="jm-x" id="adX" style="left:-14px;top:-14px">${ID_X}</div><div class="jm-tag" style="margin-top:12px">${FL_I18N.L("KID_EVENTS_FAMILY")}</div>
      <h4><img src="act/adoption.png" alt=""><span>${FL_I18N.L("TIMBER_METALS_ADOPTION")}</span></h4>
      <div class="lead">${FL_I18N.L("TIMBER_METALS_CHOOSE_A_CHILD_TO_WELCOME")}</div>
      <table class="jc"><tbody><tr><td><b>${FL_I18N.L("TIMBER_METALS_ADOPTION_COST")}</b> ${usd(costOf(age))}</td></tr><tr><td><b>${FL_I18N.L("TIMBER_METALS_YOUR_AGE")}</b> ${state.age}</td></tr></tbody></table>
      <label class="hr-lab">${FL_I18N.L("GAME_HTML_AGE")}</label><div class="hr-sel"><select id="adAge">${Array.from(
      {
        length: 19,
      },
      (_, ageOpt) =>
        `<option value="${ageOpt}"${ageOpt === age ? " selected" : ""}>${FL_I18N.L("TIMBER_METALS_YEAR_OLD", { AGE_OPT: ageOpt, VALUE: ageOpt === 1 ? "" : "s", VALUE_2: ageOpt < 3 ? "Baby" : ageOpt < 13 ? "Child" : ageOpt < 18 ? "Teen" : "Adult" })}</option>`,
    ).join(
      "",
    )}</select></div>
      <label class="hr-lab">${FL_I18N.L("WAR_AND_GENDER_2")}</label><div class="hr-sel"><select id="adGender"><option value="f"${gender === "f" ? " selected" : ""}>${FL_I18N.L("RELATIONSHIPS_AND_GIRL")}</option><option value="m"${gender === "m" ? " selected" : ""}>${FL_I18N.L("RELATIONSHIPS_AND_BOY")}</option></select></div>
      <label class="hr-lab">${FL_I18N.L("WAR_AND_NAME")}</label><input class="pet-name-in" id="adName" maxlength="20" value="${name}"><div class="bb-rand" id="adRand">${FL_I18N.L("RELATIONSHIPS_AND_PICK_RANDOM")}</div>
      <label class="hr-lab">${FL_I18N.L("TIMBER_METALS_LAST_NAME")}</label><div class="hr-sel"><select id="adLast"><option>${SURNAME}</option><option>${ulast()}</option><option>${ulast()}</option></select></div>
      <label class="hr-lab" style="margin-top:14px">${FL_I18N.L("TIMBER_METALS_APPEARANCE")}</label><div class="bb-rand" id="adLook">${FL_I18N.L("TIMBER_METALS_NEW_LOOKS")}</div>
      <div class="adopt-faces" style="display:flex;gap:8px;justify-content:center;margin:6px 0 12px">${picks.map((pick, key) => `<div class="adopt-face" data-k="${key}" style="cursor:pointer;padding:4px;border:2px solid ${key === selected ? "#4da3ff" : "transparent"};border-radius:12px;background:${key === selected ? "rgba(77,163,255,.18)" : "transparent"}"></div>`).join("")}</div>
      <button class="jm-apply ev-btn" id="adGo">${FL_I18N.L("TIMBER_METALS_ADOPT", { NAME: name })}</button></div>`;
    ev.querySelectorAll(".adopt-face").forEach((face, index) => {
      face.replaceWith(npcFace(picks[index], gender, age, "happy", "ev-av"));
      if (face.dataset) {
        face.classList.add("adopt-face");
      }
    });
    ev.querySelectorAll(".ev-av").forEach((button, key) => {
      button.dataset.k = key;
      button.style.cursor = "pointer";
      button.style.padding = "4px";
      button.style.borderRadius = "12px";
      button.style.border = `2px solid ${key === selected ? "#4da3ff" : "transparent"}`;
      button.onclick = () => {
        selected = key;
        const typed = document.getElementById("adName").value;
        draw();
        document.getElementById("adName").value = typed;
      };
    });
    document.getElementById("adX").onclick = () => {
      play("dismiss");
      close();
    };
    document.getElementById("adAge").onchange = (event) => {
      age = +event.target.value;
      newPicks();
      draw();
    };
    document.getElementById("adGender").onchange = (event) => {
      gender = event.target.value;
      name = uname(gender);
      newPicks();
      draw();
    };
    document.getElementById("adRand").onclick = () => {
      document.getElementById("adName").value = uname(gender);
    };
    document.getElementById("adLook").onclick = () => {
      newPicks();
      draw();
    };
    document.getElementById("adGo").onclick = () => {
      const first =
        (document.getElementById("adName").value || "")
          .replace(/[<>"&]/g, "")
          .trim()
          .slice(0, 20) || uname(gender);
      const last = document.getElementById("adLast").value || SURNAME;
      const cost = costOf(age);
      if (state.money < cost) {
        return notice(
          L("HOUSING_CARS_FLAT_BROKE"),
          L("TIMBER_METALS_YOU_CAN_T_AFFORD_THE_3", { USD: usd(cost) }),
          null,
          false,
          brokeRows(cost),
        );
      }
      state.money -= cost;
      state.family.push({
        kind: "child",
        g: gender,
        first,
        last,
        ageOffset: age - state.age,
        look: {
          ...picks[selected],
        },
        rel: rint(70, 100),
        otherParent: state.spouse ? `${state.spouse.first} ${state.spouse.last}` : L("TIMBER_METALS_ADOPTION_AGENCY"),
        smarts: rint(20, 100),
        looks: rint(20, 100),
        adopted: true,
        adoptedAge: age,
        adoptedAt: state.age,
      });
      state.stats.Happiness = clamp(state.stats.Happiness + 12);
      play("baby");
      renderStats();
      close();
      screen.classList.remove("open");
      say(L("TIMBER_METALS_I_ADOPTED_A_YEAR_OLD", { AGE: age, VALUE: gender === "f" ? "girl" : "boy", FIRST: first, LAST: last }));
      notice(
        L("TIMBER_METALS_A_NEW_FAMILY_MEMBER"),
        L("TIMBER_METALS_YOU_ADOPTED_AGE_IS_NOW", { FIRST: first, LAST: last, AGE: age, FIRST_2: first }),
        null,
        true,
      );
      if (typeof saveLife == "function") {
        saveLife();
      }
    };
  };
  newPicks();
  ev.style.overflow = "visible";
  draw();
  evWrap.classList.add("open");
}

// =================================================================================================
// 12. FIGHT BETTING
// =================================================================================================
function openFightBetting() {
  const price = localPrice(100);
  const fighters = [0, 1].map(() => {
    const gender = chance(0.8) ? "m" : "f";
    const fighter = ufFighter(gender);
    let info = ufFighter(gender);
    while (info.last === fighter.last) {
      info = ufFighter(gender);
    }
    fighter.look = randomLook(gender, fighter.age);
    info.look = randomLook(gender, info.age);
    return [fighter, info];
  });
  ev.classList.remove("death18");
  ev.innerHTML = `<div class="jcw"><div class="jm-x" id="ufX" style="left:-14px;top:-14px">${UF_X}</div><div class="jm-tag" style="margin-top:12px">${FL_I18N.L("TIMBER_METALS_LEISURE")}</div>
      <h4><img src="fight/icon.png" alt=""><span>${FL_I18N.L("TIMBER_METALS_FIGHT_BETTING")}</span></h4>
      <div class="lead">${FL_I18N.L("TIMBER_METALS_GO_TO_AN_ULTIMATE_FIGHTING")}</div>
      <table class="jc"><tbody><tr><td><b>${FL_I18N.L("TIMBER_METALS_ADMISSION")}</b> ${usd(price)}</td></tr></tbody></table>
      ${fighters.map(([fighter, index], label) => `<button class="jm-apply ev-btn" data-b="${label}">${fighter.last} v. ${index.last}</button>`).join("")}</div>`;
  ev.style.overflow = "visible";
  const close = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  document.getElementById("ufX").onclick = () => {
    play("dismiss");
    close();
  };
  ev.querySelectorAll("[data-b]").forEach(
    (button) =>
      (button.onclick = () => {
        const pair = fighters[+button.dataset.b];
        if (state.money < price) {
          close();
          return notice(L("HOUSING_CARS_FLAT_BROKE"), L("TIMBER_METALS_YOU_CAN_T_AFFORD_THE_4"), null, false, brokeRows(price));
        }
        state.money -= price;
        renderStats();
        screen.classList.remove("open");
        say(
          L("TIMBER_METALS_I_WENT_TO_AN_ULTIMATE", { FIRST: pair[0].first, LAST: pair[0].last, FIRST_2: pair[1].first, LAST_2: pair[1].last }),
        );
        fightBetCard(pair);
      }),
  );
  evWrap.classList.add("open");
}
function fightBetCard(pair) {
  const [left, right] = pair;
  const maxBet = Math.max(1, Math.min(state.money, 1000000));
  ev.style.overflow = "";
  ev.innerHTML = `<div class="jcw"><div class="jm-tag" style="margin-top:12px">${FL_I18N.L("TIMBER_METALS_FIGHT")}</div>
      <h4><img src="fight/icon.png" alt=""><span>${left.last} vs ${right.last}</span></h4>
      <div class="lead">${FL_I18N.L("TIMBER_METALS_THIS_ULTIMATE_FIGHTING_LEAGUE_MATCH", { LAST: left.last, LAST_2: right.last })}<br><br>${FL_I18N.L("TIMBER_METALS_PLACE_YOUR_BETS")}</div>
      <table class="jc"><tbody><tr><td><b>${FL_I18N.L("RELATIONSHIPS_AND_BANK_BALANCE")}</b> ${usd(state.money)}</td></tr><tr><td><b>${FL_I18N.L("TIMBER_METALS_S_ODDS", { LAST: left.last })}</b> ${left.odds}:1</td></tr><tr><td><b>${FL_I18N.L("TIMBER_METALS_S_ODDS", { LAST: right.last })}</b> ${right.odds}:1</td></tr></tbody></table>
      <label class="hr-lab">${FL_I18N.L("TIMBER_METALS_PICK_YOUR_FIGHTER")}</label><div class="hr-sel"><select id="ufPick"><option value="0">${left.last}</option><option value="1">${right.last}</option></select></div>
      ${state.money >= 1 ? `<div class="gm-row"><span class="hr-lab" style="margin:0">${FL_I18N.L("SCHOOL_EVENTS_BET")}</span><b id="ufAmt">${usd(1)}</b></div>
      <input type="range" class="gm-range" id="ufRange" min="1" max="${maxBet}" value="1">
      <button class="jm-apply ev-btn" id="ufBet">${FL_I18N.L("TIMBER_METALS_PLACE_A_BET")}</button>` : ""}
      <button class="jm-apply ev-btn" id="ufWatch">${FL_I18N.L("TIMBER_METALS_I_LL_JUST_WATCH")}</button></div>`;
  const range = document.getElementById("ufRange");
  if (range) {
    const sliderBet = () =>
      Math.max(1, Math.round(((+range.value - 1) / Math.max(1, maxBet - 1)) ** 2 * (maxBet - 1) + 1));
    range.oninput = () => (document.getElementById("ufAmt").textContent = usd(sliderBet()));
    document.getElementById("ufBet").onclick = () => {
      const bet = sliderBet();
      const pick = +document.getElementById("ufPick").value;
      state.money -= bet;
      renderStats();
      UFM("PlaceFightBet");
      say(L("TIMBER_METALS_I_BET_THAT_WOULD_WIN", { USD: usd(bet), FIRST: pair[pick].first, LAST: pair[pick].last }));
      fightNight(pair, pick, bet);
    };
  }
  document.getElementById("ufWatch").onclick = () => fightNight(pair, -1, 0);
  evWrap.classList.add("open");
}
function fightNight(pair, pick, bet) {
  const [left, right] = pair;
  const fighters = [left, right];
  const winner = chance(right.odds / (left.odds + right.odds)) ? 0 : 1;
  const loser = 1 - winner;
  ev.style.overflow = "";
  ev.style.overflowX = "hidden";
  ev.innerHTML = `<div class="uf-flash"></div><div class="jcw"><div class="jm-tag" style="margin-top:12px">${FL_I18N.L("FIGHTER_FIGHT_NIGHT")}</div>
      <h4><img src="fight/icon.png" alt=""><span>${left.last} vs ${right.last}</span></h4>
      <table class="jc" style="margin-bottom:6px"><tbody>${pick >= 0 ? `<tr><td><b>${FL_I18N.L("TIMBER_METALS_YOUR_FIGHTER")}</b> ${fighters[pick].last}</td></tr><tr><td><b>${FL_I18N.L("TIMBER_METALS_YOUR_BET")}</b> ${usd(bet)}</td></tr>` : `<tr><td>${FL_I18N.L("SCHOOL_AND_YOU_RE_JUST_HERE_TO")}</td></tr>`}</tbody></table>
      <div class="uf-ring">${fighters.map((fighter, index) => `<div class="uf-f" data-f="${index}"><div class="uf-body"><i></i>\n        <img class="uf-g l" src="fight/glove-${index ? "blue" : "red"}-left.png" alt=""><img class="uf-g r" src="fight/glove-${index ? "blue" : "red"}-right.png" alt=""></div></div>`).join("")}</div>
      <div class="uf-hp">${fighters.map((fighter) => `<div>${fighter.last}<div class="uf-bar"><u></u></div></div>`).join("")}</div>
      <div class="uf-win" id="ufWin"></div>
      <button class="jm-apply ev-btn" id="ufGo">${FL_I18N.L("FIGHTER_LET_S_GET_IT_ON")}</button></div>`;
  const flash = ev.querySelector(".uf-flash");
  const faces = [...ev.querySelectorAll(".uf-f")];
  const bars = [...ev.querySelectorAll(".uf-bar u")];
  faces.forEach((faceEl, index) =>
    faceEl
      .querySelector("i")
      .replaceWith(npcFace(fighters[index].look, fighters[index].g, fighters[index].age, "happy")),
  );
  const stats = [
    {
      x: 0.3,
      y: 0.4,
      tx: 0.3,
      ty: 0.4,
      hp: 100,
      rot: 0,
    },
    {
      x: 0.7,
      y: 0.58,
      tx: 0.7,
      ty: 0.58,
      hp: 100,
      rot: 0,
    },
  ];
  const reset = () =>
    stats.forEach((dot, index) => {
      faces[index].style.left = dot.x * 100 + "%";
      faces[index].style.top = dot.y * 100 + "%";
      faces[index].style.transform = `translate(-50%,-50%) rotate(${dot.rot}deg)`;
    });
  const place = (x, y) => {
    const dx = x - 0.5;
    const dy = y - 0.5;
    const dist = Math.hypot(dx, dy);
    if (dist > 0.3) {
      return [0.5 + (dx / dist) * 0.3, 0.5 + (dy / dist) * 0.3];
    } else {
      return [x, y];
    }
  };
  reset();
  let done = false;
  document.getElementById("ufGo").onclick = (event) => {
    event.currentTarget.remove();
    UFM("ReadyToRumble");
    let last = performance.now();
    let endAt = 0.9;
    let time = 0;
    let shake = [0, 0];
    let hit = null;
    const target = {
      x: 0.5,
      y: 0.5,
    };
    const hitTurn = () => {
      const hitter = chance(stats[loser].hp < 30 ? 0.8 : 0.6) ? winner : loser;
      const victim = 1 - hitter;
      const attacker = stats[hitter];
      const defender = stats[victim];
      if (Math.hypot(attacker.x - defender.x, attacker.y - defender.y) > 0.32) {
        return;
      }
      const glove = faces[hitter].querySelectorAll(".uf-g")[rint(0, 1)];
      const dxs = defender.x - attacker.x;
      const dyh = defender.y - attacker.y;
      const len = Math.hypot(dxs, dyh) || 1;
      glove.style.transform = `translate(${(dxs / len) * 120}%,${(dyh / len) * 120}%) scale(1.15)`;
      setTimeout(() => {
        glove.style.transform = "";
      }, 140);
      setTimeout(() => {
        if (done) {
          return;
        }
        if (chance(0.25)) {
          return UFM(any(["BlockedHit", "BlockedHit_2", "BlockedHit_3"]));
        }
        const dmg = victim === winner ? rint(7, 13) : rint(16, 26);
        defender.hp = victim === winner ? Math.max(18, defender.hp - dmg) : defender.hp - dmg;
        ((idx) => {
          const hpLeft = Math.max(0, stats[idx].hp);
          bars[idx].style.width = hpLeft + "%";
          bars[idx].style.background = hpLeft > 50 ? "#2fa03b" : hpLeft > 25 ? "#f5841f" : "#d0312d";
        })(victim);
        UFM(any([FL_I18N.L("TIMBER_METALS_HIT"), "Hit_2", "Hit_3", "Hit_4", "HitDouble"]));
        flash.classList.remove("on");
        flash.offsetWidth;
        flash.classList.add("on");
        [defender.x, defender.y] = place(defender.x + (dxs / len) * 0.05, defender.y + (dyh / len) * 0.05);
        if (defender.hp <= 0) {
          done = true;
          UFM(any([FL_I18N.L("TIMBER_METALS_KNOCKOUT"), "Knockout_2", "Knockout_3"]));
          const dir = dxs >= 0 ? 1 : -1;
          hit = {
            t: 0,
            x0: defender.x,
            y0: defender.y,
            x1: dir > 0 ? 1.35 : -0.35,
            y1: defender.y + (dyh / len) * 0.25,
          };
        }
      }, 80);
    };
    const frame = (now) => {
      const dt = Math.min(50, now - last) / 1000;
      last = now;
      time += dt;
      if (hit) {
        hit.t += dt / 0.55;
        const fighter = stats[loser];
        const ease = 1 - (1 - Math.min(1, hit.t)) ** 2;
        fighter.x = hit.x0 + (hit.x1 - hit.x0) * ease;
        fighter.y = hit.y0 + (hit.y1 - hit.y0) * ease;
        fighter.rot += dt * 1100;
        const other = stats[winner];
        other.x += (0.5 - other.x) * Math.min(1, dt * 1.6);
        other.y += (0.52 - other.y) * Math.min(1, dt * 1.6);
        reset();
        if (hit.t >= 1 && !hit.hit) {
          hit.hit = true;
          UFM(any(["PostKnockoutWallImpact", "PostKnockoutWallImpact_2"]));
        }
        if (hit.t < 3.2) {
          return requestAnimationFrame(frame);
        } else {
          return (() => {
            const champ = fighters[winner];
            const winName = `${champ.first} ${champ.last}`;
            const won = pick === winner;
            document.getElementById("ufWin").textContent = winName;
            setTimeout(() => {
              document.getElementById("ufWin").textContent = FL_I18N.L("TIMBER_METALS_WON", { WIN_NAME: winName });
              UFM("BettingFightEnds");
            }, 900);
            setTimeout(() => {
              evWrap.classList.remove("open");
              ev.style.overflow = "";
              ev.style.overflowX = "";
              const winnings = bet * fighters[pick < 0 ? 0 : pick].odds;
              if (pick < 0) {
                say(L("TIMBER_METALS_WON_THE_ULTIMATE_FIGHTING_LEAGUE", { WIN_NAME: winName }));
                return notice(L("TIMBER_METALS_DING_DING"), L("TIMBER_METALS_WON_THE_MATCH", { WIN_NAME: winName }), null, true);
              }
              if (won) {
                state.money += bet + winnings;
                renderStats();
                new Audio("sounds/a16_sndCasinoWin1.wav").play().catch(() => {});
                say(L("TIMBER_METALS_I_WON_AFTER_BETTING_THAT", { USD: usd(winnings), WIN_NAME: winName }));
                return notice(
                  L("TIMBER_METALS_DING_DING"),
                  `${FL_I18N.L("TIMBER_METALS_WON_THE_MATCH", { WIN_NAME: winName })}<br><br>${FL_I18N.L("TIMBER_METALS_YOU_WON_BY_BETTING_THAT", { USD: usd(winnings), WIN_NAME: winName })}`,
                  null,
                  true,
                );
              }
              const picked = fighters[pick];
              const pickedName = `${picked.first} ${picked.last}`;
              say(L("TIMBER_METALS_I_LOST_AFTER_BETTING_THAT", { USD: usd(bet), PICKED_NAME: pickedName }));
              notice(
                L("TIMBER_METALS_DING_DING"),
                `${FL_I18N.L("TIMBER_METALS_WON_THE_MATCH", { WIN_NAME: winName })}<br><br>${FL_I18N.L("TIMBER_METALS_YOU_LOST_BY_BETTING_THAT", { USD: usd(bet), PICKED_NAME: pickedName })}`,
                null,
                true,
              );
            }, 4200);
          })();
        }
      }
      if ((shake[0] -= dt) <= 0) {
        [target.x, target.y] = place(0.5 + (Math.random() - 0.5) * 0.34, 0.5 + (Math.random() - 0.5) * 0.34);
        shake[0] = 1 + Math.random() * 1.2;
      }
      stats.forEach((piece, side) => {
        const other = stats[1 - side];
        if ((shake[1] -= dt / 2) <= 0 || piece.gap == null) {
          piece.gap = 0.1 + Math.random() * 0.03;
          piece.dy = (Math.random() - 0.5) * 0.1;
          if (side) {
            shake[1] = 0.5 + Math.random() * 0.6;
          }
        }
        [piece.tx, piece.ty] = place(target.x + (side ? 1 : -1) * piece.gap, target.y + piece.dy);
        piece.x += (piece.tx - piece.x) * Math.min(1, dt * 2.2);
        piece.y += (piece.ty - piece.y) * Math.min(1, dt * 2.2);
        const dx = piece.x - other.x;
        const dy = piece.y - other.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 0.19 && dist > 0) {
          piece.x += (dx / dist) * (0.19 - dist) * 0.5;
          piece.y += (dy / dist) * (0.19 - dist) * 0.5;
        }
        [piece.x, piece.y] = place(piece.x, piece.y);
      });
      reset();
      if (!done && time >= endAt) {
        hitTurn();
        endAt = time + 0.45 + Math.random() * 0.5;
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };
  evWrap.classList.add("open");
}
