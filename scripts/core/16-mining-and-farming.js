// Mining (caves, ore, claims and the company mine), farming (fields, crops, animals, hands, harvests
// and the market) and the business data tables (BIZ: business types, levels, wages, slumps and value).
//
// HOW IT FITS IN: a plain <script> loaded with the other core files, in order. Top-level names are
// used by other files, so they are not renamed. Player text is kept exactly as written (translations).
//
// CONTENTS
//  1. MINING SCREEN AND SUPPLY SHOP (line 25)
//  2. PROSPECTING FOR NEW CAVES (line 199)
//  3. CAVE CARDS AND CLAIMS (line 309)
//  4. DESCENDING INTO A CAVE (line 453)
//  5. ORE ROWS AND ORE CARDS (line 982)
//  6. COMPANY MINE (line 1161)
//  7. FARM DATA TABLES (line 1380)
//  8. FARM MATH AND LISTINGS (line 1605)
//  9. FARM SCREEN (line 1672)
//  10. FARM MARKET (line 1777)
//  11. CROPS, ANIMALS AND HANDS (line 1892)
//  12. WORK, SELLING AND HARVEST CARDS (line 2075)
//  13. FARM HARVEST (line 2204)
//  14. BUSINESS DATA TABLES (line 2369)
//  15. BUSINESS MATH (line 3060)
//  16. OPENING NEW BUSINESSES (line 3152)

