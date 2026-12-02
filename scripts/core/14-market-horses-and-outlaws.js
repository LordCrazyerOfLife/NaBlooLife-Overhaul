// Market, pantry, horses, outlaws and bounty hunting, and the era activity list (1800s setting).
//
// HOW IT FITS IN: a plain <script> loaded with the other core files, in order. Top-level names are
// used by other files, so they are not renamed. Player text is kept exactly as written (translations).
//
// CONTENTS
//  1. MARKET AND PANTRY
//  2. HORSE BREEDS, COATS AND NEW HORSES
//  3. HORSE MARKET
//  4. YOUR STABLE
//  5. HORSE DEATHS AND ILLNESS
//  6. HORSE UPKEEP AND FARM LIFE
//  7. OUTLAWS AND THE BOUNTY BOARD
//  8. WANTED POSTERS
//  9. HUNTING AN OUTLAW
//  10. SHOWDOWNS, CHASES AND PAYOUTS
//  11. ERA EFFECTS AND RANDOM OUTCOMES
//  12. ERA ACTIVITIES AND TAVERNS


// =================================================================================================
// 1. MARKET AND PANTRY
// =================================================================================================
function openMarket() {
  play("choice");
  sTitle.textContent = "MARKET";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openActivities;
  const items = MARKET.filter((item) => !item.wild);
  sList.innerHTML =
    '<div class="sec">Food & Drink</div>' +
    items
      .map(
        (item, index) =>
          `<div class="row" data-mk="${index}"><img src="${item.ico}" alt=""><div class="t"><b>${item.name}</b><span>${usd(eraCash(item.price))} · ${keepsTxt(item.keeps)}</span></div>${DOTS}</div>`,
      )
      .join("");
  sList.scrollTop = 0;
  sList.querySelectorAll("[data-mk]").forEach(
    (row) =>
      (row.onclick = () => {
        const good = items[+row.dataset.mk];
        const buy = (count) => {
          const cost = eraCash(good.price * count);
          if (state.money < cost) {
            return notice(
              "Not enough money",
              `You need ${usd(cost)} to buy ${count === 1 ? "that" : "those"}.`,
              null,
              true,
            );
          }
          state.money = cents(state.money - cost);
          pantryAdd(good.id, count);
          renderStats();
          say(`I bought ${count === 1 ? "some" : count} ${good.name.toLowerCase()} at the market.`);
          notice(
            "Bought",
            `You bought ${count} × ${good.name} for ${usd(cost)}. You'll find ${count === 1 ? "it" : "them"} in your Pantry under Assets.`,
            null,
            true,
          );
        };
        jCard({
          tag: "Market",
          iconSrc: good.ico,
          title: good.name,
          close: true,
          rows: [
            ["Price", usd(eraCash(good.price))],
            ["Shelf Life", keepsTxt(good.keeps)],
            ["Bank Balance", usd(state.money)],
          ],
          choices: [
            ["Buy 1", () => buy(1)],
            ["Buy 5", () => buy(5)],
          ],
        });
      }),
  );
  screen.classList.add("open");
}
function pantryRows() {
  const pantry = state.pantry || [];
  if (!pantry.length) {
    return "";
  }
  return (
    '<div class="sec">Pantry</div>' +
    [...new Set(pantry.map((entry) => entry.id))]
      .map((id) => {
        const good = marketItem(id);
        const count = pantry.filter((other) => other.id === id).length;
        return `<div class="row" data-pantry="${id}"><img src="${good.ico}" alt=""><div class="t"><b>${good.name} <em>(×${count})</em></b><span>Tap to eat · ${keepsTxt(good.keeps).toLowerCase()}</span></div>${DOTS}</div>`;
      })
      .join("")
  );
}
function pantryCard(id) {
  const good = marketItem(id);
  const pantry = state.pantry || [];
  const index = pantry.findIndex((entry) => entry.id === id);
  if (!(index < 0)) {
    jCard({
      tag: "Pantry",
      iconSrc: good.ico,
      title: good.name,
      close: true,
      rows: [
        ["In Pantry", pantry.filter((entry) => entry.id === id).length],
        ["Shelf Life", keepsTxt(good.keeps)],
      ],
      choices: [
        [
          /ale|wine|whiskey|coffee|milk/.test(id) ? "Drink one" : "Eat one",
          () => {
            pantry.splice(index, 1);
            if (isBooze(id)) {
              drankAlcohol();
            }
            state.stats.Happiness = clamp(state.stats.Happiness + good.h);
            if (good.he) {
              state.stats.Health = clamp(state.stats.Health + good.he);
            }
            say(
              `I ${/ale|wine|whiskey|coffee|milk/.test(id) ? "drank" : "ate"} some ${good.name.toLowerCase()}.`,
            );
            renderStats();
            openAssets();
          },
        ],
        [
          "Throw one away",
          () => {
            pantry.splice(index, 1);
            say(`I threw away some ${good.name.toLowerCase()}.`);
            openAssets();
          },
          "gray",
        ],
      ],
    });
  }
}
document.getElementById("ageBtn").addEventListener("click", () => {
  if (!state.dead && state.pantry) {
    state.pantry = state.pantry.filter((entry) => {
      const good = marketItem(entry.id);
      return good && state.age - entry.at < good.keeps;
    });
  }
});

// =================================================================================================
// 2. HORSE BREEDS, COATS AND NEW HORSES
// =================================================================================================
const HORSE_BREEDS = [
  {
    k: "draft",
    name: "Draft Horse",
    set: 5,
    price: 110,
    work: true,
    speed: 20,
    desc: "A big, strong workhorse for the plow and the wagon",
  },
  {
    k: "mustang",
    name: "Mustang",
    set: 4,
    price: 90,
    ride: true,
    work: true,
    speed: 50,
    desc: "A tough, sure-footed horse from the open range",
  },
  {
    k: "morgan",
    name: "Morgan",
    set: 3,
    price: 175,
    ride: true,
    work: true,
    speed: 55,
    desc: "A versatile American breed, good under saddle or in harness",
  },
  {
    k: "thoroughbred",
    name: "Thoroughbred",
    set: 1,
    price: 400,
    ride: true,
    speed: 90,
    desc: "A fast, high-strung racehorse",
  },
  {
    k: "arabian",
    name: "Arabian",
    set: 2,
    price: 800,
    ride: true,
    speed: 80,
    desc: "A rare, beautiful horse with great stamina",
  },
];
const HORSE_COATS = {
  a: "Grey",
  b: "Palomino",
  c: "Chestnut",
  d: "Black",
  e: "Cremello",
  f: "White",
  g: "Pinto",
  h: "Piebald",
  i: "Appaloosa",
};
const STABLE_NAMES = [
  "Duke",
  "Maggie",
  "Old Paint",
  "Buck",
  "Daisy",
  "Thunder",
  "Chester",
  "Bess",
  "Major",
  "Ginger",
  "Prince",
  "Belle",
  "Dusty",
  "Pepper",
  "Jack",
  "Molly",
  "Sultan",
  "Comet",
  "Blaze",
  "Nellie",
  "Ranger",
  "Sally",
  "Captain",
  "Lady",
  "Shadow",
  "Copper",
  "Dolly",
  "Rebel",
];
const breedOf = (horse) => HORSE_BREEDS.find((breed) => breed.k === horse.breed) || HORSE_BREEDS[0];
const horseImg = (horse) => `pets/horse${breedOf(horse).set}${horse.coat}.png`;
const horseUpkeep = (horse) => eraCash(horse.breed === "draft" ? 40 : 30);
const horseValue = (horse) => {
  const ageFactor = horse.age < 4 ? 0.8 : horse.age <= 12 ? 1 : Math.max(0.1, 1 - (horse.age - 12) * 0.08);
  return eraCash(Math.max(5, breedOf(horse).price * ageFactor * (0.4 + horse.health / 166)));
};
const hasHorse = (trait) => (state.horses || []).some((horse) => !trait || breedOf(horse)[trait]);
const horseDesc = (horse) => `${HORSE_COATS[horse.coat]} ${breedOf(horse).name.toLowerCase()}`;
function newHorse() {
  const breed = pickR(
    HORSE_BREEDS.flatMap((option) =>
      option.price > 500 ? [option] : option.price > 300 ? [option, option] : [option, option, option],
    ),
  );
  const coats = Object.keys(HORSE_COATS).slice(0, breed.set === 2 ? 7 : 9);
  return {
    name: pickR(STABLE_NAMES),
    breed: breed.k,
    coat: pickR(coats),
    age: rint(3, 14),
    health: rint(55, 100),
  };
}

