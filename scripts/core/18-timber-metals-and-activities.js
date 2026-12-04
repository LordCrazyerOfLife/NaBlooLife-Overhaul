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
  sTitle.textContent = "WOODCUTTING";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openActivities;
  sList.innerHTML = `${
    '<div class="sec">Your Tools</div>' +
    (axe
      ? `<div class="row"><img src="${axe.ico}" alt=""><div class="t"><b>${axe.name}</b><span>${axe.desc}</span></div></div>`
      : '<div class="row dis"><img src="timber/axe-felling.png" alt=""><div class="t"><b>No axe</b><span>You can\'t fell a tree without one</span></div></div>') +
    WOOD_TOOLS.filter((tool) => !tool.axe && hasWT(tool.id))
      .map(
        (tool) =>
          `<div class="row"><img src="${tool.ico}" alt=""><div class="t"><b>${tool.name}</b><span>${tool.desc}</span></div></div>`,
      )
      .join("")
  }<div class="row" data-w="shop"><img src="timber/barrel.png" alt=""><div class="t"><b>Hardware Store</b><span>Axes, saws, mauls, rope and log carts</span></div>${CHEV}</div><div class="sec">Go Cutting · ${tripsLeft > 0 ? `${tripsLeft} trip${tripsLeft === 1 ? "" : "s"} left this year` : "no trips left this year"} · you can haul ${haulCap().toLocaleString()} board feet</div>${WOODS()
    .map(
      (wood) =>
        `<div class="row" data-wood="${wood.k}"><img src="${TREES[wood.mix[0][0]].img}" alt=""><div class="t"><b>${wood.name}${wood.far ? " <em>(far)</em>" : ""}</b><span>${[...new Set(wood.mix.map(([treeId]) => TREES[treeId].name))].join(", ")}</span></div>${DOTS}</div>`,
    )
    .join(
      "",
    )}${logs.length ? `<div class="sec">Your Timber</div><div class="row" data-w="assets"><img src="timber/pile.png" alt=""><div class="t"><b>${logs.length} load${logs.length === 1 ? "" : "s"} in your Assets</b><span>Sell to the sawmill, furniture maker, shipyard or firewood dealer</span></div>${CHEV}</div>` : ""}`;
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
  sTitle.textContent = "HARDWARE STORE";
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
          tag: "Hardware Store",
          iconSrc: tool.ico,
          title: tool.name,
          close: true,
          lead: `${tool.desc}.`,
          rows: [
            ["Price", usd(cash)],
            ...(tool.power
              ? [
                  [
                    "Chopping Power",
                    ["Basic", "Good", "Excellent"][WOOD_TOOLS.filter((axe) => axe.axe).indexOf(tool)],
                  ],
                ]
              : []),
            ["Bank Balance", usd(state.money)],
          ],
          choices: [
            [
              "Buy it",
              () => {
                if (state.age < 12) {
                  return notice("Too young", "The storekeeper won't sell an axe to a child.", null, true);
                }
                if (state.money < cash) {
                  return notice("Not enough money", `That costs ${usd(cash)}.`, null, true);
                }
                state.money = cents(state.money - cash);
                woodSt().tools.push(tool.id);
                renderStats();
                play("coins");
                say(`I bought ${/^[AEIOU]/.test(tool.name) ? "an" : "a"} ${tool.name.toLowerCase()}.`);
                notice(
                  "Bought",
                  `You bought ${/^[AEIOU]/.test(tool.name) ? "an" : "a"} ${tool.name} for ${usd(cash)}.`,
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
    return notice("Too young", "You are too young to go cutting trees alone.", null, true);
  }
  if (!axe) {
    return notice("No axe", "You need an axe to fell trees. Buy one at the hardware store.", null, true);
  }
  if (woodTripsLeft() <= 0) {
    return notice(
      "No more trips",
      "You have cut all the timber you can this year. Try again next year.",
      null,
      true,
    );
  }
  if (wood.far && !hasHorse("ride")) {
    return notice(
      "Too far to walk",
      `${wood.name} is days away. You need a riding horse to get there.`,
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
              ? `${log.cords} cord${log.cords === 1 ? "" : "s"} of firewood`
              : `${log.bf.toLocaleString()} board feet of ${TREES[log.sp].name.toLowerCase()}`,
          )
          .join(", ")
      : "nothing";
  const note = (text) => {
    evWrap.classList.remove("open");
    (state.logs ||= []).push(...run.haul);
    woodStat.skill = Math.min(100, woodStat.skill + 2 + run.haul.length);
    say(
      run.haul.length
        ? `I came home from the ${wood.name.toLowerCase()} with ${haulText()}.`
        : `I came home from the ${wood.name.toLowerCase()} empty-handed.`,
    );
    renderStats();
    notice(
      wood.name,
      `${text ? text + "<br><br>" : ""}${run.haul.length ? `You hauled home ${haulText()}. It's in your Assets.` : "You came home with nothing."}`,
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
      return note("Your arms are spent. You can't swing another blow today.");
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
        ["Timber", treeKey === "dead" ? "Firewood only" : `about ${feet.toLocaleString()} board feet`],
        ["Worth", `about ${usd(price)}`],
        ["Your Strength", `${Math.max(0, run.stamina)} swings left`],
        ["Hauled", `${run.bf.toLocaleString()} of ${cap.toLocaleString()} board feet`],
      ],
      choices: [
        ["Fell this tree", () => addLog(log)],
        [
          "Look for another tree",
          () => {
            run.stamina -= 3;
            finish("You move on through the woods.");
          },
        ],
        ["Head home", () => note("")],
      ],
    });
  };
  const addLog = (log) => {
    const tree = TREES[log.sp];
    const hp = log.hp;
    const strike = (text) =>
      jCard({
        tag: "Felling",
        iconSrc: tree.img,
        title: tree.name,
        lead: `<img class="mine-scene" src="${tree.img}" alt="">${text || `Chips fly as you work into the ${log.dia}-inch trunk.`}`,
        bars: [
          ["Cut through", Math.round((1 - Math.max(0, log.hp) / hp) * 100), "#c0632b"],
          ["Strength", Math.max(0, Math.min(100, run.stamina)), "#4caf50"],
        ],
        choices: [
          ["Swing your axe", () => swing(false)],
          ...(hasWT("saw") ? [["Saw with the crosscut", () => swing(true)]] : []),
          ["Give up on this tree", () => finish("You leave the half-cut tree standing."), "gray"],
        ],
      });
    const swing = (saw) => {
      if (run.stamina <= 0) {
        return note("You were too worn out to finish the tree.");
      }
      play(saw ? "sawStroke" : "axeChop");
      run.stamina -= saw ? 3 : 1;
      if (!saw && chance(0.006)) {
        if (takeHit(6, 18, "an axe accident in the woods")) {
          return;
        }
        return strike("Your axe glances off a knot and bites into your leg!");
      }
      if (chance(0.003)) {
        if (takeHit(8, 24, "a falling branch in the woods")) {
          return;
        }
        return strike("A dead branch breaks loose high above and comes crashing down on you!");
      }
      log.hp -= (saw ? 4.5 : bestAxe().power) * (0.8 + Math.random() * 0.6) * (1 + woodStat.skill / 200);
      if (log.hp > 0) {
        return strike(
          pickR([
            "Thunk!",
            "Chop!",
            "Whack!",
            "The blade bites deep.",
            "Wood chips fly.",
            "The trunk shudders.",
          ]) + (log.hp < hp * 0.25 ? " It's starting to creak." : ""),
        );
      }
      evWrap.classList.remove("open");
      play("treeFall");
      const twist = chance(hasWT("rope") ? 0.02 : 0.07);
      setTimeout(() => {
        if (twist) {
          const big = log.dia >= 30;
          if (takeHit(big ? 25 : 10, big ? 70 : 30, "being crushed by a falling tree")) {
            return;
          }
          woodStat.skill = Math.min(100, woodStat.skill + 1);
        }
        cutUp(
          log,
          twist
            ? "The trunk twisted as it fell and came down the wrong way, clipping you as you dove clear!"
            : pickR([
                "TIMBER! The tree crashes to the ground.",
                "With a long groan, the tree topples and hits the ground with a thud.",
                "Timber! The tree comes down right where you wanted it.",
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
          ? `Drag the logs out (${log.bf.toLocaleString()} board feet)`
          : room > 50
            ? `Drag out what you can (${room.toLocaleString()} board feet)`
            : "Too much to haul already",
        () => {
          if (room <= 50) {
            return cutUp(
              log,
              "You can't haul any more. " +
                (hasHorse()
                  ? hasWT("cart")
                    ? ""
                    : "A log cart would help."
                  : "A horse would let you haul far more."),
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
          finish(`You drag ${take.toLocaleString()} board feet of ${tree.name.toLowerCase()} to the trail.`);
        },
      ]);
    }
    if (hasWT("bucksaw")) {
      choices.push([
        "Cut it into firewood",
        () => {
          if (run.stamina < 4) {
            return cutUp(log, "You are too tired to saw it into firewood.");
          }
          run.stamina -= Math.min(12, 3 + Math.round(log.bf / 400));
          play("sawStroke");
          const cords = Math.max(0.25, Math.round((Math.min(log.bf, room) / bfPerCord) * 4) / 4);
          if (room < 50) {
            return cutUp(log, "You can't haul any more.");
          }
          run.haul.push({
            kind: "firewood",
            sp: log.sp,
            cords: cords,
            at: state.birthYear + state.age,
          });
          run.bf += Math.round(cords * bfPerCord);
          finish(`You saw and split it into ${cords} cord${cords === 1 ? "" : "s"} of firewood.`);
        },
      ]);
    } else if (log.sp === "dead") {
      choices.push([
        "Break it up for firewood",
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
            `Without a saw you could only break off ${cordsCut} cord${cordsCut === 1 ? "" : "s"} of firewood.`,
          );
        },
      ]);
    }
    choices.push(["Leave it and move on", () => finish("You leave the fallen tree where it lies."), "gray"]);
    jCard({
      tag: "Timber!",
      iconSrc: `timber/${stump}.png`,
      title: `${tree.name} Down`,
      lead: `<img class="mine-scene" src="timber/${stump}.png" alt="">${text}`,
      rows: [
        [
          "Timber",
          log.sp === "dead" ? "Rotten wood, firewood only" : `${log.bf.toLocaleString()} board feet`,
        ],
        ["Room to Haul", `${Math.max(0, room).toLocaleString()} board feet`],
      ],
      choices: choices,
    });
  };
  finish(
    wood.far
      ? `You ride into the ${wood.name}.`
      : `You head into the ${wood.name.toLowerCase()} with your ${axe.name.toLowerCase()}.`,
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
        return `<div class="row" data-log="${index}"><img src="${log.kind === "firewood" ? "timber/firewood.png" : log.hewn ? "timber/planks.png" : tree.log}" alt=""><div class="t"><b>${log.kind === "firewood" ? `Firewood <em>(${log.cords} cord${log.cords === 1 ? "" : "s"})</em>` : `${log.hewn ? "Hewn " : ""}${tree.name} Logs <em>(${log.bf.toLocaleString()} bd ft)</em>`}</b><span>${age >= 2 && log.kind !== "firewood" ? '<span style="color:#c62828">Starting to rot</span> · ' : ""}worth up to ${usd(Math.max(...LOG_BUYERS(log).map(([, buyer]) => buyerPay(log, buyer))))}</span></div>${DOTS}</div>`;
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
      ? `${log.cords} cord${log.cords === 1 ? "" : "s"} of firewood`
      : `${log.bf.toLocaleString()} board feet of ${log.hewn ? "hewn " : ""}${tree.name.toLowerCase()}`;
  const options = LOG_BUYERS(log).map(([buyerName, buyer]) => {
    const pay = buyerPay(log, buyer);
    return [
      `Sell to the ${buyerName.toLowerCase()} (${usd(pay)})`,
      () => {
        state.logs.splice(index, 1);
        state.money = cents(state.money + pay);
        play("coins");
        if (/Shipyard|Furniture|Wagon/.test(buyerName)) {
          state.respect = clamp((state.respect ?? 40) + 1);
        }
        say(`I sold ${desc} to the ${buyerName.toLowerCase()} for ${usd(pay)}.`);
        refresh();
      },
    ];
  });
  if (log.kind === "log" && !log.hewn && hasWT("broad")) {
    options.unshift([
      "Hew it into square timber",
      () => {
        log.hewn = true;
        play("axeChop");
        state.stats.Health = clamp(state.stats.Health - 2);
        say(`I hewed ${desc} into square timber with my broad axe.`);
        logCard(index);
      },
    ]);
  }
  if (log.kind === "firewood") {
    options.push([
      "Burn it to keep warm this winter",
      () => {
        state.logs.splice(index, 1);
        state.stats.Health = clamp(state.stats.Health + 3);
        state.stats.Happiness = clamp(state.stats.Happiness + 3);
        say(`I burned ${desc} to keep my home warm.`);
        refresh();
      },
    ]);
  }
  options.push([
    "Throw it away",
    () => {
      state.logs.splice(index, 1);
      say(`I got rid of ${desc}.`);
      refresh();
    },
    "gray",
  ]);
  jCard({
    tag: "Timber",
    iconSrc: log.kind === "firewood" ? "timber/firewood.png" : tree.log,
    title: log.kind === "firewood" ? "Firewood" : `${tree.name} Logs`,
    close: true,
    lead:
      log.kind === "firewood"
        ? "Seasoned firewood keeps for years."
        : "Sell your logs before they rot. Logs left lying more than two years start to go bad.",
    rows: [
      ["Amount", log.kind === "firewood" ? `${log.cords} cords` : `${log.bf.toLocaleString()} board feet`],
      ...(log.dia ? [["Trunk", `${log.dia} inches across`]] : []),
      ["Cut", log.at],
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
      (count === 1 ? "A load of my timber" : `${count} loads of my timber`) +
        " rotted away before I could sell it.",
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
        (metal === "gold" ? "Gold" : "Silver") + " · 5-Year Price per Ounce",
      )
    : "";
const metalCash = (amount) =>
  isOldEra() ? eraCash(amount) : Math.max(1, Math.round(amount * (PRICE_LVL[state.country] || 1)));
const METALS = () =>
  (state.country === "us"
    ? [
        ["gdollar", "Gold Dollar", "gold", 0.04837, "coin", 1849, 1889],
        ["qeagle", "Quarter Eagle ($2.50 gold piece)", "gold", 0.12094, "coin", 1800, 1929],
        ["heagle", "Half Eagle ($5 gold piece)", "gold", 0.24187, "coin", 1800, 1929],
        ["eagle", "Eagle ($10 gold piece)", "gold", 0.48375, "coin", 1800, 1933],
        ["deagle", "Double Eagle ($20 gold piece)", "gold", 0.9675, "coin", 1850, 1933],
        ["sdollar", "Silver Dollar", "silver", 0.77344, "coin", 1800, 1935],
      ]
    : [
        ["sov", "Gold Sovereign", "gold", 0.2354, "coin", 1817, 9999],
        ["halfsov", "Half Sovereign", "gold", 0.1177, "coin", 1817, 9999],
        ["guinea", "Gold Guinea", "gold", 0.2462, "coin", 1800, 1816],
        ["crown", "Silver Crown", "silver", 0.8406, "coin", 1800, 9999],
      ]
  )
    .concat([
      ["gbar", "Gold Bar (10 oz)", "gold", 10, "bar", 1800, 9999],
      ["sbar", "Silver Bar (10 oz)", "silver", 10, "bar", 1800, 9999],
      ["sbar100", "Silver Bar (100 oz)", "silver", 100, "bar", 1800, 9999],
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
  sTitle.textContent = "PRECIOUS METALS";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = back || openAssets;
  const changeHtml = (pct) =>
    `<span style="color:${pct >= 0 ? "#2e9a45" : "#c62828"};font-weight:800">${pct >= 0 ? "▲" : "▼"} ${Math.abs(pct * 100).toFixed(1)}%</span>`;
  const priceOf = (metal) => {
    const now = metalUsd(metal, year);
    const lastYear = metalUsd(metal, year - 1);
    const fiveAgo = metalUsd(metal, year - 5);
    return `${usd(cents(metalCash(now)))} an ounce · ${changeHtml(now / lastYear - 1)} this year · ${changeHtml(now / fiveAgo - 1)} in 5 years`;
  };
  const buyList = METALS().filter(
    (metal) => year >= metal.from && year <= metal.to && (metal.m !== "gold" || !goldBanned(year)),
  );
  sList.innerHTML = `${year >= 1900 && window.OLD_STOCKS ? `<div class="sec">Stocks</div><div class="row" data-ostk="1"><img src="freelife/apple/1f4c8.png" alt=""><div class="t"><b>Stock Exchange</b><span>${OLD_STOCKS.worth() ? `Your shares are worth ${usd(cents(OLD_STOCKS.worth()))}` : `Buy shares in ${OLD_STOCKS.listed(year).length} listed companies`}</span></div>${CHEV}</div>` : ""}<div class="sec">Prices in ${year}${paperK(year) > 1 ? " · paid in paper money" : ""}</div><div class="row" data-mchart="gold"><img src="mining/gold-bar.png" alt=""><div class="t"><b>Gold</b><span>${priceOf("gold")}</span></div>${CHEV}</div><div class="row" data-mchart="silver"><img src="mining/silver-bar.png" alt=""><div class="t"><b>Silver</b><span>${priceOf("silver")}</span></div>${CHEV}</div><div style="padding:4px 10px 8px">${metalChart("gold", year)}</div>${goldBanned(year) ? '<div class="row"><img src="emoji/1f4dc.png" alt=""><div class="t"><b>Owning gold is against the law</b><span>The government banned private gold in 1933. Dealers won\'t sell it, and only shady buyers will take yours, at a discount.</span></div></div>' : ""}${paperK(year) > 1 ? `<div class="row"><img src="emoji/1f4dc.png" alt=""><div class="t"><b>The war has paper money falling</b><span>Gold costs ${Math.round((paperK(year) - 1) * 100)}% more in paper dollars than its face value</span></div></div>` : ""}${
    held.length
      ? `<div class="sec">Your Vault · worth ${usd(metalsWorth())}</div>${held
          .map((entry, index) => {
            const item = metalItem(entry.id);
            const value = metalSell(item, year) * entry.n;
            const cost = entry.paid || metalBuy(item, entry.at) * entry.n;
            return `<div class="row" data-mh="${index}"><img src="${item.ico}" alt=""><div class="t"><b>${item.name} <em>(×${entry.n})</em></b><span>Worth ${usd(cents(value))} · ${changeHtml(value / cost - 1)} since you bought in ${entry.at}</span></div>${DOTS}</div>`;
          })
          .join("")}`
      : ""
  }<div class="sec">Buy from the Bullion Dealer</div>${buyList.map((item) => `<div class="row" data-mb="${item.id}"><img src="${item.ico}" alt=""><div class="t"><b>${item.name}</b><span>${usd(metalBuy(item, year))} · ${item.oz < 1 ? `${item.oz.toFixed(3)} oz of ${item.m}` : `${item.oz} oz of ${item.m}`}</span></div>${DOTS}</div>`).join("")}`;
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
            return notice("Too young", "The bullion dealer won't sell to a child.", null, true);
          }
          if (state.money < price * count) {
            return notice("Not enough money", `That costs ${usd(cents(price * count))}.`, null, true);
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
            `I bought ${count === 1 ? `a ${item.name.toLowerCase()}` : `${count} × ${item.name.toLowerCase()}`} for ${usd(cents(price * count))}.`,
          );
          openMetals(back);
        };
        jCard({
          tag: "Bullion Dealer",
          iconSrc: item.ico,
          title: item.name,
          close: true,
          lead:
            (item.kind === "coin" ? "Coins" : "Bars") +
            " hold their value when banks fail. You can keep them, sell them, or leave them to your children.",
          rows: [
            ["Price", usd(price)],
            [
              `${item.m[0].toUpperCase() + item.m.slice(1)}`,
              `${item.oz < 1 ? item.oz.toFixed(3) : item.oz} oz`,
            ],
            ["Bank Balance", usd(state.money)],
          ],
          choices: [
            ["Buy 1", () => buy(1)],
            ["Buy 5", () => buy(5)],
            ["Buy 20", () => buy(20)],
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
          tag: "Precious Metals",
          iconSrc: `mining/${metal}-bar.png`,
          title: metal === "gold" ? "Gold" : "Silver",
          close: true,
          lead: `What an ounce of ${metal} has sold for over the last five years.`,
          rows: [
            ["Price Now", `${usd(cents(metalCash(now)))} an ounce`],
            ["This Year", changeHtml(now / metalUsd(metal, year - 1) - 1)],
            ["5-Year High", usd(cents(high))],
            ["5-Year Low", usd(cents(low))],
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
            `I sold ${count === 1 ? `a ${item.name.toLowerCase()}` : `${count} × ${item.name.toLowerCase()}`} for ${usd(cents(unitValue * count))}.`,
          );
          openMetals(back);
        };
        const cost = entry.paid || metalBuy(item, entry.at) * entry.n;
        const value = unitValue * entry.n;
        jCard({
          tag: "Your Vault",
          iconSrc: item.ico,
          title: item.name,
          close: true,
          lead: `You bought these in ${entry.at}.`,
          rows: [
            ["You Own", entry.n],
            ["Sells For", `${usd(unitValue)} each`],
            ["You Paid", usd(cents(cost))],
            ["Worth Now", usd(cents(value))],
            [
              "Gain or Loss",
              `${value >= cost ? "+" : "−"}${usd(cents(Math.abs(value - cost)))} (${changeHtml(value / cost - 1)})`,
            ],
          ],
          choices: [
            [
              "Sell 1",
              () => {
                entry.paid = cents((cost * (entry.n - 1)) / entry.n);
                sell(1);
              },
            ],
            ...(entry.n > 1 ? [[`Sell all ${entry.n}`, () => sell(entry.n)]] : []),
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
        tag: "Executive Order 6102",
        iconSrc: "mining/gold-bars.png",
        title: "Turn In Your Gold",
        lead: "President Roosevelt has ordered every American to turn in their gold coins and bars to the Federal Reserve at $20.67 an ounce. Hoarding gold is now a crime punishable by prison.<br><br>Rumor says the government will raise the price of gold to $35 right after.",
        rows: [
          ["Your Gold", Math.round(ounces * 100) / 100 + " oz"],
          ["The Government Pays", usd(payout)],
        ],
        choices: [
          [
            "Turn it in",
            () => {
              gold.forEach((entry) => held.splice(held.indexOf(entry), 1));
              state.money = cents(state.money + payout);
              state.metalsLast = metalsWorth();
              renderStats();
              play("coins");
              say(`I turned in my gold to the government for ${usd(payout)} under Executive Order 6102.`);
            },
          ],
          [
            "Hide it under the floorboards",
            () => {
              law.hid = true;
              state.respect = clamp((state.respect ?? 40) - 2);
              say("I hid my gold under the floorboards instead of turning it in.");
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
      `Treasury agents found the gold I had hidden. They seized it all${fine ? ` and fined me ${usd(fine)}` : ""}.`,
    );
    queuePopup(() =>
      jCard({
        tag: "Treasury Agents",
        iconSrc: "mining/gold-bars.png",
        title: "Gold Seized",
        lead: `Treasury agents searched your home and found the gold you hid. They seized every ounce${fine ? ` and fined you ${usd(fine)}` : ""}.`,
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
    say("Owning gold became legal again, and I dug my hidden gold out from under the floorboards."),
    queuePopup(() =>
      jCard({
        tag: "Precious Metals",
        iconSrc: "mining/gold-bars.png",
        title: "Gold Is Legal Again",
        lead: "President Ford signed the law making it legal for Americans to own gold again. You pulled your hidden gold out from under the floorboards. It's worth far more than when you hid it.",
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
    return `<div class="sec">Precious Metals</div><div class="row" data-metals="1"><img src="mining/gold-bars.png" alt=""><div class="t"><b>Your Vault</b><span>Gold and silver worth ${usd(metalsWorth())}</span></div>${CHEV}</div>`;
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
            : `html.era1800 ${selector}`,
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
    `My gold and silver ${worth >= lastWorth ? "gained" : "lost"} ${usd(cents(Math.abs(worth - lastWorth)))} in value this year.`,
  );
  setTimeout(
    () =>
      queuePopup(() => {
        jCard({
          tag: "Precious Metals",
          iconSrc: "mining/gold-bars.png",
          title: `Gold & Silver in ${year}`,
          lead:
            worth >= lastWorth
              ? "Your vault of gold and silver gained value this year."
              : "Your vault of gold and silver lost value this year.",
          rows: [
            ["Gold", `${usd(cents(metalCash(metalUsd("gold", year))))} an ounce · ${changeHtml(goldPct)}`],
            [
              "Silver",
              `${usd(cents(metalCash(metalUsd("silver", year))))} an ounce · ${changeHtml(silverPct)}`,
            ],
            ["Your Vault", `${usd(worth)} · ${changeHtml(worthPct)}`],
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
  sTitle.textContent = "ACTIVITIES";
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
    ["accessories", "Accessories", "Accessorize yourself"],
    ["adoption", "Adoption", "Adopt a child (21+)", 1],
    ["fame_acts", "Celebrity Life", "Write books, give interviews, film commercials", 1],
    ["crime", "Crime", "Commit a crime"],
    ["currency", "Currency Exchange", "Check exchange rates and foreign currencies", 1],
    ["doctor", "Doctor", "Visit the doctor"],
    ["emigrate", "Emigrate", "Move to another country", 1],
    ["fertility", "Fertility", "Visit a fertility clinic"],
    ["fight", "Fight Betting", "Bet on an Ultimate Fighting League match", 1],
    ["gamble", "Gamble", "Visit a local casino"],
    ["horse", "Horse Races", "Go to the horse track", 1],
    ["hunting", "Hunting & Fishing", "Hunt game, fish, and sell what you catch"],
    ["identity", "Identity", "Define your identity"],
    ["lawsuit", "Lawsuit", "Sue someone", 1],
    ["licenses", "Licenses", "Manage your licenses"],
    ["loan", "Loan", "Borrow money", 1],
    ["lottery", "Lottery", "Play the lottery", 1],
    ["love", "Love", "Find someone to love"],
    ["mindbody", "Mind & Body", "Work on self-improvement"],
    ["movies", "Movie Theater", "Go to the movies"],
    ["nightlife", "Nightlife", "Go clubbing", 1],
    ["pets", "Pets", "Get a pet", 1],
    ["surgery", "Plastic Surgery", "Go under the knife"],
    ["pray", "Pray", "Pray to the NaBlooLife devs", 1],
    ["rehab", "Rehab", "Battle your addictions"],
    ["salon", "Salon & Spa", "Take time for yourself"],
    ["shopping", "Shopping", "Go shopping", 1],
    ["social", "Social Media", "Manage your online identity"],
    ["sweepstakes", "Sweepstakes", "Enter the sweepstakes", 1],
    ["therapy", "Therapy", "Work on your mental health", 1],
    ["timemachine", "Time Machine", "Travel back in time", 1],
    ["vacation", "Vacation", "Go on a vacation"],
    ["visitcountry", "Visit a Country", "Travel abroad for a while and experience local life", 1],
    ["will", "Will & Testament", "Manage your legacy", 1],
    ["writebook", "Write a Book", "Write and publish a book", 1],
    ["zoo", "Zoo Trip", "Go to the zoo", 1],
  ];
  const royal = state.royal && !state.royal.abdicated;
  sList.innerHTML =
    (royal
      ? `<div class="sec">Special</div><div class="row" id="actRoyal"><img src="royal/crown.png"><div class="t"><b>Royalty</b><span>Manage your royal life</span></div>${CHEV}</div>`
      : "") +
    (isOldEra()
      ? '<div class="sec">1800s Activities</div>' +
        ERA_ACTS.map((act) => {
          const locked = state.age < act.age;
          return `<div class="row${locked ? " dis" : ""}" data-era="${act.k}"><img src="${act.ico}"><div class="t"><b>${act.t}</b><span>${act.s}</span></div>${locked ? "" : DOTS}</div>`;
        }).join("")
      : "") +
    '<div class="sec">All</div>' +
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
        return `<div class="row${(note = note || _pl || state.age < (counts[key] || 0)) ? " dis" : ""}" data-act="${key}"><img src="${key === "therapy" ? "emoji/1f6cb-fe0f" : key === "hunting" ? "2018/emoji/1f98c" : key === "writebook" ? "emoji/1f4d6" : key === "visitcountry" ? "act/passport" : key === "fame_acts" ? "stat-emoji/star" : key === "currency" ? "emoji/1f4b0" : `act/${key === "emigrate" ? "passport" : key}`}.png"><div class="t"><b>${label}</b><span>${_pl ? " 🦠 Closed during the pandemic" : closedNow}</span></div>${note ? "" : hasSub ? DOTS : CHEV}</div>`;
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
      `<h4><img src="act/surrender.png" alt=""><span>Surrender</span></h4><div class="lead">Don't give up on ${fullName}!</div>\n        <button class="jm-apply ev-btn dk" id="srStay">Continue this life</button><button class="jm-apply ev-btn" id="srGo">Surrender</button>`,
      true,
    );
    document.getElementById("srStay").onclick = card;
    document.getElementById("srGo").onclick = () =>
      iosConfirm("Confirm", `Are you sure you want to surrender the life of ${fullName}?`, () => {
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
  panel.innerHTML = `<button class="nl-back nl-x" data-close>${X_ICON}</button>\n      <div class="nl-head"><h2><img class="nl-ico" src="act/emigrate.png" alt="">Emigrate</h2><p>Leave legally, illegally, or with a golden passport.</p></div>\n      <div class="lead" id="emgInfo" style="font-size:12px;min-height:48px"></div>\n      <div class="sec">Route</div>\n      <button class="nl-btn c-green" data-mode="legal">Legal route — ${usd(legalCost)}</button>\n      <button class="nl-btn c-orange" data-mode="illegal">Illegal route — ${usd(illegalCost)}</button>\n      <button class="nl-btn c-yellow" data-mode="golden">${hasGold() ? "Golden Passport — ready" : `Buy Golden Passport — ${usd(goldCost)}`}</button>\n      <div class="sec">Destination</div>${others.map((code, index) => `<button class="nl-btn c-${NL_COLS[index % NL_COLS.length]}" data-c="${code}"><img class="nl-ico" src="flags/${code}.png" alt="">${COUNTRIES[code][0]}</button>`).join("")}`;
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
          ? `Legal route: pay ${usd(legalCost)} and apply. About 75% of applications are approved. If denied, the fee is not refunded.`
          : mode === "illegal"
            ? `Illegal route: pay ${usd(illegalCost)} and sneak in. About 55% succeed. If caught, you are fined and get a criminal record.`
            : hasGold()
              ? "Golden Passport: guaranteed entry to any country, no questions asked."
              : `Buy a Golden Passport for ${usd(goldCost)} and emigrate anywhere with guaranteed entry.`;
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
              "Flat broke",
              `You can't afford a Golden Passport.`,
              null,
              false,
              brokeRows(goldCost),
            );
          }
          state.money -= goldCost;
          state.goldenPassport = true;
          renderStats();
          play("choice");
          say("I bought a Golden Passport.");
          notice(
            "Golden Passport",
            "You now have a Golden Passport. You can emigrate to any country with guaranteed entry.",
            null,
            true,
          );
          button.textContent = "Golden Passport — ready";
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
              "Flat broke",
              `You can't afford the legal emigration fee.`,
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
            say(`My application to emigrate to ${COUNTRIES[key][0]} was denied.`);
            notice(
              "Application denied",
              `Your legal emigration application to ${COUNTRIES[key][0]} was denied. The fee was not refunded.`,
              null,
              true,
            );
            return typeof saveLife == "function" && saveLife();
          }
        } else if (mode === "illegal") {
          if (state.money < illegalCost) {
            return notice(
              "Flat broke",
              `You can't afford the illegal route.`,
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
            say(`I was caught trying to enter ${COUNTRIES[key][0]} illegally and fined ${usd(fine)}.`);
            notice(
              "Caught at the border",
              `You were caught trying to enter ${COUNTRIES[key][0]} illegally. You were fined ${usd(fine)} and now have a criminal record.`,
              null,
              false,
            );
            return typeof saveLife == "function" && saveLife();
          }
        } else if (!hasGold()) {
          return notice("Golden Passport required", "Buy a Golden Passport to use this route.", null, true);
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
          `I emigrated to ${state.city}, ${COUNTRIES[key][0]} ${mode === "golden" ? "using my golden passport" : mode === "legal" ? "through the legal route" : "illegally"}.`,
        );
        if (state.job) {
          say(
            `I lost my job as ${/^[aeiou]/i.test(state.job.t) ? "an" : "a"} ${state.job.t} when I moved away.`,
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
    stat: "Happiness",
    lineup: [2, 4],
    titles: [
      "Peter Poonhound",
      "Dude, Where's My Kidney?",
      "Grandma Got Tased",
      "The Hangunder",
      "Mall Cop 3: Escalation",
      "Step Brothers-in-Law",
      "Superfad",
      "Napoleon Dynamo",
      "Bridesmaids Gone Wild",
      "Meet the Fockingtons",
      "Zoolanderer",
      "Hot Tub Time Machine 4",
      "Anchorman: The Legend Continues Again",
      "Dumb and Dumbest",
      "The 41-Year-Old Virgin",
      "Nacho Libre 2: Extra Cheese",
      "Office Space Invaders",
      "Talladega Knights",
      "Borat Jr.",
      "Weekend at Bernie's Cousin's",
    ],
  },
  documentary: {
    ico: "emoji/1f9e0.png",
    stat: "Smarts",
    lineup: [0, 2],
    titles: [
      "Planet Dirt",
      "The Secret Life of Pigeons",
      "Blackfishing",
      "March of the Accountants",
      "Free Solo Cup",
      "Supersize Meal",
      "Making a Murderer's Sandwich",
      "Tiger Prince",
      "Inside the Mind of a Toaster",
      "Cosmos: Beyond Uranus",
      "My Octopus Landlord",
      "The Last Blockbuster Video",
      "Fyre and Ice",
      "Searching for Sugar Daddy",
      "Jiro Dreams of Pizza",
      "Bowling for Columbus",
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
  sTitle.textContent = "MOVIE THEATER";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openActivities;
  sList.innerHTML = [
    ["comedy", "Comedy", "Go see a comedy"],
    ["documentary", "Documentary", "Go see a documentary"],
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
    return notice("No luck", `You are unable to find an interesting new ${key} to go see.`, null, true);
  }
  const film = titles[0];
  jCard({
    tag: "Entertainment",
    iconSrc: theater.ico,
    title: title,
    close: true,
    lead: `Boost your ${theater.stat.toLowerCase()} by going to see ${key === "comedy" ? "a comedy" : "a documentary"} today!`,
    rows: [
      ["Movie", film],
      ["Genre", title],
    ],
    choices: [
      [
        "Go see it",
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
          say(`I went to the theater to see '${film}'.`);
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
            `You went to the theater to see '${film}'.`,
            null,
            true,
            `<div class="ev-bars nb"><b>Your Enjoyment</b><i><u style="width:${score}%;background:${barCol(score)}"></u></i></div>`,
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
  sTitle.textContent = "IDENTITY";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openActivities;
  const row = (id, label, desc) =>
    `<div class="row" data-id="${id}"><img src="identity/${id}.png"><div class="t"><b>${label}</b><span>${desc}</span></div>${DOTS}</div>`;
  sList.innerHTML =
    row("gender", "Gender", "Identify your gender") +
    row("name", "Name Change", "Change your name") +
    row("sexuality", "Sexuality", "Declare your sexuality");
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
  ev.innerHTML = `<div class="jcw"><div class="jm-x" id="idX" style="left:-14px;top:-14px">${ID_X}</div>${tag ? `<div class="ev-tag" style="margin-top:12px"><canvas class="ev-av" width="250" height="250"></canvas><span class="who">${state.first} ${SURNAME}</span><span class="kind">You</span></div>` : '<div class="jm-tag" style="margin-top:12px">Identity</div>'}${html}</div>`;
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
      ? "Cisgender"
      : roll < 0.94
        ? "Non-Binary"
        : roll < 0.97
          ? "Genderqueer"
          : "Transgender");
  var roll;
};
const genderIdOf = () => state.genderId || "Cisgender";
function genderCard() {
  const birth = birthGender();
  const trans = "Transgender " + (birth === "m" ? "Female" : "Male");
  const options = ["Cisgender", "Genderqueer", "Non-Binary", trans];
  const current = genderLean() === "Transgender" ? trans : genderLean();
  const genderId = genderIdOf();
  const card = idCard(
    `<h4><img src="identity/gender.png" alt=""><span>Gender</span></h4>\n      <div class="lead">You are feeling ${current.replace(/ (Fe)?male$/, "").toLowerCase()} tendencies.<br><br>How do you identify?</div>\n      <table class="jc"><tbody><tr><td><b>Birth Gender:</b> ${birth === "f" ? "Female" : "Male"}</td></tr></tbody></table>\n      <label class="hr-lab">Pick your gender identity:</label><div class="hr-sel"><select id="idGender">${options.map((value) => `<option${value === (genderId.startsWith("Transgender") ? trans : genderId) ? " selected" : ""}>${value}</option>`).join("")}</select></div>\n      <button class="jm-apply ev-btn dk" id="idYes">That feels right</button><button class="jm-apply ev-btn" id="idNo">I'm not sure</button>`,
  );
  document.getElementById("idNo").onclick = () => {
    card();
    say("I'm still figuring out my gender identity.");
  };
  document.getElementById("idYes").onclick = () => {
    const chosen = document.getElementById("idGender").value;
    card();
    if (chosen === genderId || (chosen === trans && genderId.startsWith("Transgender"))) {
      return notice("Gender", `You already identify as ${chosen.toLowerCase()}.`, null, true);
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
    say(`I came out as ${chosen.toLowerCase()}.`);
    notice(
      chosen === current ? "Feels right" : "Hmm",
      `You now identify as ${chosen.toLowerCase()}.${chosen === current ? "" : "<br><br>It doesn't feel quite right."}`,
      null,
      true,
    );
  };
}
function nameChangeCard() {
  if (state.age < 18) {
    return notice("Name Change", "You must be 18 to legally change your name.", null, true);
  }
  const price = localPrice(200);
  const pg = PG();
  const card = idCard(
    `<h4><img src="identity/name.png" alt=""><span>Name Change</span></h4>\n      <div class="lead">File a request to legally change your name today!</div>\n      <table class="jc"><tbody><tr><td><b>Cost:</b> ${usd(price)}</td></tr></tbody></table>\n      <label class="hr-lab">First Name:</label><input class="pet-name-in" id="idFirst" maxlength="20" value="${uname(pg)}"><div class="bb-rand" id="idFirstR">Pick Random</div>\n      <label class="hr-lab" style="margin-top:14px">Last Name:</label><input class="pet-name-in" id="idLast" maxlength="20" value="${ulast()}"><div class="bb-rand" id="idLastR">Pick Random</div>\n      <button class="jm-apply ev-btn" id="idFile" style="margin-top:22px">File a request</button>`,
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
      return notice("Name Change", "That's already your name!", null, true);
    }
    if (state.money < price) {
      return notice(
        "Flat broke",
        "You can't afford to file a name change request.",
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
    say(`I legally changed my name from ${oldName} to ${first} ${last}.`);
    notice(
      "New me",
      `Your request was approved!<br><br>You are now legally known as ${first} ${last}.`,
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
    return notice("Sexuality", "You're too young to know your sexuality yet.", null, true);
  }
  const lean = sexLean();
  const label = lean <= 33 ? "Straight" : lean <= 66 ? "Bisexual" : "Gay";
  const card = idCard(
    `<h4><img src="identity/sexuality.png" alt=""><span>Sexuality</span></h4>\n      <div class="lead">You are feeling ${lean <= 15 ? "very strong heterosexual" : lean <= 33 ? "heterosexual" : lean <= 66 ? "bisexual" : lean <= 85 ? "homosexual" : "very strong homosexual"} tendencies.<br><br>What are you?</div>\n      ${["Straight", "Bisexual", "Gay"].map((option) => `<button class="jm-apply ev-btn${option === label ? " dk" : ""}" data-s="${option}">I'm ${option.toLowerCase()}</button>`).join("")}`,
  );
  ev.querySelectorAll("[data-s]").forEach(
    (button) =>
      (button.onclick = () => {
        const picked = button.dataset.s;
        const current = state.sexuality || "Straight";
        card();
        if (picked === current) {
          return notice("Sexuality", `You already identify as ${picked.toLowerCase()}.`, null, true);
        }
        state.sexuality = picked;
        fx(
          {
            Happiness: picked === label ? rint(5, 12) : -rint(3, 8),
          },
          "",
        );
        say(`I came out as ${picked.toLowerCase()}.`);
        notice(
          picked === label ? "Out and proud" : "Hmm",
          `You now identify as ${picked.toLowerCase()}.${picked === label ? "" : "<br><br>It doesn't feel quite right."}`,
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
  "Buckley & Associates",
  "Hayes & Associates",
  "Chislehurst & Associates",
  "Goldberg Law Group",
  "Pierce & Pierce",
  "Whitmore Legal",
  "Sterling & Sons",
  "Dewey Cheatham & Howe",
  "Ramirez Law Offices",
  "Kowalski & Partners",
  "Abernathy & Lowe",
  "Blackwood Legal",
];
const SUIT_WIN = [
  ["When there's a will...", "Justice!", "Cha-ching", "Case closed"],
  ["Don't catch me in the streets", "Objection!", "Not guilty", "Overruled"],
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
      "Lawsuit",
      "You don't have anyone to sue right now.<br><br>When someone wrongs you, you'll have a few years to file a lawsuit against them.",
      null,
      true,
    );
  }
  ev.classList.remove("death18");
  ev.innerHTML = `<div class="jcw"><div class="jm-x" id="lsX" style="left:-14px;top:-14px">${ID_X}</div><div class="jm-tag" style="margin-top:12px">Legal</div>\n      <h4><img src="act/lawsuit.png" alt=""><span>Lawsuit</span></h4>\n      <div class="lead">File a lawsuit against someone today!</div>\n      <label class="hr-lab">Pick your target:</label><div class="hr-sel"><select id="lsWho">${suits.map((suit, index) => `<option value="${index}">${suit.name} (${suit.who})</option>`).join("")}</select></div>\n      <button class="jm-apply ev-btn" id="lsGo">Find a law firm</button></div>`;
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
  ev.innerHTML = `<div class="jcw"><div class="jm-x" id="lsX" style="left:-14px;top:-14px">${ID_X}</div><div class="jm-tag" style="margin-top:12px">Legal</div>\n      <h4><img src="act/lawsuit.png" alt=""><span>Law Firm</span></h4>\n      <div class="lead">Which local law firm will you hire to sue ${suit.name} for ${suit.reason}?</div>\n      <table class="jc"><tbody>${firms.map((label, index) => `<tr><td><b>${label}:</b> ${usd(ranges[index])}</td></tr>`).join("")}</tbody></table>\n      <label class="hr-lab">Pick your damages:</label><div class="hr-sel"><select id="lsDmg">${prices.map((price, index) => `<option value="${index}"${index === 1 ? " selected" : ""}>${usd(price)}</option>`).join("")}</select></div>\n      ${firms.map((firm, idx) => `<button class="jm-apply ev-btn" data-f="${idx}">${firm}</button>`).join("")}</div>`;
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
            "Flat broke",
            `You can't afford to hire ${firms[firm]}.`,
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
        say(`I hired ${firms[firm]} for ${usd(fee)} to sue ${suit.name} for ${suit.reason}.`);
        if (!chance(odds)) {
          say(`I lost my lawsuit against ${suit.name}.`);
          return notice(
            pickR(SUIT_WIN[1]),
            `You lost your lawsuit against ${who}, for ${suit.reason}.`,
            null,
            true,
            `<table class="nt"><tr><td><b>Legal Fees:</b> ${usd(fee)}</td></tr></table>`,
          );
        }
        state.money += cut;
        renderStats();
        new Audio("sounds/a16_sndCasinoWin1.wav").play().catch(() => {});
        say(`I won my lawsuit against ${suit.name} and was awarded ${usd(cut)}.`);
        const plaintiff = suit.org
          ? `${suit.name} ${pickR(["announced it would appeal the verdict.", "refused to comment.", "blamed the ruling on a rogue manager."])}`
          : pickR(SUIT_REACT).replace("{n}", `Your ${suit.who.toLowerCase()}, ${suit.name},`);
        notice(
          pickR(SUIT_WIN[0]),
          `You won your lawsuit against ${who}, for ${suit.reason}!<br><br>${plaintiff}`,
          null,
          true,
          `<table class="nt"><tr><td><b>Legal Fees:</b> ${usd(fee)}</td></tr><tr><td><b>Payout:</b> ${usd(cut)}</td></tr></table>`,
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
  ev.innerHTML = `<div class="jcw"><div class="jm-x" id="ltX" style="left:-14px;top:-14px">${ID_X}</div><div class="jm-tag" style="margin-top:12px">Leisure</div>\n      <h4><img src="emoji/1f4b0.png" alt=""><span>Lottery</span></h4>\n      <div class="lead">Buy a lottery ticket today! The jackpot is life-changing, but the odds are tiny.</div>\n      <table class="jc"><tbody><tr><td><b>Ticket Cost:</b> ${usd(price)}</td></tr><tr><td><b>Jackpot:</b> ${usd(pot)}</td></tr><tr><td><b>Tickets this year:</b> ${bought()} / 1000</td></tr></tbody></table>\n      <div class="lead" style="font-size:12px">Odds: 1 ticket = 0.5%, 10+ tickets = 1%. Maximum 1,000 tickets per year.</div>\n      <button class="jm-apply ev-btn" data-n="1">Buy 1 ticket</button><button class="jm-apply ev-btn" data-n="10">Buy 10 tickets</button><button class="jm-apply ev-btn" data-n="50">Buy 50 tickets</button><button class="jm-apply ev-btn" data-n="100">Buy 100 tickets</button></div>`;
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
            "Annual limit",
            `You can only buy ${remaining} more ticket${remaining === 1 ? "" : "s"} this year.`,
            null,
            true,
          );
        }
        close();
        if (state.money < cost) {
          return notice(
            "Flat broke",
            `You can't afford ${count === 1 ? "a lottery ticket" : `${count} lottery tickets`}.`,
            null,
            false,
            brokeRows(cost),
          );
        } else {
          state.money -= cost;
          state.lottoBought = bought() + count;
          renderStats();
          screen.classList.remove("open");
          say(count === 1 ? "I bought a lottery ticket." : `I bought ${count} lottery tickets.`);
          if (chance(count >= 10 ? LOTTO_TEN : LOTTO_ONE)) {
            state.money += pot;
            state.lotto = null;
            state.lottoWins = (state.lottoWins || 0) + 1;
            renderStats();
            new Audio("sounds/a16_sndCasinoWin1.wav").play().catch(() => {});
            say(`I won the ${usd(pot)} lottery jackpot!`);
            notice("Oh my god", `You won the ${usd(pot)} lottery jackpot!`, null, true);
            return;
          } else {
            return notice("Jackpot...not!", "You did not win the lottery jackpot.", null, true);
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
    return notice("Too young", "You must be at least 21 years old to adopt a child.", null, true);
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
    ev.innerHTML = `<div class="jcw"><div class="jm-x" id="adX" style="left:-14px;top:-14px">${ID_X}</div><div class="jm-tag" style="margin-top:12px">Family</div>\n      <h4><img src="act/adoption.png" alt=""><span>Adoption</span></h4>\n      <div class="lead">Choose a child to welcome into your family. You can adopt at any age from 0 to 18.</div>\n      <table class="jc"><tbody><tr><td><b>Adoption Cost:</b> ${usd(costOf(age))}</td></tr><tr><td><b>Your Age:</b> ${state.age}</td></tr></tbody></table>\n      <label class="hr-lab">Age</label><div class="hr-sel"><select id="adAge">${Array.from(
      {
        length: 19,
      },
      (_, ageOpt) =>
        `<option value="${ageOpt}"${ageOpt === age ? " selected" : ""}>${ageOpt} year${ageOpt === 1 ? "" : "s"} old (${ageOpt < 3 ? "Baby" : ageOpt < 13 ? "Child" : ageOpt < 18 ? "Teen" : "Adult"})</option>`,
    ).join(
      "",
    )}</select></div>\n      <label class="hr-lab">Gender</label><div class="hr-sel"><select id="adGender"><option value="f"${gender === "f" ? " selected" : ""}>Girl</option><option value="m"${gender === "m" ? " selected" : ""}>Boy</option></select></div>\n      <label class="hr-lab">Name</label><input class="pet-name-in" id="adName" maxlength="20" value="${name}"><div class="bb-rand" id="adRand">Pick Random</div>\n      <label class="hr-lab">Last Name</label><div class="hr-sel"><select id="adLast"><option>${SURNAME}</option><option>${ulast()}</option><option>${ulast()}</option></select></div>\n      <label class="hr-lab" style="margin-top:14px">Appearance</label><div class="bb-rand" id="adLook">New looks</div>\n      <div class="adopt-faces" style="display:flex;gap:8px;justify-content:center;margin:6px 0 12px">${picks.map((pick, key) => `<div class="adopt-face" data-k="${key}" style="cursor:pointer;padding:4px;border:2px solid ${key === selected ? "#4da3ff" : "transparent"};border-radius:12px;background:${key === selected ? "rgba(77,163,255,.18)" : "transparent"}"></div>`).join("")}</div>\n      <button class="jm-apply ev-btn" id="adGo">Adopt ${name}</button></div>`;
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
          "Flat broke",
          `You can't afford the ${usd(cost)} adoption fee.`,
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
        otherParent: state.spouse ? `${state.spouse.first} ${state.spouse.last}` : "Adoption agency",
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
      say(`I adopted a ${age}-year-old ${gender === "f" ? "girl" : "boy"} named ${first} ${last}.`);
      notice(
        "A new family member",
        `You adopted ${first} ${last}, age ${age}. ${first} is now part of your family.`,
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
  ev.innerHTML = `<div class="jcw"><div class="jm-x" id="ufX" style="left:-14px;top:-14px">${UF_X}</div><div class="jm-tag" style="margin-top:12px">Leisure</div>\n      <h4><img src="fight/icon.png" alt=""><span>Fight Betting</span></h4>\n      <div class="lead">Go to an Ultimate Fighting League fight and bet on the outcome today!</div>\n      <table class="jc"><tbody><tr><td><b>Admission:</b> ${usd(price)}</td></tr></tbody></table>\n      ${fighters.map(([fighter, index], label) => `<button class="jm-apply ev-btn" data-b="${label}">${fighter.last} v. ${index.last}</button>`).join("")}</div>`;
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
          return notice("Flat broke", "You can't afford the admission.", null, false, brokeRows(price));
        }
        state.money -= price;
        renderStats();
        screen.classList.remove("open");
        say(
          `I went to an Ultimate Fighting League match between ${pair[0].first} ${pair[0].last} and ${pair[1].first} ${pair[1].last}.`,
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
  ev.innerHTML = `<div class="jcw"><div class="jm-tag" style="margin-top:12px">Fight</div>\n      <h4><img src="fight/icon.png" alt=""><span>${left.last} vs ${right.last}</span></h4>\n      <div class="lead">This Ultimate Fighting League match is between ${left.last} and ${right.last}.<br><br>Place your bets!</div>\n      <table class="jc"><tbody><tr><td><b>Bank Balance:</b> ${usd(state.money)}</td></tr><tr><td><b>${left.last}'s Odds:</b> ${left.odds}:1</td></tr><tr><td><b>${right.last}'s Odds:</b> ${right.odds}:1</td></tr></tbody></table>\n      <label class="hr-lab">Pick your fighter:</label><div class="hr-sel"><select id="ufPick"><option value="0">${left.last}</option><option value="1">${right.last}</option></select></div>\n      ${state.money >= 1 ? `<div class="gm-row"><span class="hr-lab" style="margin:0">Bet</span><b id="ufAmt">${usd(1)}</b></div>\n      <input type="range" class="gm-range" id="ufRange" min="1" max="${maxBet}" value="1">\n      <button class="jm-apply ev-btn" id="ufBet">Place a bet!</button>` : ""}\n      <button class="jm-apply ev-btn" id="ufWatch">I'll just watch</button></div>`;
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
      say(`I bet ${usd(bet)} that ${pair[pick].first} ${pair[pick].last} would win.`);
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
  ev.innerHTML = `<div class="uf-flash"></div><div class="jcw"><div class="jm-tag" style="margin-top:12px">Fight Night</div>\n      <h4><img src="fight/icon.png" alt=""><span>${left.last} vs ${right.last}</span></h4>\n      <table class="jc" style="margin-bottom:6px"><tbody>${pick >= 0 ? `<tr><td><b>Your Fighter:</b> ${fighters[pick].last}</td></tr><tr><td><b>Your Bet:</b> ${usd(bet)}</td></tr>` : "<tr><td>You're just here to watch.</td></tr>"}</tbody></table>\n      <div class="uf-ring">${fighters.map((fighter, index) => `<div class="uf-f" data-f="${index}"><div class="uf-body"><i></i>\n        <img class="uf-g l" src="fight/glove-${index ? "blue" : "red"}-left.png" alt=""><img class="uf-g r" src="fight/glove-${index ? "blue" : "red"}-right.png" alt=""></div></div>`).join("")}</div>\n      <div class="uf-hp">${fighters.map((fighter) => `<div>${fighter.last}<div class="uf-bar"><u></u></div></div>`).join("")}</div>\n      <div class="uf-win" id="ufWin"></div>\n      <button class="jm-apply ev-btn" id="ufGo">Let's get it on!</button></div>`;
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
        UFM(any(["Hit", "Hit_2", "Hit_3", "Hit_4", "HitDouble"]));
        flash.classList.remove("on");
        flash.offsetWidth;
        flash.classList.add("on");
        [defender.x, defender.y] = place(defender.x + (dxs / len) * 0.05, defender.y + (dyh / len) * 0.05);
        if (defender.hp <= 0) {
          done = true;
          UFM(any(["Knockout", "Knockout_2", "Knockout_3"]));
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
              document.getElementById("ufWin").textContent = `${winName} won!`;
              UFM("BettingFightEnds");
            }, 900);
            setTimeout(() => {
              evWrap.classList.remove("open");
              ev.style.overflow = "";
              ev.style.overflowX = "";
              const winnings = bet * fighters[pick < 0 ? 0 : pick].odds;
              if (pick < 0) {
                say(`${winName} won the Ultimate Fighting League match.`);
                return notice("Ding DING", `${winName} won the match!`, null, true);
              }
              if (won) {
                state.money += bet + winnings;
                renderStats();
                new Audio("sounds/a16_sndCasinoWin1.wav").play().catch(() => {});
                say(`I won ${usd(winnings)} after betting that ${winName} would win.`);
                return notice(
                  "Ding DING",
                  `${winName} won the match!<br><br>You won ${usd(winnings)} by betting that ${winName} would win.`,
                  null,
                  true,
                );
              }
              const picked = fighters[pick];
              const pickedName = `${picked.first} ${picked.last}`;
              say(`I lost ${usd(bet)} after betting that ${pickedName} would win.`);
              notice(
                "Ding DING",
                `${winName} won the match!<br><br>You lost ${usd(bet)} by betting that ${pickedName} would win.`,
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