// =================================================================================================
// 1. MINING SCREEN AND SUPPLY SHOP
// =================================================================================================
function openMining() {
  const mine = mineSt();
  sTitle.textContent = FL_I18N.L("MINING_AND_MINING");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openActivities;
  const tripsLeft = mineTripsLeft();
  const pick = bestPick();
  const light = hasMTool("lantern") || hasMTool("davy");
  sList.innerHTML = `${`<div class="sec">${FL_I18N.L("ERA_ACTIVITIES_GEAR")}</div>` + (pick ? `<div class="row"><img src="${pick.ico}" alt=""><div class="t"><b>${pick.name}</b><span>${FL_I18N.L("MINING_AND_SWINGS_BEFORE_IT_WEARS_OUT", { DUR: pick.p.dur })}</span></div></div>` : `<div class="row"><img src="mining/pick1.png" alt=""><div class="t"><b>${FL_I18N.L("MINING_AND_NO_PICKAXE")}</b><span>${FL_I18N.L("MINING_AND_YOU_CAN_T_MINE_WITHOUT")}</span></div></div>`)}<div class="row"><img src="${light ? MINE_TOOLS.find((tool) => tool.id === (hasMTool("davy") ? "davy" : "lantern")).ico : "mining/candle.png"}" alt=""><div class="t"><b>${light ? (hasMTool("davy") ? L("ERA_ACTIVITIES_DAVY_SAFETY_LAMP") : L("ERA_ACTIVITIES_MINER_S_LANTERN")) : FL_I18N.L("MINING_AND_CANDLE", { CANDLES: mine.candles, VALUE: mine.candles === 1 ? "" : "s" })}</b><span>${light ? L("MINING_AND_LIGHTS_EVERY_TRIP") : mine.candles ? L("MINING_AND_ONE_CANDLE_PER_TRIP") : L("MINING_AND_YOU_NEED_LIGHT_TO_GO")}</span></div></div>${mine.charges ? `<div class="row"><img src="mining/dynamite.png" alt=""><div class="t"><b>${mine.charges} ${chargeName(mine.charges)}</b><span>${hasMTool("drill") ? L("MINING_AND_READY_FOR_BLASTING") : L("MINING_AND_YOU_NEED_A_HAMMER_AND")}</span></div></div>` : ""}<div class="row" data-m="shop"><img src="mining/chest.png" alt=""><div class="t"><b>${FL_I18N.L("MINING_AND_MINING_SUPPLY_STORE")}</b><span>${FL_I18N.L("MINING_AND_PICKAXES_LAMPS_CANDLES_ROPE_BLASTING")}</span></div>${CHEV}</div><div class="sec">${FL_I18N.L("MINING_AND_YOUR_MAP_2", { L: tripsLeft > 0 ? L("MINING_AND_TRIP_LEFT_THIS_YEAR", { TRIPS_LEFT: tripsLeft, VALUE: tripsLeft === 1 ? "" : "s" }) : L("ERA_ACTIVITIES_NO_TRIPS_LEFT_THIS_YEAR") })}</div><div class="row" data-m="find"><img src="mining/rope.png" alt=""><div class="t"><b>${FL_I18N.L("MINING_AND_SEARCH_FOR_A_CAVE")}</b><span>${FL_I18N.L("MINING_AND_EXPLORE_THE_HILLS_FOR_CAVES")}</span></div>${DOTS}</div>${mine.caves.map((cave, index) => `<div class="row" data-cave="${index}"><img src="${cave.img}" alt=""><div class="t"><b>${cave.name}${cave.claim ? ` <em>${FL_I18N.L("MINING_AND_YOUR_CLAIM_3")}</em>` : ""}</b><span>${CAVE_KIND[cave.kind]} · ${regionOf(cave.reg).name}${cave.left <= 0 ? FL_I18N.L("MINING_AND_WORKED_OUT_2") : ""}</span></div>${DOTS}</div>`).join("")}${(state.ore || []).length ? `<div class="sec">${FL_I18N.L("MINING_AND_YOUR_ORE")}</div><div class="row" data-m="assets"><img src="mining/sack.png" alt=""><div class="t"><b>${FL_I18N.L("MINING_AND_LOT_IN_YOUR_ASSETS", { LENGTH: state.ore.length, VALUE: state.ore.length === 1 ? "" : "s" })}</b><span>${FL_I18N.L("MINING_AND_ASSAY_SMELT_CUT_SELL_OR")}</span></div>${CHEV}</div>` : ""}`;
  sList.scrollTop = 0;
  sList.querySelectorAll("[data-m]").forEach(
    (button) =>
      (button.onclick = () => {
        play("choice");
        const tab = button.dataset.m;
        if (tab === "shop") {
          openMineShop();
        } else if (tab === "assets") {
          openAssets();
        } else if (tab === "find") {
          prospect();
        }
      }),
  );
  sList.querySelectorAll("[data-cave]").forEach(
    (button) =>
      (button.onclick = () => {
        play("choice");
        caveCard(+button.dataset.cave);
      }),
  );
  screen.classList.add("open");
}
function openMineShop() {
  const mine = mineSt();
  sTitle.textContent = L("MINING_AND_SUPPLY_STORE");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openMining;
  const tools = MINE_TOOLS.filter((tool) => !tool.from || yearNow() >= tool.from);
  sList.innerHTML = `${`<div class="sec">${FL_I18N.L("MINING_AND_TOOLS")}</div>` +
    tools
      .map((tool) => {
        const owned = !tool.pick && hasMTool(tool.id);
        return `<div class="row" data-tool="${tool.id}"><img src="${tool.ico}" alt=""><div class="t"><b>${tool.name}</b><span>${owned ? FL_I18N.L("ERA_ACTIVITIES_OWNED") : usd(eraCash(tool.price))} · ${tool.desc}</span></div>${owned ? "" : DOTS}</div>`;
      })
      .join("")}<div class="sec">${FL_I18N.L("MINING_AND_SUPPLIES_CANDLES", { CANDLES: mine.candles, CHARGES: mine.charges, CHARGE_NAME: chargeName(mine.charges) })}</div>${MINE_SUPPLY()
    .map(
      (tool) =>
        `<div class="row" data-sup="${tool.id}"><img src="${tool.ico}" alt=""><div class="t"><b>${tool.name}</b><span>${usd(eraCash(tool.price))} · ${tool.desc}</span></div>${DOTS}</div>`,
    )
    .join("")}`;
  sList.scrollTop = 0;
  const buy = (price) => {
    if (state.age < 12) {
      notice(L("JOBS_AND_TOO_YOUNG_2"), L("MINING_AND_THE_STOREKEEPER_WON_T_SELL"), null, true);
      return false;
    }
    return (
      !(state.money < price) || (notice(L("MY_JOB_NOT_ENOUGH_MONEY"), L("RELATIONSHIPS_AND_THAT_COSTS", { USD: usd(price) }), null, true), false)
    );
  };
  sList.querySelectorAll("[data-tool]").forEach(
    (button) =>
      (button.onclick = () => {
        const tool = MINE_TOOLS.find((item) => item.id === button.dataset.tool);
        const cost = eraCash(tool.price);
        if (!tool.pick && hasMTool(tool.id)) {
          return;
        }
        const ownedPick = tool.pick && mine.picks.find((item) => item.id === tool.id && item.dur > 0);
        jCard({
          tag: L("MINING_AND_SUPPLY_STORE_2"),
          iconSrc: tool.ico,
          title: tool.name,
          lead: `${tool.desc}.`,
          close: true,
          rows: [
            [FL_I18N.L("HOUSING_CARS_PRICE"), usd(cost)],
            ...(tool.pick
              ? [
                  [FL_I18N.L("MINING_AND_LASTS"), FL_I18N.L("MINING_AND_SWINGS", { DUR: tool.dur })],
                  [
                    L("MINING_AND_DIGGING_POWER"),
                    [FL_I18N.L("MINING_AND_BASIC"), FL_I18N.L("WEB_AND_GOOD"), FL_I18N.L("ERA_ACTIVITIES_EXCELLENT")][MINE_TOOLS.filter((entry) => entry.pick).indexOf(tool)],
                  ],
                ]
              : []),
            ...(ownedPick ? [[L("ERA_ACTIVITIES_YOU_HAVE"), L("MINING_AND_SWINGS_LEFT", { DUR: ownedPick.dur })]] : []),
            [L("SETUP_AND_BANK_BALANCE"), usd(state.money)],
          ],
          choices: [
            [
              L("MILEV_GREENBERETS_BUY_IT"),
              () => {
                if (buy(cost)) {
                  state.money = cents(state.money - cost);
                  if (tool.pick) {
                    mine.picks.push({
                      id: tool.id,
                      dur: tool.dur,
                    });
                  } else {
                    mine.tools.push(tool.id);
                  }
                  renderStats();
                  say(
                    FL_I18N.L("MINING_AND_I_BOUGHT", { VALUE: /^[AEIOU]/.test(tool.name) ? "an" : "a", REPLACE: tool.name.toLowerCase().replace(/^prospector/, "prospector") }),
                  );
                  notice(
                    FL_I18N.L("MARKET_HORSES_BOUGHT"),
                    L("MINING_AND_YOU_BOUGHT_FOR", { VALUE: /^[AEIOU]/.test(tool.name) ? "an" : "a", NAME: tool.name, USD: usd(cost) }),
                    openMineShop,
                    true,
                  );
                }
              },
            ],
          ],
        });
      }),
  );
  sList.querySelectorAll("[data-sup]").forEach(
    (button) =>
      (button.onclick = () => {
        const supply = MINE_SUPPLY().find((item) => item.id === button.dataset.sup);
        const cost = eraCash(supply.price);
        const buyQty = (qty) => {
          if (buy(cost * qty)) {
            state.money = cents(state.money - cost * qty);
            mine[supply.id] += supply.n * qty;
            renderStats();
            say(
              FL_I18N.L("ERA_ACTIVITIES_I_BOUGHT", { VALUE: qty === 1 ? `a ${supply.name.toLowerCase()}` : `${qty} × ${supply.name.toLowerCase()}` }),
            );
            notice(
              FL_I18N.L("MINING_AND_SUPPLIES"),
              L("MINING_AND_YOU_NOW_HAVE", { MINE: mine[supply.id], VALUE: supply.id === "candles" ? "candles" : chargeName(mine[supply.id]) }),
              openMineShop,
              true,
            );
          }
        };
        jCard({
          tag: L("MINING_AND_SUPPLY_STORE_2"),
          iconSrc: supply.ico,
          title: supply.name,
          lead: `${supply.desc}.`,
          close: true,
          rows: [
            [FL_I18N.L("HOUSING_CARS_PRICE"), usd(cost)],
            [L("SETUP_AND_BANK_BALANCE"), usd(state.money)],
          ],
          choices: [
            [L("MARKET_HORSES_BUY_1"), () => buyQty(1)],
            [L("MARKET_HORSES_BUY_5"), () => buyQty(5)],
          ],
        });
      }),
  );
  screen.classList.add("open");
}
const mineBack = (title, extra, message, fx) => {
  screen.classList.remove("open");
  eraFx(fx || {});
  say(message);
  notice(title, message, openMining, true);
};
// =================================================================================================
// 2. PROSPECTING FOR NEW CAVES
// =================================================================================================
function prospect() {
  const mine = mineSt();
  if (state.age < 12) {
    return notice(L("JOBS_AND_TOO_YOUNG_2"), L("MINING_AND_YOU_ARE_TOO_YOUNG_TO"), null, true);
  } else if (mineTripsLeft() <= 0) {
    return notice(
      L("MINING_AND_NO_MORE_TRIPS"),
      L("MINING_AND_YOU_HAVE_EXPLORED_ENOUGH_FOR"),
      null,
      true,
    );
  } else if (mine.caves.length >= 6) {
    return notice(
      L("MINING_AND_MAP_IS_FULL"),
      L("MINING_AND_YOUR_MAP_ALREADY_HAS_SIX"),
      null,
      true,
    );
  } else {
    jCard({
      tag: FL_I18N.L("MINING_AND_PROSPECTING"),
      iconSrc: "mining/rope.png",
      title: L("MINING_AND_SEARCH_FOR_A_CAVE"),
      lead: L("MINING_AND_WHERE_WILL_YOU_GO_LOOKING"),
      close: true,
      choices: regionsOpen().map((region) => [
        `${region.name}${region.far ? " (far)" : ""}`,
        () => {
          if (region.far && !hasHorse("ride")) {
            return notice(
              L("ERA_ACTIVITIES_TOO_FAR_TO_WALK"),
              L("MINING_AND_IS_DAYS_AWAY_YOU_NEED", { NAME: region.name }),
              null,
              true,
            );
          }
          const fee = region.far ? 2 : 0.25;
          if (state.money < eraCash(fee)) {
            return notice(L("MY_JOB_NOT_ENOUGH_MONEY"), L("MINING_AND_YOU_NEED_FOR_PROVISIONS", { USD: usd(eraCash(fee)) }), null, true);
          }
          mine.trip.n++;
          eraFx({
            money: -fee,
          });
          if (region.far) {
            play("gallop");
          }
          if (!chance(0.6 + mine.skill * 0.003)) {
            mine.skill = Math.min(100, mine.skill + 1);
            return mineBack(
              FL_I18N.L("MINING_AND_PROSPECTING"),
              "mining/rope.png",
              pickR([
                L("MINING_AND_I_SPENT_DAYS_SEARCHING_THE", { NAME: region.name }),
                L("MINING_AND_I_SEARCHED_THE_BUT_EVERY", { NAME: region.name }),
                L("MINING_AND_I_GOT_CAUGHT_IN_A", { NAME: region.name }),
              ]),
              {
                Happiness: -2,
              },
            );
          }
          const cave = newCave(region);
          const signs = caveSigns(cave);
          mine.skill = Math.min(100, mine.skill + 2);
          jCard({
            tag: FL_I18N.L("MINING_AND_PROSPECTING"),
            iconSrc: cave.img,
            title: cave.name,
            close: true,
            lead: L("MINING_AND_YOU_FOUND_IN_THE", { MINE_SCENE: mineScene(cave), VALUE: /^[AEIOU]/.test(CAVE_KIND[cave.kind]) ? "an" : "a", TO_LOWER_CASE: CAVE_KIND[cave.kind].toLowerCase(), NAME: region.name, VALUE_2: chance(0.75) ? L("MINING_AND_YOU_SPOT_TRACES_OF_NEAR", { SIGNS: signs[0] }) : L("MINING_AND_YOU_CAN_T_MAKE_OUT") }),
            rows: [
              [FL_I18N.L("MINING_AND_TYPE"), CAVE_KIND[cave.kind]],
              [FL_I18N.L("MINING_AND_DEPTH"), cave.kind === "placer" ? L("MINING_AND_CREEK_BED") : FL_I18N.L("MINING_AND_LEVELS", { DEPTH: cave.depth })],
              [FL_I18N.L("MINING_AND_REGION"), region.name],
              [L("MINING_AND_KNOWN_FOR"), signs.join(", ") || "stone"],
            ],
            choices: [
              [
                L("MINING_AND_MARK_IT_ON_MY_MAP"),
                () => {
                  mine.caves.push(cave);
                  say(L("MINING_AND_I_FOUND_IN_THE_AND", { NAME: cave.name, NAME_2: region.name }));
                  notice(
                    FL_I18N.L("MINING_AND_MARKED"),
                    L("MINING_AND_IS_ON_YOUR_MAP_GO", { NAME: cave.name }),
                    openMining,
                    true,
                  );
                },
              ],
              [
                L("MILEV_RANGERS_LEAVE_IT"),
                () => {
                  say(L("MINING_AND_I_FOUND_A_CAVE_IN", { NAME: region.name }));
                  openMining();
                },
                "gray",
              ],
            ],
          });
        },
      ]),
    });
    return;
  }
}
// =================================================================================================
// 3. CAVE CARDS AND CLAIMS
// =================================================================================================
function caveCard(index) {
  const mine = mineSt();
  const cave = mine.caves[index];
  if (!cave) {
    return;
  }
  const region = regionOf(cave.reg);
  const choices = [];
  if (cave.left > 0) {
    choices.push([cave.kind === "placer" ? L("MINING_AND_WORK_THE_CREEK") : L("MILEV_PARARESCUE_GO_DOWN"), () => descend(cave)]);
  }
  if (!cave.claim && cave.left > 0) {
    choices.push([
      L("MINING_AND_STAKE_A_CLAIM", { USD: usd(claimCost(cave)) }),
      () => {
        const cost = claimCost(cave);
        if (state.age < 18) {
          return notice(L("JOBS_AND_TOO_YOUNG_2"), L("MINING_AND_YOU_MUST_BE_18_TO"), null, true);
        } else if (state.money < cost) {
          return notice(L("MY_JOB_NOT_ENOUGH_MONEY"), L("MINING_AND_FILING_AND_BUYING_THE_CLAIM", { USD: usd(cost) }), null, true);
        } else {
          state.money = cents(state.money - cost);
          cave.claim = true;
          renderStats();
          state.respect = clamp((state.respect ?? 40) + 2);
          say(L("MINING_AND_I_STAKED_A_MINING_CLAIM", { NAME: cave.name }));
          notice(
            L("MINING_AND_CLAIM_FILED"),
            L("MINING_AND_IS_NOW_YOUR_CLAIM_YOU", { NAME: cave.name }),
            openMining,
            true,
          );
          return;
        }
      },
    ]);
  }
  if (cave.claim) {
    choices.push([L("MINING_AND_MANAGE_MY_CLAIM"), () => claimCard(cave)]);
  }
  choices.push([
    L("MINING_AND_FORGET_THIS_CAVE"),
    () =>
      iosConfirm(
        L("MINING_AND_FORGET_CAVE"),
        L("MINING_AND_REMOVE_FROM_YOUR_MAP", { NAME: cave.name, VALUE: cave.claim ? FL_I18N.L("MINING_AND_YOU_WILL_GIVE_UP_YOUR") : "" }),
        () => {
          mine.caves.splice(index, 1);
          openMining();
        },
      ),
    "gray",
  ]);
  jCard({
    tag: cave.claim ? L("MINING_AND_YOUR_CLAIM") : L("MINING_AND_YOUR_MAP"),
    iconSrc: cave.img,
    title: cave.name,
    close: true,
    lead: mineScene(cave),
    rows: [
      [FL_I18N.L("MINING_AND_TYPE"), CAVE_KIND[cave.kind]],
      [FL_I18N.L("MINING_AND_REGION"), region.name],
      [FL_I18N.L("MINING_AND_DEPTH"), cave.kind === "placer" ? L("MINING_AND_CREEK_BED") : FL_I18N.L("MINING_AND_LEVELS", { DEPTH: cave.depth })],
      [L("MINING_AND_KNOWN_FOR"), caveSigns(cave).join(", ")],
      [
        FL_I18N.L("MINING_AND_WORKED"),
        cave.left <= 0
          ? L("MINING_AND_WORKED_OUT")
          : cave.left > 75
            ? FL_I18N.L("MINING_AND_UNTOUCHED")
            : cave.left > 40
              ? L("MINING_AND_PARTLY_WORKED")
              : L("MINING_AND_NEARLY_WORKED_OUT"),
      ],
      ...(cave.claim ? [[FL_I18N.L("MINING_AND_MINERS"), `${cave.workers}`]] : []),
    ],
    choices: choices,
  });
}
function claimCard(cave) {
  const payout = cents(claimCost(cave) * (1 + cave.rich) * (0.8 + Math.random() * 0.8));
  jCard({
    tag: L("MINING_AND_YOUR_CLAIM"),
    iconSrc: "mining/cart-gold.png",
    title: cave.name,
    close: true,
    lead: L("MINING_AND_YOU_OWN_THE_CLAIM_ON", { NAME: cave.name, USD: usd(workerWage()) }),
    rows: [
      [FL_I18N.L("MINING_AND_MINERS"), `${cave.workers}`],
      [L("MINING_AND_YEARLY_WAGES"), usd(cents(workerWage() * cave.workers))],
      [L("SETUP_AND_BANK_BALANCE"), usd(state.money)],
      [L("MINING_AND_BUYER_OFFER"), usd(payout)],
    ],
    choices: [
      ...(cave.workers < 8 && cave.left > 0
        ? [
            [
              L("MINING_AND_HIRE_A_MINER"),
              () => {
                if (state.money < workerWage()) {
                  return notice(
                    L("MY_JOB_NOT_ENOUGH_MONEY"),
                    L("MINING_AND_YOU_NEED_TO_PAY_A", { USD: usd(workerWage()) }),
                    null,
                    true,
                  );
                }
                cave.workers++;
                say(L("MINING_AND_I_HIRED_A_MINER_TO", { NAME: cave.name }));
                claimCard(cave);
              },
            ],
          ]
        : []),
      ...(cave.workers
        ? [
            [
              L("MINING_AND_LET_A_MINER_GO"),
              () => {
                cave.workers--;
                say(L("MINING_AND_I_LET_A_MINER_GO", { NAME: cave.name }));
                claimCard(cave);
              },
            ],
          ]
        : []),
      [
        L("MINING_AND_SELL_THE_CLAIM", { USD: usd(payout) }),
        () =>
          iosConfirm(L("MINING_AND_SELL_CLAIM"), L("MARKET_HORSES_SELL_FOR", { NAME: cave.name, USD: usd(payout) }), () => {
            const mine = mineSt();
            mine.caves.splice(mine.caves.indexOf(cave), 1);
            state.money = cents(state.money + payout);
            renderStats();
            say(L("MINING_AND_I_SOLD_MY_CLAIM_ON", { NAME: cave.name, USD: usd(payout) }));
            notice(L("MINING_AND_CLAIM_SOLD"), L("MINING_AND_YOU_SOLD_FOR", { NAME: cave.name, USD: usd(payout) }), openMining, true);
          }),
      ],
    ],
  });
}
// =================================================================================================
// 4. DESCENDING INTO A CAVE
// =================================================================================================
function descend(cave) {
  const mine = mineSt();
  const region = regionOf(cave.reg);
  const placer = cave.kind === "placer";
  const pick = bestPick();
  const light = hasMTool("davy")
    ? "davy"
    : hasMTool("lantern")
      ? "lantern"
      : mine.candles > 0
        ? "candle"
        : null;
  if (state.age < 12) {
    return notice(L("JOBS_AND_TOO_YOUNG_2"), L("MINING_AND_YOU_ARE_TOO_YOUNG_TO_2"), null, true);
  }
  if (mineTripsLeft() <= 0) {
    return notice(
      L("MINING_AND_NO_MORE_TRIPS"),
      L("MINING_AND_YOU_HAVE_BEEN_DOWN_ENOUGH"),
      null,
      true,
    );
  }
  if (region.far && !hasHorse("ride")) {
    return notice(
      L("ERA_ACTIVITIES_TOO_FAR_TO_WALK"),
      L("MINING_AND_IS_DAYS_AWAY_YOU_NEED", { NAME: region.name }),
      null,
      true,
    );
  }
  if (placer && !hasMTool("shovel")) {
    return notice(
      L("MINING_AND_NO_SHOVEL"),
      L("MINING_AND_YOU_NEED_A_SHOVEL_AND"),
      null,
      true,
    );
  }
  if (!placer && !pick) {
    return notice(L("MINING_AND_NO_PICKAXE"), L("MINING_AND_YOU_NEED_A_PICKAXE_TO"), null, true);
  }
  if (!placer && !light) {
    return notice(L("MINING_AND_TOO_DARK"), L("MINING_AND_IT_IS_PITCH_BLACK_DOWN"), null, true);
  }
  mine.trip.n++;
  if (!placer && light === "candle") {
    mine.candles--;
  }
  const run = {
    lvl: 1,
    swings: 0,
    max: 4 + (state.stats.Health > 60 ? 1 : 0) + (mine.skill > 50 ? 1 : 0),
    haul: [],
    lbs: 0,
  };
  const levelCap = placer ? 2 : hasMTool("rope") ? cave.depth : Math.min(2, cave.depth);
  const carry = mineCarry();
  const coal = region.hz === "coal";
  const haulLine = () =>
    run.haul.length
      ? run.haul.map((ore) => `${oreAmt(ore)} of ${oreName(ore).toLowerCase()}`).join(", ")
      : L("MINING_AND_NOTHING_YET");
  const mishap = (extra, title = cave.name) => {
    evWrap.classList.remove("open");
    (state.ore ||= []).push(...run.haul);
    mine.skill = Math.min(100, mine.skill + 2 + run.lvl);
    if (!placer) {
      mine.dust = (mine.dust || 0) + run.lvl;
    }
    const summary = run.haul.length
      ? L("MINING_AND_I_CAME_OUT_OF_WITH", { NAME: cave.name, HAUL_LINE: haulLine() })
      : L("MINING_AND_I_CAME_OUT_OF_EMPTY", { NAME: cave.name });
    say(summary);
    renderStats();
    notice(
      title,
      `${extra ? extra + "<br><br>" : ""}${run.haul.length ? L("MINING_AND_YOU_CARRIED_OUT_IT_S", { HAUL_LINE: haulLine() }) : L("MINING_AND_YOU_CAME_OUT_WITH_NOTHING")}`,
      openMining,
      true,
    );
  };
  const endRun = (cause) => {
    evWrap.classList.remove("open");
    run.haul = [];
    setTimeout(() => die(cause), 400);
  };
  const harm = (minHurt, maxHurt, cause) => {
    state.stats.Health = clamp(state.stats.Health - rint(minHurt, maxHurt));
    renderStats();
    hurt();
    return state.stats.Health <= 0 && (endRun(cause), true);
  };
  const swing = (blast) => {
    run.swings++;
    if (blast) {
      mine.charges--;
      crimeSnd("MineExplosion");
    } else {
      play("rockBreak");
    }
    const swingPick = bestPick();
    if (
      !placer &&
      !blast &&
      swingPick &&
      (swingPick.p.dur--,
      swingPick.p.dur <= 0 && ((mine.picks = mine.picks.filter((item) => item.dur > 0)), !bestPick()))
    ) {
      return mishap(L("MINING_AND_YOUR_SNAPPED_IN_TWO", { TO_LOWER_CASE: swingPick.name.toLowerCase() }));
    }
    const oddsFor = ((big) => {
      const lvlBonus = 1 + (run.lvl - 1) * 0.35;
      const mult = big ? 2 : 1;
      const odds = placer
        ? [
            ["cold", 0.03],
            ["flood", 0.012],
          ]
        : coal
          ? [
              ["roof", 0.035],
              ["firedamp", light === "davy" ? 0.004 : light === "candle" ? 0.018 : 0.014],
              ["badair", 0.02],
            ]
          : cave.kind === "cave"
            ? [
                ["fall", 0.03],
                ["lost", 0.02],
                ["flood", 0.015],
              ]
            : [
                ["rock", 0.035],
                ["flood", 0.015],
                ["badair", 0.015],
                ...(cave.kind === "shaft" ? [["collapse", 0.012]] : []),
              ];
      if (big) {
        odds.push(["misfire", 0.04]);
      }
      for (const [kind, odd] of odds) {
        if (chance(odd * lvlBonus * (kind === "misfire" ? 1 : mult))) {
          return kind;
        }
      }
      return null;
    })(blast);
    if (oddsFor) {
      return ((kind) => {
        if (kind === "cold") {
          state.stats.Health = clamp(state.stats.Health - 3);
          return warn(FL_I18N.L("MINING_AND_STANDING_IN_THE_ICY_CREEK"));
        }
        if (kind === "lost") {
          run.swings++;
          return warn(
            FL_I18N.L("MINING_AND_YOUR_LIGHT_GUTTERS_AND_YOU"),
          );
        }
        if (kind === "fall") {
          if (harm(6, 22, L("MINING_AND_A_FALL_IN_A_CAVE"))) {
            return;
          }
          if (state.stats.Health < 25) {
            return mishap(
              L("MINING_AND_YOU_SLIPPED_ON_WET_ROCK"),
            );
          } else {
            return warn(FL_I18N.L("MINING_AND_YOU_SLIPPED_ON_WET_ROCK_2"));
          }
        }
        if (kind === "rock" || kind === "roof") {
          crimeSnd("MineExplosion");
          if (harm(8, 28, coal ? L("MINING_AND_A_ROOF_FALL_IN_A") : L("MINING_AND_FALLING_ROCK_IN_A_MINE"))) {
            return;
          }
          if (state.stats.Health < 25) {
            return mishap(
              (coal ? L("MINING_AND_PART_OF_THE_ROOF") : L("MINING_AND_A_SLAB_OF_ROCK")) +
                FL_I18N.L("MINING_AND_CAME_DOWN_ON_YOU_YOU"),
            );
          } else {
            return warn(
              (coal ? L("MINING_AND_A_CHUNK_OF_THE_ROOF") : L("MINING_AND_A_SLAB_OF_LOOSE_ROCK")) +
                FL_I18N.L("MINING_AND_CRASHES_DOWN_AND_CLIPS_YOUR"),
            );
          }
        }
        if (kind === "badair") {
          if (harm(4, 14, L("MINING_AND_CHOKING_ON_BAD_AIR_IN"))) {
            return;
          }
          return mishap(
            L("MINING_AND_THE_AIR_TURNED_FOUL_AND"),
          );
        }
        if (kind === "firedamp") {
          crimeSnd("MineExplosion");
          if (harm(35, 80, L("MINING_AND_A_FIREDAMP_EXPLOSION_IN_A"))) {
            return;
          }
          run.haul = [];
          return mishap(
            L("MINING_AND_FIREDAMP_GAS_MET_YOUR_AND", { VALUE: light === "candle" ? L("MINING_AND_CANDLE_FLAME") : "lamp" }),
            FL_I18N.L("MINING_AND_EXPLOSION"),
          );
        }
        if (kind === "misfire") {
          crimeSnd("MineExplosion");
          if (harm(15, 45, L("MINING_AND_A_BLASTING_ACCIDENT_IN_A"))) {
            return;
          }
          return mishap(
            L("MINING_AND_YOUR_CHARGE_WENT_OFF_EARLY"),
            FL_I18N.L("MINING_AND_MISFIRE"),
          );
        }
        if (kind === "flood") {
          evWrap.classList.remove("open");
          return setTimeout(
            () =>
              jCard({
                tag: FL_I18N.L("MINING_AND_MINING_2"),
                iconSrc: "mining/bucket.png",
                title: FL_I18N.L("MINING_AND_FLOODING"),
                lead: L("MINING_AND_YOU_HIT_A_POCKET_OF", { VALUE: placer ? "diggings" : "tunnel" }),
                choices: [
                  [
                    L("MINING_AND_DROP_EVERYTHING_AND_RUN"),
                    () => {
                      run.haul = [];
                      mishap(L("MINING_AND_YOU_DROPPED_YOUR_HAUL_AND"));
                    },
                  ],
                  [
                    L("MINING_AND_GRAB_YOUR_HAUL_AND_RUN"),
                    () => {
                      if (chance(0.55)) {
                        return mishap(L("MINING_AND_YOU_GRABBED_YOUR_HAUL_AND"));
                      }
                      run.haul = [];
                      if (run.lvl >= 3 && chance(0.25)) {
                        return endRun(L("MINING_AND_DROWNING_IN_A_FLOODED_MINE"));
                      }
                      if (!harm(10, 30, L("MINING_AND_DROWNING_IN_A_FLOODED_MINE"))) {
                        mishap(
                          L("MINING_AND_THE_WATER_KNOCKED_YOU_OFF"),
                        );
                      }
                      return;
                    },
                  ],
                ],
              }),
            60,
          );
        } else if (kind === "collapse") {
          crimeSnd("MineExplosion");
          evWrap.classList.remove("open");
          return setTimeout(
            () =>
              jCard({
                tag: FL_I18N.L("MINING_AND_MINING_2"),
                iconSrc: cave.img,
                title: "Cave-In!",
                lead: L("MINING_AND_WITH_A_ROAR_THE_TUNNEL"),
                choices: [
                  [
                    L("MINING_AND_DIG_YOUR_WAY_OUT"),
                    () => {
                      const bestGear = bestPick();
                      if (bestGear) {
                        bestGear.p.dur = Math.max(0, bestGear.p.dur - 4);
                      }
                      if (chance(0.6)) {
                        return mishap(
                          L("MINING_AND_YOU_DUG_THROUGH_THE_RUBBLE"),
                          L("MINING_AND_DUG_OUT"),
                        );
                      }
                      if (!harm(20, 45, L("MINING_AND_BEING_TRAPPED_IN_A_CAVE"))) {
                        mishap(
                          L("MINING_AND_MORE_ROCK_CAME_DOWN_WHILE"),
                          L("MINING_AND_DUG_OUT"),
                        );
                      }
                    },
                  ],
                  [
                    L("MINING_AND_WAIT_FOR_RESCUE"),
                    () => {
                      if (chance(cave.claim && cave.workers ? 0.85 : 0.5)) {
                        return mishap(
                          cave.claim && cave.workers
                            ? L("MINING_AND_YOUR_MINERS_DUG_THROUGH_TO")
                            : L("MINING_AND_OTHER_MINERS_HEARD_YOU_SHOUTING"),
                          FL_I18N.L("MINING_AND_RESCUED"),
                        );
                      }
                      if (!harm(25, 55, L("MINING_AND_BEING_TRAPPED_IN_A_CAVE"))) {
                        mishap(
                          L("MINING_AND_NOBODY_CAME_FOR_TWO_DAYS"),
                          FL_I18N.L("WAR_AND_SURVIVED"),
                        );
                      }
                    },
                  ],
                  [
                    FL_I18N.L("GAME_HTML_PRAY"),
                    () => {
                      if (chance(0.4)) {
                        return mishap(
                          L("MINING_AND_YOU_PRAYED_IN_THE_DARK"),
                          L("MINING_AND_A_WAY_OUT"),
                        );
                      }
                      if (!harm(25, 60, L("MINING_AND_BEING_TRAPPED_IN_A_CAVE"))) {
                        mishap(L("MINING_AND_YOU_PRAYED_FOR_HOURS_BEFORE"), FL_I18N.L("WAR_AND_SURVIVED"));
                      }
                    },
                  ],
                ],
              }),
            60,
          );
        } else {
          warn();
          return;
        }
      })(oddsFor);
    }
    if (cave.left <= 0) {
      return warn(FL_I18N.L("MINING_AND_THIS_PLACE_IS_WORKED_OUT"));
    }
    const digBonus = placer
      ? 1
      : (
          bestPick() ||
          swingPick || {
            power: 1,
          }
        ).power;
    if (!blast && !chance(0.55 + digBonus * 0.12 + mine.skill * 0.002)) {
      return warn(
        pickR(
          placer
            ? [L("MINING_AND_YOUR_PAN_COMES_UP_WITH"), L("MINING_AND_NOTHING_BUT_MUD_AND_PEBBLES")]
            : [
                L("MINING_AND_YOU_CHIP_AWAY_AT_THE"),
                L("MINING_AND_HOURS_OF_DIGGING_AND_NOTHING"),
                L("MINING_AND_THE_ROCK_HERE_IS_BARREN"),
              ],
        ),
      );
    }
    const bonus = {
      gem: swingPick && swingPick.id === "pick3" ? 1.5 : 1,
      metal: hasMTool("drill") ? 1.2 : 1,
    };
    const mineral = pickDeposit(region, run.lvl, bonus);
    if (mineral === "stone") {
      return warn(
        pickR([
          L("MINING_AND_YOU_BREAK_LOOSE_A_BIG"),
          L("MINING_AND_YOU_FOLLOW_WHAT_LOOKED_LIKE"),
        ]),
      );
    }
    if (
      placer &&
      !["placer", "quartz", "amethyst", "emerald", "ruby", "sapphire", "diamond", "turquoise"].includes(
        mineral,
      )
    ) {
      return warn(FL_I18N.L("MINING_AND_YOU_SIFT_THE_GRAVEL_BUT"));
    }
    const ore = makeOre(mineral, run.lvl, cave.rich, blast ? 2.5 : 1);
    const lbs = oreLbs(ore);
    cave.left = Math.max(0, cave.left - rint(1, 4));
    let blastNote = "";
    if (run.lbs + lbs > carry) {
      const room = carry - run.lbs;
      if (room < 5 || MINERALS[mineral].cls === "placer") {
        return warn(
          FL_I18N.L("MINING_AND_YOU_FOUND_BUT_YOU_CAN", { TO_LOWER_CASE: MINERALS[mineral].name.toLowerCase(), L: carry < 250 ? L("MINING_AND_A_WHEELBARROW_OR_ORE_CART") : "" }),
        );
      }
      ore.amt = Math.round(room);
      blastNote = FL_I18N.L("MINING_AND_YOU_CAN_ONLY_CARRY_LB", { ROUND: Math.round(room) });
    }
    run.haul.push(ore);
    run.lbs += oreLbs(ore);
    const hard =
      ((MINERALS[mineral].cls === "metal" || MINERALS[mineral].cls === "placer") &&
        ore.g >= 3 &&
        /gold|placer|silver/.test(mineral)) ||
      (MINERALS[mineral].cls === "gem" && ore.g >= 3 && !/amethyst|turquoise/.test(mineral));
    const msg = L("MINING_AND_YOU_FOUND_OF", { VALUE: blast ? FL_I18N.L("MINING_AND_THE_BLAST_RIPS_OPEN_THE") : "", ORE_AMT: oreAmt(ore), TO_LOWER_CASE: MINERALS[mineral].name.toLowerCase(), BLAST_NOTE: blastNote });
    if (hard) {
      return foundOre(ore, msg);
    }
    warn(msg);
  };
  const foundOre = (ore, text) => {
    evWrap.classList.remove("open");
    state.respect = clamp((state.respect ?? 40) + 2);
    const payout = cents(claimCost(cave) * (2 + cave.rich * 2) * (0.8 + Math.random() * 0.6));
    const mineral = MINERALS[ore.m];
    setTimeout(
      () =>
        jCard({
          tag: FL_I18N.L("MINING_AND_MINING_2"),
          iconSrc: oreIco(ore),
          title:
            mineral.cls === "gem"
              ? L("MINING_AND_GEM_STRIKE")
              : /gold|placer/.test(ore.m)
                ? L("MINING_AND_GOLD_DISCOVERY")
                : L("MINING_AND_SILVER_STRIKE"),
          lead: L("MINING_AND_WORD_TRAVELS_FAST_AND_A", { TEXT: text, VALUE: mineral.cls === "gem" ? L("MINING_AND_IT_SPARKLES_EVEN_IN_THE") : L("MINING_AND_IT_GLITTERS_IN_YOUR_LAMPLIGHT"), VALUE_2: cave.claim ? L("MINING_AND_YOUR_CLAIM_2") : L("MINING_AND_THE_LOCATION_OF_THE_CAVE") }),
          rows: [[FL_I18N.L("WAR_AND_OFFER"), usd(payout)]],
          choices: [
            [
              cave.claim ? L("MINING_AND_SELL_YOUR_CLAIM") : L("MINING_AND_SELL_THE_LOCATION"),
              () => {
                const at = mine.caves.indexOf(cave);
                if (at >= 0) {
                  mine.caves.splice(at, 1);
                }
                state.money = cents(state.money + payout);
                say(L("MINING_AND_I_SOLD_TO_A_PROSPECTOR", { NAME: cave.name, USD: usd(payout) }));
                mishap(L("MINING_AND_YOU_SOLD_FOR", { NAME: cave.name, USD: usd(payout) }), FL_I18N.L("ACCOUNT_SECURITY_SOLD_2"));
              },
            ],
            [L("MINING_AND_CONTINUE_MINING"), () => warn(FL_I18N.L("MINING_AND_YOU_WAVE_THE_PROSPECTOR_OFF"))],
            [
              L("MINING_AND_HIRE_AN_ASSAYER", { USD: usd(eraCash(2)) }),
              () => {
                if (state.money < eraCash(2)) {
                  return warn(FL_I18N.L("MINING_AND_YOU_CAN_T_AFFORD_AN"));
                }
                state.money = cents(state.money - eraCash(2));
                run.haul.forEach((found) => {
                  if (found.assayed === false) {
                    found.assayed = true;
                  }
                });
                renderStats();
                warn(
                  FL_I18N.L("MINING_AND_THE_ASSAYER_TESTED_YOUR_HAUL") +
                    (MINERALS[ore.m].cls === "metal"
                      ? L("MINING_AND_YOUR_IS_ORE", { TO_LOWER_CASE: MINERALS[ore.m].name.toLowerCase(), TO_LOWER_CASE_2: ORE_GRADE[ore.g].toLowerCase() })
                      : L("MINING_AND_HE_WHISTLES_AT_THE_QUALITY")),
                );
              },
            ],
          ],
        }),
      60,
    );
  };
  const warn = (prefix) => {
    if (state.dead) {
      return;
    }
    const done = run.swings >= run.max;
    const choices = done ? [] : [[placer ? L("MINING_AND_PAN_THE_GRAVEL") : L("MINING_AND_SWING_YOUR_PICKAXE"), () => swing(false)]];
    if (!done && !placer && mine.charges > 0 && hasMTool("drill")) {
      choices.push([L("MINING_AND_BLAST_IT_LEFT", { CHARGES: mine.charges }), () => swing(true)]);
    }
    if (!done && run.lvl < levelCap) {
      choices.push([
        placer ? L("MINING_AND_DIG_INTO_THE_BANK") : L("MINING_AND_GO_DOWN_TO_LEVEL", { VALUE: run.lvl + 1 }),
        () => {
          run.lvl++;
          warn(
            placer
              ? L("MINING_AND_YOU_DIG_INTO_THE_BANK")
              : pickR([
                  L("MINING_AND_YOU_CLIMB_DOWN_A_RICKETY"),
                  L("MINING_AND_YOU_SQUEEZE_DOWN_A_NARROW"),
                  L("MINING_AND_THE_AIR_GROWS_WARMER_AND"),
                ]),
          );
        },
      ]);
    }
    choices.push([L("MINING_AND_CLIMB_BACK_OUT"), () => mishap(done ? L("MINING_AND_YOU_WERE_TOO_EXHAUSTED_TO") : "")]);
    const caption =
      (prefix ? prefix + " " : "") +
      (done
        ? L("MINING_AND_YOU_RE_EXHAUSTED_AND_CAN")
        : run.lvl === levelCap && levelCap < cave.depth
          ? L("MINING_AND_THE_SHAFT_GOES_DEEPER_BUT")
          : "");
    jCard({
      tag: placer ? L("ERA_ACTIVITIES_CREEK_DIGGINGS") : L("MINING_AND_LEVEL_OF", { LVL: run.lvl, DEPTH: cave.depth }),
      iconSrc: cave.img,
      title: cave.name,
      lead:
        mineScene(cave) +
        (caption ||
          (placer
            ? L("MINING_AND_COLD_WATER_RUSHES_OVER_THE")
            : pickR([
                L("MINING_AND_YOUR_LIGHT_FLICKERS_ON_THE"),
                L("MINING_AND_WATER_DRIPS_SOMEWHERE_IN_THE"),
                L("MINING_AND_THE_TIMBERS_CREAK_ABOVE_YOUR"),
              ]))),
      rows: [
        [FL_I18N.L("MINING_AND_HAUL"), haulLine()],
        [FL_I18N.L("MINING_AND_CARRYING"), L("MINING_AND_OF_LB", { ROUND: Math.round(run.lbs), CARRY: carry })],
      ],
      choices: choices,
    });
  };
  screen.classList.remove("open");
  if (region.far) {
    play("gallop");
  }
  warn(
    placer
      ? L("MINING_AND_YOU_WADE_INTO_THE_CREEK", { NAME: cave.name })
      : L("MINING_AND_YOU_AND_CLIMB_DOWN_INTO", { VALUE: light === "candle" ? L("MINING_AND_LIGHT_A_CANDLE") : L("MINING_AND_LIGHT_YOUR_LAMP"), NAME: cave.name }),
  );
}
// =================================================================================================
// 5. ORE ROWS AND ORE CARDS
// =================================================================================================
function mineRows() {
  const ores = state.ore || [];
  const mine = state.mine;
  const ids = mine
    ? [
        ...mine.picks
          .filter((pick) => pick.dur > 0)
          .map((gear) => MINE_TOOLS.find((item) => item.id === gear.id)),
        ...mine.tools.map((id) => MINE_TOOLS.find((item) => item.id === id)),
      ].filter(Boolean)
    : [];
  const claims = mine ? mine.caves.filter((cave) => cave.claim) : [];
  if (!ores.length && !ids.length && !claims.length) {
    return "";
  }
  const total = cents(ores.reduce((sum, ore) => sum + oreWorth(ore), 0));
  return (
    (ids.length || claims.length ? `<div class="sec">${FL_I18N.L("MINING_AND_MINING_2")}</div>` : "") +
    claims
      .map(
        (cave) =>
          `<div class="row" data-claim="${mine.caves.indexOf(cave)}"><img src="${cave.img}" alt=""><div class="t"><b>${cave.name} <em>(claim)</em></b><span>${FL_I18N.L("MINING_AND_MINER", { NAME: regionOf(cave.reg).name, WORKERS: cave.workers, VALUE: cave.workers === 1 ? "" : "s" })}</span></div>${DOTS}</div>`,
      )
      .join("") +
    [...new Set(ids)]
      .map(
        (gear) =>
          `<div class="row"><img src="${gear.ico}" alt=""><div class="t"><b>${gear.name}</b><span>${gear.desc}</span></div></div>`,
      )
      .join("") +
    (ores.length
      ? `<div class="sec">${FL_I18N.L("MINING_AND_ORE")} &amp; ${FL_I18N.L("MINING_AND_MINERALS_ABOUT", { USD: usd(total) })}</div>${ores.map((ore, index) => `<div class="row" data-ore="${index}"><img src="${oreIco(ore)}" alt=""><div class="t"><b>${oreName(ore)} <em>(${oreAmt(ore)})</em></b><span>${oreQual(ore)} · ${MINERALS[ore.m].cls !== "metal" || ore.bar || ore.assayed ? L("MINING_AND_WORTH_ABOUT") : L("MINING_AND_WORTH_ROUGHLY")} ${usd(oreWorth(ore))}${oreAge(ore) >= 10 ? FL_I18N.L("MINING_AND_OLD_FAMILY_STOCK") : ""}</span></div>${DOTS}</div>`).join("")}`
      : "")
  );
}
function oreCard(index) {
  const ore = (state.ore || [])[index];
  if (!ore) {
    return;
  }
  const mineral = MINERALS[ore.m];
  const back = () => {
    renderStats();
    openAssets();
  };
  const offers = ORE_BUYERS(ore).map(([buyer, rate]) => [buyer, oreSale(ore, rate)]);
  const choices = [];
  if (mineral.cls === "metal" && !ore.bar && !ore.assayed) {
    const fee = eraCash(0.5);
    choices.push([
      L("MINING_AND_HAVE_IT_ASSAYED", { USD: usd(fee) }),
      () => {
        if (state.money < fee) {
          return notice(L("MY_JOB_NOT_ENOUGH_MONEY"), L("MINING_AND_THE_ASSAYER_CHARGES", { USD: usd(fee) }), null, true);
        }
        state.money = cents(state.money - fee);
        ore.assayed = true;
        say(L("MINING_AND_I_HAD_MY_ASSAYED_IT", { TO_LOWER_CASE: mineral.name.toLowerCase(), TO_LOWER_CASE_2: ORE_GRADE[ore.g].toLowerCase() }));
        notice(
          L("ERA_ACTIVITIES_ASSAY_OFFICE"),
          `${FL_I18N.L("MINING_AND_THE_ASSAYER_CRUSHED_A_SAMPLE", { TO_LOWER_CASE: mineral.name.toLowerCase() })} <b>${ORE_GRADE[ore.g].toLowerCase()}</b> ${FL_I18N.L("MINING_AND_ORE_WORTH_ABOUT_AS_IT", { USD: usd(oreWorth(ore)) })}`,
          () => oreCard(index),
          true,
        );
        renderStats();
      },
    ]);
  }
  if ((mineral.cls === "metal" || mineral.cls === "placer") && !ore.bar) {
    const cost = cents(
      Math.max(
        eraCash(0.25),
        eraCash(mineral.cls === "placer" ? ore.amt * 20.67 * 0.01 : ore.amt * mineral.fee),
      ),
    );
    choices.push([
      `${mineral.cls === "placer" ? L("MINING_AND_MELT_IT_INTO_A_BAR") : L("MINING_AND_SEND_IT_TO_THE_SMELTER")} (${usd(cost)})`,
      () => {
        if (state.money < cost) {
          return notice(L("MY_JOB_NOT_ENOUGH_MONEY"), L("RELATIONSHIPS_AND_THAT_COSTS", { USD: usd(cost) }), null, true);
        }
        state.money = cents(state.money - cost);
        const amount = oreAmt(ore);
        ore.amt =
          mineral.cls === "placer"
            ? Math.round(ore.amt * 0.85 * 100) / 100
            : mineral.unit === "oz"
              ? Math.round(ore.amt * ore.c * (0.8 + Math.random() * 0.15) * 100) / 100
              : Math.max(1, Math.round(ore.amt * ore.c * (0.8 + Math.random() * 0.15)));
        ore.bar = true;
        delete ore.assayed;
        say(
          L("MINING_AND_I_HAD_OF_REFINED_INTO", { AMOUNT: amount, TO_LOWER_CASE: mineral.name.toLowerCase(), ORE_AMT: oreAmt(ore), VALUE: mineral.unit === "ton" ? L("MINING_AND_PIG_IRON") : mineral.barName.toLowerCase().replace(/ (bar|ingot|pig|slab)$/, "") }),
        );
        notice(
          mineral.cls === "placer" ? L("ERA_ACTIVITIES_ASSAY_OFFICE") : FL_I18N.L("MINING_AND_SMELTER"),
          `${FL_I18N.L("MINING_AND_YOUR_OF_CAME_OUT_AS", { AMOUNT: amount, TO_LOWER_CASE: mineral.name.toLowerCase() })} <b>${oreAmt(ore)}</b> ${FL_I18N.L("MINING_AND_OF_REFINED_METAL")}`,
          () => oreCard(index),
          true,
        );
        renderStats();
      },
    ]);
  }
  if (mineral.cls === "gem" && !ore.cut) {
    const price = eraCash(Math.max(0.5, ore.amt * 0.4));
    choices.push([
      L("MINING_AND_HAVE_IT_CUT", { USD: usd(price) }),
      () => {
        if (state.money < price) {
          return notice(L("MY_JOB_NOT_ENOUGH_MONEY"), L("MINING_AND_THE_GEM_CUTTER_CHARGES", { USD: usd(price) }), null, true);
        }
        state.money = cents(state.money - price);
        ore.cut = true;
        const lucky = chance(0.15);
        ore.amt = Math.round(ore.amt * (lucky ? 0.3 : 0.6) * 100) / 100;
        if (lucky) {
          ore.g = Math.max(0, ore.g - 1);
        }
        say(
          lucky
            ? L("MINING_AND_MY_CRACKED_WHILE_IT_WAS", { TO_LOWER_CASE: mineral.name.toLowerCase() })
            : L("MINING_AND_I_HAD_MY_CUT_AND", { REPLACE: mineral.name.toLowerCase().replace(/^rough /, "") }),
        );
        notice(
          L("MINING_AND_GEM_CUTTER"),
          lucky
            ? L("MINING_AND_THE_STONE_CRACKED_ON_THE", { ORE_AMT: oreAmt(ore) })
            : L("MINING_AND_THE_CUTTER_POLISHED_IT_INTO", { ORE_AMT: oreAmt(ore), TO_LOWER_CASE: GEM_GRADE[ore.g].toLowerCase() }),
          () => oreCard(index),
          true,
        );
        renderStats();
      },
    ]);
  }
  offers.forEach(([name, amount]) =>
    choices.push([
      L("MINING_AND_SELL_TO_THE", { REPLACE: name.replace(/^the /i, "").replace(/^U\.S\./, "U.S."), USD: usd(amount) }),
      () => {
        state.ore.splice(index, 1);
        state.money = cents(state.money + amount);
        say(L("MINING_AND_I_SOLD_OF_TO_THE", { ORE_AMT: oreAmt(ore), TO_LOWER_CASE: oreName(ore).toLowerCase(), NAME: name, USD: usd(amount) }));
        play("coins");
        back();
      },
    ]),
  );
  choices.push([
    L("ERA_ACTIVITIES_THROW_IT_AWAY"),
    () => {
      state.ore.splice(index, 1);
      say(L("MINING_AND_I_THREW_AWAY_OF", { ORE_AMT: oreAmt(ore), TO_LOWER_CASE: oreName(ore).toLowerCase() }));
      back();
    },
    "gray",
  ]);
  const age = oreAge(ore);
  jCard({
    tag: L("MINING_AND_ORE_MINERALS"),
    iconSrc: oreIco(ore),
    title: oreName(ore),
    close: true,
    lead:
      age >= 10
        ? L("MINING_AND_THIS_HAS_BEEN_IN_THE", { AT: ore.at })
        : L("MINING_AND_KEEP_IT_AND_IT_GAINS"),
    rows: [
      [FL_I18N.L("RELATIONSHIPS_AND_AMOUNT"), oreAmt(ore)],
      [FL_I18N.L("HOUSING_CARS_QUALITY"), oreQual(ore)],
      [FL_I18N.L("MINING_AND_FOUND"), `${ore.at}${ore.from ? `, ${ore.from}` : ""}`],
      [L("WAR_AND_ESTIMATED_VALUE"), usd(oreWorth(ore))],
    ],
    choices: choices,
  });
}
// =================================================================================================
// 6. COMPANY MINE
// =================================================================================================
function companyMine() {
  const job = state.job;
  const mine = mineSt();
  const coal = job.t === "Coal Miner";
  if (!mine.shift || mine.shift.age !== state.age) {
    mine.shift = {
      age: state.age,
      n: 0,
    };
  }
  if (mine.shift.n >= 3) {
    return notice(L("MINING_AND_SHIFT_OVER"), L("MINING_AND_YOU_HAVE_ALREADY_WORKED_EVERY"), null, true);
  }
  const region =
    (job.mineReg && MINE_REGIONS().find((reg) => reg.k === job.mineReg)) ||
    ((job.mineReg = (
      coal
        ? MINE_REGIONS().find((reg) => reg.hz === "coal")
        : pickR(regionsOpen().filter((reg) => reg.hz !== "coal")) || MINE_REGIONS()[0]
    ).k),
    regionOf(job.mineReg));
  const raisePerf = (delta) => {
    job.perf = clamp((job.perf ?? 50) + delta);
  };
  const workShift = (text, fx) => {
    mine.shift.n++;
    mine.dust = (mine.dust || 0) + 2;
    renderStats();
    eraFx(fx);
    say(text);
    notice(L("WAR_AND_COMPANY_MINE"), text, null, true);
  };
  jCard({
    tag: job.emp,
    iconSrc: coal ? "mining/cart-coal.png" : "mining/cart-gold.png",
    title: L("WAR_AND_COMPANY_MINE"),
    close: true,
    lead: L("MINING_AND_THE_SHIFT_WHISTLE_BLOWS_AT", { EMP: job.emp, NAME: region.name }),
    choices: [
      [
        L("MINING_AND_WORK_A_HARD_SHIFT"),
        () => {
          play("rockBreak");
          raisePerf(rint(4, 8));
          if (chance(0.06)) {
            crimeSnd("MineExplosion");
            hurt();
            return workShift(
              L("MINING_AND_A_TIMBER_GAVE_WAY_DURING"),
              {
                Health: -rint(10, 25),
              },
            );
          }
          workShift(L("MINING_AND_I_WORKED_A_HARD_SHIFT"), {
            Health: -2,
            Respect: 1,
          });
        },
      ],
      [
        L("MINING_AND_LOOK_FOR_A_NEW_VEIN"),
        () => {
          play("rockBreak");
          if (chance(0.3 + mine.skill * 0.003)) {
            const cash = eraCash(rint(5, 20));
            raisePerf(10);
            mine.skill = Math.min(100, mine.skill + 3);
            return workShift(
              L("MINING_AND_I_FOUND_A_NEW_FOR", { VALUE: coal ? "seam" : "vein", USD: usd(cash) }),
              {
                cash: cash,
                Happiness: 6,
                Respect: 3,
              },
            );
          }
          raisePerf(-2);
          workShift(L("MINING_AND_I_SPENT_MY_SHIFT_SEARCHING", { VALUE: coal ? "seam" : "vein" }), {
            Happiness: -2,
          });
        },
      ],
      [
        L("MINING_AND_POCKET_SOME_HIGH_GRADE_ORE"),
        () => {
          play("rockBreak");
          if (chance(0.25)) {
            mine.shift.n = 3;
            say(L("MINING_AND_I_WAS_CAUGHT_STEALING_ORE", { EMP: job.emp }));
            state.job = null;
            renderStats();
            state.respect = clamp((state.respect ?? 40) - 6);
            return notice(
              FL_I18N.L("MINING_AND_CAUGHT"),
              L("MINING_AND_THE_SHIFT_BOSS_SEARCHED_YOUR", { EMP: job.emp }),
              null,
              true,
            );
          }
          const kind = coal
            ? "coal"
            : pickDeposit(
                {
                  dep: region.dep.filter(([mineral]) => mineral !== "stone"),
                },
                3,
              );
          const ore = makeOre(kind, 3, 1.2);
          ore.from = job.emp;
          (state.ore ||= []).push(ore);
          workShift(
            L("MINING_AND_I_SMUGGLED_OF_OUT_OF", { ORE_AMT: oreAmt(ore), TO_LOWER_CASE: MINERALS[kind].name.toLowerCase() }),
            {
              Happiness: 3,
              Respect: -1,
            },
          );
        },
      ],
      [
        L("MINING_AND_TAKE_IT_EASY"),
        () => {
          raisePerf(-5);
          workShift(L("MINING_AND_I_TOOK_IT_EASY_DURING"), {
            Happiness: 2,
          });
        },
      ],
    ],
  });
}
document.getElementById("ageBtn").addEventListener("click", () => {
  if (state.dead || !state.mine) {
    return;
  }
  const mine = state.mine;
  mine.caves
    .filter((cave) => cave.claim && cave.workers)
    .forEach((cave) => {
      const wages = cents(workerWage() * cave.workers);
      if (state.money < wages) {
        say(L("MINING_AND_I_COULDN_T_PAY_THE", { NAME: cave.name }));
        cave.workers = 0;
        return;
      }
      state.money = cents(state.money - wages);
      const region = regionOf(cave.reg);
      let worked = 0;
      state.ore ||= [];
      for (let swings = 0; swings < cave.workers * 4 && cave.left > 0; swings++) {
        const kind = pickDeposit(region, rint(1, cave.depth));
        if (kind === "stone" || !chance(0.6)) {
          continue;
        }
        const cls = MINERALS[kind].cls;
        const ore = makeOre(
          kind,
          rint(1, cave.depth),
          cave.rich,
          MINERALS[kind].unit === "ton"
            ? 1500
            : {
                bulk: 400,
                metal: 6,
                placer: 4,
                gem: 1,
              }[cls],
        );
        ore.from = cave.name;
        worked++;
        cave.left = Math.max(0, cave.left - (swings % 2));
        const stack =
          cls !== "gem" &&
          state.ore.find(
            (item) =>
              item.from === cave.name &&
              item.at === ore.at &&
              item.m === kind &&
              !item.bar &&
              item.assayed !== true,
          );
        if (stack) {
          if (ore.c) {
            stack.c = (stack.c * stack.amt + ore.c * ore.amt) / (stack.amt + ore.amt);
          }
          stack.g = Math.round((stack.g * stack.amt + ore.g * ore.amt) / (stack.amt + ore.amt));
          stack.amt = Math.round((stack.amt + ore.amt) * 100) / 100;
        } else {
          state.ore.push(ore);
        }
      }
      if (cave.left <= 0) {
        say(L("MINING_AND_MY_CLAIM_ON_IS_WORKED", { NAME: cave.name }));
        cave.workers = 0;
      } else {
        say(
          worked
            ? L("MINING_AND_MY_MINERS_WORKED_ALL_YEAR", { NAME: cave.name })
            : L("MINING_AND_MY_MINERS_ON_FOUND_NOTHING", { NAME: cave.name }),
        );
      }
      if (chance(cave.workers * 0.06)) {
        say(L("MINING_AND_ONE_OF_MY_MINERS_WAS", { NAME: cave.name }));
        state.respect = clamp((state.respect ?? 40) - 1);
      }
    });
  if ((mine.dust || 0) > 25 && chance(Math.min(0.5, mine.dust / 150))) {
    state.stats.Health = clamp(state.stats.Health - rint(3, 8));
    if (!mine.cough) {
      mine.cough = true;
      say(L("MINING_AND_I_VE_DEVELOPED_A_MINER"));
    }
  }
  mine.dust = Math.max(0, (mine.dust || 0) - 3);
});
// =================================================================================================
// 7. FARM DATA TABLES
// =================================================================================================
const FARM_KINDS = [
  {
    k: "small",
    name: L("MINING_AND_SMALL_FARM"),
    acres: [15, 30],
    perAcre: 14,
    sprite: 13,
  },
  {
    k: "family",
    name: L("MINING_AND_FAMILY_FARM"),
    acres: [60, 100],
    perAcre: 16,
    sprite: 8,
  },
  {
    k: "large",
    name: L("MINING_AND_LARGE_FARM"),
    acres: [140, 200],
    perAcre: 17,
    sprite: 5,
  },
  {
    k: "estate",
    name: L("HOUSES_COUNTRY_ESTATE"),
    acres: [400, 700],
    perAcre: 20,
    sprite: 3,
  },
];
const CROPS = () => [
  {
    id: "wheat",
    name: FL_I18N.L("MINING_AND_WHEAT"),
    ico: "jobev/wheat.png",
    unit: "bushels",
    yld: 13,
    price: 1.1,
    seed: 1.65,
    labor: 1,
  },
  {
    id: "corn",
    name: FL_I18N.L("ACCOUNT_MARKET_CORN"),
    ico: "jobev/corn.png",
    unit: "bushels",
    yld: 28,
    price: 0.5,
    seed: 0.25,
    labor: 1.2,
  },
  {
    id: "oats",
    name: FL_I18N.L("MINING_AND_OATS"),
    ico: "jobev/seedling.png",
    unit: "bushels",
    yld: 28,
    price: 0.35,
    seed: 0.9,
    labor: 1,
  },
  {
    id: "potatoes",
    name: FL_I18N.L("MINING_AND_POTATOES"),
    ico: "jobev/potato.png",
    unit: "bushels",
    yld: 90,
    price: 0.45,
    seed: 4.5,
    labor: 3.5,
  },
  {
    id: "hay",
    name: FL_I18N.L("MINING_AND_HAY"),
    ico: "jobev/falling-leaf.png",
    unit: "tons",
    yld: 1.3,
    price: 8,
    seed: 1,
    labor: 0.8,
  },
  ...(state.country === "us"
    ? [
        {
          id: "cotton",
          name: FL_I18N.L("MINING_AND_COTTON"),
          ico: "emoji/1f9f6.png",
          unit: "lb",
          yld: 170,
          price: 0.11,
          seed: 0.3,
          labor: 2.2,
        },
        {
          id: "tobacco",
          name: FL_I18N.L("MINING_AND_TOBACCO"),
          ico: "jobev/maple-leaf.png",
          unit: "lb",
          yld: 650,
          price: 0.09,
          seed: 0.5,
          labor: 5,
        },
      ]
    : [
        {
          id: "barley",
          name: FL_I18N.L("MINING_AND_BARLEY"),
          ico: "jobev/wheat.png",
          unit: "bushels",
          yld: 26,
          price: 0.7,
          seed: 1.4,
          labor: 1,
        },
        {
          id: "turnips",
          name: FL_I18N.L("MINING_AND_TURNIPS"),
          ico: "jobev/potato.png",
          unit: "bushels",
          yld: 160,
          price: 0.12,
          seed: 0.2,
          labor: 2,
        },
      ]),
];
const ANIMALS = [
  {
    id: "cow",
    name: L("MINING_AND_MILK_COW"),
    ico: "jobev/cow.png",
    price: 25,
    feed: 5,
    makes: L("MINING_AND_MILK_AND_BUTTER"),
    val: 18,
    breed: 0.25,
    litter: [1, 1],
    labor: 0.8,
  },
  {
    id: "pig",
    name: FL_I18N.L("MINING_AND_HOG"),
    ico: "jobev/pig.png",
    price: 6,
    feed: 2,
    makes: "pork",
    val: 0,
    breed: 0.6,
    litter: [2, 6],
    labor: 0.3,
  },
  {
    id: "chicken",
    name: FL_I18N.L("MINING_AND_CHICKEN"),
    ico: "jobev/chicken.png",
    price: 0.25,
    feed: 0.3,
    makes: "eggs",
    val: 0.8,
    breed: 0.35,
    litter: [1, 4],
    labor: 0.02,
  },
  {
    id: "sheep",
    name: FL_I18N.L("MINING_AND_SHEEP"),
    ico: "jobev/sheep.png",
    price: 3,
    feed: 0.7,
    makes: "wool",
    val: 1.6,
    breed: 0.4,
    litter: [1, 2],
    labor: 0.15,
  },
  {
    id: "ox",
    name: "Ox",
    ico: "emoji/1f402.png",
    price: 40,
    feed: 6,
    makes: "plowing",
    val: 0,
    breed: 0,
    litter: [0, 0],
    labor: 0.2,
  },
];
const FARM_UPGRADES = [
  {
    id: "barn",
    name: FL_I18N.L("RELATIONSHIPS_AND_BARN"),
    ico: "houses1800/house17.png",
    price: 150,
    desc: L("MINING_AND_KEEPS_ANIMALS_ALIVE_THROUGH_HARD"),
  },
  {
    id: "well",
    name: FL_I18N.L("MINING_AND_WELL"),
    ico: "emoji/1f6b0.png",
    price: 40,
    desc: L("MINING_AND_WATER_FOR_THE_FIELDS_DROUGHTS"),
  },
  {
    id: "fence",
    name: FL_I18N.L("MINING_AND_FENCE"),
    ico: "emoji/1fa93.png",
    price: 60,
    desc: L("MINING_AND_KEEPS_WOLVES_AND_FOXES_AWAY"),
  },
];
// Weather for a harvest year: [weight, kind, description, yield multiplier]. One row is picked by weight.
const FARM_WEATHER = [
  [30, "good", L("MINING_AND_A_FINE_GROWING_YEAR_WITH"), 1.25],
  [40, "fair", L("MINING_AND_AN_ORDINARY_YEAR_FOR_THE"), 1],
  [12, "dry", L("MINING_AND_A_DRY_SUMMER_STUNTED_THE"), 0.75],
  [6, "drought", L("MINING_AND_A_TERRIBLE_DROUGHT_SCORCHED_THE"), 0.4],
  [6, "hail", L("MINING_AND_A_HAILSTORM_FLATTENED_PART_OF"), 0.6],
  [4, "locusts", L("MINING_AND_A_PLAGUE_OF_GRASSHOPPERS_ATE"), 0.3],
  [2, "flood", L("MINING_AND_FLOODS_DROWNED_THE_LOW_FIELDS"), 0.5],
];
// =================================================================================================
// 8. FARM MATH AND LISTINGS
// =================================================================================================
const farmYear = () => state.birthYear + state.age;
const cropIdx = () => Math.max(0.6, Math.pow(1.012, farmYear() - 1860));
const farmCash = (amount) => (isOldEra() ? eraCash(amount * cropIdx()) : Math.round(amount * cropIdx() * 60));
const landPrice = (acres, perAcre, soil) =>
  eraCash(acres * perAcre * (0.6 + soil / 125) * homeIndex(farmYear()));
