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
  sTitle.textContent = "MINING";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openActivities;
  const tripsLeft = mineTripsLeft();
  const pick = bestPick();
  const light = hasMTool("lantern") || hasMTool("davy");
  sList.innerHTML = `${'<div class="sec">Gear</div>' + (pick ? `<div class="row"><img src="${pick.ico}" alt=""><div class="t"><b>${pick.name}</b><span>${pick.p.dur} swings before it wears out</span></div></div>` : '<div class="row"><img src="mining/pick1.png" alt=""><div class="t"><b>No pickaxe</b><span>You can\'t mine without one</span></div></div>')}<div class="row"><img src="${light ? MINE_TOOLS.find((tool) => tool.id === (hasMTool("davy") ? "davy" : "lantern")).ico : "mining/candle.png"}" alt=""><div class="t"><b>${light ? (hasMTool("davy") ? "Davy Safety Lamp" : "Miner's Lantern") : `${mine.candles} candle${mine.candles === 1 ? "" : "s"}`}</b><span>${light ? "Lights every trip" : mine.candles ? "One candle per trip" : "You need light to go underground"}</span></div></div>${mine.charges ? `<div class="row"><img src="mining/dynamite.png" alt=""><div class="t"><b>${mine.charges} ${chargeName(mine.charges)}</b><span>${hasMTool("drill") ? "Ready for blasting" : "You need a hammer and drill to use them"}</span></div></div>` : ""}<div class="row" data-m="shop"><img src="mining/chest.png" alt=""><div class="t"><b>Mining Supply Store</b><span>Pickaxes, lamps, candles, rope, blasting powder</span></div>${CHEV}</div><div class="sec">Your Map · ${tripsLeft > 0 ? `${tripsLeft} trip${tripsLeft === 1 ? "" : "s"} left this year` : "no trips left this year"}</div><div class="row" data-m="find"><img src="mining/rope.png" alt=""><div class="t"><b>Search for a Cave</b><span>Explore the hills for caves and mineral signs</span></div>${DOTS}</div>${mine.caves.map((cave, index) => `<div class="row" data-cave="${index}"><img src="${cave.img}" alt=""><div class="t"><b>${cave.name}${cave.claim ? " <em>(your claim)</em>" : ""}</b><span>${CAVE_KIND[cave.kind]} · ${regionOf(cave.reg).name}${cave.left <= 0 ? " · worked out" : ""}</span></div>${DOTS}</div>`).join("")}${(state.ore || []).length ? `<div class="sec">Your Ore</div><div class="row" data-m="assets"><img src="mining/sack.png" alt=""><div class="t"><b>${state.ore.length} lot${state.ore.length === 1 ? "" : "s"} in your Assets</b><span>Assay, smelt, cut, sell, or keep them in the family</span></div>${CHEV}</div>` : ""}`;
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
  sTitle.textContent = "SUPPLY STORE";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openMining;
  const tools = MINE_TOOLS.filter((tool) => !tool.from || yearNow() >= tool.from);
  sList.innerHTML = `${
    '<div class="sec">Tools</div>' +
    tools
      .map((tool) => {
        const owned = !tool.pick && hasMTool(tool.id);
        return `<div class="row" data-tool="${tool.id}"><img src="${tool.ico}" alt=""><div class="t"><b>${tool.name}</b><span>${owned ? "Owned" : usd(eraCash(tool.price))} · ${tool.desc}</span></div>${owned ? "" : DOTS}</div>`;
      })
      .join("")
  }<div class="sec">Supplies · ${mine.candles} candles · ${mine.charges} ${chargeName(mine.charges)}</div>${MINE_SUPPLY()
    .map(
      (tool) =>
        `<div class="row" data-sup="${tool.id}"><img src="${tool.ico}" alt=""><div class="t"><b>${tool.name}</b><span>${usd(eraCash(tool.price))} · ${tool.desc}</span></div>${DOTS}</div>`,
    )
    .join("")}`;
  sList.scrollTop = 0;
  const buy = (price) => {
    if (state.age < 12) {
      notice("Too young", "The storekeeper won't sell mining gear to a child.", null, true);
      return false;
    }
    return (
      !(state.money < price) || (notice("Not enough money", `That costs ${usd(price)}.`, null, true), false)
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
          tag: "Supply Store",
          iconSrc: tool.ico,
          title: tool.name,
          lead: `${tool.desc}.`,
          close: true,
          rows: [
            ["Price", usd(cost)],
            ...(tool.pick
              ? [
                  ["Lasts", `${tool.dur} swings`],
                  [
                    "Digging Power",
                    ["Basic", "Good", "Excellent"][MINE_TOOLS.filter((entry) => entry.pick).indexOf(tool)],
                  ],
                ]
              : []),
            ...(ownedPick ? [["You Have", `${ownedPick.dur} swings left`]] : []),
            ["Bank Balance", usd(state.money)],
          ],
          choices: [
            [
              "Buy it",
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
                    `I bought ${/^[AEIOU]/.test(tool.name) ? "an" : "a"} ${tool.name.toLowerCase().replace(/^prospector/, "prospector")}.`,
                  );
                  notice(
                    "Bought",
                    `You bought ${/^[AEIOU]/.test(tool.name) ? "an" : "a"} ${tool.name} for ${usd(cost)}.`,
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
              `I bought ${qty === 1 ? `a ${supply.name.toLowerCase()}` : `${qty} × ${supply.name.toLowerCase()}`}.`,
            );
            notice(
              "Supplies",
              `You now have ${mine[supply.id]} ${supply.id === "candles" ? "candles" : chargeName(mine[supply.id])}.`,
              openMineShop,
              true,
            );
          }
        };
        jCard({
          tag: "Supply Store",
          iconSrc: supply.ico,
          title: supply.name,
          lead: `${supply.desc}.`,
          close: true,
          rows: [
            ["Price", usd(cost)],
            ["Bank Balance", usd(state.money)],
          ],
          choices: [
            ["Buy 1", () => buyQty(1)],
            ["Buy 5", () => buyQty(5)],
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
    return notice("Too young", "You are too young to go exploring caves alone.", null, true);
  } else if (mineTripsLeft() <= 0) {
    return notice(
      "No more trips",
      "You have explored enough for this year. Try again next year.",
      null,
      true,
    );
  } else if (mine.caves.length >= 6) {
    return notice(
      "Map is full",
      "Your map already has six caves marked. Forget one before you search for another.",
      null,
      true,
    );
  } else {
    jCard({
      tag: "Prospecting",
      iconSrc: "mining/rope.png",
      title: "Search for a Cave",
      lead: "Where will you go looking? Faraway diggings are days away and need a riding horse.",
      close: true,
      choices: regionsOpen().map((region) => [
        `${region.name}${region.far ? " (far)" : ""}`,
        () => {
          if (region.far && !hasHorse("ride")) {
            return notice(
              "Too far to walk",
              `${region.name} is days away. You need a riding horse to get there.`,
              null,
              true,
            );
          }
          const fee = region.far ? 2 : 0.25;
          if (state.money < eraCash(fee)) {
            return notice("Not enough money", `You need ${usd(eraCash(fee))} for provisions.`, null, true);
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
              "Prospecting",
              "mining/rope.png",
              pickR([
                `I spent days searching the ${region.name} and found nothing but snakes and scrub.`,
                `I searched the ${region.name}, but every cave I found had already been worked out.`,
                `I got caught in a storm in the ${region.name} and came home with nothing.`,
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
            tag: "Prospecting",
            iconSrc: cave.img,
            title: cave.name,
            close: true,
            lead: `${mineScene(cave)}You found ${/^[AEIOU]/.test(CAVE_KIND[cave.kind]) ? "an" : "a"} ${CAVE_KIND[cave.kind].toLowerCase()} in the ${region.name}. ${chance(0.75) ? `You spot traces of ${signs[0]} near the entrance.` : "You can't make out any mineral signs from the entrance."}`,
            rows: [
              ["Type", CAVE_KIND[cave.kind]],
              ["Depth", cave.kind === "placer" ? "Creek bed" : `${cave.depth} levels`],
              ["Region", region.name],
              ["Known for", signs.join(", ") || "stone"],
            ],
            choices: [
              [
                "Mark it on my map",
                () => {
                  mine.caves.push(cave);
                  say(`I found ${cave.name} in the ${region.name} and marked it on my map.`);
                  notice(
                    "Marked",
                    `${cave.name} is on your map. Go down whenever you're ready.`,
                    openMining,
                    true,
                  );
                },
              ],
              [
                "Leave it",
                () => {
                  say(`I found a cave in the ${region.name} but decided it wasn't worth my time.`);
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
    choices.push([cave.kind === "placer" ? "Work the creek" : "Go down", () => descend(cave)]);
  }
  if (!cave.claim && cave.left > 0) {
    choices.push([
      `Stake a claim (${usd(claimCost(cave))})`,
      () => {
        const cost = claimCost(cave);
        if (state.age < 18) {
          return notice("Too young", "You must be 18 to file a mining claim.", null, true);
        } else if (state.money < cost) {
          return notice("Not enough money", `Filing and buying the claim costs ${usd(cost)}.`, null, true);
        } else {
          state.money = cents(state.money - cost);
          cave.claim = true;
          renderStats();
          state.respect = clamp((state.respect ?? 40) + 2);
          say(`I staked a mining claim on ${cave.name}.`);
          notice(
            "Claim filed",
            `${cave.name} is now your claim. You can hire miners to work it for you, and it passes to your heirs.`,
            openMining,
            true,
          );
          return;
        }
      },
    ]);
  }
  if (cave.claim) {
    choices.push(["Manage my claim", () => claimCard(cave)]);
  }
  choices.push([
    "Forget this cave",
    () =>
      iosConfirm(
        "Forget Cave",
        `Remove ${cave.name} from your map?${cave.claim ? " You will give up your claim." : ""}`,
        () => {
          mine.caves.splice(index, 1);
          openMining();
        },
      ),
    "gray",
  ]);
  jCard({
    tag: cave.claim ? "Your Claim" : "Your Map",
    iconSrc: cave.img,
    title: cave.name,
    close: true,
    lead: mineScene(cave),
    rows: [
      ["Type", CAVE_KIND[cave.kind]],
      ["Region", region.name],
      ["Depth", cave.kind === "placer" ? "Creek bed" : `${cave.depth} levels`],
      ["Known for", caveSigns(cave).join(", ")],
      [
        "Worked",
        cave.left <= 0
          ? "Worked out"
          : cave.left > 75
            ? "Untouched"
            : cave.left > 40
              ? "Partly worked"
              : "Nearly worked out",
      ],
      ...(cave.claim ? [["Miners", `${cave.workers}`]] : []),
    ],
    choices: choices,
  });
}
function claimCard(cave) {
  const payout = cents(claimCost(cave) * (1 + cave.rich) * (0.8 + Math.random() * 0.8));
  jCard({
    tag: "Your Claim",
    iconSrc: "mining/cart-gold.png",
    title: cave.name,
    close: true,
    lead: `You own the claim on ${cave.name}. Hired miners dig all year and add their ore to your Assets. Each miner costs ${usd(workerWage())} a year.`,
    rows: [
      ["Miners", `${cave.workers}`],
      ["Yearly Wages", usd(cents(workerWage() * cave.workers))],
      ["Bank Balance", usd(state.money)],
      ["Buyer Offer", usd(payout)],
    ],
    choices: [
      ...(cave.workers < 8 && cave.left > 0
        ? [
            [
              "Hire a miner",
              () => {
                if (state.money < workerWage()) {
                  return notice(
                    "Not enough money",
                    `You need ${usd(workerWage())} to pay a miner's first year.`,
                    null,
                    true,
                  );
                }
                cave.workers++;
                say(`I hired a miner to work my claim on ${cave.name}.`);
                claimCard(cave);
              },
            ],
          ]
        : []),
      ...(cave.workers
        ? [
            [
              "Let a miner go",
              () => {
                cave.workers--;
                say(`I let a miner go from ${cave.name}.`);
                claimCard(cave);
              },
            ],
          ]
        : []),
      [
        `Sell the claim (${usd(payout)})`,
        () =>
          iosConfirm("Sell Claim", `Sell ${cave.name} for ${usd(payout)}?`, () => {
            const mine = mineSt();
            mine.caves.splice(mine.caves.indexOf(cave), 1);
            state.money = cents(state.money + payout);
            renderStats();
            say(`I sold my claim on ${cave.name} for ${usd(payout)}.`);
            notice("Claim sold", `You sold ${cave.name} for ${usd(payout)}.`, openMining, true);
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
    return notice("Too young", "You are too young to go into a mine.", null, true);
  }
  if (mineTripsLeft() <= 0) {
    return notice(
      "No more trips",
      "You have been down enough times this year. Try again next year.",
      null,
      true,
    );
  }
  if (region.far && !hasHorse("ride")) {
    return notice(
      "Too far to walk",
      `${region.name} is days away. You need a riding horse to get there.`,
      null,
      true,
    );
  }
  if (placer && !hasMTool("shovel")) {
    return notice(
      "No shovel",
      "You need a shovel and gold pan to work creek gravel. Buy them at the supply store.",
      null,
      true,
    );
  }
  if (!placer && !pick) {
    return notice("No pickaxe", "You need a pickaxe to mine. Buy one at the supply store.", null, true);
  }
  if (!placer && !light) {
    return notice("Too dark", "It is pitch black down there. Buy candles or a lantern first.", null, true);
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
      : "Nothing yet";
  const mishap = (extra, title = cave.name) => {
    evWrap.classList.remove("open");
    (state.ore ||= []).push(...run.haul);
    mine.skill = Math.min(100, mine.skill + 2 + run.lvl);
    if (!placer) {
      mine.dust = (mine.dust || 0) + run.lvl;
    }
    const summary = run.haul.length
      ? `I came out of ${cave.name} with ${haulLine()}.`
      : `I came out of ${cave.name} empty-handed.`;
    say(summary);
    renderStats();
    notice(
      title,
      `${extra ? extra + "<br><br>" : ""}${run.haul.length ? `You carried out ${haulLine()}. It's in your Assets.` : "You came out with nothing to show for it."}`,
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
      return mishap(`Your ${swingPick.name.toLowerCase()} snapped in two!`);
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
          return warn("Standing in the icy creek all day leaves you shivering and numb.");
        }
        if (kind === "lost") {
          run.swings++;
          return warn(
            "Your light gutters and you lose your way in the twisting passages. It takes ages to find the way back.",
          );
        }
        if (kind === "fall") {
          if (harm(6, 22, "a fall in a cave")) {
            return;
          }
          if (state.stats.Health < 25) {
            return mishap(
              "You slipped on wet rock and fell into a crevice. You barely dragged yourself out.",
            );
          } else {
            return warn("You slipped on wet rock and fell hard. You pick yourself up, bruised.");
          }
        }
        if (kind === "rock" || kind === "roof") {
          crimeSnd("MineExplosion");
          if (harm(8, 28, coal ? "a roof fall in a coal mine" : "falling rock in a mine")) {
            return;
          }
          if (state.stats.Health < 25) {
            return mishap(
              (coal ? "Part of the roof" : "A slab of rock") +
                " came down on you. You crawled out badly hurt.",
            );
          } else {
            return warn(
              (coal ? "A chunk of the roof" : "A slab of loose rock") +
                " crashes down and clips your shoulder. You're hurt, but you can keep going.",
            );
          }
        }
        if (kind === "badair") {
          if (harm(4, 14, "choking on bad air in a mine")) {
            return;
          }
          return mishap(
            "The air turned foul and your light dimmed. Dizzy and gasping, you scrambled out before it was too late.",
          );
        }
        if (kind === "firedamp") {
          crimeSnd("MineExplosion");
          if (harm(35, 80, "a firedamp explosion in a coal mine")) {
            return;
          }
          run.haul = [];
          return mishap(
            `Firedamp gas met your ${light === "candle" ? "candle flame" : "lamp"} and the tunnel exploded! You were burned and thrown into the dark.`,
            "Explosion!",
          );
        }
        if (kind === "misfire") {
          crimeSnd("MineExplosion");
          if (harm(15, 45, "a blasting accident in a mine")) {
            return;
          }
          return mishap(
            "Your charge went off early while you were still too close. The blast threw you against the wall.",
            "Misfire!",
          );
        }
        if (kind === "flood") {
          evWrap.classList.remove("open");
          return setTimeout(
            () =>
              jCard({
                tag: "Mining",
                iconSrc: "mining/bucket.png",
                title: "Flooding!",
                lead: `You hit a pocket of water and it's pouring into the ${placer ? "diggings" : "tunnel"} fast!`,
                choices: [
                  [
                    "Drop everything and run",
                    () => {
                      run.haul = [];
                      mishap("You dropped your haul and ran. The water filled the level behind you.");
                    },
                  ],
                  [
                    "Grab your haul and run",
                    () => {
                      if (chance(0.55)) {
                        return mishap("You grabbed your haul and splashed out just ahead of the water.");
                      }
                      run.haul = [];
                      if (run.lvl >= 3 && chance(0.25)) {
                        return endRun("drowning in a flooded mine");
                      }
                      if (!harm(10, 30, "drowning in a flooded mine")) {
                        mishap(
                          "The water knocked you off your feet and swept your haul away. You barely made it out.",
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
                tag: "Mining",
                iconSrc: cave.img,
                title: "Cave-In!",
                lead: "With a roar, the tunnel behind you collapses. You are trapped in the dark.",
                choices: [
                  [
                    "Dig your way out",
                    () => {
                      const bestGear = bestPick();
                      if (bestGear) {
                        bestGear.p.dur = Math.max(0, bestGear.p.dur - 4);
                      }
                      if (chance(0.6)) {
                        return mishap(
                          "You dug through the rubble for hours and finally broke through.",
                          "Dug out",
                        );
                      }
                      if (!harm(20, 45, "being trapped in a cave-in")) {
                        mishap(
                          "More rock came down while you dug, but you squeezed through a gap at last.",
                          "Dug out",
                        );
                      }
                    },
                  ],
                  [
                    "Wait for rescue",
                    () => {
                      if (chance(cave.claim && cave.workers ? 0.85 : 0.5)) {
                        return mishap(
                          cave.claim && cave.workers
                            ? "Your miners dug through to you by morning."
                            : "Other miners heard you shouting and dug you out.",
                          "Rescued",
                        );
                      }
                      if (!harm(25, 55, "being trapped in a cave-in")) {
                        mishap(
                          "Nobody came for two days. You finally clawed your way out, starving and weak.",
                          "Survived",
                        );
                      }
                    },
                  ],
                  [
                    "Pray",
                    () => {
                      if (chance(0.4)) {
                        return mishap(
                          "You prayed in the dark, and a draft of air led you to a crack you could squeeze through.",
                          "A way out",
                        );
                      }
                      if (!harm(25, 60, "being trapped in a cave-in")) {
                        mishap("You prayed for hours before you found a way out, half-dead.", "Survived");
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
      return warn("This place is worked out. There is nothing left worth digging.");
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
            ? ["Your pan comes up with nothing but sand.", "Nothing but mud and pebbles in this gravel."]
            : [
                "You chip away at the wall, but find nothing but worthless rock.",
                "Hours of digging, and nothing but stone.",
                "The rock here is barren.",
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
          "You break loose a big chunk of rock, but it's just plain stone.",
          "You follow what looked like a vein, but it's only stained rock.",
        ]),
      );
    }
    if (
      placer &&
      !["placer", "quartz", "amethyst", "emerald", "ruby", "sapphire", "diamond", "turquoise"].includes(
        mineral,
      )
    ) {
      return warn("You sift the gravel, but there's nothing valuable in this stretch of creek.");
    }
    const ore = makeOre(mineral, run.lvl, cave.rich, blast ? 2.5 : 1);
    const lbs = oreLbs(ore);
    cave.left = Math.max(0, cave.left - rint(1, 4));
    let blastNote = "";
    if (run.lbs + lbs > carry) {
      const room = carry - run.lbs;
      if (room < 5 || MINERALS[mineral].cls === "placer") {
        return warn(
          `You found ${MINERALS[mineral].name.toLowerCase()}, but you can't carry any more. ${carry < 250 ? "A wheelbarrow or ore cart would help." : ""}`,
        );
      }
      ore.amt = Math.round(room);
      blastNote = ` You can only carry ${Math.round(room)} lb of it.`;
    }
    run.haul.push(ore);
    run.lbs += oreLbs(ore);
    const hard =
      ((MINERALS[mineral].cls === "metal" || MINERALS[mineral].cls === "placer") &&
        ore.g >= 3 &&
        /gold|placer|silver/.test(mineral)) ||
      (MINERALS[mineral].cls === "gem" && ore.g >= 3 && !/amethyst|turquoise/.test(mineral));
    const msg = `${blast ? "The blast rips open the wall! " : ""}You found ${oreAmt(ore)} of ${MINERALS[mineral].name.toLowerCase()}!${blastNote}`;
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
          tag: "Mining",
          iconSrc: oreIco(ore),
          title:
            mineral.cls === "gem"
              ? "Gem Strike!"
              : /gold|placer/.test(ore.m)
                ? "Gold Discovery!"
                : "Silver Strike!",
          lead: `${text} ${mineral.cls === "gem" ? "It sparkles even in the dim light." : "It glitters in your lamplight."} Word travels fast, and a local prospector offers to buy ${cave.claim ? "your claim" : "the location of the cave"}. What will you do?`,
          rows: [["Offer", usd(payout)]],
          choices: [
            [
              cave.claim ? "Sell your claim" : "Sell the location",
              () => {
                const at = mine.caves.indexOf(cave);
                if (at >= 0) {
                  mine.caves.splice(at, 1);
                }
                state.money = cents(state.money + payout);
                say(`I sold ${cave.name} to a prospector for ${usd(payout)} after a rich strike.`);
                mishap(`You sold ${cave.name} for ${usd(payout)}.`, "Sold");
              },
            ],
            ["Continue mining", () => warn("You wave the prospector off and keep digging.")],
            [
              `Hire an assayer (${usd(eraCash(2))})`,
              () => {
                if (state.money < eraCash(2)) {
                  return warn("You can't afford an assayer right now.");
                }
                state.money = cents(state.money - eraCash(2));
                run.haul.forEach((found) => {
                  if (found.assayed === false) {
                    found.assayed = true;
                  }
                });
                renderStats();
                warn(
                  "The assayer tested your haul on the spot. " +
                    (MINERALS[ore.m].cls === "metal"
                      ? `Your ${MINERALS[ore.m].name.toLowerCase()} is ${ORE_GRADE[ore.g].toLowerCase()} ore.`
                      : "He whistles at the quality."),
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
    const choices = done ? [] : [[placer ? "Pan the gravel" : "Swing your pickaxe", () => swing(false)]];
    if (!done && !placer && mine.charges > 0 && hasMTool("drill")) {
      choices.push([`Blast it (${mine.charges} left)`, () => swing(true)]);
    }
    if (!done && run.lvl < levelCap) {
      choices.push([
        placer ? "Dig into the bank" : `Go down to level ${run.lvl + 1}`,
        () => {
          run.lvl++;
          warn(
            placer
              ? "You dig into the bank where the old gravel lies deeper."
              : pickR([
                  "You climb down a rickety ladder into the next level.",
                  "You squeeze down a narrow passage into the dark below.",
                  "The air grows warmer and damper as you climb down.",
                ]),
          );
        },
      ]);
    }
    choices.push(["Climb back out", () => mishap(done ? "You were too exhausted to keep going." : "")]);
    const caption =
      (prefix ? prefix + " " : "") +
      (done
        ? "You're exhausted and can't swing another blow."
        : run.lvl === levelCap && levelCap < cave.depth
          ? "The shaft goes deeper, but you need a rope to climb down."
          : "");
    jCard({
      tag: placer ? "Creek Diggings" : `Level ${run.lvl} of ${cave.depth}`,
      iconSrc: cave.img,
      title: cave.name,
      lead:
        mineScene(cave) +
        (caption ||
          (placer
            ? "Cold water rushes over the gravel bed."
            : pickR([
                "Your light flickers on the damp stone walls.",
                "Water drips somewhere in the dark.",
                "The timbers creak above your head.",
              ]))),
      rows: [
        ["Haul", haulLine()],
        ["Carrying", `${Math.round(run.lbs)} of ${carry} lb`],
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
      ? `You wade into the creek at ${cave.name} with your pan.`
      : `You ${light === "candle" ? "light a candle" : "light your lamp"} and climb down into ${cave.name}.`,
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
    (ids.length || claims.length ? '<div class="sec">Mining</div>' : "") +
    claims
      .map(
        (cave) =>
          `<div class="row" data-claim="${mine.caves.indexOf(cave)}"><img src="${cave.img}" alt=""><div class="t"><b>${cave.name} <em>(claim)</em></b><span>${regionOf(cave.reg).name} · ${cave.workers} miner${cave.workers === 1 ? "" : "s"}</span></div>${DOTS}</div>`,
      )
      .join("") +
    [...new Set(ids)]
      .map(
        (gear) =>
          `<div class="row"><img src="${gear.ico}" alt=""><div class="t"><b>${gear.name}</b><span>${gear.desc}</span></div></div>`,
      )
      .join("") +
    (ores.length
      ? `<div class="sec">Ore &amp; Minerals · about ${usd(total)}</div>${ores.map((ore, index) => `<div class="row" data-ore="${index}"><img src="${oreIco(ore)}" alt=""><div class="t"><b>${oreName(ore)} <em>(${oreAmt(ore)})</em></b><span>${oreQual(ore)} · ${MINERALS[ore.m].cls !== "metal" || ore.bar || ore.assayed ? "worth about" : "worth roughly"} ${usd(oreWorth(ore))}${oreAge(ore) >= 10 ? " · old family stock" : ""}</span></div>${DOTS}</div>`).join("")}`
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
      `Have it assayed (${usd(fee)})`,
      () => {
        if (state.money < fee) {
          return notice("Not enough money", `The assayer charges ${usd(fee)}.`, null, true);
        }
        state.money = cents(state.money - fee);
        ore.assayed = true;
        say(`I had my ${mineral.name.toLowerCase()} assayed. It's ${ORE_GRADE[ore.g].toLowerCase()} ore.`);
        notice(
          "Assay Office",
          `The assayer crushed a sample and tested it. Your ${mineral.name.toLowerCase()} is <b>${ORE_GRADE[ore.g].toLowerCase()}</b> ore, worth about ${usd(oreWorth(ore))} as it is.`,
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
      `${mineral.cls === "placer" ? "Melt it into a bar" : "Send it to the smelter"} (${usd(cost)})`,
      () => {
        if (state.money < cost) {
          return notice("Not enough money", `That costs ${usd(cost)}.`, null, true);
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
          `I had ${amount} of ${mineral.name.toLowerCase()} refined into ${oreAmt(ore)} of ${mineral.unit === "ton" ? "pig iron" : mineral.barName.toLowerCase().replace(/ (bar|ingot|pig|slab)$/, "")}.`,
        );
        notice(
          mineral.cls === "placer" ? "Assay Office" : "Smelter",
          `Your ${amount} of ${mineral.name.toLowerCase()} came out as <b>${oreAmt(ore)}</b> of refined metal.`,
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
      `Have it cut (${usd(price)})`,
      () => {
        if (state.money < price) {
          return notice("Not enough money", `The gem cutter charges ${usd(price)}.`, null, true);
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
            ? `My ${mineral.name.toLowerCase()} cracked while it was being cut.`
            : `I had my ${mineral.name.toLowerCase().replace(/^rough /, "")} cut and polished.`,
        );
        notice(
          "Gem Cutter",
          lucky
            ? `The stone cracked on the wheel! The cutter saved ${oreAmt(ore)} of it.`
            : `The cutter polished it into a ${oreAmt(ore)} ${GEM_GRADE[ore.g].toLowerCase()} gem.`,
          () => oreCard(index),
          true,
        );
        renderStats();
      },
    ]);
  }
  offers.forEach(([name, amount]) =>
    choices.push([
      `Sell to the ${name.replace(/^the /i, "").replace(/^U\.S\./, "U.S.")} (${usd(amount)})`,
      () => {
        state.ore.splice(index, 1);
        state.money = cents(state.money + amount);
        say(`I sold ${oreAmt(ore)} of ${oreName(ore).toLowerCase()} to the ${name} for ${usd(amount)}.`);
        play("coins");
        back();
      },
    ]),
  );
  choices.push([
    "Throw it away",
    () => {
      state.ore.splice(index, 1);
      say(`I threw away ${oreAmt(ore)} of ${oreName(ore).toLowerCase()}.`);
      back();
    },
    "gray",
  ]);
  const age = oreAge(ore);
  jCard({
    tag: "Ore & Minerals",
    iconSrc: oreIco(ore),
    title: oreName(ore),
    close: true,
    lead:
      age >= 10
        ? `This has been in the family since ${ore.at}. Old, well-documented stock fetches more every year it's kept.`
        : "Keep it and it gains value every year, and it passes to your children when you die.",
    rows: [
      ["Amount", oreAmt(ore)],
      ["Quality", oreQual(ore)],
      ["Found", `${ore.at}${ore.from ? `, ${ore.from}` : ""}`],
      ["Estimated Value", usd(oreWorth(ore))],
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
    return notice("Shift over", "You have already worked every extra shift you can this year.", null, true);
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
    notice("Company Mine", text, null, true);
  };
  jCard({
    tag: job.emp,
    iconSrc: coal ? "mining/cart-coal.png" : "mining/cart-gold.png",
    title: "Company Mine",
    close: true,
    lead: `The shift whistle blows at ${job.emp} in the ${region.name}. How will you spend your shift?`,
    choices: [
      [
        "Work a hard shift",
        () => {
          play("rockBreak");
          raisePerf(rint(4, 8));
          if (chance(0.06)) {
            crimeSnd("MineExplosion");
            hurt();
            return workShift(
              "A timber gave way during my shift and rock fell on me. The foreman sent me home hurt.",
              {
                Health: -rint(10, 25),
              },
            );
          }
          workShift("I worked a hard shift in the company mine. The foreman noticed.", {
            Health: -2,
            Respect: 1,
          });
        },
      ],
      [
        "Look for a new vein",
        () => {
          play("rockBreak");
          if (chance(0.3 + mine.skill * 0.003)) {
            const cash = eraCash(rint(5, 20));
            raisePerf(10);
            mine.skill = Math.min(100, mine.skill + 3);
            return workShift(
              `I found a new ${coal ? "seam" : "vein"} for the company! The owners paid me a ${usd(cash)} bonus.`,
              {
                cash: cash,
                Happiness: 6,
                Respect: 3,
              },
            );
          }
          raisePerf(-2);
          workShift(`I spent my shift searching for a new ${coal ? "seam" : "vein"} and found nothing.`, {
            Happiness: -2,
          });
        },
      ],
      [
        "Pocket some high-grade ore",
        () => {
          play("rockBreak");
          if (chance(0.25)) {
            mine.shift.n = 3;
            say(`I was caught stealing ore from ${job.emp} and fired on the spot.`);
            state.job = null;
            renderStats();
            state.respect = clamp((state.respect ?? 40) - 6);
            return notice(
              "Caught!",
              `The shift boss searched your lunch pail and found the ore. You're fired from ${job.emp}.`,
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
            `I smuggled ${oreAmt(ore)} of ${MINERALS[kind].name.toLowerCase()} out of the company mine in my lunch pail.`,
            {
              Happiness: 3,
              Respect: -1,
            },
          );
        },
      ],
      [
        "Take it easy",
        () => {
          raisePerf(-5);
          workShift("I took it easy during my shift in the mine.", {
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
        say(`I couldn't pay the miners on ${cave.name}, so they all quit.`);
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
        say(`My claim on ${cave.name} is worked out.`);
        cave.workers = 0;
      } else {
        say(
          worked
            ? `My miners worked ${cave.name} all year and brought up ore for me to sell.`
            : `My miners on ${cave.name} found nothing worth keeping this year.`,
        );
      }
      if (chance(cave.workers * 0.06)) {
        say(`One of my miners was hurt in an accident on ${cave.name}.`);
        state.respect = clamp((state.respect ?? 40) - 1);
      }
    });
  if ((mine.dust || 0) > 25 && chance(Math.min(0.5, mine.dust / 150))) {
    state.stats.Health = clamp(state.stats.Health - rint(3, 8));
    if (!mine.cough) {
      mine.cough = true;
      say("I've developed a miner's cough from years of breathing rock dust.");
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
    name: "Small Farm",
    acres: [15, 30],
    perAcre: 14,
    sprite: 13,
  },
  {
    k: "family",
    name: "Family Farm",
    acres: [60, 100],
    perAcre: 16,
    sprite: 8,
  },
  {
    k: "large",
    name: "Large Farm",
    acres: [140, 200],
    perAcre: 17,
    sprite: 5,
  },
  {
    k: "estate",
    name: "Country Estate",
    acres: [400, 700],
    perAcre: 20,
    sprite: 3,
  },
];
const CROPS = () => [
  {
    id: "wheat",
    name: "Wheat",
    ico: "jobev/wheat.png",
    unit: "bushels",
    yld: 13,
    price: 1.1,
    seed: 1.65,
    labor: 1,
  },
  {
    id: "corn",
    name: "Corn",
    ico: "jobev/corn.png",
    unit: "bushels",
    yld: 28,
    price: 0.5,
    seed: 0.25,
    labor: 1.2,
  },
  {
    id: "oats",
    name: "Oats",
    ico: "jobev/seedling.png",
    unit: "bushels",
    yld: 28,
    price: 0.35,
    seed: 0.9,
    labor: 1,
  },
  {
    id: "potatoes",
    name: "Potatoes",
    ico: "jobev/potato.png",
    unit: "bushels",
    yld: 90,
    price: 0.45,
    seed: 4.5,
    labor: 3.5,
  },
  {
    id: "hay",
    name: "Hay",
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
          name: "Cotton",
          ico: "emoji/1f9f6.png",
          unit: "lb",
          yld: 170,
          price: 0.11,
          seed: 0.3,
          labor: 2.2,
        },
        {
          id: "tobacco",
          name: "Tobacco",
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
          name: "Barley",
          ico: "jobev/wheat.png",
          unit: "bushels",
          yld: 26,
          price: 0.7,
          seed: 1.4,
          labor: 1,
        },
        {
          id: "turnips",
          name: "Turnips",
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
    name: "Milk Cow",
    ico: "jobev/cow.png",
    price: 25,
    feed: 5,
    makes: "milk and butter",
    val: 18,
    breed: 0.25,
    litter: [1, 1],
    labor: 0.8,
  },
  {
    id: "pig",
    name: "Hog",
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
    name: "Chicken",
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
    name: "Sheep",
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
    name: "Barn",
    ico: "houses1800/house17.png",
    price: 150,
    desc: "Keeps animals alive through hard winters and stores more of the harvest",
  },
  {
    id: "well",
    name: "Well",
    ico: "emoji/1f6b0.png",
    price: 40,
    desc: "Water for the fields. Droughts hurt far less",
  },
  {
    id: "fence",
    name: "Fence",
    ico: "emoji/1fa93.png",
    price: 60,
    desc: "Keeps wolves and foxes away from your chickens and sheep",
  },
];
// Weather for a harvest year: [weight, kind, description, yield multiplier]. One row is picked by weight.
const FARM_WEATHER = [
  [30, "good", "A fine growing year with sun and rain at the right times.", 1.25],
  [40, "fair", "An ordinary year for the crops.", 1],
  [12, "dry", "A dry summer stunted the crops.", 0.75],
  [6, "drought", "A terrible drought scorched the fields.", 0.4],
  [6, "hail", "A hailstorm flattened part of the crop.", 0.6],
  [4, "locusts", "A plague of grasshoppers ate through the fields.", 0.3],
  [2, "flood", "Floods drowned the low fields.", 0.5],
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
    ? "Light work"
    : need <= 1.3
      ? "Normal work"
      : need <= 3.5
        ? "Heavy work"
        : "Back-breaking work";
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
                  addr: `${rint(1, 9)} miles out on ${pickR(OLD_RURAL)}`,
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
  sList.innerHTML = `<div class="row"><img src="${farm.sprite}" alt=""><div class="t"><b>${farm.name} <em>(${farm.acres} acres)</em></b><div class="rel">Soil <i><u style="width:${farm.soil}%;background:${barCol(farm.soil)}"></u></i></div></div></div>${farm.last ? `<div class="row" data-f="report"><img src="jobev/${farm.last.wx === "good" || farm.last.wx === "fair" ? "sun" : farm.last.wx === "locusts" ? "grasshopper" : "cloud-rain"}.png" alt=""><div class="t"><b>Last Harvest · ${farm.last.year}</b><span>${farm.last.net >= 0 ? `Cleared ${usd(farm.last.net)}` : `Lost ${usd(-farm.last.net)}`} after costs</span></div>${CHEV}</div>` : ""}<div class="sec">Fields · ${planted} of ${farm.acres} acres planted · work ${need} of ${cap}</div>${
    !planted && farm.lastPlan && Object.keys(farm.lastPlan).length
      ? `<div class="row" data-f="replant"><img src="jobev/seedling.png" alt=""><div class="t"><b>Replant Last Year's Fields</b><span>Buy ${usd(replantCost(farm))} of seed and plant ${Object.entries(
          farm.lastPlan,
        )
          .map(
            ([id, crop]) =>
              `${crop} acres of ${
                CROPS()
                  .find((item) => item.id === id)
                  ?.name.toLowerCase() || id
              }`,
          )
          .join(", ")}</span></div>${DOTS}</div>`
      : ""
  }${planted ? "" : '<div class="row dis"><img src="freelife/apple/1f331.png" alt=""><div class="t"><b>Your fields are bare</b><span>Buy seed and plant before the harvest, or nothing will grow this year</span></div></div>'}${cropRows.map((crop) => `<div class="row" data-crop="${crop.id}"><img src="${crop.ico}" alt=""><div class="t"><b>${crop.name}${farm.plan[crop.id] ? ` <em>(${farm.plan[crop.id]} acres planted)</em>` : ""}</b><span>${laborWord(crop.labor)} · seed ${usd(farmCash(crop.seed))} an acre · sells for ${usd(farmCash(crop.price))} a ${crop.unit === "lb" ? "lb" : crop.unit.replace(/s$/, "")}</span></div>${DOTS}</div>`).join("")}${need > cap ? `<div class="row dis"><img src="emoji/26a0-fe0f.png" alt=""><div class="t"><b>Not enough hands</b><span>Only ${Math.round((cap / need) * 100)}% of the work will get done. Hire hands${hasHorse("work") || farm.animals.ox ? "" : " or buy a workhorse or ox to pull the plow"}</span></div></div>` : ""}<div class="sec">Livestock</div>${ANIMALS.map((animal) => `<div class="row" data-ani="${animal.id}"><img src="${animal.ico}" alt=""><div class="t"><b>${animal.name}${farm.animals[animal.id] ? ` <em>(×${farm.animals[animal.id]})</em>` : ""}</b><span>${usd(farmCash(animal.price))} each · ${animal.id === "ox" ? "pulls the plow" : animal.id === "pig" ? "raised for pork" : `gives ${animal.makes}`}</span></div>${DOTS}</div>`).join("")}<div class="sec">Workers &amp; Buildings</div><div class="row" data-f="hands"><img src="emoji/1f9fa.png" alt=""><div class="t"><b>Hired Hands <em>(×${farm.hands || 0})</em></b><span>${usd(eraCash(150))} a year each · each works 30 acres</span></div>${DOTS}</div>${FARM_UPGRADES.map((hand) => `<div class="row${farm[hand.id] ? " dis" : ""}" data-up="${hand.id}"><img src="${hand.ico}" alt=""><div class="t"><b>${hand.name}${farm[hand.id] ? " <em>(built)</em>" : ""}</b><span>${farm[hand.id] ? hand.desc : `${usd(eraCash(hand.price))} · ${hand.desc}`}</span></div>${farm[hand.id] ? "" : DOTS}</div>`).join("")}<div class="sec">This Year</div><div class="row" data-f="work"><img src="jobev/seedling.png" alt=""><div class="t"><b>Work the Farm</b><span>${farm.worked === state.age ? "You already put in the work this year" : "Pitch in with the chores for a better harvest"}</span></div>${farm.worked === state.age ? "" : DOTS}</div><div class="row" data-f="sell"><img src="pets/ui-sell.png" alt=""><div class="t"><b>Sell the Farm</b><span>Worth about ${usd(farmValue(farm))}${farm.homestead && !farm.proved ? " · homestead not proved up yet" : ""}</span></div>${DOTS}</div>`;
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
            "Not enough money",
            `Building a ${upgrade.name.toLowerCase()} costs ${usd(cost)}.`,
            null,
            true,
          );
        }
        iosConfirm(upgrade.name, `Build a ${upgrade.name.toLowerCase()} for ${usd(cost)}?`, () => {
          state.money = cents(state.money - cost);
          farm[upgrade.id] = true;
          play("rockBreak");
          renderStats();
          say(`I built a ${upgrade.name.toLowerCase()} on my farm.`);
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
          return notice("Not enough money", `The seed costs ${usd(cost)}.`, null, true);
        }
        state.money = cents(state.money - cost);
        farm.plan = {
          ...farm.lastPlan,
        };
        renderStats();
        play("coins");
        say(`I bought ${usd(cost)} of seed and replanted my fields.`);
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
  sTitle.textContent = "BUY A FARM";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openActivities;
  const listings = farmListings();
  sList.innerHTML = `${homesteadOpen() ? `<div class="sec">Homestead Act</div><div class="row" data-home="1"><img src="houses1800/house13.png" alt=""><div class="t"><b>Claim a Homestead <em>(160 acres)</em></b><span>${usd(eraCash(18))} filing fee · free land out west if you live on it and farm it for 5 years</span></div>${DOTS}</div>` : ""}<div class="sec">Farms for Sale in ${farmYear()}</div>${listings.map((listing, index) => `<div class="row" data-farm="${index}"><img src="${listing.sprite}" alt=""><div class="t"><b>${listing.name} <em>(${listing.acres} acres)</em></b><span>${usd(landPrice(listing.acres, listing.perAcre, listing.soil))} · ${listing.soil >= 75 ? "rich" : listing.soil >= 50 ? "decent" : "poor"} soil · ${listing.addr}</span></div>${DOTS}</div>`).join("")}`;
  sList.scrollTop = 0;
  const buyFarm = (farm, price, homestead) => {
    if (state.age < 18) {
      return notice("Too young", "You must be 18 to own a farm.", null, true);
    }
    if (state.money < price) {
      return notice("Not enough money", `That costs ${usd(price)}.`, null, true);
    }
    state.money = cents(state.money - price);
    state.farm = {
      name: homestead ? `${SURNAME} Homestead` : `${SURNAME} ${farm.kind === "estate" ? "Estate" : "Farm"}`,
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
        ? "I filed a homestead claim on 160 acres of land."
        : `I bought a ${farm.acres}-acre ${farm.name.toLowerCase()} for ${usd(price)}.`,
    );
    notice(
      homestead ? "Homestead claimed" : "You own a farm!",
      `${state.farm.name} is yours. Plant your fields and buy some livestock.${homestead ? " Live on it and farm it for 5 years to prove up and own it outright." : ""}`,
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
        tag: "Homestead Act",
        iconSrc: "houses1800/house13.png",
        title: "Claim a Homestead",
        close: true,
        lead: "The government will give you 160 acres of untamed land for a small filing fee. You must build a home, live on it and farm it for 5 years before it is truly yours.",
        rows: [
          ["Filing Fee", usd(eraCash(18))],
          ["Land", "160 acres"],
          ["Soil", "Unknown, often poor"],
        ],
        choices: [
          [
            "File the claim",
            () =>
              buyFarm(
                {
                  kind: "family",
                  acres: 160,
                  soil: rint(25, 70),
                  perAcre: 10,
                  sprite: "houses1800/house13.png",
                  name: "Homestead",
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
          tag: "Land Agent",
          iconSrc: farm.sprite,
          title: farm.name,
          close: true,
          lead: `${farm.acres} acres with a farmhouse, ${farm.addr}.`,
          rows: [
            ["Price", usd(price)],
            ["Acres", farm.acres],
            ["Soil", farm.soil >= 75 ? "Rich" : farm.soil >= 50 ? "Decent" : "Poor"],
            ["Bank Balance", usd(state.money)],
          ],
          choices: [["Buy the farm", () => buyFarm(farm, price, false)]],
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
    lead: `Buy seed and plant ${crop.name.toLowerCase()}. It grows through the summer and is harvested and sold when you age up. Next year you'll need to buy seed again.`,
    rows: [
      ["Planted Now", `${planted} acres`],
      ["Free Acres", `${free}`],
      ["Seed", `${usd(seedCost)} an acre`],
      ["Labor", laborWord(crop.labor)],
      ["Yield", `about ${crop.yld} ${crop.unit} an acre`],
      [
        "Sells For",
        `${usd(farmCash(crop.price))} a ${crop.unit === "lb" ? "lb" : crop.unit.replace(/s$/, "")}`,
      ],
    ],
    choices: [
      ...steps.map((acres) => [
        `Plant ${acres} more acres (${usd(cents(seedCost * acres))})`,
        () =>
          ((acreCount) => {
            const total = cents(seedCost * acreCount);
            if (state.money < total) {
              return notice(
                "Not enough money",
                `Seed for ${acreCount} acres of ${crop.name.toLowerCase()} costs ${usd(total)}.`,
                null,
                true,
              );
            }
            state.money = cents(state.money - total);
            farm.plan[id] = planted + acreCount;
            renderStats();
            play("coins");
            say(`I bought ${usd(total)} of ${crop.name.toLowerCase()} seed and planted ${acreCount} acres.`);
            openFarm();
          })(acres),
      ]),
      ...(planted
        ? [
            [
              "Plow it under",
              () => {
                delete farm.plan[id];
                say(`I plowed under my ${crop.name.toLowerCase()} field.`);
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
        "No room",
        `Your ${farm.acres} acres can't keep more than ${limit} ${animal.name.toLowerCase()}s.`,
        null,
        true,
      );
    }
    if (state.money < price * count) {
      return notice("Not enough money", `That costs ${usd(price * count)}.`, null, true);
    }
    state.money = cents(state.money - price * count);
    farm.animals[id] = have + count;
    renderStats();
    play("coins");
    say(
      `I bought ${count} ${count === 1 ? animal.name.toLowerCase() : `${animal.name.toLowerCase()}s`} for my farm.`,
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
      `I sold ${count} ${count === 1 ? animal.name.toLowerCase() : `${animal.name.toLowerCase()}s`} for ${usd(income)}.`,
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
        ? "An ox pulls the plow, so you can work twice the land without a workhorse."
        : animal.id === "pig"
          ? "Hogs breed fast and sell well at market once they are fattened."
          : `Each one gives you ${animal.makes} to sell every year.`,
    rows: [
      ["You Have", have],
      ["Price", usd(price)],
      ["Feed", `${usd(farmCash(animal.feed))} a year each`],
      ...(animal.val ? [["Earns", `about ${usd(farmCash(animal.val))} a year each`]] : []),
    ],
    choices: [
      ["Buy 1", () => buy(1)],
      ["Buy 5", () => buy(5)],
      ...(have ? [[`Sell 1 (${usd(cents(price * (id === "pig" ? 1.6 : 0.85)))})`, () => sell(1)]] : []),
      ...(have >= 5 ? [["Sell 5", () => sell(5)]] : []),
    ],
  });
}
function handsCard() {
  const farm = state.farm;
  const hireCost = eraCash(150);
  jCard({
    tag: farm.name,
    iconSrc: "emoji/1f9fa.png",
    title: "Hired Hands",
    close: true,
    lead: `Each hand works 30 acres and costs ${usd(hireCost)} a year, paid at harvest.`,
    rows: [
      ["Hands", farm.hands || 0],
      ["Work You Can Do", farmCap(farm)],
      ["Work Needed", farmNeed(farm)],
    ],
    choices: [
      [
        "Hire a hand",
        () => {
          if ((farm.hands || 0) >= Math.max(1, Math.ceil(farm.acres / 4))) {
            return notice("Enough hands", "You have more hands than your land needs.", null, true);
          }
          farm.hands = (farm.hands || 0) + 1;
          say("I hired a farm hand.");
          openFarm();
        },
      ],
      ...(farm.hands
        ? [
            [
              "Let a hand go",
              () => {
                farm.hands--;
                say("I let a farm hand go.");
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
    return notice("Done for the year", "You already put in the work this year.", null, true);
  }
  jCard({
    tag: farm.name,
    iconSrc: "jobev/seedling.png",
    title: "Work the Farm",
    close: true,
    lead: "There is always something to do on a farm. What will you work on?",
    choices: [
      [
        "Plow and plant from dawn to dusk",
        () => {
          farm.worked = state.age;
          farm.boost = 1.12;
          eraResult(farm.name, "jobev/seedling.png", [
            1,
            "I plowed and planted from dawn to dusk. The fields look promising.",
            {
              Health: -3,
              Happiness: 2,
            },
          ]);
        },
      ],
      [
        "Mend the fences and the barn",
        () => {
          farm.worked = state.age;
          farm.boost = 1.05;
          farm.soil = Math.min(100, farm.soil + 1);
          eraResult(farm.name, "jobev/seedling.png", [
            1,
            "I spent the week mending fences and patching the barn.",
            {
              Health: -1,
              Happiness: 3,
            },
          ]);
        },
      ],
      [
        "Spread manure on the fields",
        () => {
          farm.worked = state.age;
          farm.soil = Math.min(100, farm.soil + rint(3, 6));
          eraResult(farm.name, "jobev/seedling.png", [
            1,
            "I spread manure across the fields. It stank, but the soil will thank me.",
            {
              Happiness: -2,
              Looks: -1,
            },
          ]);
        },
      ],
      [
        "Tend the animals",
        () => {
          farm.worked = state.age;
          farm.tend = state.age;
          eraResult(farm.name, "jobev/cow.png", [
            1,
            "I fed, milked and brushed down the animals.",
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
      "Not yours yet",
      `You have to live on your homestead until ${farm.since + 5} to prove up before you can sell it.`,
      null,
      true,
    );
  }
  const price = cents(value * (0.85 + Math.random() * 0.3));
  iosConfirm(
    "Sell the Farm",
    `A buyer offers ${usd(price)} for ${farm.name}, its land, animals and buildings. Sell?`,
    () => {
      state.money = cents(state.money + price);
      state.farm = null;
      renderStats();
      play("coins");
      say(`I sold ${farm.name} for ${usd(price)}.`);
      notice("Farm sold", `You sold ${farm.name} for ${usd(price)}.`, openActivities, true);
    },
  );
}
function harvestCard(harvest) {
  if (harvest) {
    jCard({
      tag: `Harvest of ${harvest.year}`,
      iconSrc: "jobev/wheat.png",
      title: "Harvest Report",
      close: true,
      lead: harvest.wxText,
      rows: [
        ...harvest.lines,
        ...(harvest.costs ? [["Animal Feed", `−${usd(harvest.costs)}`]] : []),
        ...(harvest.wages ? [["Hands' Wages", `−${usd(harvest.wages)}`]] : []),
        [harvest.net >= 0 ? "Cleared" : "Lost", usd(Math.abs(harvest.net))],
      ],
      ok: () => {},
    });
  }
}
function farmRows() {
  const farm = state.farm;
  if (farm) {
    return `<div class="sec">Farm</div><div class="row" data-farmrow="1"><img src="${farm.sprite}" alt=""><div class="t"><b>${farm.name} <em>(${farm.acres} acres)</em></b><span>Worth about ${usd(farmValue(farm))}${farm.last ? ` · last harvest ${farm.last.net >= 0 ? "cleared" : "lost"} ${usd(Math.abs(farm.last.net))}` : ""}</span></div>${CHEV}</div>`;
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
    weather = [0, "blight", "The potato blight rotted the crop in the ground.", 0.8];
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
    lines.push([`${crop.name} (${sown} acres)`, `${units.toLocaleString()} ${crop.unit} · ${usd(sold)}`]);
  }
  if (ratio < 1) {
    lines.push(["Short-handed", `Only ${Math.round(ratio * 100)}% of the work got done`]);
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
        herdLines.push(`${lost} ${animal.name.toLowerCase()}${lost > 1 ? "s" : ""} died in the winter`);
      }
      if (!farm.fence && /chicken|sheep/.test(animal.id) && chance(0.2)) {
        const taken = Math.max(1, Math.round(count * (0.1 + Math.random() * 0.2)));
        count -= taken;
        herdLines.push(
          `${animal.id === "sheep" ? "Wolves" : "Foxes"} took ${taken} ${animal.name.toLowerCase()}${taken > 1 ? "s" : ""}`,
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
        feedLines.push(`${born} new ${animal.name.toLowerCase()}${born > 1 ? "s" : ""}`);
      }
      farm.animals[animal.id] = Math.max(0, count);
    }
  }
  if (feedLines.length) {
    lines.push(["Born", feedLines.join(", ")]);
  }
  if (herdLines.length) {
    lines.push(["Losses", herdLines.join("; ")]);
  }
  let wages = cents(eraCash(150) * (farm.hands || 0));
  if (wages && state.money + income - costs < wages) {
    lines.push(["Hands", "Your hands quit because you couldn't pay them"]);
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
    lines.push(["Homestead", "You proved up! The land is yours outright"]);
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
      `${weather[2]} My farm ${profit >= 0 ? `cleared ${usd(profit)}` : `lost ${usd(-profit)}`} this year.`,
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
      "General Store",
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
      "Sell flour, cloth, tools and sundries to the townsfolk",
    ],
    [
      "smithy",
      "Blacksmith Shop",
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
      "Shoe horses, mend wagons and forge tools",
    ],
    [
      "bakery",
      "Bakery",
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
      "Bake bread and pies for the whole town",
    ],
    [
      "tailor",
      "Tailor's Shop",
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
      "Cut and sew suits for gentlemen",
    ],
    [
      "dress",
      "Dressmaker's Shop",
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
      "Make gowns and dresses for the ladies of the town",
    ],
    [
      "saloon",
      "Saloon",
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
      "Pour whiskey and beer for thirsty customers",
    ],
    [
      "eating",
      "Eating House",
      "restaurant",
      1820,
      "",
      1500,
      4,
      "cooks and waiters",
      280,
      0.55,
      0.2,
      0.03,
      0,
      0.18,
      "Serve hot meals to travelers and workers",
    ],
    [
      "hotel",
      "Hotel",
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
      "Rent rooms to travelers, drummers and newcomers",
    ],
    [
      "photo",
      "Photography Studio",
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
      "Take portraits with the newest marvel of the age",
    ],
    [
      "jewel",
      "Jewelry Shop",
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
      "Sell rings, watches and necklaces to the wealthy",
    ],
    [
      "paper",
      "Newspaper",
      "newspaper",
      1800,
      "",
      3500,
      12,
      "printers and reporters",
      420,
      0.35,
      0.15,
      0.04,
      0.03,
      0.25,
      "Print the news and sell advertising",
    ],
    [
      "brewery",
      "Brewery",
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
      "Brew lager and ale for the saloons",
    ],
    [
      "still",
      "Distillery",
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
      "Distill whiskey by the barrel",
    ],
    [
      "tannery",
      "Tannery",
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
      "Turn hides into leather for boots and saddles",
    ],
    [
      "cigar",
      "Cigar Factory",
      "cigar",
      1820,
      "",
      5000,
      30,
      "cigar rollers",
      280,
      0.5,
      0.17,
      0.03,
      0.06,
      0.2,
      "Roll cigars by hand for the tobacco shops",
    ],
    [
      "tonic",
      "Patent Medicine Company",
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
      "Bottle a miracle tonic and sell it in every town",
    ],
    [
      "sawmill",
      "Sawmill",
      "sawmill",
      1800,
      "",
      7000,
      20,
      "mill hands",
      320,
      0.45,
      0.15,
      0.06,
      0.04,
      0.2,
      "Saw logs into lumber for the growing towns",
    ],
    [
      "logging",
      "Logging Camp",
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
      "Fell whole forests and float the logs downriver",
    ],
    [
      "textile",
      "Textile Mill",
      "textile",
      1814,
      "",
      60000,
      200,
      "mill hands",
      210,
      0.55,
      0.13,
      0.05,
      0.07,
      0.2,
      "Spin cotton and weave cloth on hundreds of looms",
    ],
    [
      "works",
      "Manufacturing Works",
      "factory",
      1820,
      "",
      30000,
      100,
      "factory hands",
      330,
      0.5,
      0.14,
      0.045,
      0.07,
      0.2,
      "Make plows, stoves and tools by the thousand",
    ],
    [
      "foundry",
      "Iron Foundry",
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
      "Cast iron for rails, engines and cannon",
    ],
    [
      "coal",
      "Coal Mine",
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
      "Dig coal to fuel the railroads and factories",
      "mine",
    ],
    [
      "gold",
      "Gold Mine",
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
      "Work a gold vein. It could make you rich, until it runs out",
      "vein",
    ],
    [
      "tin",
      "Tin Mine",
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
      "Mine tin and copper deep under Cornwall",
      "vein",
    ],
    [
      "oil",
      "Oil Well",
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
      "Drill for rock oil. A gusher makes you rich, a dry hole makes you broke",
      "oil",
    ],
    [
      "ranch",
      "Cattle Ranch",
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
      "Run longhorns on the open range and drive them to market",
      "ranch",
    ],
    [
      "fish",
      "Fishing Fleet",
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
      "Send boats out for cod, herring and mackerel",
      "boat",
    ],
    [
      "freight",
      "Freight Wagon Line",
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
      "Haul goods between towns by wagon",
    ],
    [
      "stage",
      "Stagecoach Line",
      "stagecoach",
      1800,
      "",
      8000,
      12,
      "drivers and hostlers",
      340,
      0.35,
      0.18,
      0.01,
      0.02,
      0.2,
      "Carry passengers and mail between towns",
      "stage",
    ],
    [
      "ships",
      "Shipping Line",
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
      "Carry cargo and passengers across the ocean",
      "ship",
    ],
    [
      "theater",
      "Theater",
      "theater",
      1800,
      "",
      15000,
      25,
      "actors and stagehands",
      360,
      0.3,
      0.14,
      0.06,
      0.02,
      0.4,
      "Put on plays, operas and minstrel shows",
    ],
    [
      "circus",
      "Traveling Circus",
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
      "Tour the country with acrobats, clowns and an elephant",
    ],
    [
      "bank",
      "Private Bank",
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
      "Take deposits and lend money at interest",
      "bank",
    ],
    [
      "insure",
      "Fire Insurance Company",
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
      "Sell fire policies and pray nothing burns",
      "ins",
    ],
    [
      "rail",
      "Railroad",
      "railroad",
      1830,
      "",
      400000,
      600,
      "railroad men",
      420,
      0.45,
      0.09,
      0.01,
      0.06,
      0.3,
      "Lay track, run trains and carry the nation",
      "rail",
    ],
    [
      "inv",
      "Manufacturing Company",
      "factory",
      9999,
      "none",
      20000,
      60,
      "factory hands",
      380,
      0.5,
      0.28,
      0.04,
      0.06,
      0.3,
      "Make and sell your own patented invention",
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
        [1819, 1821, "the Panic of 1819"],
        [1837, 1842, "the Panic of 1837"],
        [1857, 1858, "the Panic of 1857"],
        [1873, 1878, "the Long Depression"],
        [1884, 1885, "the Panic of 1884"],
        [1893, 1896, "the Panic of 1893"],
        [1907, 1908, "the Panic of 1907"],
        [1920, 1921, "the Depression of 1920"],
        [1929, 1939, "the Great Depression"],
      ]
    : [
        [1825, 1826, "the Panic of 1825"],
        [1837, 1839, "the Panic of 1837"],
        [1847, 1848, "the Commercial Crisis of 1847"],
        [1857, 1858, "the Panic of 1857"],
        [1866, 1867, "the Overend Gurney crash"],
        [1873, 1879, "the Long Depression"],
        [1890, 1891, "the Baring Crisis"],
        [1920, 1921, "the Depression of 1920"],
        [1929, 1935, "the Great Depression"],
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
  low: ["Low", 0.85, 0.94, "Cheaper, but workers quit and go on strike"],
  fair: ["Fair", 1, 1, "The going rate in town"],
  good: ["Good", 1.1, 1.06, "Workers stay loyal and work harder"],
};
const bizT = (biz) => BIZ[biz.type];
const bizA = (biz) => (/^[aeiou]/i.test(biz) ? "an" : "a");
const cap1 = (word) => word[0].toUpperCase() + word.slice(1);
const bizName = (biz) => (biz.id === "saloon" && state.country !== "us" ? "Public House" : biz.name);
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