// =================================================================================================
// 3. HORSE MARKET
// =================================================================================================
function openHorseMarket() {
  play("choice");
  sTitle.textContent = "HORSE MARKET";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openActivities;
  const market =
    state.horseMarket && state.horseMarket.age === state.age
      ? state.horseMarket
      : (state.horseMarket = {
          age: state.age,
          list: Array.from(
            {
              length: 6,
            },
            newHorse,
          ),
        });
  market.list.forEach((horse) => {
    horse.price ??= Math.max(1, Math.round((horseValue(horse) * rint(95, 115)) / 100));
  });
  const stable = state.horses || [];
  sList.innerHTML = `${stable.length ? '<div class="sec">Your Stable</div>' + stable.map((horse, index) => `<div class="row" data-myh="${index}"><img src="${horseImg(horse)}" alt=""><div class="t"><b>${horse.name} <em>(${horse.age} yrs)</em></b><span>${horseDesc(horse)} · health ${horse.health}%</span></div>${DOTS}</div>`).join("") : ""}<div class="sec">For Sale · feed and stabling ${usd(eraCash(30))}+ a year each</div>${market.list.map((horse, index) => `<div class="row" data-buyh="${index}"><img src="${horseImg(horse)}" alt=""><div class="t"><b>${horse.name} <em>(${breedOf(horse).name})</em></b><span>${usd(horse.price)} · ${HORSE_COATS[horse.coat]} · ${horse.age} yrs · health ${horse.health}%</span></div>${DOTS}</div>`).join("")}`;
  sList.scrollTop = 0;
  sList.querySelectorAll("[data-myh]").forEach(
    (row) =>
      (row.onclick = () => {
        play("choice");
        horseCard(+row.dataset.myh, openHorseMarket);
      }),
  );
  sList.querySelectorAll("[data-buyh]").forEach(
    (row) =>
      (row.onclick = () => {
        play("choice");
        const horse = market.list[+row.dataset.buyh];
        const breed = breedOf(horse);
        jCard({
          tag: "Horse Market",
          iconSrc: horseImg(horse),
          title: horse.name,
          close: true,
          lead: `${breed.desc}.`,
          bars: [
            ["Health", horse.health],
            ["Speed", breed.speed, "#f4c044"],
          ],
          rows: [
            ["Breed", breed.name],
            ["Coat", HORSE_COATS[horse.coat]],
            ["Age", `${horse.age} years`],
            ["Good for", [breed.ride && "riding", breed.work && "farm work"].filter(Boolean).join(" and ")],
            ["Price", usd(horse.price)],
            ["Upkeep", `${usd(horseUpkeep(horse))} a year`],
          ],
          choices: [
            [
              "Buy this horse",
              () => {
                if (state.age < 12) {
                  return notice("Too young", "You must be at least 12 to buy a horse.", null, true);
                }
                if (state.money < horse.price) {
                  return notice("Not enough money", `${horse.name} costs ${usd(horse.price)}.`, null, true);
                }
                state.money = cents(state.money - horse.price);
                (state.horses ||= []).push({
                  name: horse.name,
                  breed: horse.breed,
                  coat: horse.coat,
                  age: horse.age,
                  health: horse.health,
                });
                market.list.splice(market.list.indexOf(horse), 1);
                renderStats();
                say(`I bought a ${horseDesc(horse)} named ${horse.name}.`);
                notice(
                  "New horse",
                  `You bought ${horse.name}, a ${horseDesc(horse)}, for ${usd(horse.price)}.`,
                  openHorseMarket,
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

// =================================================================================================
// 4. YOUR STABLE
// =================================================================================================
function horseCard(index, back) {
  const horse = (state.horses || [])[index];
  if (!horse) {
    return;
  }
  const breed = breedOf(horse);
  const done =
    horse.done && horse.done.age === state.age
      ? horse.done
      : (horse.done = {
          age: state.age,
        });
  const once = (key, action) => () => {
    if (done[key]) {
      return notice("Not again", `You already did that with ${horse.name} this year.`, null, true);
    }
    done[key] = 1;
    action();
  };
  const choices = [];
  if (breed.ride) {
    choices.push([
      "Go for a ride",
      once("ride", () => {
        if (
          !horseAccident(
            horse,
            0.02,
            "stepped in a gopher hole on our ride, broke a leg and had to be put down",
          )
        ) {
          horse.health = clamp(horse.health + 2);
          eraResult(horse.name, horseImg(horse), [
            1,
            `I went for a long ride on ${horse.name}.`,
            {
              Happiness: 5,
              Health: 2,
            },
          ]);
        }
      }),
    ]);
  }
  choices.push([
    "Groom and care for",
    once("groom", () => {
      horse.health = clamp(horse.health + rint(5, 10));
      eraResult(horse.name, horseImg(horse), [
        1,
        `I spent the afternoon grooming ${horse.name}.`,
        {
          Happiness: 3,
        },
      ]);
    }),
  ]);
  if (breed.ride && state.age >= 14) {
    choices.push([
      `Enter the county race (${usd(eraCash(2))})`,
      once("race", () => {
        if (state.money < eraCash(2)) {
          return notice("Not enough money", "You can't afford the entry fee.", null, true);
        }
        const winChance = Math.min(
          0.8,
          ((breed.speed / 100) * 0.5 * horse.health) / 100 + (state.stats.Health > 70 ? 0.05 : 0),
        );
        const prize = eraCash(rint(20, 80));
        if (chance(winChance)) {
          eraResult("County Race", horseImg(horse), [
            1,
            `${horse.name} won the county race! I took home ${usd(prize)}.`,
            {
              money: 0,
              cash: prize - eraCash(2),
              Happiness: 10,
              Respect: 4,
            },
          ]);
        } else if (chance(0.06)) {
          state.money = cents(state.money - eraCash(2));
          horseDies(horse, "fell at a turn in the county race, broke a leg and had to be put down", true);
        } else {
          eraResult("County Race", horseImg(horse), [
            1,
            `${horse.name} finished ${ordinalN(rint(2, 8))} in the county race.`,
            {
              cash: -eraCash(2),
              Happiness: -2,
            },
          ]);
        }
      }),
    ]);
  }
  choices.push([
    `Sell (${usd(horseValue(horse))})`,
    () =>
      iosConfirm("Confirm", `Sell ${horse.name} for ${usd(horseValue(horse))}?`, () => {
        const value = horseValue(horse);
        state.horses.splice(index, 1);
        state.money = cents(state.money + value);
        renderStats();
        say(`I sold my horse ${horse.name} for ${usd(value)}.`);
        (back || openAssets)();
      }),
    "gray",
  ]);
  jCard({
    tag: "Stable",
    iconSrc: horseImg(horse),
    title: horse.name,
    close: true,
    lead: `Your ${horseDesc(horse)}.`,
    bars: [
      ["Health", horse.health],
      ["Speed", breed.speed, "#f4c044"],
    ],
    rows: [
      ["Age", `${horse.age} years`],
      ["Value", usd(horseValue(horse))],
      ["Upkeep", `${usd(horseUpkeep(horse))} a year`],
    ],
    choices: choices,
  });
}

// =================================================================================================
// 5. HORSE DEATHS AND ILLNESS
// =================================================================================================
function horseRows() {
  const stable = state.horses || [];
  if (stable.length) {
    return (
      '<div class="sec">Stable</div>' +
      stable
        .map(
          (horse, index) =>
            `<div class="row" data-horse="${index}"><img src="${horseImg(horse)}" alt=""><div class="t"><b>${horse.name} <em>(${horse.age} yrs)</em></b><span>${horseDesc(horse)} · worth ${usd(horseValue(horse))}</span></div>${DOTS}</div>`,
        )
        .join("")
    );
  } else {
    return "";
  }
}
function horseDies(horse, reason, immediate) {
  const index = (state.horses || []).indexOf(horse);
  if (index < 0) {
    return false;
  }
  state.horses.splice(index, 1);
  state.stats.Happiness = clamp(state.stats.Happiness - rint(6, 14));
  renderStats();
  say(`My horse ${horse.name} ${reason}.`);
  const farewell = () =>
    notice(`Farewell, ${horse.name}`, `Your ${horseDesc(horse)} ${horse.name} ${reason}.`, null, true);
  if (immediate) {
    farewell();
  } else {
    queuePopup(farewell);
  }
  if (state.hunt && !hasHorse("ride")) {
    say("I had to carry on the hunt on foot.");
  }
  return true;
}
const horseAccident = (horse, risk, reason) => !!horse && !!chance(risk) && horseDies(horse, reason, true);
// Sicknesses: w = relative chance, old = only from this age up,
// opts = [treatment, cost, chance the horse pulls through], die = how the horse dies.
const HORSE_ILLS = [
  {
    k: "colic",
    name: "Colic",
    w: 5,
    lead: (horse) =>
      `${horse.name} is rolling on the ground, kicking at their belly and sweating. It's colic, and it can kill a horse in a night.`,
    opts: [
      ["Send for the horse doctor", 3, 0.78],
      ["Walk them through the night", 0, 0.5],
    ],
    die: "died of colic",
  },
  {
    k: "strangles",
    name: "Strangles",
    w: 3,
    lead: (horse) =>
      `${horse.name} has a fever and swollen glands under the jaw. It looks like strangles, and it spreads.`,
    opts: [
      ["Send for the horse doctor", 3, 0.9],
      ["Keep them apart and nurse them", 0, 0.72],
    ],
    die: "died of strangles",
  },
  {
    k: "lockjaw",
    name: "Lockjaw",
    w: 1,
    lead: (horse) =>
      `${horse.name} stepped on a rusty nail, and now their jaw is locked stiff. It's lockjaw.`,
    opts: [
      ["Send for the horse doctor", 4, 0.3],
      ["Keep them in a dark, quiet stall", 0, 0.15],
    ],
    die: "died of lockjaw",
  },
  {
    k: "glanders",
    name: "Glanders",
    w: 1,
    lead: (horse) =>
      `The horse doctor says ${horse.name} has glanders. There is no cure, it can spread to people, and the law says the horse must be destroyed.`,
    opts: [["Hide it and try to nurse them", 0, 0.08]],
    die: "had glanders and died",
    spread: true,
  },
  {
    k: "founder",
    name: "Founder",
    w: 2,
    old: 12,
    lead: (horse) =>
      `${horse.name} is standing rocked back on their heels, too sore to walk. The hooves have foundered.`,
    opts: [
      ["Send for the farrier", 3, 0.65],
      ["Rest them in soft straw", 0, 0.4],
    ],
    die: "foundered so badly they had to be put down",
  },
  {
    k: "leg",
    name: "Broken Leg",
    w: 2,
    lead: (horse) => `${horse.name} stepped in a gopher hole in the pasture and you heard the bone snap.`,
    opts: [["Try to splint it", 2, 0.12]],
    die: "broke a leg and had to be put down",
  },
];
function horseIll(horse) {
  const ills = HORSE_ILLS.filter((candidate) => !candidate.old || horse.age > candidate.old);
  const ill = eraRoll(ills.map((entry) => [entry.w, entry]))[1];
  jCard({
    tag: "Stable",
    iconSrc: horseImg(horse),
    title: `${horse.name}: ${ill.name}`,
    lead: ill.lead(horse),
    choices: [
      ...ill.opts.map(([label, cost, odds]) => [
        cost ? `${label} (${usd(eraCash(cost))})` : label,
        () => {
          if (
            ((base) => {
              const price = eraCash(base);
              return (
                !base ||
                (state.money < price
                  ? (notice(
                      "Not enough money",
                      `The horse doctor wants ${usd(price)}.`,
                      () => horseIll.again(horse, ill),
                      true,
                    ),
                    false)
                  : ((state.money = cents(state.money - price)), renderStats(), true))
              );
            })(cost)
          ) {
            if (chance(odds)) {
              horse.health = clamp(horse.health - rint(10, 25));
              say(`My horse ${horse.name} pulled through a bout of ${ill.name.toLowerCase()}.`);
              return notice(
                "Pulled through",
                `${horse.name} survived the ${ill.name.toLowerCase()}, though it took a lot out of them.`,
                null,
                true,
              );
            }
            horseDies(horse, ill.die, true);
            if (ill.spread) {
              const other = state.horses.find((item) => item !== horse);
              if (other && chance(0.4)) {
                horseDies(other, "caught glanders and had to be destroyed");
                state.respect = clamp((state.respect ?? 40) - 4);
              }
            }
          }
        },
      ]),
      [
        "Put them down",
        () =>
          horseDies(
            horse,
            ill.k === "glanders"
              ? "had glanders and was destroyed"
              : "was put down after " +
                  (ill.name === "Broken Leg" ? "breaking a leg" : `a bout of ${ill.name.toLowerCase()}`),
            true,
          ),
        "gray",
      ],
    ],
  });
}
horseIll.again = (horse, ill) => {
  if ((state.horses || []).includes(horse)) {
    horseIll(horse);
  }
};

// =================================================================================================
// 6. HORSE UPKEEP AND FARM LIFE
// =================================================================================================
document.getElementById("ageBtn").addEventListener("click", () => {
  if (state.dead || !(state.horses || []).length) {
    return;
  }
  const stable = state.horses;
  const upkeep = cents(stable.reduce((sum, horse) => sum + horseUpkeep(horse), 0));
  const canPay = state.money >= upkeep;
  const farm = state.farm;
  const hasBarn = !!farm && !!farm.barn;
  if (canPay) {
    state.money = cents(state.money - upkeep);
  } else {
    say(`I couldn't afford feed and stabling for my horse${stable.length > 1 ? "s" : ""}.`);
  }
  let illQueued = false;
  for (const horse of [...stable]) {
    horse.age++;
    horse.hungry = canPay ? 0 : (horse.hungry || 0) + 1;
    horse.health = clamp(horse.health - rint(0, 5) - (horse.age > 18 ? rint(3, 10) : 0) - (canPay ? 0 : 20));
    if (horse.hungry >= 2) {
      horseDies(horse, "starved to death because I couldn't afford to feed them");
      continue;
    }
    if (horse.health <= 0) {
      horseDies(horse, `died of poor health at the age of ${horse.age}`);
      continue;
    }
    if (horse.age > 22 && chance((horse.age - 22) * 0.12)) {
      horseDies(horse, `died of old age at ${horse.age}`);
      continue;
    }
    const cause = [
      [0.003, "was struck by lightning out in the pasture"],
      [state.country === "us" ? 0.007 : 0.002, "was bitten by a rattlesnake and died"],
      [hasBarn ? 0.002 : 0.007, "was dragged down and killed by wolves in the night"],
      [0.006, "ate poisonous weeds in the pasture and died"],
      [0.004, "drowned crossing a flooded river"],
      [0.003, "died in a stable fire"],
      [hasBarn ? 0.001 : 0.005, "froze to death in a winter blizzard"],
      [stable.length > 1 ? 0.004 : 0, "was kicked by another horse, broke a leg and had to be put down"],
    ].find(([odds]) => chance(odds));
    if (cause) {
      horseDies(horse, cause[1]);
    } else if (chance(0.012)) {
      const index = state.horses.indexOf(horse);
      state.horses.splice(index, 1);
      say(`Horse thieves stole my horse ${horse.name} in the night.`);
      queuePopup(() =>
        notice(
          "Horse stolen!",
          `Horse thieves broke into the stable and rode off with ${horse.name}. You never saw them again.`,
          null,
          true,
        ),
      );
    } else if (!illQueued && chance(0.07 + (horse.age > 15 ? 0.04 : 0) + (canPay ? 0 : 0.08))) {
      illQueued = true;
      queuePopup(() => {
        if ((state.horses || []).includes(horse)) {
          horseIll(horse);
        }
      });
    }
  }
});

// =================================================================================================
// 7. OUTLAWS AND THE BOUNTY BOARD
// =================================================================================================
const OUTLAW_NICKS = [
  "Black Jack",
  "Dutch",
  "The Kid",
  "Two-Gun",
  "Snake-Eye",
  "Rattler",
  "Whiskey",
  "Red",
  "Lefty",
  "Doc",
  "Dead-Eye",
  "Mad Dog",
  "Smiley",
  "Gentleman",
  "Iron",
  "Coyote",
  "Preacher",
  "Lucky",
  "Scar",
  "Long Tom",
  "Big Nose",
  "Cherokee",
  "Curly",
  "Deacon",
];
// Crimes: [name, danger level 1-5, base bounty value in dollars].
const OUTLAW_CRIMES = [
  ["horse theft", 1, 40],
  ["cattle rustling", 1, 50],
  ["claim jumping", 1, 40],
  ["counterfeiting", 2, 100],
  ["stagecoach robbery", 2, 150],
  ["a jailbreak", 2, 120],
  ["arson", 2, 100],
  ["bank robbery", 3, 300],
  ["train robbery", 3, 400],
  ["murder", 4, 500],
  ["killing a lawman", 5, 1000],
];
const bountyTowns = () =>
  state.country === "us"
    ? ["Dodge City", "Tombstone", "Deadwood", "Abilene", "El Paso", "Cheyenne", "Santa Fe", "Virginia City"]
    : [
        "the mining camp",
        "the river port",
        "the market town",
        "the mountain pass",
        "the border village",
        "the logging camp",
        "the coal town",
        "the fishing harbor",
      ];
const capTown = (town) => town.replace(/^the /, "The ");
function newOutlaw() {
  const gender = chance(0.9) ? "m" : "f";
  const age = rint(19, 55);
  const crimes = [
    ...new Set(
      Array.from(
        {
          length: rint(1, 3),
        },
        () => pickR(OUTLAW_CRIMES),
      ),
    ),
  ];
  const danger = Math.min(5, Math.max(...crimes.map((crime) => crime[1])) + (crimes.length > 2 ? 1 : 0));
  const towns = bountyTowns();
  const reward = crimes.reduce((sum, crime) => sum + crime[2], 0) * (0.8 + Math.random() * 0.6);
  const seen = pickR(towns);
  return {
    id: rint(1, 1000000000),
    first: uname(gender),
    last: ulast(state.country),
    nick: pickR(OUTLAW_NICKS),
    g: gender,
    age: age,
    look: randomLook(gender, age),
    crimes: crimes.map((crime) => crime[0]),
    danger: danger,
    reward: Math.round(reward / 5) * 5,
    deadOk: chance(danger >= 3 ? 0.75 : 0.2),
    seen: seen,
    hide: chance(0.35) ? seen : pickR(towns),
    speed: rint(30, 90),
  };
}
const outlawName = (outlaw) => `${outlaw.first} "${outlaw.nick}" ${outlaw.last}`;
const outlawReward = (outlaw) => eraCash(outlaw.reward);
const crimeList = (outlaw) =>
  outlaw.crimes.length > 1
    ? `${outlaw.crimes.slice(0, -1).join(", ")} and ${outlaw.crimes[outlaw.crimes.length - 1]}`
    : outlaw.crimes[0];
const isBountyHunter = () => isOldEra() && state.job && state.job.t === "Bounty Hunter";
const bestGun = () =>
  (state.guns || [])
    .map(gunOf)
    .filter(Boolean)
    .sort((gun, other) => other.acc - gun.acc)[0] || {
    name: "revolver",
    acc: 62,
  };
function bountyBoard() {
  return (
    state.bounties && state.bounties.age === state.age
      ? state.bounties
      : (state.bounties = {
          age: state.age,
          list: Array.from(
            {
              length: rint(5, 7),
            },
            newOutlaw,
          ).sort((outlaw, other) => other.reward - outlaw.reward),
        })
  ).list;
}

// =================================================================================================
// 8. WANTED POSTERS
// =================================================================================================
function openWantedBoard() {
  play("choice");
  sTitle.textContent = "WANTED";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openJobScreen;
  const outlaws = bountyBoard();
  const hunt = state.hunt;
  sList.innerHTML = `${hunt ? `<div class="sec">Your Hunt</div><div class="row" data-hunt="1"><canvas class="wb-face" width="250" height="250"></canvas><div class="t"><b>${outlawName(hunt.o)}</b><span>Day ${hunt.day + 1} of ${hunt.days} · in ${hunt.town}</span></div>${CHEV}</div>` : ""}<div class="sec">Wanted Posters · ${state.bountyCount || 0} caught · ${Math.max(0, 4 - (state.bountyYear && state.bountyYear.age === state.age ? state.bountyYear.n : 0))} hunts left this year</div>${outlaws.map((outlaw, index) => `<div class="row" data-wo="${index}"><canvas class="wb-face" width="250" height="250"></canvas><div class="t"><b>${outlawName(outlaw)}</b><span>${usd(outlawReward(outlaw))} · ${outlaw.deadOk ? "Dead or alive" : "Alive only"} · ${crimeList(outlaw)}</span></div>${DOTS}</div>`).join("")}`;
  const faces = [...sList.querySelectorAll(".wb-face")];
  const shown = [...(hunt ? [hunt.o] : []), ...outlaws];
  faces.forEach((face, index) =>
    face.replaceWith(npcFace(shown[index].look, shown[index].g, shown[index].age, "angry", "wb-face")),
  );
  sList.scrollTop = 0;
  const huntRow = sList.querySelector("[data-hunt]");
  if (huntRow) {
    huntRow.onclick = () => {
      play("choice");
      openHuntTrack();
    };
  }
  sList.querySelectorAll("[data-wo]").forEach(
    (row) =>
      (row.onclick = () => {
        play("choice");
        wantedPoster(outlaws[+row.dataset.wo]);
      }),
  );
  screen.classList.add("open");
}
function wantedPoster(outlaw) {
  ev.classList.remove("death18");
  ev.innerHTML = `<div class="jcw"><div class="jm-x" id="wpX" style="left:-14px;top:-14px">${X_RED}</div>\n      <div class="wp"><div class="wp-h">WANTED</div><div class="wp-sub">${outlaw.deadOk ? "DEAD OR ALIVE" : "ALIVE"}</div><div class="wp-pic"></div>\n        <div class="wp-name">${outlawName(outlaw)}</div><div class="wp-crime">For ${crimeList(outlaw)}</div>\n        <div class="wp-rew">${usd(outlawReward(outlaw))} REWARD</div><div class="wp-seen">Last seen near ${outlaw.seen} · Danger ${"★".repeat(outlaw.danger)}${"☆".repeat(5 - outlaw.danger)}</div></div>\n      <button class="jm-apply ev-btn" id="wpGo">${state.hunt ? (state.hunt.o.id === outlaw.id ? "Continue the hunt" : "Already on a hunt") : "Take the bounty"}</button></div>`;
  ev.querySelector(".wp-pic").append(npcFace(outlaw.look, outlaw.g, outlaw.age, "angry", "wp-face"));
  ev.style.overflow = "visible";
  const close = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  document.getElementById("wpX").onclick = () => {
    play("dismiss");
    close();
  };
  document.getElementById("wpGo").onclick = () => {
    close();
    if (state.hunt && state.hunt.o.id !== outlaw.id) {
      return notice("Already hunting", `Finish hunting ${outlawName(state.hunt.o)} first.`, null, true);
    }
    const year =
      state.bountyYear && state.bountyYear.age === state.age
        ? state.bountyYear
        : (state.bountyYear = {
            age: state.age,
            n: 0,
          });
    if (!state.hunt && year.n >= 4) {
      return notice(
        "Enough for one year",
        "Each hunt takes weeks on the trail. You've taken all the bounties you can manage this year. More posters go up next year.",
        null,
        true,
      );
    }
    if (!state.hunt) {
      year.n++;
      const towns = bountyTowns();
      state.hunt = {
        o: outlaw,
        day: 0,
        days: 8,
        town: outlaw.seen === towns[0] ? towns[1] : towns[0],
        clues: [],
        asked: {},
      };
      say(`I took the bounty on ${outlawName(outlaw)}, wanted for ${crimeList(outlaw)}.`);
    }
    openHuntTrack();
  };
  evWrap.classList.add("open");
}

// =================================================================================================
// 9. HUNTING AN OUTLAW
// =================================================================================================
function huntDay(hunt) {
  hunt.day++;
  if (hunt.day >= hunt.days) {
    const outlaw = hunt.o;
    state.hunt = null;
    state.job.perf = clamp(state.job.perf - 4);
    say(`The trail of ${outlawName(outlaw)} went cold.`);
    notice(
      "Trail gone cold",
      `You lost the trail of ${outlawName(outlaw)}. Maybe another time.`,
      openWantedBoard,
      true,
    );
    return false;
  }
  return true;
}
function huntClue(hunt, odds, source) {
  const towns = bountyTowns();
  const town = chance(odds) ? hunt.o.hide : pickR(towns.filter((candidate) => candidate !== hunt.o.hide));
  const clue = pickR([
    `${source} says ${hunt.o.first} was seen riding toward ${town}.`,
    `${source} heard ${hunt.o.first} is holed up near ${town}.`,
    `According to ${source.toLowerCase()}, ${hunt.o.first} has friends in ${town}.`,
  ]);
  hunt.clues.unshift(clue);
  if (hunt.clues.length > 6) {
    hunt.clues.pop();
  }
  return clue;
}
function openHuntTrack() {
  const hunt = state.hunt;
  if (!hunt) {
    return openWantedBoard();
  }
  sTitle.textContent = "TRACKING";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openWantedBoard;
  const outlaw = hunt.o;
  const asked = (hunt.asked[hunt.town] ||= {});
  const trackRow = (key, img, title, detail, done) =>
    `<div class="row${done ? " dis" : ""}" data-ht="${key}"><img src="${img}" alt=""><div class="t"><b>${title}</b><span>${detail}</span></div>${done ? "" : DOTS}</div>`;
  sList.innerHTML = `<div class="row" data-ht="poster"><canvas class="wb-face" width="250" height="250"></canvas><div class="t"><b>${outlawName(outlaw)}</b><span>${usd(outlawReward(outlaw))} · ${outlaw.deadOk ? "Dead or alive" : "Alive only"} · day ${hunt.day + 1} of ${hunt.days}</span></div>${DOTS}</div><div class="sec">You're in ${hunt.town}</div>${trackRow("saloon", "jobev/beer-mugs.png", "Ask at the saloon", `Buy a drink for ${usd(eraCash(0.1))} and ask around`, asked.saloon)}${trackRow("sheriff", "jobev/policeman.png", "Question the sheriff", "The law usually knows something", asked.sheriff)}${trackRow("livery", "pets/horse3c.png", "Check the livery stable", "Stablehands remember every rider", asked.livery)}${trackRow("informant", "jobev/money-bag.png", "Pay an informant", `${usd(eraCash(5))} for reliable word`, asked.informant)}${trackRow("search", "jobev/magnifier.png", `Search ${hunt.town}`, `Look for ${outlaw.first}'s hideout here`)}${trackRow("ride", state.horses && state.horses.length ? horseImg(state.horses[0]) : "jobev/boot.png", "Ride to another town", state.horses && state.horses.length ? `Takes a day on ${state.horses[0].name}` : "No horse, so walking takes two days")}${trackRow("quit", "jobev/scroll.png", "Give up the hunt", "Let someone else collect this bounty")}${hunt.clues.length ? '<div class="sec">Clues</div>' + hunt.clues.map((clue) => `<div class="row"><img src="jobev/notebook.png" alt=""><div class="t"><span>${clue}</span></div></div>`).join("") : ""}`;
  sList.querySelector(".wb-face").replaceWith(npcFace(outlaw.look, outlaw.g, outlaw.age, "angry", "wb-face"));
  sList.scrollTop = 0;
  sList.querySelectorAll("[data-ht]").forEach(
    (row) =>
      (row.onclick = () => {
        if (!row.classList.contains("dis")) {
          play("choice");
          huntAction(row.dataset.ht);
        }
      }),
  );
  screen.classList.add("open");
}
function huntAction(choice) {
  const hunt = state.hunt;
  const outlaw = hunt.o;
  const asked = (hunt.asked[hunt.town] ||= {});
  if (choice === "poster") {
    return wantedPoster(outlaw);
  }
  if (choice === "quit") {
    return iosConfirm("Give up", `Give up hunting ${outlawName(outlaw)}?`, () => {
      state.hunt = null;
      say(`I gave up hunting ${outlawName(outlaw)}.`);
      openWantedBoard();
    });
  }
  if (choice === "ride") {
    return jCard({
      tag: "Tracking",
      iconSrc: "jobev/map.png",
      title: "Ride to...",
      close: true,
      lead: "Where will you ride?",
      choices: bountyTowns()
        .filter((town) => town !== hunt.town)
        .map((town) => [
          capTown(town),
          () => {
            const days = state.horses && state.horses.length ? 1 : 2;
            for (let day = 0; day < days; day++) {
              if (!huntDay(hunt)) {
                return;
              }
            }
            hunt.town = town;
            if (state.horses && state.horses.length) {
              play("gallop");
            }
            if (chance(0.08 + outlaw.danger * 0.02)) {
              const horse = (state.horses || []).find((item) => breedOf(item).ride);
              if (horse && chance(0.25)) {
                horseDies(horse, `was shot out from under me when ${outlaw.first}'s gang ambushed me`);
              }
              return bountyHurt(
                `${outlaw.first}'s gang ambushed me on the road to ${town}.`,
                rint(8, 20),
                openHuntTrack,
              );
            }
            openHuntTrack();
          },
        ]),
    });
  }
  if (choice === "search") {
    if (!huntDay(hunt)) {
      return;
    }
    if (hunt.town === outlaw.hide) {
      return confrontOutlaw(hunt);
    } else {
      if (chance(0.25)) {
        outlaw.hide = pickR(bountyTowns());
        hunt.clues.unshift(`Word is ${outlaw.first} heard someone was asking questions and moved on.`);
      }
      return notice(
        "Nothing here",
        `You searched ${hunt.town} from end to end, but there was no sign of ${outlaw.first}.`,
        openHuntTrack,
        true,
      );
    }
  }
  const option = {
    saloon: [0.55, "A drunk at the saloon", eraCash(0.1)],
    sheriff: [0.75, "The sheriff", 0],
    livery: [0.6, "The stablehand", 0],
    informant: [0.92, "Your informant", eraCash(5)],
  }[choice];
  if (option[2] && state.money < option[2]) {
    return notice("Not enough money", `You need ${usd(option[2])}.`, null, true);
  }
  if (!huntDay(hunt)) {
    return;
  }
  asked[choice] = 1;
  if (option[2]) {
    state.money = cents(state.money - option[2]);
  }
  renderStats();
  if (choice === "saloon" && chance(0.12)) {
    return bountyHurt(
      `A friend of ${outlaw.first} started a fight with me at the saloon.`,
      rint(5, 14),
      openHuntTrack,
    );
  }
  const result = chance(choice === "sheriff" ? 0.85 : 0.9)
    ? huntClue(hunt, option[0], option[1])
    : `${option[1]} didn't know anything useful.`;
  notice(capTown(hunt.town), result, openHuntTrack, true);
}

// =================================================================================================
// 10. SHOWDOWNS, CHASES AND PAYOUTS
// =================================================================================================
function bountyHurt(text, damage, after) {
  state.stats.Health = clamp(state.stats.Health - damage);
  renderStats();
  say(text);
  hurt();
  if (state.stats.Health <= 0) {
    state.hunt = null;
    screen.classList.remove("open");
    return setTimeout(() => die("being shot while hunting an outlaw"), 400);
  }
  notice("Wounded", text, after, true);
}
function confrontOutlaw(hunt) {
  const outlaw = hunt.o;
  const gun = bestGun();
  const skill = state.huntSkill || 0;
  screen.classList.remove("open");
  play("gunCock");
  const draw = () => {
    play("gunshot");
    if (state.ammo && state.ammo.rifle) {
      state.ammo.rifle = Math.max(0, state.ammo.rifle - rint(1, 3));
    }
    const winChance = Math.max(
      0.1,
      Math.min(
        0.92,
        0.45 +
          skill * 0.003 +
          (gun.acc - 60) * 0.006 +
          (state.stats.Health > 60 ? 0.05 : 0) -
          outlaw.danger * 0.06,
      ),
    );
    if (chance(winChance)) {
      if (outlaw.deadOk) {
        return bountyWin(hunt, true);
      } else if (chance(0.5)) {
        return bountyWin(hunt, false, true);
      } else {
        return bountyKilledAliveOnly(hunt);
      }
    } else if (chance(0.4)) {
      return outlawChase(
        hunt,
        `${outlaw.first} winged you and bolted for ${outlaw.g === "f" ? "her" : "his"} horse!`,
        rint(5, 12),
      );
    } else {
      bountyHurt(`${outlawName(outlaw)} shot me in a gunfight.`, rint(15, 25) + outlaw.danger * 6, () => {
        state.hunt = null;
        openOccupation();
      });
      say(`${outlawName(outlaw)} got away after shooting me.`);
      return;
    }
  };
  jCard({
    tag: "Showdown",
    iconSrc: "jobev/gun.png",
    title: `${outlaw.first} Found!`,
    person: {
      name: outlawName(outlaw),
      look: outlaw.look,
      g: outlaw.g,
      age: outlaw.age,
      mood: "angry",
    },
    lead: `You find ${outlawName(outlaw)} hiding out in ${hunt.town}. ${outlaw.g === "f" ? "She" : "He"} spots you and ${outlaw.g === "f" ? "her" : "his"} hand drifts toward ${outlaw.g === "f" ? "her" : "his"} gun.<br><br>What will you do?`,
    choices: [
      ["Draw your gun", draw],
      [
        "Order a surrender",
        () =>
          chance(Math.max(0.05, 0.25 + (state.respect ?? 40) / 200 - outlaw.danger * 0.06))
            ? bountyWin(hunt, false)
            : chance(0.5)
              ? draw()
              : outlawChase(
                  hunt,
                  `${outlaw.first} laughed and ran for ${outlaw.g === "f" ? "her" : "his"} horse!`,
                ),
      ],
      [
        "Sneak up and tie them up",
        () =>
          chance(Math.max(0.08, 0.42 + skill * 0.002 - outlaw.danger * 0.06))
            ? bountyWin(hunt, false)
            : outlawChase(hunt, `${outlaw.first} heard you coming and fled on horseback!`),
      ],
    ],
  });
}
function bountyKilledAliveOnly(hunt) {
  const outlaw = hunt.o;
  state.hunt = null;
  state.respect = clamp((state.respect ?? 40) - 6);
  state.job.perf = clamp(state.job.perf - 6);
  removeOutlaw(outlaw);
  say(`I killed ${outlawName(outlaw)}, but the bounty was alive only, so I got nothing.`);
  notice(
    "No reward",
    `${outlawName(outlaw)} is dead, but the poster said <b>alive</b>. The sheriff refused to pay.`,
    null,
    true,
  );
}
function removeOutlaw(outlaw) {
  if (state.bounties) {
    state.bounties.list = state.bounties.list.filter((item) => item.id !== outlaw.id);
  }
}
function bountyWin(hunt, dead, captured) {
  const outlaw = hunt.o;
  const reward = outlawReward(outlaw);
  state.hunt = null;
  removeOutlaw(outlaw);
  state.money = cents(state.money + reward);
  state.bountyCount = (state.bountyCount || 0) + 1;
  state.huntSkill = Math.min(100, (state.huntSkill || 0) + 3);
  state.respect = clamp((state.respect ?? 40) + 2 + outlaw.danger);
  state.job.perf = clamp(state.job.perf + 6 + outlaw.danger * 2);
  state.stats.Happiness = clamp(state.stats.Happiness + 8);
  renderStats();
  play("casinoWin");
  const outcome = dead
    ? `shot ${outlawName(outlaw)} dead`
    : captured
      ? `wounded and captured ${outlawName(outlaw)}`
      : `captured ${outlawName(outlaw)} alive`;
  say(`I ${outcome} and collected the ${usd(reward)} bounty.`);
  notice(
    "Bounty Collected",
    `You ${outcome}.<br><br>The sheriff paid you the ${usd(reward)} reward.`,
    null,
    true,
  );
}
function outlawChase(hunt, text, shotDamage = 0) {
  const outlaw = hunt.o;
  play("gunshot");
  if (
    shotDamage &&
    ((state.stats.Health = clamp(state.stats.Health - shotDamage)),
    renderStats(),
    hurt(),
    state.stats.Health <= 0)
  ) {
    state.hunt = null;
    return setTimeout(() => die("being shot by an outlaw"), 400);
  }
  const mount = (state.horses || [])
    .filter((horse) => breedOf(horse).ride)
    .sort((horse, other) => breedOf(other).speed - breedOf(horse).speed)[0];
  if (!mount) {
    say(`${outlawName(outlaw)} escaped on horseback while I was on foot.`);
    outlaw.hide = pickR(bountyTowns());
    return notice(
      "Escaped",
      `${text}<br><br>You have no riding horse, so ${outlaw.first} got away.`,
      openHuntTrack,
      true,
    );
  }
  const race = {
    gap: 40,
    stamina: Math.round(60 + mount.health * 0.4),
    round: 0,
  };
  const speed = breedOf(mount).speed;
  const rivalImg = `pets/horse${rint(1, 5)}${pickR(["a", "b", "c", "d"])}.png`;
  const showChase = (note) => {
    ev.classList.remove("death18");
    ev.innerHTML = `<div class="jcw"><div class="jm-tag" style="margin-top:12px">Chase</div><h4><img src="${horseImg(mount)}" alt=""><span>Chase!</span></h4>\n        <div class="lead">${note}</div>\n        <div class="ch-track"><img class="ch-him" src="${rivalImg}" style="left:${Math.min(80, 30 + race.gap * 0.55)}%"><img class="ch-me" src="${horseImg(mount)}" style="left:${Math.max(0, 22 - race.gap * 0.2)}%"></div>\n        <div class="ev-bars pct"><b>Gap</b><i><u style="width:${Math.max(2, race.gap)}%;background:#c0632b"></u></i><em>${Math.round(race.gap)}</em><b>${mount.name}'s wind</b><i><u style="width:${Math.max(2, race.stamina)}%"></u></i><em>${Math.round(race.stamina)}</em></div>\n        <button class="jm-apply ev-btn" data-ch="spur">Spur ${mount.name} on</button><button class="jm-apply ev-btn" data-ch="cut">Cut through the brush</button><button class="jm-apply ev-btn" data-ch="shoot">Fire at ${outlaw.first}</button></div>`;
    ev.querySelectorAll("[data-ch]").forEach((button) => (button.onclick = () => choose(button.dataset.ch)));
    evWrap.classList.add("open");
  };
  const choose = (choice) => {
    race.round++;
    play("gallop");
    let message = "";
    if (choice === "spur") {
      if (race.stamina <= 5 && chance(0.3)) {
        evWrap.classList.remove("open");
        outlaw.hide = pickR(bountyTowns());
        horseDies(mount, "was ridden past exhaustion in a chase and collapsed dead under me", true);
        return;
      }
      race.gap -= speed * 0.32 * (race.stamina > 20 ? 1 : 0.4) * (0.7 + Math.random() * 0.6);
      race.stamina -= rint(14, 22);
      message = `You spur ${mount.name} on and close in.`;
    }
    if (choice === "cut") {
      if (chance(0.55)) {
        race.gap -= 28;
        message = "You cut through the brush and gain ground!";
      } else {
        const brushDamage = rint(10, 22);
        state.stats.Health = clamp(state.stats.Health - brushDamage);
        renderStats();
        hurt();
        race.gap += 15;
        message = `${mount.name} stumbled in the brush and you were thrown!`;
        if (
          chance(0.2) &&
          (evWrap.classList.remove("open"), (outlaw.hide = pickR(bountyTowns())), state.stats.Health > 0)
        ) {
          horseDies(mount, "broke a leg in the brush during a chase and had to be put down", true);
          return;
        }
        if (state.stats.Health <= 0) {
          evWrap.classList.remove("open");
          state.hunt = null;
          return setTimeout(() => die("a fall from a horse during a chase"), 400);
        }
      }
    }
    if (choice === "shoot") {
      play("gunshot");
      const hitChance = Math.max(0.08, 0.22 + (bestGun().acc - 60) * 0.006 - race.gap * 0.003);
      if (chance(hitChance)) {
        evWrap.classList.remove("open");
        say(`I shot ${outlawName(outlaw)} off ${outlaw.g === "f" ? "her" : "his"} horse during a chase.`);
        if (outlaw.deadOk || chance(0.5)) {
          return bountyWin(hunt, outlaw.deadOk, !outlaw.deadOk);
        } else {
          return bountyKilledAliveOnly(hunt);
        }
      }
      race.gap -= 4;
      message = "Your shot went wide!";
    }
    race.gap += outlaw.speed * 0.22 * (0.6 + Math.random() * 0.8);
    race.stamina = Math.max(0, race.stamina + 4);
    if (outlaw.danger >= 3 && chance(0.15)) {
      const gunDamage = rint(6, 15);
      state.stats.Health = clamp(state.stats.Health - gunDamage);
      renderStats();
      hurt();
      play("gunshot");
      message += ` ${outlaw.first} fires back and grazes you!`;
      if (state.stats.Health <= 0) {
        evWrap.classList.remove("open");
        state.hunt = null;
        return setTimeout(() => die(`being shot by ${outlawName(outlaw)}`), 400);
      }
    }
    if (race.gap <= 0) {
      evWrap.classList.remove("open");
      play("horseNeigh");
      say(`I ran down ${outlawName(outlaw)} on horseback.`);
      return bountyWin(hunt, false);
    } else if (race.gap >= 100 || race.round >= 7) {
      evWrap.classList.remove("open");
      outlaw.hide = pickR(bountyTowns());
      hunt.clues.unshift(`${outlaw.first} escaped your chase and fled to parts unknown.`);
      say(`${outlawName(outlaw)} outran me on horseback.`);
      return notice(
        "Got away",
        `${outlaw.first} outran you and disappeared over the hills.`,
        openHuntTrack,
        true,
      );
    } else {
      showChase(message);
      return;
    }
  };
  evWrap.classList.remove("open");
  setTimeout(() => showChase(`${text} You leap onto ${mount.name} and give chase!`), 60);
}

// =================================================================================================
// 11. ERA EFFECTS AND RANDOM OUTCOMES
// =================================================================================================
const eraFx = (effects) => {
  for (const [key, value] of Object.entries(effects || {})) {
    if (key === "money") {
      state.money = cents(Math.max(0, state.money + eraCash(value)));
    } else if (key === "cash") {
      state.money = cents(Math.max(0, state.money + value));
    } else if (key === "Respect") {
      state.respect = clamp((state.respect ?? 40) + value);
    } else if (key in state.stats) {
      state.stats[key] = clamp(state.stats[key] + value);
    }
  }
  renderStats();
};
const eraRoll = (options) => {
  let roll = Math.random() * options.reduce((sum, option) => sum + option[0], 0);
  for (const option of options) {
    if ((roll -= option[0]) < 0) {
      return option;
    }
  }
  return options[0];
};
const eraResult = (title, icon, [, text, effects, after]) => {
  screen.classList.remove("open");
  eraFx(effects);
  say(text);
  if (after) {
    after();
  }
  notice(title, text, null, true);
};

// =================================================================================================
// 12. ERA ACTIVITIES AND TAVERNS
// =================================================================================================
const ERA_ACTS = [
  {
    k: "market",
    t: "Visit the Market",
    s: "Buy goods, food, and necessities",
    ico: "emoji/1f9fa.png",
    age: 6,
    go: openMarket,
  },
  {
    k: "horses",
    t: "Visit the Horse Market",
    s: "Buy, ride, race and care for horses",
    ico: "pets/horse3c.png",
    age: 10,
    go: () => openHorseMarket(),
  },
  {
    k: "church",
    t: "Attend Church",
    s: "Pray, seek guidance, improve respect",
    ico: "emoji/26ea.png",
    age: 4,
    lead: "The church bells ring across the village. How will you spend the service?",
    ch: [
      [
        "Pray quietly",
        [
          [
            1,
            "I prayed quietly at church and felt at peace.",
            {
              Happiness: 5,
              Respect: 3,
            },
          ],
        ],
      ],
      [
        "Sing the hymns",
        [
          [
            3,
            "I sang the hymns at church and the congregation smiled at me.",
            {
              Happiness: 6,
              Respect: 4,
            },
          ],
          [
            1,
            "I sang the hymns so badly that the vicar winced.",
            {
              Happiness: -2,
            },
          ],
        ],
      ],
      [
        "Confess my sins",
        [
          [
            1,
            "I confessed my sins to the priest and felt lighter.",
            {
              Happiness: 8,
              Respect: 2,
            },
          ],
        ],
      ],
      [
        "Gossip in the pews",
        [
          [
            1,
            "I whispered gossip in the pews during the sermon.",
            {
              Happiness: 4,
            },
          ],
          [
            1,
            "I was caught gossiping in church and scolded in front of everyone.",
            {
              Happiness: -6,
              Respect: -5,
            },
          ],
        ],
      ],
    ],
  },
  {
    k: "ride",
    t: "Go Horseback Riding",
    s: "Ride for leisure or skill",
    ico: "pets/horse1c.png",
    age: 8,
    needHorse: "ride",
    lead: "The stable boy saddles a horse for you. How will you ride?",
    ch: [
      [
        "Take a gentle ride",
        [
          [
            1,
            "I took a gentle ride through the countryside.",
            {
              Happiness: 5,
              Health: 2,
            },
          ],
        ],
      ],
      [
        "Gallop across the fields",
        [
          [
            3,
            "I galloped across the fields with the wind in my hair!",
            {
              Happiness: 9,
              Health: 3,
            },
          ],
          [
            1,
            "I was thrown from my horse while galloping and hurt my back.",
            {
              Happiness: -6,
              Health: -12,
            },
          ],
        ],
      ],
      [
        "Practice jumping fences",
        [
          [
            2,
            "I practiced jumping fences on horseback and got much better at it.",
            {
              Happiness: 5,
              Smarts: 2,
            },
          ],
          [
            1,
            "My horse refused a fence and I tumbled into the mud.",
            {
              Happiness: -3,
              Looks: -2,
            },
          ],
        ],
      ],
    ],
  },
  {
    k: "court",
    t: "Court Someone",
    s: "Pursue a romantic relationship",
    ico: "emoji/2764-fe0f.png",
    age: 16,
    go: () => eraCourt(),
  },
  {
    k: "paper",
    t: "Read the Newspaper",
    s: "Stay informed about local and world events",
    ico: "emoji/1f4f0.png",
    age: 8,
    lead: () =>
      `The paper boy is shouting "${pickR(["Railway to reach the county by spring!", "Cholera outbreak in the city!", "Grain prices fall again!", "New steamship crosses the ocean in record time!", "Bank robbers still at large!", "Factory workers strike for better pay!", "Telegraph line opens to the capital!"])}" A copy costs ${usd(eraCash(0.02))}.`,
    ch: [
      [
        "Read the front page",
        [
          [
            1,
            "I read the front page of the newspaper and learned about the world.",
            {
              Smarts: 3,
              money: -0.02,
            },
          ],
        ],
      ],
      [
        "Read the society pages",
        [
          [
            1,
            "I read the society pages and laughed at the scandals.",
            {
              Happiness: 3,
              Smarts: 1,
              money: -0.02,
            },
          ],
        ],
      ],
      [
        "Read the classifieds",
        [
          [
            1,
            "I read the classifieds and saw a few jobs I might apply for.",
            {
              Smarts: 2,
              money: -0.02,
            },
          ],
        ],
      ],
    ],
  },
  {
    k: "extra",
    t: "Work Extra Hours",
    s: "Earn more money",
    ico: "emoji/1f528.png",
    age: 8,
    go: () => eraExtra(),
  },
  {
    k: "tavern",
    t: "Visit a Tavern",
    s: "Drink, socialize, and meet people near or far",
    ico: "emoji/1f37a.png",
    age: 16,
    go: () => openTaverns(),
  },
  {
    k: "timber",
    t: "Woodcutting",
    s: "Fell trees and sell the timber",
    ico: "timber/axe-felling.png",
    age: 12,
    go: () => openTimber(),
  },
  {
    k: "farm",
    t: "Farm",
    s: "Buy land, plant crops and raise livestock",
    ico: "jobev/wheat.png",
    age: 16,
    go: () => openFarm(),
  },
  {
    k: "biz",
    t: "Business & Industry",
    s: "Start a company, hire workers and build a fortune",
    ico: "freelife/apple/1f4bc.png",
    age: 18,
    go: () => openBusiness(),
  },
  {
    k: "invent",
    t: "Inventing",
    s: "Tinker in your workshop and patent your inventions",
    ico: "freelife/apple/1f9ea.png",
    age: 12,
    go: () => openInventing(),
  },
  {
    k: "mine",
    t: "Mining & Prospecting",
    s: "Find caves, dig ore, and sell what you find",
    ico: "mining/pick1.png",
    age: 12,
    go: () => openMining(),
  },
  {
    k: "hunt",
    t: "Hunting & Fishing",
    s: "Hunt game, fish, and sell what you catch",
    ico: "2018/emoji/1f98c.png",
    age: 6,
    go: () => openHunting(),
  },
  {
    k: "sew",
    t: "Sew",
    s: "Make or repair clothing",
    ico: "emoji/1f9f5.png",
    age: 8,
    lead: "You fetch your needle and thread. What will you sew?",
    ch: [
      [
        "Mend my clothes",
        [
          [
            1,
            "I mended the holes in my clothes. I look much tidier.",
            {
              Looks: 3,
              Happiness: 2,
            },
          ],
        ],
      ],
      [
        "Sew something to sell",
        [
          [
            2,
            "I sewed a shirt and sold it at the market.",
            {
              money: 0.75,
              Happiness: 2,
            },
          ],
          [
            1,
            "I sewed a shirt but nobody wanted to buy it.",
            {
              Happiness: -2,
            },
          ],
        ],
      ],
      [
        "Embroider a sampler",
        [
          [
            1,
            "I embroidered a pretty sampler to hang on the wall.",
            {
              Happiness: 4,
              Smarts: 1,
            },
          ],
        ],
      ],
    ],
  },
  {
    k: "fair",
    t: "Attend a Town Fair",
    s: "Enjoy food, games, and entertainment",
    ico: "freelife/apple/1f3aa.png",
    age: 4,
    lead: () => `The town fair has come to the village! Entry costs ${usd(eraCash(0.1))}.`,
    ch: [
      [
        "Ride the carousel",
        [
          [
            1,
            "I rode the carousel at the town fair.",
            {
              Happiness: 6,
              money: -0.1,
            },
          ],
        ],
      ],
      [
        "Enter the pie contest",
        [
          [
            1,
            "I won the pie contest at the town fair!",
            {
              Happiness: 10,
              Respect: 4,
              money: 2,
            },
          ],
          [
            3,
            "I entered the pie contest at the town fair but didn't place.",
            {
              Happiness: 2,
              money: -0.1,
            },
          ],
        ],
      ],
      [
        "Watch the strongman",
        [
          [
            1,
            "I watched the strongman bend an iron bar at the town fair.",
            {
              Happiness: 4,
              money: -0.1,
            },
          ],
        ],
      ],
      [
        "Visit the fortune teller",
        [
          [
            1,
            "The fortune teller at the fair said I will cross the ocean one day.",
            {
              Happiness: 3,
              money: -0.1,
            },
          ],
          [
            1,
            "The fortune teller at the fair said great riches are in my future.",
            {
              Happiness: 5,
              money: -0.1,
            },
          ],
          [
            1,
            "The fortune teller at the fair warned me of a dark stranger.",
            {
              Happiness: -2,
              money: -0.1,
            },
          ],
        ],
      ],
    ],
  },
  {
    k: "letter",
    t: "Write a Letter",
    s: "Keep in touch with family and friends",
    ico: "freelife/apple/2709-fe0f.png",
    age: 7,
    go: () => eraLetter(),
  },
  {
    k: "society",
    t: "Join a Society",
    s: "Accumulate knowledge or status",
    ico: "emoji/1f3a9.png",
    age: 18,
    go: () => eraSociety(),
  },
  {
    k: "music",
    t: "Play an Instrument",
    s: "Practice a musical instrument",
    ico: "emoji/1f3bb.png",
    age: 6,
    lead: "You pick up an instrument. What will you play?",
    ch: [
      [
        "Practice the piano",
        [
          [
            1,
            "I practiced the piano for hours.",
            {
              Happiness: 4,
              Smarts: 3,
            },
          ],
        ],
      ],
      [
        "Play the violin",
        [
          [
            2,
            "I played the violin beautifully.",
            {
              Happiness: 5,
              Smarts: 2,
            },
          ],
          [
            1,
            "I played the violin so badly the neighbors complained.",
            {
              Happiness: -2,
            },
          ],
        ],
      ],
      [
        "Fiddle at the tavern for coins",
        [
          [
            2,
            "I fiddled at the tavern and people threw coins in my hat.",
            {
              Happiness: 4,
              money: 0.25,
            },
          ],
          [
            1,
            "I fiddled at the tavern but nobody paid me a penny.",
            {
              Happiness: -2,
            },
          ],
        ],
      ],
    ],
  },
  {
    k: "volunteer",
    t: "Volunteer",
    s: "Help in your community",
    ico: "emoji/1f91d.png",
    age: 10,
    lead: "The parish is always looking for helping hands. Where will you help?",
    ch: [
      [
        "Help at the orphanage",
        [
          [
            1,
            "I helped look after the children at the orphanage.",
            {
              Happiness: 6,
              Respect: 5,
            },
          ],
        ],
      ],
      [
        "Feed the poor",
        [
          [
            1,
            "I handed out bread and soup to the poor.",
            {
              Happiness: 5,
              Respect: 5,
            },
          ],
        ],
      ],
      [
        "Nurse the sick",
        [
          [
            5,
            "I helped nurse the sick at the infirmary.",
            {
              Happiness: 6,
              Smarts: 1,
              Respect: 6,
            },
          ],
          [
            1,
            "I helped nurse the sick and caught a fever myself.",
            {
              Happiness: -4,
              Health: -10,
            },
          ],
        ],
      ],
    ],
  },
];
function eraAct(activity) {
  const done = (state.eraDone ||= {});
  if (activity.needHorse && !hasHorse(activity.needHorse)) {
    return notice("No horse", "You need a riding horse for that. Buy one at the horse market.", null, true);
  } else {
    if (activity.k === "church") {
      play("churchBell");
    }
    if (activity.go) {
      return activity.go();
    } else if (done[activity.k] === state.age) {
      return notice("Not again", "You already did that this year.", null, true);
    } else {
      jCard({
        tag: "Activity",
        iconSrc: activity.ico,
        title: activity.t,
        lead: typeof activity.lead == "function" ? activity.lead() : activity.lead,
        close: true,
        choices: activity.ch.map(([label, outcomes]) => [
          label,
          () => {
            done[activity.k] = state.age;
            if (activity.k === "ride" && /Gallop|jumping/.test(label)) {
              const horse = (state.horses || []).find((item) => breedOf(item).ride);
              if (
                horseAccident(
                  horse,
                  0.03,
                  /jumping/.test(label)
                    ? "caught a hoof on a fence, fell and broke a leg, and had to be put down"
                    : "stepped in a gopher hole at a full gallop, broke a leg and had to be put down",
                )
              ) {
                return;
              }
            }
            eraResult(activity.t, activity.ico, eraRoll(outcomes));
          },
        ]),
      });
      return;
    }
  }
}
const TAVERNS = () =>
  (state.country === "us"
    ? [
        ["fraunces", "Fraunces Tavern", "New York", 1800, "city", null],
        ["absinthe", "The Old Absinthe House", "New Orleans", 1807, "city", null],
        ["planters", "The Planter's House", "St. Louis", 1817, "city", null],
        ["eldorado", "The El Dorado", "San Francisco", 1849, "mining", "ca"],
        ["bucket", "The Bucket of Blood", "Virginia City", 1860, "mining", "nv"],
        ["alamo", "The Alamo Saloon", "Abilene", 1867, "west", null],
        ["longbranch", "The Long Branch Saloon", "Dodge City", 1874, "west", null],
        ["gem", "The Gem Saloon", "Deadwood", 1876, "mining", "sd"],
        ["silverdollar", "The Silver Dollar Saloon", "Leadville", 1879, "mining", "co"],
        ["crystal", "The Crystal Palace", "Tombstone", 1879, "west", null],
      ]
    : [
        ["george", "The George Inn", "London", 1800, "city", null],
        ["brazen", "The Brazen Head", "Dublin", 1800, "city", null],
        ["sheep", "The Sheep Heid Inn", "Edinburgh", 1800, "city", null],
        ["adelphi", "The Adelphi", "Liverpool", 1826, "city", null],
        ["miners", "The Miners Arms", "Merthyr Tydfil", 1800, "mining", "wal"],
        ["star", "The Star Inn", "St Just, Cornwall", 1800, "mining", "cor"],
        ["bell", "The Old Bell", "Derby", 1800, "mining", "der"],
      ]
  )
    .filter((tavern) => yearNow() >= tavern[3])
    .map(([id, name, town, , kind, reg]) => ({
      id: id,
      name: name,
      town: town,
      kind: kind,
      reg: reg,
    }));
const tavernFare = (tavern) =>
  tavern.id === "home"
    ? 0
    : hasHorse("ride")
      ? 0.4
      : tavern.kind === "city"
        ? 1
        : state.country === "us"
          ? 3
          : 1.5;