const farmCap = (farm) => {
  const base = state.age < 14 ? 0 : state.job && state.job.t !== "Farmer" ? 10 : 30;
  const pace = hasHorse("work") || (farm.animals.ox || 0) > 0;
  return Math.round((base + (farm.hands || 0) * 30) * (pace ? 1 : 0.5));
};
const farmPlanted = (farm) => Object.values(farm.plan || {}).reduce((sum, count) => sum + count, 0);
const farmNeed = (farm) =>
  Math.round(
    CROPS().reduce((sum, crop) => sum + (farm.plan[crop.id] || 0) * crop.labor, 0) +
      ANIMALS.reduce((sum, animal) => sum + (farm.animals[animal.id] || 0) * animal.labor, 0),
  );
const laborWord = (need) =>
  need <= 0.9
    ? L("MINING_AND_LIGHT_WORK")
    : need <= 1.3
      ? L("MINING_AND_NORMAL_WORK")
      : need <= 3.5
        ? L("MINING_AND_HEAVY_WORK")
        : L("MINING_AND_BACK_BREAKING_WORK");
const farmValue = (farm) =>
  cents(
    landPrice(farm.acres, farm.perAcre, farm.soil) +
      FARM_UPGRADES.filter((crop) => farm[crop.id]).reduce(
        (sum, crop) => sum + eraCash(crop.price * 0.7),
        0,
      ) +
      ANIMALS.reduce((sum, animal) => sum + (farm.animals[animal.id] || 0) * farmCash(animal.price) * 0.8, 0),
  );
const farmListings = () => {
  const year = farmYear();
  return (
    state.farmMarket && state.farmMarket.y === year
      ? state.farmMarket
      : (state.farmMarket = {
          y: year,
          list: FARM_KINDS.flatMap((kind) =>
            Array.from(
              {
                length: kind.k === "estate" ? 1 : 2,
              },
              () => {
                const acres = rint(...kind.acres);
                const soil = rint(30, 95);
                return {
                  kind: kind.k,
                  name: kind.name,
                  acres: acres,
                  soil: soil,
                  perAcre: kind.perAcre,
                  sprite: `houses1800/house${kind.sprite}.png`,
                  addr: L("MINING_AND_MILES_OUT_ON", { RINT: rint(1, 9), PICK_R: pickR(OLD_RURAL) }),
                };
              },
            ),
          ),
        })
  ).list;
};
const homesteadOpen = () => state.country === "us" && farmYear() >= 1862;
// =================================================================================================
// 9. FARM SCREEN
// =================================================================================================
function openFarm() {
  const farm = state.farm;
  if (!farm) {
    return openFarmMarket();
  }
  sTitle.textContent = farm.name.toUpperCase();
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openActivities;
  const cap = farmCap(farm);
  const planted = farmPlanted(farm);
  const need = farmNeed(farm);
  const cropRows = CROPS();
  sList.innerHTML = `<div class="row"><img src="${farm.sprite}" alt=""><div class="t"><b>${farm.name} <em>(${farm.acres} acres)</em></b><div class="rel">${FL_I18N.L("MINING_AND_SOIL")} <i><u style="width:${farm.soil}%;background:${barCol(farm.soil)}"></u></i></div></div></div>${farm.last ? `<div class="row" data-f="report"><img src="jobev/${farm.last.wx === "good" || farm.last.wx === "fair" ? "sun" : farm.last.wx === "locusts" ? "grasshopper" : "cloud-rain"}.png" alt=""><div class="t"><b>${FL_I18N.L("MINING_AND_LAST_HARVEST", { YEAR: farm.last.year })}</b><span>${FL_I18N.L("MINING_AND_AFTER_COSTS", { VALUE: farm.last.net >= 0 ? `Cleared ${usd(farm.last.net)}` : `Lost ${usd(-farm.last.net)}` })}</span></div>${CHEV}</div>` : ""}<div class="sec">${FL_I18N.L("MINING_AND_FIELDS_OF_ACRES_PLANTED_WORK", { PLANTED: planted, ACRES: farm.acres, NEED: need, CAP: cap })}</div>${!planted && farm.lastPlan && Object.keys(farm.lastPlan).length
      ? `<div class="row" data-f="replant"><img src="jobev/seedling.png" alt=""><div class="t"><b>${FL_I18N.L("MINING_AND_REPLANT_LAST_YEAR_S_FIELDS")}</b><span>${FL_I18N.L("MINING_AND_BUY_OF_SEED_AND_PLANT", { USD: usd(replantCost(farm)), JOIN: Object.entries(
          farm.lastPlan,
        )
          .map(
            ([id, crop]) =>
              L("MINING_AND_ACRES_OF", { CROP: crop, TO_LOWER_CASE: CROPS()
                  .find((item) => item.id === id)
                  ?.name.toLowerCase() || id }),
          )
          .join(", ") })}</span></div>${DOTS}</div>`
      : ""}${planted ? "" : `<div class="row dis"><img src="freelife/apple/1f331.png" alt=""><div class="t"><b>${FL_I18N.L("MINING_AND_YOUR_FIELDS_ARE_BARE")}</b><span>${FL_I18N.L("MINING_AND_BUY_SEED_AND_PLANT_BEFORE")}</span></div></div>`}${cropRows.map((crop) => `<div class="row" data-crop="${crop.id}"><img src="${crop.ico}" alt=""><div class="t"><b>${crop.name}${farm.plan[crop.id] ? ` <em>${FL_I18N.L("MINING_AND_ACRES_PLANTED", { PLAN: farm.plan[crop.id] })}</em>` : ""}</b><span>${FL_I18N.L("MINING_AND_SEED_AN_ACRE_SELLS_FOR", { LABOR_WORD: laborWord(crop.labor), USD: usd(farmCash(crop.seed)), USD_2: usd(farmCash(crop.price)), VALUE: crop.unit === "lb" ? "lb" : crop.unit.replace(/s$/, "") })}</span></div>${DOTS}</div>`).join("")}${need > cap ? `<div class="row dis"><img src="emoji/26a0-fe0f.png" alt=""><div class="t"><b>${FL_I18N.L("MINING_AND_NOT_ENOUGH_HANDS")}</b><span>${FL_I18N.L("MINING_AND_ONLY_OF_THE_WORK_WILL", { ROUND: Math.round((cap / need) * 100), VALUE: hasHorse("work") || farm.animals.ox ? "" : FL_I18N.L("MINING_AND_OR_BUY_A_WORKHORSE_OR") })}</span></div></div>` : ""}<div class="sec">${FL_I18N.L("HOUSING_CARS_LIVESTOCK")}</div>${ANIMALS.map((animal) => `<div class="row" data-ani="${animal.id}"><img src="${animal.ico}" alt=""><div class="t"><b>${animal.name}${farm.animals[animal.id] ? ` <em>(×${farm.animals[animal.id]})</em>` : ""}</b><span>${FL_I18N.L("MINING_AND_EACH", { USD: usd(farmCash(animal.price)), L: animal.id === "ox" ? L("MINING_AND_PULLS_THE_PLOW") : animal.id === "pig" ? L("MINING_AND_RAISED_FOR_PORK") : `gives ${animal.makes}` })}</span></div>${DOTS}</div>`).join("")}<div class="sec">${FL_I18N.L("MINING_AND_WORKERS")} &amp; ${FL_I18N.L("MINING_AND_BUILDINGS")}</div><div class="row" data-f="hands"><img src="emoji/1f9fa.png" alt=""><div class="t"><b>${FL_I18N.L("MINING_AND_HIRED_HANDS")} <em>(×${farm.hands || 0})</em></b><span>${FL_I18N.L("MINING_AND_A_YEAR_EACH_EACH_WORKS", { USD: usd(eraCash(150)) })}</span></div>${DOTS}</div>${FARM_UPGRADES.map((hand) => `<div class="row${farm[hand.id] ? " dis" : ""}" data-up="${hand.id}"><img src="${hand.ico}" alt=""><div class="t"><b>${hand.name}${farm[hand.id] ? " <em>(built)</em>" : ""}</b><span>${farm[hand.id] ? hand.desc : `${usd(eraCash(hand.price))} · ${hand.desc}`}</span></div>${farm[hand.id] ? "" : DOTS}</div>`).join("")}<div class="sec">${FL_I18N.L("TIMBER_METALS_THIS_YEAR")}</div><div class="row" data-f="work"><img src="jobev/seedling.png" alt=""><div class="t"><b>${FL_I18N.L("MINING_AND_WORK_THE_FARM")}</b><span>${farm.worked === state.age ? L("MINING_AND_YOU_ALREADY_PUT_IN_THE") : L("MINING_AND_PITCH_IN_WITH_THE_CHORES")}</span></div>${farm.worked === state.age ? "" : DOTS}</div><div class="row" data-f="sell"><img src="pets/ui-sell.png" alt=""><div class="t"><b>${FL_I18N.L("MINING_AND_SELL_THE_FARM")}</b><span>${FL_I18N.L("MINING_AND_WORTH_ABOUT_2", { USD: usd(farmValue(farm)), VALUE: farm.homestead && !farm.proved ? FL_I18N.L("MINING_AND_HOMESTEAD_NOT_PROVED_UP_YET") : "" })}</span></div>${DOTS}</div>`;
  sList.scrollTop = 0;
  sList.querySelectorAll("[data-crop]").forEach(
    (button) =>
      (button.onclick = () => {
        play("choice");
        cropCard(button.dataset.crop);
      }),
  );
  sList.querySelectorAll("[data-ani]").forEach(
    (button) =>
      (button.onclick = () => {
        play("choice");
        animalCard(button.dataset.ani);
      }),
  );
  sList.querySelectorAll("[data-up]").forEach(
    (button) =>
      (button.onclick = () => {
        const upgrade = FARM_UPGRADES.find((item) => item.id === button.dataset.up);
        if (farm[upgrade.id]) {
          return;
        }
        play("choice");
        const cost = eraCash(upgrade.price);
        if (state.money < cost) {
          return notice(
            L("MY_JOB_NOT_ENOUGH_MONEY"),
            L("MINING_AND_BUILDING_A_COSTS", { TO_LOWER_CASE: upgrade.name.toLowerCase(), USD: usd(cost) }),
            null,
            true,
          );
        }
        iosConfirm(upgrade.name, L("MINING_AND_BUILD_A_FOR", { TO_LOWER_CASE: upgrade.name.toLowerCase(), USD: usd(cost) }), () => {
          state.money = cents(state.money - cost);
          farm[upgrade.id] = true;
          play("rockBreak");
          renderStats();
          say(L("MINING_AND_I_BUILT_A_ON_MY", { TO_LOWER_CASE: upgrade.name.toLowerCase() }));
          openFarm();
        });
      }),
  );
  const actions = {
    report: () => harvestCard(farm.last),
    hands: handsCard,
    work: workFarm,
    sell: sellFarm,
    replant: () => {
      const cost = replantCost(farm);
      if (!farmPlanted(farm)) {
        if (state.money < cost) {
          return notice(L("MY_JOB_NOT_ENOUGH_MONEY"), L("MINING_AND_THE_SEED_COSTS", { USD: usd(cost) }), null, true);
        }
        state.money = cents(state.money - cost);
        farm.plan = {
          ...farm.lastPlan,
        };
        renderStats();
        play("coins");
        say(L("MINING_AND_I_BOUGHT_OF_SEED_AND", { USD: usd(cost) }));
        openFarm();
      }
    },
  };
  sList.querySelectorAll("[data-f]").forEach(
    (button) =>
      (button.onclick = () => {
        play("choice");
        actions[button.dataset.f]();
      }),
  );
  screen.classList.add("open");
}
// =================================================================================================
// 10. FARM MARKET
// =================================================================================================
function openFarmMarket() {
  sTitle.textContent = L("MINING_AND_BUY_A_FARM");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openActivities;
  const listings = farmListings();
  sList.innerHTML = `${homesteadOpen() ? `<div class="sec">${FL_I18N.L("MINING_AND_HOMESTEAD_ACT")}</div><div class="row" data-home="1"><img src="houses1800/house13.png" alt=""><div class="t"><b>${FL_I18N.L("MINING_AND_CLAIM_A_HOMESTEAD")} <em>(160 acres)</em></b><span>${FL_I18N.L("MINING_AND_FILING_FEE_FREE_LAND_OUT", { USD: usd(eraCash(18)) })}</span></div>${DOTS}</div>` : ""}<div class="sec">${FL_I18N.L("MINING_AND_FARMS_FOR_SALE_IN", { FARM_YEAR: farmYear() })}</div>${listings.map((listing, index) => `<div class="row" data-farm="${index}"><img src="${listing.sprite}" alt=""><div class="t"><b>${listing.name} <em>(${listing.acres} acres)</em></b><span>${FL_I18N.L("MINING_AND_SOIL_2", { USD: usd(landPrice(listing.acres, listing.perAcre, listing.soil)), VALUE: listing.soil >= 75 ? "rich" : listing.soil >= 50 ? "decent" : "poor", ADDR: listing.addr })}</span></div>${DOTS}</div>`).join("")}`;
  sList.scrollTop = 0;
  const buyFarm = (farm, price, homestead) => {
    if (state.age < 18) {
      return notice(L("JOBS_AND_TOO_YOUNG_2"), L("MINING_AND_YOU_MUST_BE_18_TO_2"), null, true);
    }
    if (state.money < price) {
      return notice(L("MY_JOB_NOT_ENOUGH_MONEY"), L("RELATIONSHIPS_AND_THAT_COSTS", { USD: usd(price) }), null, true);
    }
    state.money = cents(state.money - price);
    state.farm = {
      name: homestead ? FL_I18N.L("MINING_AND_HOMESTEAD", { SURNAME: SURNAME }) : `${SURNAME} ${farm.kind === "estate" ? FL_I18N.L("SPEND_EVENTS_ESTATE") : FL_I18N.L("JOBS_FARM")}`,
      kind: farm.kind,
      acres: farm.acres,
      soil: farm.soil,
      perAcre: farm.perAcre,
      sprite: farm.sprite,
      plan: {},
      animals: {},
      hands: 0,
      since: farmYear(),
      paid: price,
      homestead: !!homestead,
      proved: !homestead,
    };
    if (homestead) {
      state.farmMarket = null;
    } else {
      listings.splice(listings.indexOf(farm), 1);
    }
    state.respect = clamp((state.respect ?? 40) + (farm.kind === "estate" ? 8 : 3));
    renderStats();
    play("horseNeigh");
    say(
      homestead
        ? L("MINING_AND_I_FILED_A_HOMESTEAD_CLAIM")
        : L("MINING_AND_I_BOUGHT_A_ACRE_FOR", { ACRES: farm.acres, TO_LOWER_CASE: farm.name.toLowerCase(), USD: usd(price) }),
    );
    notice(
      homestead ? L("MINING_AND_HOMESTEAD_CLAIMED") : L("MINING_AND_YOU_OWN_A_FARM"),
      L("MINING_AND_IS_YOURS_PLANT_YOUR_FIELDS", { NAME: state.farm.name, VALUE: homestead ? FL_I18N.L("MINING_AND_LIVE_ON_IT_AND_FARM") : "" }),
      openFarm,
      true,
    );
    return;
  };
  const homeBtn = sList.querySelector("[data-home]");
  if (homeBtn) {
    homeBtn.onclick = () => {
      play("choice");
      jCard({
        tag: L("MINING_AND_HOMESTEAD_ACT"),
        iconSrc: "houses1800/house13.png",
        title: L("MINING_AND_CLAIM_A_HOMESTEAD"),
        close: true,
        lead: L("MINING_AND_THE_GOVERNMENT_WILL_GIVE_YOU"),
        rows: [
          [L("MINING_AND_FILING_FEE"), usd(eraCash(18))],
          [FL_I18N.L("MY_JOB_LAND"), "160 acres"],
          [FL_I18N.L("MINING_AND_SOIL"), L("MINING_AND_UNKNOWN_OFTEN_POOR")],
        ],
        choices: [
          [
            L("MINING_AND_FILE_THE_CLAIM"),
            () =>
              buyFarm(
                {
                  kind: "family",
                  acres: 160,
                  soil: rint(25, 70),
                  perAcre: 10,
                  sprite: "houses1800/house13.png",
                  name: FL_I18N.L("MINING_AND_HOMESTEAD_2"),
                },
                eraCash(18),
                true,
              ),
          ],
        ],
      });
    };
  }
  sList.querySelectorAll("[data-farm]").forEach(
    (button) =>
      (button.onclick = () => {
        const farm = listings[+button.dataset.farm];
        const price = landPrice(farm.acres, farm.perAcre, farm.soil);
        play("choice");
        jCard({
          tag: L("MINING_AND_LAND_AGENT"),
          iconSrc: farm.sprite,
          title: farm.name,
          close: true,
          lead: L("MINING_AND_ACRES_WITH_A_FARMHOUSE", { ACRES: farm.acres, ADDR: farm.addr }),
          rows: [
            [FL_I18N.L("HOUSING_CARS_PRICE"), usd(price)],
            [FL_I18N.L("MINING_AND_ACRES"), farm.acres],
            [FL_I18N.L("MINING_AND_SOIL"), farm.soil >= 75 ? FL_I18N.L("ERA_ACTIVITIES_RICH") : farm.soil >= 50 ? FL_I18N.L("MINING_AND_DECENT") : FL_I18N.L("ERA_ACTIVITIES_POOR")],
            [L("SETUP_AND_BANK_BALANCE"), usd(state.money)],
          ],
          choices: [[L("MINING_AND_BUY_THE_FARM"), () => buyFarm(farm, price, false)]],
        });
      }),
  );
  screen.classList.add("open");
}
// =================================================================================================
// 11. CROPS, ANIMALS AND HANDS
// =================================================================================================
const replantCost = (farm) =>
  cents(
    Object.entries(farm.lastPlan || {}).reduce((sum, [id, acres]) => {
      const crop = CROPS().find((item) => item.id === id);
      return sum + (crop ? farmCash(crop.seed) * acres : 0);
    }, 0),
  );
function cropCard(id) {
  const farm = state.farm;
  const crop = CROPS().find((item) => item.id === id);
  const planted = farm.plan[id] || 0;
  const free = farm.acres - farmPlanted(farm);
  const seedCost = farmCash(crop.seed);
  const steps = [
    ...new Set(
      [5, 10, 20, 40, 80, Math.min(free, farmCap(farm)), free].filter((step) => step > 0 && step <= free),
    ),
  ]
    .sort((step, prev) => step - prev)
    .slice(-3);
  jCard({
    tag: farm.name,
    iconSrc: crop.ico,
    title: crop.name,
    close: true,
    lead: L("MINING_AND_BUY_SEED_AND_PLANT_IT", { TO_LOWER_CASE: crop.name.toLowerCase() }),
    rows: [
      [L("MINING_AND_PLANTED_NOW"), FL_I18N.L("MINING_AND_ACRES_2", { PLANTED: planted })],
      [L("MINING_AND_FREE_ACRES"), `${free}`],
      [FL_I18N.L("MINING_AND_SEED"), L("MINING_AND_AN_ACRE", { USD: usd(seedCost) })],
      [FL_I18N.L("MINING_AND_LABOR"), laborWord(crop.labor)],
      [FL_I18N.L("MINING_AND_YIELD"), L("MINING_AND_ABOUT_AN_ACRE", { YLD: crop.yld, UNIT: crop.unit })],
      [
        L("MINING_AND_SELLS_FOR"),
        `${usd(farmCash(crop.price))} a ${crop.unit === "lb" ? "lb" : crop.unit.replace(/s$/, "")}`,
      ],
    ],
    choices: [
      ...steps.map((acres) => [
        L("MINING_AND_PLANT_MORE_ACRES", { ACRES: acres, USD: usd(cents(seedCost * acres)) }),
        () =>
          ((acreCount) => {
            const total = cents(seedCost * acreCount);
            if (state.money < total) {
              return notice(
                L("MY_JOB_NOT_ENOUGH_MONEY"),
                L("MINING_AND_SEED_FOR_ACRES_OF_COSTS", { ACRE_COUNT: acreCount, TO_LOWER_CASE: crop.name.toLowerCase(), USD: usd(total) }),
                null,
                true,
              );
            }
            state.money = cents(state.money - total);
            farm.plan[id] = planted + acreCount;
            renderStats();
            play("coins");
            say(L("MINING_AND_I_BOUGHT_OF_SEED_AND_2", { USD: usd(total), TO_LOWER_CASE: crop.name.toLowerCase(), ACRE_COUNT: acreCount }));
            openFarm();
          })(acres),
      ]),
      ...(planted
        ? [
            [
              L("MINING_AND_PLOW_IT_UNDER"),
              () => {
                delete farm.plan[id];
                say(L("MINING_AND_I_PLOWED_UNDER_MY_FIELD", { TO_LOWER_CASE: crop.name.toLowerCase() }));
                openFarm();
              },
              "gray",
            ],
          ]
        : []),
    ],
  });
}
function animalCard(id) {
  const farm = state.farm;
  const animal = ANIMALS.find((item) => item.id === id);
  const have = farm.animals[id] || 0;
  const price = farmCash(animal.price);
  const limit = Math.max(4, Math.round(farm.acres * (id === "chicken" ? 2 : 0.6)));
  const buy = (count) => {
    if (have + count > limit) {
      return notice(
        L("MINING_AND_NO_ROOM"),
        L("MINING_AND_YOUR_ACRES_CAN_T_KEEP", { ACRES: farm.acres, LIMIT: limit, TO_LOWER_CASE: animal.name.toLowerCase() }),
        null,
        true,
      );
    }
    if (state.money < price * count) {
      return notice(L("MY_JOB_NOT_ENOUGH_MONEY"), L("RELATIONSHIPS_AND_THAT_COSTS", { USD: usd(price * count) }), null, true);
    }
    state.money = cents(state.money - price * count);
    farm.animals[id] = have + count;
    renderStats();
    play("coins");
    say(
      L("MINING_AND_I_BOUGHT_FOR_MY_FARM", { COUNT: count, TO_LOWER_CASE: count === 1 ? animal.name.toLowerCase() : `${animal.name.toLowerCase()}s` }),
    );
    openFarm();
    return;
  };
  const sell = (count) => {
    const income = cents(price * count * (id === "pig" ? 1.6 : 0.85));
    farm.animals[id] = have - count;
    state.money = cents(state.money + income);
    renderStats();
    play("coins");
    say(
      L("MINING_AND_I_SOLD_FOR", { COUNT: count, TO_LOWER_CASE: count === 1 ? animal.name.toLowerCase() : `${animal.name.toLowerCase()}s`, USD: usd(income) }),
    );
    openFarm();
  };
  jCard({
    tag: farm.name,
    iconSrc: animal.ico,
    title: animal.name,
    close: true,
    lead:
      animal.id === "ox"
        ? L("MINING_AND_AN_OX_PULLS_THE_PLOW")
        : animal.id === "pig"
          ? L("MINING_AND_HOGS_BREED_FAST_AND_SELL")
          : L("MINING_AND_EACH_ONE_GIVES_YOU_TO", { MAKES: animal.makes }),
    rows: [
      [L("ERA_ACTIVITIES_YOU_HAVE"), have],
      [FL_I18N.L("HOUSING_CARS_PRICE"), usd(price)],
      [FL_I18N.L("MINING_AND_FEED"), L("MINING_AND_A_YEAR_EACH", { USD: usd(farmCash(animal.feed)) })],
      ...(animal.val ? [[FL_I18N.L("MINING_AND_EARNS"), L("MINING_AND_ABOUT_A_YEAR_EACH", { USD: usd(farmCash(animal.val)) })]] : []),
    ],
    choices: [
      [L("MARKET_HORSES_BUY_1"), () => buy(1)],
      [L("MARKET_HORSES_BUY_5"), () => buy(5)],
      ...(have ? [[FL_I18N.L("MINING_AND_SELL_1", { USD: usd(cents(price * (id === "pig" ? 1.6 : 0.85))) }), () => sell(1)]] : []),
      ...(have >= 5 ? [[L("MINING_AND_SELL_5"), () => sell(5)]] : []),
    ],
  });
}
function handsCard() {
  const farm = state.farm;
  const hireCost = eraCash(150);
  jCard({
    tag: farm.name,
    iconSrc: "emoji/1f9fa.png",
    title: L("MINING_AND_HIRED_HANDS"),
    close: true,
    lead: L("MINING_AND_EACH_HAND_WORKS_30_ACRES", { USD: usd(hireCost) }),
    rows: [
      [FL_I18N.L("MINING_AND_HANDS"), farm.hands || 0],
      [L("MINING_AND_WORK_YOU_CAN_DO"), farmCap(farm)],
      [L("MINING_AND_WORK_NEEDED"), farmNeed(farm)],
    ],
    choices: [
      [
        L("MINING_AND_HIRE_A_HAND"),
        () => {
          if ((farm.hands || 0) >= Math.max(1, Math.ceil(farm.acres / 4))) {
            return notice(L("MINING_AND_ENOUGH_HANDS"), L("MINING_AND_YOU_HAVE_MORE_HANDS_THAN"), null, true);
          }
          farm.hands = (farm.hands || 0) + 1;
          say(L("MINING_AND_I_HIRED_A_FARM_HAND"));
          openFarm();
        },
      ],
      ...(farm.hands
        ? [
            [
              L("MINING_AND_LET_A_HAND_GO"),
              () => {
                farm.hands--;
                say(L("MINING_AND_I_LET_A_FARM_HAND"));
                openFarm();
              },
            ],
          ]
        : []),
    ],
  });
}
// =================================================================================================
// 12. WORK, SELLING AND HARVEST CARDS
// =================================================================================================
function workFarm() {
  const farm = state.farm;
  if (farm.worked === state.age) {
    return notice(L("MINING_AND_DONE_FOR_THE_YEAR"), L("MINING_AND_YOU_ALREADY_PUT_IN_THE_2"), null, true);
  }
  jCard({
    tag: farm.name,
    iconSrc: "jobev/seedling.png",
    title: L("MINING_AND_WORK_THE_FARM"),
    close: true,
    lead: L("MINING_AND_THERE_IS_ALWAYS_SOMETHING_TO"),
    choices: [
      [
        L("MINING_AND_PLOW_AND_PLANT_FROM_DAWN"),
        () => {
          farm.worked = state.age;
          farm.boost = 1.12;
          eraResult(farm.name, "jobev/seedling.png", [
            1,
            L("MINING_AND_I_PLOWED_AND_PLANTED_FROM"),
            {
              Health: -3,
              Happiness: 2,
            },
          ]);
        },
      ],
      [
        L("MINING_AND_MEND_THE_FENCES_AND_THE"),
        () => {
          farm.worked = state.age;
          farm.boost = 1.05;
          farm.soil = Math.min(100, farm.soil + 1);
          eraResult(farm.name, "jobev/seedling.png", [
            1,
            L("MINING_AND_I_SPENT_THE_WEEK_MENDING"),
            {
              Health: -1,
              Happiness: 3,
            },
          ]);
        },
      ],
      [
        L("MINING_AND_SPREAD_MANURE_ON_THE_FIELDS"),
        () => {
          farm.worked = state.age;
          farm.soil = Math.min(100, farm.soil + rint(3, 6));
          eraResult(farm.name, "jobev/seedling.png", [
            1,
            L("MINING_AND_I_SPREAD_MANURE_ACROSS_THE"),
            {
              Happiness: -2,
              Looks: -1,
            },
          ]);
        },
      ],
      [
        L("MINING_AND_TEND_THE_ANIMALS"),
        () => {
          farm.worked = state.age;
          farm.tend = state.age;
          eraResult(farm.name, "jobev/cow.png", [
            1,
            L("MINING_AND_I_FED_MILKED_AND_BRUSHED"),
            {
              Happiness: 4,
            },
          ]);
        },
      ],
    ],
  });
}
function sellFarm() {
  const farm = state.farm;
  const value = farmValue(farm);
  if (farm.homestead && !farm.proved) {
    return notice(
      L("MINING_AND_NOT_YOURS_YET"),
      L("MINING_AND_YOU_HAVE_TO_LIVE_ON", { VALUE: farm.since + 5 }),
      null,
      true,
    );
  }
  const price = cents(value * (0.85 + Math.random() * 0.3));
  iosConfirm(
    L("MINING_AND_SELL_THE_FARM"),
    L("MINING_AND_A_BUYER_OFFERS_FOR_ITS", { USD: usd(price), NAME: farm.name }),
    () => {
      state.money = cents(state.money + price);
      state.farm = null;
      renderStats();
      play("coins");
      say(L("MINING_AND_I_SOLD_FOR_2", { NAME: farm.name, USD: usd(price) }));
      notice(L("MINING_AND_FARM_SOLD"), L("MINING_AND_YOU_SOLD_FOR", { NAME: farm.name, USD: usd(price) }), openActivities, true);
    },
  );
}
function harvestCard(harvest) {
  if (harvest) {
    jCard({
      tag: L("MINING_AND_HARVEST_OF", { YEAR: harvest.year }),
      iconSrc: "jobev/wheat.png",
      title: L("MINING_AND_HARVEST_REPORT"),
      close: true,
      lead: harvest.wxText,
      rows: [
        ...harvest.lines,
        ...(harvest.costs ? [[L("MINING_AND_ANIMAL_FEED"), `−${usd(harvest.costs)}`]] : []),
        ...(harvest.wages ? [[L("MINING_AND_HANDS_WAGES"), `−${usd(harvest.wages)}`]] : []),
        [harvest.net >= 0 ? FL_I18N.L("MINING_AND_CLEARED") : FL_I18N.L("MINING_AND_LOST"), usd(Math.abs(harvest.net))],
      ],
      ok: () => {},
    });
  }
}
function farmRows() {
  const farm = state.farm;
  if (farm) {
    return `<div class="sec">${FL_I18N.L("JOBS_FARM")}</div><div class="row" data-farmrow="1"><img src="${farm.sprite}" alt=""><div class="t"><b>${farm.name} <em>(${farm.acres} acres)</em></b><span>${FL_I18N.L("MINING_AND_WORTH_ABOUT_2", { USD: usd(farmValue(farm)), VALUE: farm.last ? FL_I18N.L("MINING_AND_LAST_HARVEST_2", { VALUE: farm.last.net >= 0 ? "cleared" : "lost", USD: usd(Math.abs(farm.last.net)) }) : "" })}</span></div>${CHEV}</div>`;
  } else {
    return "";
  }
}
// =================================================================================================
// 13. FARM HARVEST
// =================================================================================================
function farmHarvest(last) {
  const farm = state.farm;
  const year = farmYear();
  const crops = CROPS();
  const cap = farmCap(farm);
  const planted = farmPlanted(farm);
  const need = farmNeed(farm);
  const ratio = need ? Math.min(1, cap / need) : 1;
  let weather = eraRoll(
    FARM_WEATHER.map(([weight, kind, label, mult]) => [
      weight * (kind === "locusts" && state.country === "us" && year >= 1873 && year <= 1877 ? 6 : 1),
      kind,
      label,
      mult,
    ]),
  );
  if (state.country !== "us" && year >= 1845 && year <= 1849 && farm.plan.potatoes && chance(0.7)) {
    weather = [0, "blight", L("MINING_AND_THE_POTATO_BLIGHT_ROTTED_THE"), 0.8];
  }
  let factor = weather[3];
  if (!!farm.well && (weather[1] === "dry" || weather[1] === "drought")) {
    factor = Math.min(1, factor + 0.3);
  }
  const lines = [];
  let income = 0;
  let costs = 0;
  for (const crop of crops) {
    const sown = farm.plan[crop.id];
    if (!sown) {
      continue;
    }
    const hit =
      weather[1] === "blight"
        ? crop.id === "potatoes"
          ? 0.1
          : 1
        : weather[1] === "locusts" && crop.id === "potatoes"
          ? 0.9
          : factor;
    const units =
      Math.round(
        sown *
          ratio *
          crop.yld *
          (0.4 + farm.soil / 116) *
          hit *
          (farm.boost || 1) *
          (0.85 + Math.random() * 0.3) *
          10,
      ) / 10;
    const sold = cents(units * farmCash(crop.price));
    income += sold;
    lines.push([FL_I18N.L("MINING_AND_ACRES_3", { NAME: crop.name, SOWN: sown }), `${units.toLocaleString()} ${crop.unit} · ${usd(sold)}`]);
  }
  if (ratio < 1) {
    lines.push(["Short-handed", L("MINING_AND_ONLY_OF_THE_WORK_GOT", { ROUND: Math.round(ratio * 100) })]);
  }
  const feedLines = [];
  const herdLines = [];
  for (const animal of ANIMALS) {
    let count = farm.animals[animal.id] || 0;
    if (count) {
      costs += farmCash(animal.feed) * count;
      if (!farm.barn && chance(0.25)) {
        const lost = Math.max(1, Math.round(count * 0.1));
        count -= lost;
        herdLines.push(L("MINING_AND_DIED_IN_THE_WINTER", { LOST: lost, TO_LOWER_CASE: animal.name.toLowerCase(), VALUE: lost > 1 ? "s" : "" }));
      }
      if (!farm.fence && /chicken|sheep/.test(animal.id) && chance(0.2)) {
        const taken = Math.max(1, Math.round(count * (0.1 + Math.random() * 0.2)));
        count -= taken;
        herdLines.push(
          FL_I18N.L("MINING_AND_TOOK", { VALUE: animal.id === "sheep" ? FL_I18N.L("MINING_AND_WOLVES") : FL_I18N.L("MINING_AND_FOXES"), TAKEN: taken, TO_LOWER_CASE: animal.name.toLowerCase(), VALUE_2: taken > 1 ? "s" : "" }),
        );
      }
      if (animal.val && count > 0) {
        const output = cents(
          farmCash(animal.val) *
            count *
            ratio *
            (farm.tend === state.age - 1 ? 1.15 : 1) *
            (farm.barn ? 1.1 : 1),
        );
        income += output;
        lines.push([
          `${animal.makes[0].toUpperCase() + animal.makes.slice(1)} (${count} ${animal.name.toLowerCase()}${count > 1 ? "s" : ""})`,
          usd(output),
        ]);
      }
      if (animal.breed && count >= 2 && chance(animal.breed)) {
        const born = rint(...animal.litter) * Math.max(1, Math.floor(count / 4));
        count += born;
        feedLines.push(FL_I18N.L("MINING_AND_NEW", { BORN: born, TO_LOWER_CASE: animal.name.toLowerCase(), VALUE: born > 1 ? "s" : "" }));
      }
      farm.animals[animal.id] = Math.max(0, count);
    }
  }
  if (feedLines.length) {
    lines.push([FL_I18N.L("MINING_AND_BORN"), feedLines.join(", ")]);
  }
  if (herdLines.length) {
    lines.push([FL_I18N.L("MINING_AND_LOSSES"), herdLines.join("; ")]);
  }
  let wages = cents(eraCash(150) * (farm.hands || 0));
  if (wages && state.money + income - costs < wages) {
    lines.push([FL_I18N.L("MINING_AND_HANDS"), L("MINING_AND_YOUR_HANDS_QUIT_BECAUSE_YOU")]);
    farm.hands = 0;
    wages = 0;
  }
  const profit = cents(income - costs - wages);
  state.money = cents(Math.max(0, state.money + profit));
  farm.soil = Math.max(
    10,
    Math.min(
      100,
      farm.soil +
        (planted > farm.acres * 0.8 ? -2 : 1) +
        Math.min(
          3,
          Math.floor(((farm.animals.cow || 0) + (farm.animals.pig || 0) + (farm.animals.sheep || 0)) / 6),
        ),
    ),
  );
  farm.boost = 1;
  if (planted) {
    farm.lastPlan = {
      ...farm.plan,
    };
  }
  farm.plan = {};
  if (farm.homestead && !farm.proved && year - farm.since >= 5) {
    farm.proved = true;
    lines.push([FL_I18N.L("MINING_AND_HOMESTEAD_2"), L("MINING_AND_YOU_PROVED_UP_THE_LAND")]);
    state.respect = clamp((state.respect ?? 40) + 5);
  }
  if (profit > 0) {
    state.respect = clamp((state.respect ?? 40) + (profit > eraCash(300) ? 2 : 1));
  }
  farm.last = {
    year: year - 1,
    wx: weather[1],
    wxText: weather[2],
    lines: lines,
    costs: cents(costs),
    wages: wages,
    net: profit,
  };
  if (!last && (!!planted || !!Object.values(farm.animals).some(Boolean))) {
    say(
      L("MINING_AND_MY_FARM_THIS_YEAR", { WEATHER: weather[2], VALUE: profit >= 0 ? `cleared ${usd(profit)}` : `lost ${usd(-profit)}` }),
    );
    if (state.age >= 14) {
      queuePopup(() => harvestCard(farm.last));
    }
  }
  return profit;
}
document.getElementById("ageBtn").addEventListener("click", () => {
  if (!state.dead && state.farm) {
    farmHarvest();
  }
});
// =================================================================================================
// 14. BUSINESS DATA TABLES
// =================================================================================================
// Business level multipliers for levels 1 to 4.
const BIZ_LV = [1, 2, 3.5, 5];
const BIZ_EMOJI = {
  store: "1f9fa",
  smithy: "1f528",
  bakery: "1f35e",
  tailor: "1f454",
  dress: "1f457",
  saloon: "1f37b",
  eating: "1f37d-fe0f",
  hotel: "1f3e8",
  photo: "1f4f7",
  jewel: "1f48d",
  paper: "1f4f0",
  brewery: "1f37a",
  still: "1f943",
  tannery: "1f45e",
  cigar: "1f6ac",
  tonic: "1f48a",
  sawmill: "1fa9a",
  logging: "1fab5",
  textile: "1f9f6",
  works: "1f3ed",
  foundry: "1f6e0-fe0f",
  coal: "26cf-fe0f",
  gold: "1fa99",
  tin: "1faa8",
  oil: "1f6e2-fe0f",
  ranch: "1f404",
  fish: "1f3a3",
  freight: "1f4e6",
  stage: "1f40e",
  ships: "1f6a2",
  theater: "1f3ad",
  circus: "1f3aa",
  bank: "1f3e6",
  insure: "1f6e1-fe0f",
  rail: "1f682",
  inv: "1f3ed",
};
const BIZ = Object.fromEntries(
  [
    [
      "store",
      L("AVATAR_AND_GENERAL_STORE"),
      "store",
      1800,
      "",
      1500,
      3,
      "clerks",
      300,
      0.7,
      0.22,
      0.02,
      0,
      0.15,
      L("MINING_AND_SELL_FLOUR_CLOTH_TOOLS_AND"),
    ],
    [
      "smithy",
      L("MINING_AND_BLACKSMITH_SHOP"),
      "smithy",
      1800,
      "",
      600,
      2,
      "smiths",
      420,
      0.4,
      0.25,
      0.03,
      0,
      0.12,
      L("MINING_AND_SHOE_HORSES_MEND_WAGONS_AND"),
    ],
    [
      "bakery",
      FL_I18N.L("HOUSING_CARS_BAKERY"),
      "bakery",
      1800,
      "",
      800,
      3,
      "bakers",
      300,
      0.55,
      0.2,
      0.035,
      0,
      0.12,
      L("MINING_AND_BAKE_BREAD_AND_PIES_FOR"),
    ],
    [
      "tailor",
      L("MINING_AND_TAILOR_S_SHOP"),
      "tailor",
      1800,
      "",
      700,
      3,
      "tailors",
      330,
      0.5,
      0.2,
      0.02,
      0,
      0.15,
      L("MINING_AND_CUT_AND_SEW_SUITS_FOR"),
    ],
    [
      "dress",
      L("MINING_AND_DRESSMAKER_S_SHOP"),
      "dressmaker",
      1800,
      "",
      600,
      4,
      "seamstresses",
      200,
      0.5,
      0.2,
      0.02,
      0,
      0.15,
      L("MINING_AND_MAKE_GOWNS_AND_DRESSES_FOR"),
    ],
    [
      "saloon",
      FL_I18N.L("MINING_AND_SALOON"),
      "saloon",
      1800,
      "",
      1200,
      3,
      "barkeeps",
      300,
      0.45,
      0.28,
      0.04,
      0,
      0.2,
      L("MINING_AND_POUR_WHISKEY_AND_BEER_FOR"),
    ],
    [
      "eating",
      L("MINING_AND_EATING_HOUSE"),
      "restaurant",
      1820,
      "",
      1500,
      4,
      L("MINING_AND_COOKS_AND_WAITERS"),
      280,
      0.55,
      0.2,
      0.03,
      0,
      0.18,
      L("MINING_AND_SERVE_HOT_MEALS_TO_TRAVELERS"),
    ],
    [
      "hotel",
      FL_I18N.L("JOBS_HOTEL"),
      "hotel",
      1800,
      "",
      12000,
      15,
      "staff",
      250,
      0.4,
      0.14,
      0.025,
      0.02,
      0.2,
      L("MINING_AND_RENT_ROOMS_TO_TRAVELERS_DRUMMERS"),
    ],
    [
      "photo",
      L("MINING_AND_PHOTOGRAPHY_STUDIO"),
      "camera",
      1841,
      "",
      500,
      2,
      "assistants",
      350,
      0.35,
      0.3,
      0.02,
      0,
      0.3,
      L("MINING_AND_TAKE_PORTRAITS_WITH_THE_NEWEST"),
    ],
    [
      "jewel",
      L("MINING_AND_JEWELRY_SHOP"),
      "jeweler",
      1800,
      "",
      4000,
      3,
      "craftsmen",
      450,
      0.65,
      0.18,
      0.01,
      0,
      0.25,
      L("MINING_AND_SELL_RINGS_WATCHES_AND_NECKLACES"),
    ],
    [
      "paper",
      FL_I18N.L("JOBS_NEWSPAPER"),
      "newspaper",
      1800,
      "",
      3500,
      12,
      L("MINING_AND_PRINTERS_AND_REPORTERS"),
      420,
      0.35,
      0.15,
      0.04,
      0.03,
      0.25,
      L("MINING_AND_PRINT_THE_NEWS_AND_SELL"),
    ],
    [
      "brewery",
      FL_I18N.L("MINING_AND_BREWERY"),
      "brewery",
      1800,
      "",
      9000,
      15,
      "brewers",
      380,
      0.5,
      0.17,
      0.04,
      0.03,
      0.2,
      L("MINING_AND_BREW_LAGER_AND_ALE_FOR"),
    ],
    [
      "still",
      FL_I18N.L("JOBS_DISTILLERY"),
      "distillery",
      1800,
      "",
      6000,
      10,
      "distillers",
      380,
      0.5,
      0.2,
      0.06,
      0.02,
      0.25,
      L("MINING_AND_DISTILL_WHISKEY_BY_THE_BARREL"),
    ],
    [
      "tannery",
      FL_I18N.L("MINING_AND_TANNERY"),
      "tannery",
      1800,
      "",
      4000,
      12,
      "tanners",
      340,
      0.55,
      0.15,
      0.02,
      0.04,
      0.15,
      L("MINING_AND_TURN_HIDES_INTO_LEATHER_FOR"),
    ],
    [
      "cigar",
      L("MINING_AND_CIGAR_FACTORY"),
      "cigar",
      1820,
      "",
      5000,
      30,
      L("MINING_AND_CIGAR_ROLLERS"),
      280,
      0.5,
      0.17,
      0.03,
      0.06,
      0.2,
      L("MINING_AND_ROLL_CIGARS_BY_HAND_FOR"),
    ],
    [
      "tonic",
      L("MINING_AND_PATENT_MEDICINE_COMPANY"),
      "medicine",
      1830,
      "",
      2500,
      6,
      "bottlers",
      260,
      0.3,
      0.3,
      0.02,
      0.01,
      0.45,
      L("MINING_AND_BOTTLE_A_MIRACLE_TONIC_AND"),
    ],
    [
      "sawmill",
      FL_I18N.L("MINING_AND_SAWMILL"),
      "sawmill",
      1800,
      "",
      7000,
      20,
      L("MINING_AND_MILL_HANDS"),
      320,
      0.45,
      0.15,
      0.06,
      0.04,
      0.2,
      L("MINING_AND_SAW_LOGS_INTO_LUMBER_FOR"),
    ],
    [
      "logging",
      L("MINING_AND_LOGGING_CAMP"),
      "logging",
      1800,
      "",
      3000,
      25,
      "lumberjacks",
      300,
      0.25,
      0.14,
      0.03,
      0.05,
      0.25,
      L("MINING_AND_FELL_WHOLE_FORESTS_AND_FLOAT"),
    ],
    [
      "textile",
      L("AVATAR_AND_TEXTILE_MILL"),
      "textile",
      1814,
      "",
      60000,
      200,
      L("MINING_AND_MILL_HANDS"),
      210,
      0.55,
      0.13,
      0.05,
      0.07,
      0.2,
      L("MINING_AND_SPIN_COTTON_AND_WEAVE_CLOTH"),
    ],
    [
      "works",
      L("MINING_AND_MANUFACTURING_WORKS"),
      "factory",
      1820,
      "",
      30000,
      100,
      L("MINING_AND_FACTORY_HANDS"),
      330,
      0.5,
      0.14,
      0.045,
      0.07,
      0.2,
      L("MINING_AND_MAKE_PLOWS_STOVES_AND_TOOLS"),
    ],
    [
      "foundry",
      L("MINING_AND_IRON_FOUNDRY"),
      "foundry",
      1800,
      "",
      40000,
      120,
      "ironworkers",
      400,
      0.55,
      0.14,
      0.05,
      0.08,
      0.25,
      L("MINING_AND_CAST_IRON_FOR_RAILS_ENGINES"),
    ],
    [
      "coal",
      L("MINING_AND_COAL_MINE"),
      "coal-mine",
      1800,
      "",
      15000,
      80,
      "miners",
      380,
      0.2,
      0.14,
      0.02,
      0.1,
      0.2,
      L("MINING_AND_DIG_COAL_TO_FUEL_THE"),
      "mine",
    ],
    [
      "gold",
      L("MINING_AND_GOLD_MINE"),
      "gold-mine",
      1829,
      "us",
      20000,
      50,
      "miners",
      450,
      0.2,
      0.3,
      0.015,
      0.07,
      0.5,
      L("MINING_AND_WORK_A_GOLD_VEIN_IT"),
      "vein",
    ],
    [
      "tin",
      L("MINING_AND_TIN_MINE"),
      "tin-mine",
      1800,
      "uk",
      12000,
      70,
      "miners",
      300,
      0.2,
      0.16,
      0.015,
      0.08,
      0.35,
      L("MINING_AND_MINE_TIN_AND_COPPER_DEEP"),
      "vein",
    ],
    [
      "oil",
      L("MINING_AND_OIL_WELL"),
      "oil",
      1859,
      "us",
      2500,
      6,
      "drillers",
      450,
      0.15,
      0.5,
      0.07,
      0.02,
      0.6,
      L("MINING_AND_DRILL_FOR_ROCK_OIL_A"),
      "oil",
    ],
    [
      "ranch",
      L("MINING_AND_CATTLE_RANCH"),
      "ranch",
      1840,
      "us",
      10000,
      10,
      "cowboys",
      300,
      0.2,
      0.16,
      0.015,
      0.02,
      0.35,
      L("MINING_AND_RUN_LONGHORNS_ON_THE_OPEN"),
      "ranch",
    ],
    [
      "fish",
      L("MINING_AND_FISHING_FLEET"),
      "fishing",
      1800,
      "",
      4000,
      12,
      "fishermen",
      300,
      0.3,
      0.16,
      0.01,
      0.03,
      0.35,
      L("MINING_AND_SEND_BOATS_OUT_FOR_COD"),
      "boat",
    ],
    [
      "freight",
      L("MINING_AND_FREIGHT_WAGON_LINE"),
      "freight",
      1800,
      "",
      3000,
      8,
      "teamsters",
      320,
      0.35,
      0.18,
      0.01,
      0.02,
      0.2,
      L("MINING_AND_HAUL_GOODS_BETWEEN_TOWNS_BY"),
    ],
    [
      "stage",
      L("MINING_AND_STAGECOACH_LINE"),
      "stagecoach",
      1800,
      "",
      8000,
      12,
      L("MINING_AND_DRIVERS_AND_HOSTLERS"),
      340,
      0.35,
      0.18,
      0.01,
      0.02,
      0.2,
      L("MINING_AND_CARRY_PASSENGERS_AND_MAIL_BETWEEN"),
      "stage",
    ],
    [
      "ships",
      L("AVATAR_AND_SHIPPING_LINE"),
      "shipping",
      1800,
      "",
      80000,
      120,
      "sailors",
      300,
      0.4,
      0.14,
      0.015,
      0.04,
      0.35,
      L("MINING_AND_CARRY_CARGO_AND_PASSENGERS_ACROSS"),
      "ship",
    ],
    [
      "theater",
      FL_I18N.L("KID_EVENTS_THEATER"),
      "theater",
      1800,
      "",
      15000,
      25,
      L("MINING_AND_ACTORS_AND_STAGEHANDS"),
      360,
      0.3,
      0.14,
      0.06,
      0.02,
      0.4,
      L("MINING_AND_PUT_ON_PLAYS_OPERAS_AND"),
    ],
    [
      "circus",
      L("MINING_AND_TRAVELING_CIRCUS"),
      "circus",
      1825,
      "",
      8000,
      30,
      "performers",
      300,
      0.35,
      0.18,
      0.03,
      0.02,
      0.45,
      L("MINING_AND_TOUR_THE_COUNTRY_WITH_ACROBATS"),
    ],
    [
      "bank",
      L("MINING_AND_PRIVATE_BANK"),
      "bank",
      1800,
      "",
      30000,
      6,
      "clerks",
      500,
      0.1,
      0.12,
      0.01,
      0,
      0.15,
      L("MINING_AND_TAKE_DEPOSITS_AND_LEND_MONEY"),
      "bank",
    ],
    [
      "insure",
      L("MINING_AND_FIRE_INSURANCE_COMPANY"),
      "insurance",
      1800,
      "",
      25000,
      8,
      "clerks",
      500,
      0.1,
      0.14,
      0,
      0,
      0.2,
      L("MINING_AND_SELL_FIRE_POLICIES_AND_PRAY"),
      "ins",
    ],
    [
      "rail",
      FL_I18N.L("MINING_AND_RAILROAD"),
      "railroad",
      1830,
      "",
      400000,
      600,
      L("MINING_AND_RAILROAD_MEN"),
      420,
      0.45,
      0.09,
      0.01,
      0.06,
      0.3,
      L("MINING_AND_LAY_TRACK_RUN_TRAINS_AND"),
      "rail",
    ],
    [
      "inv",
      L("MINING_AND_MANUFACTURING_COMPANY"),
      "factory",
      9999,
      "none",
      20000,
      60,
      L("MINING_AND_FACTORY_HANDS"),
      380,
      0.5,
      0.28,
      0.04,
      0.06,
      0.3,
      L("MINING_AND_MAKE_AND_SELL_YOUR_OWN"),
      "inv",
    ],
  ].map(([id, label, extra, from, only, cost, max, staff, wage, mat, roi, fire, strike, vol, desc, kind]) => [
    id,
    {
      id: id,
      name: label,
      ico: `freelife/apple/${BIZ_EMOJI[id]}.png`,
      from: from,
      only: only,
      cost: cost,
      max: max,
      staff: staff,
      wage: wage,
      mat: mat,
      roi: roi,
      fire: fire,
      strike: strike,
      vol: vol,
      desc: desc,
      kind: kind,
    },
  ]),
);
// =================================================================================================
// 15. BUSINESS MATH
// =================================================================================================
// Business math: wages, values and revenue depend on the year (era) through these index helpers.
const bizYear = () => state.birthYear + state.age;
// Linear interpolation between the ERA_LVL rows for a given year.
const lvlAt = (year) => {
  const table = ERA_LVL;
  if (year <= table[0][0]) {
    return table[0][1] / 0.006;
  }
  for (let index = 1; index < table.length; index++) {
    if (year <= table[index][0]) {
      const [prevYear, prevVal] = table[index - 1];
      const [nextYear, nextVal] = table[index];
      return (prevVal + ((nextVal - prevVal) * (year - prevYear)) / (nextYear - prevYear)) / 0.006;
    }
  }
  return table[table.length - 1][1] / 0.006;
};
const wageIdx = (year) => lvlAt(year) * Math.pow(1.008, year - 1860);
const revIdx = (year) => wageIdx(year) * Math.pow(1.002, Math.max(0, year - 1860));
// Economic slump years, as [start, end] ranges.
const BIZ_SLUMPS = () =>
  state.country === "us"
    ? [
        [1819, 1821, L("BANKING_AND_THE_PANIC_OF_1819")],
        [1837, 1842, L("BANKING_AND_THE_PANIC_OF_1837")],
        [1857, 1858, L("BANKING_AND_THE_PANIC_OF_1857")],
        [1873, 1878, L("MINING_AND_THE_LONG_DEPRESSION")],
        [1884, 1885, L("BANKING_AND_THE_PANIC_OF_1884")],
        [1893, 1896, L("BANKING_AND_THE_PANIC_OF_1893")],
        [1907, 1908, L("MINING_AND_THE_PANIC_OF_1907")],
        [1920, 1921, L("MINING_AND_THE_DEPRESSION_OF_1920")],
        [1929, 1939, L("MINING_AND_THE_GREAT_DEPRESSION")],
      ]
    : [
        [1825, 1826, L("BANKING_AND_THE_PANIC_OF_1825")],
        [1837, 1839, L("BANKING_AND_THE_PANIC_OF_1837")],
        [1847, 1848, L("MINING_AND_THE_COMMERCIAL_CRISIS_OF_1847")],
        [1857, 1858, L("BANKING_AND_THE_PANIC_OF_1857")],
        [1866, 1867, L("MINING_AND_THE_OVEREND_GURNEY_CRASH")],
        [1873, 1879, L("MINING_AND_THE_LONG_DEPRESSION")],
        [1890, 1891, L("MINING_AND_THE_BARING_CRISIS")],
        [1920, 1921, L("MINING_AND_THE_DEPRESSION_OF_1920")],
        [1929, 1935, L("MINING_AND_THE_GREAT_DEPRESSION")],
      ];
const slumpAt = (year) => BIZ_SLUMPS().find(([start, end]) => year >= start && year <= end) || null;
const demandAt = (year) => {
  const slump = slumpAt(year);
  if (slump) {
    if (year === slump[0]) {
      return 0.8;
    } else {
      return 0.9;
    }
  } else {
    return 1;
  }
};
const bizDry = (year) => state.country === "us" && year >= 1920 && year <= 1933;
const BIZ_PAY = {
  low: [FL_I18N.L("MY_JOB_LOW"), 0.85, 0.94, L("MINING_AND_CHEAPER_BUT_WORKERS_QUIT_AND")],
  fair: [FL_I18N.L("WEB_AND_FAIR"), 1, 1, L("MINING_AND_THE_GOING_RATE_IN_TOWN")],
  good: [FL_I18N.L("WEB_AND_GOOD"), 1.1, 1.06, L("MINING_AND_WORKERS_STAY_LOYAL_AND_WORK")],
};
const bizT = (biz) => BIZ[biz.type];
const bizA = (biz) => (/^[aeiou]/i.test(biz) ? "an" : "a");
const cap1 = (word) => word[0].toUpperCase() + word.slice(1);
const bizName = (biz) => (biz.id === "saloon" && state.country !== "us" ? L("MINING_AND_PUBLIC_HOUSE") : biz.name);
const bizIco = (biz) =>
  (biz.type === "inv" && INVENTIONS.find((item) => item.id === biz.inv)?.ico) || bizT(biz).ico;
const bizMax = (biz) => Math.round(bizT(biz).max * BIZ_LV[biz.lvl - 1]);
const bizWage = (biz, year = bizYear()) => bizT(biz).wage * wageIdx(year) * BIZ_PAY[biz.pay][1];
const bizRevPer = (biz) => (biz.wage + (biz.cost * (biz.roi + 0.04)) / biz.max) / (1 - biz.mat);
const bizBaseU = (biz, year = bizYear()) => biz.cost * revIdx(year);
const bizValueU = (biz) => {
  const type = bizT(biz);
  let value = bizBaseU(type) * BIZ_LV[biz.lvl - 1];
  if (biz.last) {
    value *= Math.max(
      0.5,
      Math.min(2.2, 0.75 + (biz.last.u / (type.cost * revIdx(biz.last.year) * BIZ_LV[biz.lvl - 1])) * 2.5),
    );
  }
  if (biz.dry || ((type.kind === "vein" || type.kind === "oil") && biz.reserve < 0)) {
    value *= 0.12;
  }
  return value;
};
const bizValue = (biz) => eraCash(bizValueU(biz));
const bizPremU = (biz) => bizValueU(biz) * 0.015;
// =================================================================================================
// 16. OPENING NEW BUSINESSES
// =================================================================================================
const bizOpenTypes = () => {
  const year = bizYear();
  return Object.values(BIZ).filter(
    (type) =>
      type.from <= year &&
      (!type.only || type.only === state.country) &&
      (!bizDry(year) || !/saloon|brewery|still/.test(type.id)),
  );
};
