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
  sTitle.textContent = FL_I18N.L("MARKET_HORSES_MARKET");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openActivities;
  const items = MARKET.filter((item) => !item.wild);
  sList.innerHTML =
    `<div class="sec">${FL_I18N.L("MARKET_HORSES_FOOD_DRINK")}</div>` +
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
              L("MY_JOB_NOT_ENOUGH_MONEY"),
              L("MARKET_HORSES_YOU_NEED_TO_BUY", { USD: usd(cost), VALUE: count === 1 ? "that" : "those" }),
              null,
              true,
            );
          }
          state.money = cents(state.money - cost);
          pantryAdd(good.id, count);
          renderStats();
          say(L("MARKET_HORSES_I_BOUGHT_AT_THE_MARKET", { VALUE: count === 1 ? "some" : count, TO_LOWER_CASE: good.name.toLowerCase() }));
          notice(
            FL_I18N.L("MARKET_HORSES_BOUGHT"),
            L("MARKET_HORSES_YOU_BOUGHT_FOR_YOU_LL", { COUNT: count, NAME: good.name, USD: usd(cost), VALUE: count === 1 ? "it" : "them" }),
            null,
            true,
          );
        };
        jCard({
          tag: FL_I18N.L("ACCOUNT_MARKET_MARKET"),
          iconSrc: good.ico,
          title: good.name,
          close: true,
          rows: [
            [FL_I18N.L("HOUSING_CARS_PRICE"), usd(eraCash(good.price))],
            [L("MARKET_HORSES_SHELF_LIFE"), keepsTxt(good.keeps)],
            [L("SETUP_AND_BANK_BALANCE"), usd(state.money)],
          ],
          choices: [
            [L("MARKET_HORSES_BUY_1"), () => buy(1)],
            [L("MARKET_HORSES_BUY_5"), () => buy(5)],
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
    `<div class="sec">${FL_I18N.L("MARKET_HORSES_PANTRY")}</div>` +
    [...new Set(pantry.map((entry) => entry.id))]
      .map((id) => {
        const good = marketItem(id);
        const count = pantry.filter((other) => other.id === id).length;
        return `<div class="row" data-pantry="${id}"><img src="${good.ico}" alt=""><div class="t"><b>${good.name} <em>(×${count})</em></b><span>${FL_I18N.L("MARKET_HORSES_TAP_TO_EAT", { TO_LOWER_CASE: keepsTxt(good.keeps).toLowerCase() })}</span></div>${DOTS}</div>`;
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
      tag: FL_I18N.L("MARKET_HORSES_PANTRY"),
      iconSrc: good.ico,
      title: good.name,
      close: true,
      rows: [
        [L("MARKET_HORSES_IN_PANTRY"), pantry.filter((entry) => entry.id === id).length],
        [L("MARKET_HORSES_SHELF_LIFE"), keepsTxt(good.keeps)],
      ],
      choices: [
        [
          /ale|wine|whiskey|coffee|milk/.test(id) ? L("MARKET_HORSES_DRINK_ONE") : L("WALMART_ROLE_EAT_ONE"),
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
              FL_I18N.L("MARKET_HORSES_I_SOME", { VALUE: /ale|wine|whiskey|coffee|milk/.test(id) ? "drank" : "ate", TO_LOWER_CASE: good.name.toLowerCase() }),
            );
            renderStats();
            openAssets();
          },
        ],
        [
          L("MARKET_HORSES_THROW_ONE_AWAY"),
          () => {
            pantry.splice(index, 1);
            say(L("MARKET_HORSES_I_THREW_AWAY_SOME", { TO_LOWER_CASE: good.name.toLowerCase() }));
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
    name: L("MARKET_HORSES_DRAFT_HORSE"),
    set: 5,
    price: 110,
    work: true,
    speed: 20,
    desc: L("MARKET_HORSES_A_BIG_STRONG_WORKHORSE_FOR"),
  },
  {
    k: "mustang",
    name: FL_I18N.L("CARS_MUSTANG"),
    set: 4,
    price: 90,
    ride: true,
    work: true,
    speed: 50,
    desc: L("MARKET_HORSES_A_TOUGH_SURE_FOOTED_HORSE"),
  },
  {
    k: "morgan",
    name: FL_I18N.L("MARKET_HORSES_MORGAN"),
    set: 3,
    price: 175,
    ride: true,
    work: true,
    speed: 55,
    desc: L("MARKET_HORSES_A_VERSATILE_AMERICAN_BREED_GOOD"),
  },
  {
    k: "thoroughbred",
    name: FL_I18N.L("MARKET_HORSES_THOROUGHBRED"),
    set: 1,
    price: 400,
    ride: true,
    speed: 90,
    desc: L("MARKET_HORSES_A_FAST_HIGH_STRUNG_RACEHORSE"),
  },
  {
    k: "arabian",
    name: FL_I18N.L("MARKET_HORSES_ARABIAN"),
    set: 2,
    price: 800,
    ride: true,
    speed: 80,
    desc: L("MARKET_HORSES_A_RARE_BEAUTIFUL_HORSE_WITH"),
  },
];
const HORSE_COATS = {
  a: FL_I18N.L("MARKET_HORSES_GREY"),
  b: FL_I18N.L("MARKET_HORSES_PALOMINO"),
  c: FL_I18N.L("MARKET_HORSES_CHESTNUT"),
  d: FL_I18N.L("AVATAR_AND_BLACK"),
  e: FL_I18N.L("MARKET_HORSES_CREMELLO"),
  f: FL_I18N.L("AVATAR_AND_WHITE"),
  g: FL_I18N.L("MARKET_HORSES_PINTO"),
  h: FL_I18N.L("MARKET_HORSES_PIEBALD"),
  i: FL_I18N.L("MARKET_HORSES_APPALOOSA"),
};
const STABLE_NAMES = [
  FL_I18N.L("SETUP_AND_DUKE"),
  FL_I18N.L("MARKET_HORSES_MAGGIE"),
  L("MARKET_HORSES_OLD_PAINT"),
  FL_I18N.L("MARKET_HORSES_BUCK"),
  FL_I18N.L("MARKET_HORSES_DAISY"),
  FL_I18N.L("MARKET_HORSES_THUNDER"),
  FL_I18N.L("MARKET_HORSES_CHESTER"),
  FL_I18N.L("MARKET_HORSES_BESS"),
  FL_I18N.L("JOBS_MAJOR"),
  FL_I18N.L("MARKET_HORSES_GINGER"),
  FL_I18N.L("SETUP_AND_PRINCE"),
  FL_I18N.L("MARKET_HORSES_BELLE"),
  FL_I18N.L("MARKET_HORSES_DUSTY"),
  FL_I18N.L("MARKET_HORSES_PEPPER"),
  FL_I18N.L("MARKET_HORSES_JACK"),
  FL_I18N.L("MARKET_HORSES_MOLLY"),
  FL_I18N.L("MARKET_HORSES_SULTAN"),
  FL_I18N.L("MARKET_HORSES_COMET"),
  FL_I18N.L("MARKET_HORSES_BLAZE"),
  FL_I18N.L("MARKET_HORSES_NELLIE"),
  FL_I18N.L("MARKET_HORSES_RANGER"),
  FL_I18N.L("MARKET_HORSES_SALLY"),
  FL_I18N.L("JOBS_CAPTAIN"),
  FL_I18N.L("MARKET_HORSES_LADY"),
  FL_I18N.L("MARKET_HORSES_SHADOW"),
  FL_I18N.L("MARKET_HORSES_COPPER"),
  FL_I18N.L("MARKET_HORSES_DOLLY"),
  FL_I18N.L("MARKET_HORSES_REBEL"),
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
  sTitle.textContent = L("MARKET_HORSES_HORSE_MARKET");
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
  sList.innerHTML = `${stable.length ? `<div class="sec">${FL_I18N.L("MARKET_HORSES_YOUR_STABLE")}</div>` + stable.map((horse, index) => `<div class="row" data-myh="${index}"><img src="${horseImg(horse)}" alt=""><div class="t"><b>${horse.name} <em>(${horse.age} yrs)</em></b><span>${FL_I18N.L("MARKET_HORSES_HEALTH", { HORSE_DESC: horseDesc(horse), HEALTH: horse.health })}</span></div>${DOTS}</div>`).join("") : ""}<div class="sec">${FL_I18N.L("MARKET_HORSES_FOR_SALE_FEED_AND_STABLING", { USD: usd(eraCash(30)) })}</div>${market.list.map((horse, index) => `<div class="row" data-buyh="${index}"><img src="${horseImg(horse)}" alt=""><div class="t"><b>${horse.name} <em>(${breedOf(horse).name})</em></b><span>${FL_I18N.L("MARKET_HORSES_YRS_HEALTH", { USD: usd(horse.price), HORSE_COATS: HORSE_COATS[horse.coat], AGE: horse.age, HEALTH: horse.health })}</span></div>${DOTS}</div>`).join("")}`;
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
          tag: L("HOUSING_CARS_HORSE_MARKET"),
          iconSrc: horseImg(horse),
          title: horse.name,
          close: true,
          lead: `${breed.desc}.`,
          bars: [
            [FL_I18N.L("KID_EVENTS_HEALTH"), horse.health],
            [FL_I18N.L("MARKET_HORSES_SPEED"), breed.speed, "#f4c044"],
          ],
          rows: [
            [FL_I18N.L("MARKET_HORSES_BREED"), breed.name],
            [FL_I18N.L("MARKET_HORSES_COAT"), HORSE_COATS[horse.coat]],
            [FL_I18N.L("GAME_HTML_AGE"), FL_I18N.L("MARKET_HORSES_YEARS", { AGE: horse.age })],
            [L("MARKET_HORSES_GOOD_FOR"), [breed.ride && "riding", breed.work && L("MARKET_HORSES_FARM_WORK")].filter(Boolean).join(" and ")],
            [FL_I18N.L("HOUSING_CARS_PRICE"), usd(horse.price)],
            [FL_I18N.L("MARKET_HORSES_UPKEEP"), FL_I18N.L("AVATAR_AND_A_YEAR", { USD: usd(horseUpkeep(horse)) })],
          ],
          choices: [
            [
              L("MARKET_HORSES_BUY_THIS_HORSE"),
              () => {
                if (state.age < 12) {
                  return notice(L("JOBS_AND_TOO_YOUNG_2"), L("MARKET_HORSES_YOU_MUST_BE_AT_LEAST"), null, true);
                }
                if (state.money < horse.price) {
                  return notice(L("MY_JOB_NOT_ENOUGH_MONEY"), FL_I18N.L("MARKET_HORSES_COSTS", { NAME: horse.name, USD: usd(horse.price) }), null, true);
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
                say(L("MARKET_HORSES_I_BOUGHT_A_NAMED", { HORSE_DESC: horseDesc(horse), NAME: horse.name }));
                notice(
                  L("MARKET_HORSES_NEW_HORSE"),
                  L("MARKET_HORSES_YOU_BOUGHT_A_FOR", { NAME: horse.name, HORSE_DESC: horseDesc(horse), USD: usd(horse.price) }),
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
      return notice(L("MARKET_HORSES_NOT_AGAIN"), L("MARKET_HORSES_YOU_ALREADY_DID_THAT_WITH", { NAME: horse.name }), null, true);
    }
    done[key] = 1;
    action();
  };
  const choices = [];
  if (breed.ride) {
    choices.push([
      L("MARKET_HORSES_GO_FOR_A_RIDE"),
      once("ride", () => {
        if (
          !horseAccident(
            horse,
            0.02,
            L("MARKET_HORSES_STEPPED_IN_A_GOPHER_HOLE"),
          )
        ) {
          horse.health = clamp(horse.health + 2);
          eraResult(horse.name, horseImg(horse), [
            1,
            L("MARKET_HORSES_I_WENT_FOR_A_LONG", { NAME: horse.name }),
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
    L("MARKET_HORSES_GROOM_AND_CARE_FOR"),
    once("groom", () => {
      horse.health = clamp(horse.health + rint(5, 10));
      eraResult(horse.name, horseImg(horse), [
        1,
        L("MARKET_HORSES_I_SPENT_THE_AFTERNOON_GROOMING", { NAME: horse.name }),
        {
          Happiness: 3,
        },
      ]);
    }),
  ]);
  if (breed.ride && state.age >= 14) {
    choices.push([
      L("MARKET_HORSES_ENTER_THE_COUNTY_RACE", { USD: usd(eraCash(2)) }),
      once("race", () => {
        if (state.money < eraCash(2)) {
          return notice(L("MY_JOB_NOT_ENOUGH_MONEY"), L("MARKET_HORSES_YOU_CAN_T_AFFORD_THE"), null, true);
        }
        const winChance = Math.min(
          0.8,
          ((breed.speed / 100) * 0.5 * horse.health) / 100 + (state.stats.Health > 70 ? 0.05 : 0),
        );
        const prize = eraCash(rint(20, 80));
        if (chance(winChance)) {
          eraResult(L("MARKET_HORSES_COUNTY_RACE"), horseImg(horse), [
            1,
            L("MARKET_HORSES_WON_THE_COUNTY_RACE_I", { NAME: horse.name, USD: usd(prize) }),
            {
              money: 0,
              cash: prize - eraCash(2),
              Happiness: 10,
              Respect: 4,
            },
          ]);
        } else if (chance(0.06)) {
          state.money = cents(state.money - eraCash(2));
          horseDies(horse, L("MARKET_HORSES_FELL_AT_A_TURN_IN"), true);
        } else {
          eraResult(L("MARKET_HORSES_COUNTY_RACE"), horseImg(horse), [
            1,
            L("MARKET_HORSES_FINISHED_IN_THE_COUNTY_RACE", { NAME: horse.name, ORDINAL_N: ordinalN(rint(2, 8)) }),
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
    FL_I18N.L("MARKET_HORSES_SELL", { USD: usd(horseValue(horse)) }),
    () =>
      iosConfirm(FL_I18N.L("JOBS_AND_CONFIRM"), L("MARKET_HORSES_SELL_FOR", { NAME: horse.name, USD: usd(horseValue(horse)) }), () => {
        const value = horseValue(horse);
        state.horses.splice(index, 1);
        state.money = cents(state.money + value);
        renderStats();
        say(L("MARKET_HORSES_I_SOLD_MY_HORSE_FOR", { NAME: horse.name, USD: usd(value) }));
        (back || openAssets)();
      }),
    "gray",
  ]);
  jCard({
    tag: FL_I18N.L("MARKET_HORSES_STABLE"),
    iconSrc: horseImg(horse),
    title: horse.name,
    close: true,
    lead: FL_I18N.L("MARKET_HORSES_YOUR", { HORSE_DESC: horseDesc(horse) }),
    bars: [
      [FL_I18N.L("KID_EVENTS_HEALTH"), horse.health],
      [FL_I18N.L("MARKET_HORSES_SPEED"), breed.speed, "#f4c044"],
    ],
    rows: [
      [FL_I18N.L("GAME_HTML_AGE"), FL_I18N.L("MARKET_HORSES_YEARS", { AGE: horse.age })],
      [FL_I18N.L("HOUSING_CARS_VALUE"), usd(horseValue(horse))],
      [FL_I18N.L("MARKET_HORSES_UPKEEP"), FL_I18N.L("AVATAR_AND_A_YEAR", { USD: usd(horseUpkeep(horse)) })],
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
      `<div class="sec">${FL_I18N.L("MARKET_HORSES_STABLE")}</div>` +
      stable
        .map(
          (horse, index) =>
            `<div class="row" data-horse="${index}"><img src="${horseImg(horse)}" alt=""><div class="t"><b>${horse.name} <em>(${horse.age} yrs)</em></b><span>${FL_I18N.L("MARKET_HORSES_WORTH", { HORSE_DESC: horseDesc(horse), USD: usd(horseValue(horse)) })}</span></div>${DOTS}</div>`,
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
  say(L("MARKET_HORSES_MY_HORSE", { NAME: horse.name, REASON: reason }));
  const farewell = () =>
    notice(FL_I18N.L("MARKET_HORSES_FAREWELL", { NAME: horse.name }), FL_I18N.L("MARKET_HORSES_YOUR_2", { HORSE_DESC: horseDesc(horse), NAME: horse.name, REASON: reason }), null, true);
  if (immediate) {
    farewell();
  } else {
    queuePopup(farewell);
  }
  if (state.hunt && !hasHorse("ride")) {
    say(L("MARKET_HORSES_I_HAD_TO_CARRY_ON"));
  }
  return true;
}
const horseAccident = (horse, risk, reason) => !!horse && !!chance(risk) && horseDies(horse, reason, true);
// Sicknesses: w = relative chance, old = only from this age up,
// opts = [treatment, cost, chance the horse pulls through], die = how the horse dies.
const HORSE_ILLS = [
  {
    k: "colic",
    name: FL_I18N.L("MARKET_HORSES_COLIC"),
    w: 5,
    lead: (horse) =>
      L("MARKET_HORSES_IS_ROLLING_ON_THE_GROUND", { NAME: horse.name }),
    opts: [
      [L("MARKET_HORSES_SEND_FOR_THE_HORSE_DOCTOR"), 3, 0.78],
      [L("MARKET_HORSES_WALK_THEM_THROUGH_THE_NIGHT"), 0, 0.5],
    ],
    die: L("MARKET_HORSES_DIED_OF_COLIC"),
  },
  {
    k: "strangles",
    name: FL_I18N.L("MARKET_HORSES_STRANGLES"),
    w: 3,
    lead: (horse) =>
      L("MARKET_HORSES_HAS_A_FEVER_AND_SWOLLEN", { NAME: horse.name }),
    opts: [
      [L("MARKET_HORSES_SEND_FOR_THE_HORSE_DOCTOR"), 3, 0.9],
      [L("MARKET_HORSES_KEEP_THEM_APART_AND_NURSE"), 0, 0.72],
    ],
    die: L("MARKET_HORSES_DIED_OF_STRANGLES"),
  },
  {
    k: "lockjaw",
    name: FL_I18N.L("MARKET_HORSES_LOCKJAW"),
    w: 1,
    lead: (horse) =>
      L("MARKET_HORSES_STEPPED_ON_A_RUSTY_NAIL", { NAME: horse.name }),
    opts: [
      [L("MARKET_HORSES_SEND_FOR_THE_HORSE_DOCTOR"), 4, 0.3],
      [L("MARKET_HORSES_KEEP_THEM_IN_A_DARK"), 0, 0.15],
    ],
    die: L("MARKET_HORSES_DIED_OF_LOCKJAW"),
  },
  {
    k: "glanders",
    name: FL_I18N.L("MARKET_HORSES_GLANDERS"),
    w: 1,
    lead: (horse) =>
      L("MARKET_HORSES_THE_HORSE_DOCTOR_SAYS_HAS", { NAME: horse.name }),
    opts: [[L("MARKET_HORSES_HIDE_IT_AND_TRY_TO"), 0, 0.08]],
    die: L("MARKET_HORSES_HAD_GLANDERS_AND_DIED"),
    spread: true,
  },
  {
    k: "founder",
    name: FL_I18N.L("MARKET_HORSES_FOUNDER"),
    w: 2,
    old: 12,
    lead: (horse) =>
      L("MARKET_HORSES_IS_STANDING_ROCKED_BACK_ON", { NAME: horse.name }),
    opts: [
      [L("MARKET_HORSES_SEND_FOR_THE_FARRIER"), 3, 0.65],
      [L("MARKET_HORSES_REST_THEM_IN_SOFT_STRAW"), 0, 0.4],
    ],
    die: L("MARKET_HORSES_FOUNDERED_SO_BADLY_THEY_HAD"),
  },
  {
    k: "leg",
    name: L("MARKET_HORSES_BROKEN_LEG"),
    w: 2,
    lead: (horse) => L("MARKET_HORSES_STEPPED_IN_A_GOPHER_HOLE_2", { NAME: horse.name }),
    opts: [[L("MARKET_HORSES_TRY_TO_SPLINT_IT"), 2, 0.12]],
    die: L("MARKET_HORSES_BROKE_A_LEG_AND_HAD"),
  },
];
function horseIll(horse) {
  const ills = HORSE_ILLS.filter((candidate) => !candidate.old || horse.age > candidate.old);
  const ill = eraRoll(ills.map((entry) => [entry.w, entry]))[1];
  jCard({
    tag: FL_I18N.L("MARKET_HORSES_STABLE"),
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
                      L("MY_JOB_NOT_ENOUGH_MONEY"),
                      L("MARKET_HORSES_THE_HORSE_DOCTOR_WANTS", { USD: usd(price) }),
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
              say(L("MARKET_HORSES_MY_HORSE_PULLED_THROUGH_A", { NAME: horse.name, TO_LOWER_CASE: ill.name.toLowerCase() }));
              return notice(
                L("MARKET_HORSES_PULLED_THROUGH"),
                L("MARKET_HORSES_SURVIVED_THE_THOUGH_IT_TOOK", { NAME: horse.name, TO_LOWER_CASE: ill.name.toLowerCase() }),
                null,
                true,
              );
            }
            horseDies(horse, ill.die, true);
            if (ill.spread) {
              const other = state.horses.find((item) => item !== horse);
              if (other && chance(0.4)) {
                horseDies(other, L("MARKET_HORSES_CAUGHT_GLANDERS_AND_HAD_TO"));
                state.respect = clamp((state.respect ?? 40) - 4);
              }
            }
          }
        },
      ]),
      [
        L("MARKET_HORSES_PUT_THEM_DOWN"),
        () =>
          horseDies(
            horse,
            ill.k === "glanders"
              ? L("MARKET_HORSES_HAD_GLANDERS_AND_WAS_DESTROYED")
              : FL_I18N.L("MARKET_HORSES_WAS_PUT_DOWN_AFTER") +
                  (ill.name === "Broken Leg" ? L("MARKET_HORSES_BREAKING_A_LEG") : L("MARKET_HORSES_A_BOUT_OF", { TO_LOWER_CASE: ill.name.toLowerCase() })),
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
    say(L("MARKET_HORSES_I_COULDN_T_AFFORD_FEED", { VALUE: stable.length > 1 ? "s" : "" }));
  }
  let illQueued = false;
  for (const horse of [...stable]) {
    horse.age++;
    horse.hungry = canPay ? 0 : (horse.hungry || 0) + 1;
    horse.health = clamp(horse.health - rint(0, 5) - (horse.age > 18 ? rint(3, 10) : 0) - (canPay ? 0 : 20));
    if (horse.hungry >= 2) {
      horseDies(horse, L("MARKET_HORSES_STARVED_TO_DEATH_BECAUSE_I"));
      continue;
    }
    if (horse.health <= 0) {
      horseDies(horse, L("MARKET_HORSES_DIED_OF_POOR_HEALTH_AT", { AGE: horse.age }));
      continue;
    }
    if (horse.age > 22 && chance((horse.age - 22) * 0.12)) {
      horseDies(horse, L("MARKET_HORSES_DIED_OF_OLD_AGE_AT", { AGE: horse.age }));
      continue;
    }
    const cause = [
      [0.003, L("MARKET_HORSES_WAS_STRUCK_BY_LIGHTNING_OUT")],
      [state.country === "us" ? 0.007 : 0.002, L("MARKET_HORSES_WAS_BITTEN_BY_A_RATTLESNAKE")],
      [hasBarn ? 0.002 : 0.007, L("MARKET_HORSES_WAS_DRAGGED_DOWN_AND_KILLED")],
      [0.006, L("MARKET_HORSES_ATE_POISONOUS_WEEDS_IN_THE")],
      [0.004, L("MARKET_HORSES_DROWNED_CROSSING_A_FLOODED_RIVER")],
      [0.003, L("MARKET_HORSES_DIED_IN_A_STABLE_FIRE")],
      [hasBarn ? 0.001 : 0.005, L("MARKET_HORSES_FROZE_TO_DEATH_IN_A")],
      [stable.length > 1 ? 0.004 : 0, L("MARKET_HORSES_WAS_KICKED_BY_ANOTHER_HORSE")],
    ].find(([odds]) => chance(odds));
    if (cause) {
      horseDies(horse, cause[1]);
    } else if (chance(0.012)) {
      const index = state.horses.indexOf(horse);
      state.horses.splice(index, 1);
      say(L("MARKET_HORSES_HORSE_THIEVES_STOLE_MY_HORSE", { NAME: horse.name }));
      queuePopup(() =>
        notice(
          L("MARKET_HORSES_HORSE_STOLEN"),
          L("MARKET_HORSES_HORSE_THIEVES_BROKE_INTO_THE", { NAME: horse.name }),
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
  L("MARKET_HORSES_BLACK_JACK"),
  FL_I18N.L("MARKET_HORSES_DUTCH"),
  L("MARKET_HORSES_THE_KID"),
  "Two-Gun",
  "Snake-Eye",
  FL_I18N.L("MARKET_HORSES_RATTLER"),
  FL_I18N.L("ACCOUNT_MARKET_WHISKEY"),
  FL_I18N.L("MARKET_HORSES_RED"),
  FL_I18N.L("MARKET_HORSES_LEFTY"),
  FL_I18N.L("MARKET_HORSES_DOC"),
  "Dead-Eye",
  L("MARKET_HORSES_MAD_DOG"),
  FL_I18N.L("MARKET_HORSES_SMILEY"),
  FL_I18N.L("MARKET_HORSES_GENTLEMAN"),
  FL_I18N.L("MARKET_HORSES_IRON"),
  FL_I18N.L("PETS_COYOTE"),
  FL_I18N.L("MARKET_HORSES_PREACHER"),
  FL_I18N.L("KID_EVENTS_LUCKY"),
  FL_I18N.L("MARKET_HORSES_SCAR"),
  L("MARKET_HORSES_LONG_TOM"),
  L("MARKET_HORSES_BIG_NOSE"),
  FL_I18N.L("CARS_CHEROKEE"),
  FL_I18N.L("MARKET_HORSES_CURLY"),
  FL_I18N.L("JOBS_DEACON"),
];
// Crimes: [name, danger level 1-5, base bounty value in dollars].
const OUTLAW_CRIMES = [
  [L("MARKET_HORSES_HORSE_THEFT"), 1, 40],
  [L("MARKET_HORSES_CATTLE_RUSTLING"), 1, 50],
  [L("MARKET_HORSES_CLAIM_JUMPING"), 1, 40],
  ["counterfeiting", 2, 100],
  [L("MARKET_HORSES_STAGECOACH_ROBBERY"), 2, 150],
  ["a jailbreak", 2, 120],
  ["arson", 2, 100],
  [L("MARKET_HORSES_BANK_ROBBERY"), 3, 300],
  [L("MARKET_HORSES_TRAIN_ROBBERY"), 3, 400],
  ["murder", 4, 500],
  [L("MARKET_HORSES_KILLING_A_LAWMAN"), 5, 1000],
];
const bountyTowns = () =>
  state.country === "us"
    ? [L("MARKET_HORSES_DODGE_CITY"), FL_I18N.L("MARKET_HORSES_TOMBSTONE"), FL_I18N.L("MARKET_HORSES_DEADWOOD"), FL_I18N.L("MARKET_HORSES_ABILENE"), L("MARKET_HORSES_EL_PASO"), FL_I18N.L("MARKET_HORSES_CHEYENNE"), L("CARS_SANTA_FE"), L("MARKET_HORSES_VIRGINIA_CITY")]
    : [
        L("MARKET_HORSES_THE_MINING_CAMP"),
        L("MARKET_HORSES_THE_RIVER_PORT"),
        L("MARKET_HORSES_THE_MARKET_TOWN"),
        L("MARKET_HORSES_THE_MOUNTAIN_PASS"),
        L("MARKET_HORSES_THE_BORDER_VILLAGE"),
        L("MARKET_HORSES_THE_LOGGING_CAMP"),
        L("MARKET_HORSES_THE_COAL_TOWN"),
        L("MARKET_HORSES_THE_FISHING_HARBOR"),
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
    ? FL_I18N.L("MARKET_HORSES_AND", { JOIN: outlaw.crimes.slice(0, -1).join(", "), CRIMES: outlaw.crimes[outlaw.crimes.length - 1] })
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
  sTitle.textContent = FL_I18N.L("MARKET_HORSES_WANTED");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openJobScreen;
  const outlaws = bountyBoard();
  const hunt = state.hunt;
  sList.innerHTML = `${hunt ? `<div class="sec">${FL_I18N.L("MARKET_HORSES_YOUR_HUNT")}</div><div class="row" data-hunt="1"><canvas class="wb-face" width="250" height="250"></canvas><div class="t"><b>${outlawName(hunt.o)}</b><span>${FL_I18N.L("MARKET_HORSES_DAY_OF_IN", { VALUE: hunt.day + 1, DAYS: hunt.days, TOWN: hunt.town })}</span></div>${CHEV}</div>` : ""}<div class="sec">${FL_I18N.L("MARKET_HORSES_WANTED_POSTERS_CAUGHT_HUNTS_LEFT", { BOUNTY_COUNT: state.bountyCount || 0, MAX: Math.max(0, 4 - (state.bountyYear && state.bountyYear.age === state.age ? state.bountyYear.n : 0)) })}</div>${outlaws.map((outlaw, index) => `<div class="row" data-wo="${index}"><canvas class="wb-face" width="250" height="250"></canvas><div class="t"><b>${outlawName(outlaw)}</b><span>${usd(outlawReward(outlaw))} · ${outlaw.deadOk ? L("MARKET_HORSES_DEAD_OR_ALIVE") : L("MARKET_HORSES_ALIVE_ONLY")} · ${crimeList(outlaw)}</span></div>${DOTS}</div>`).join("")}`;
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
  ev.innerHTML = `<div class="jcw"><div class="jm-x" id="wpX" style="left:-14px;top:-14px">${X_RED}</div>
      <div class="wp"><div class="wp-h">${FL_I18N.L("MARKET_HORSES_WANTED")}</div><div class="wp-sub">${outlaw.deadOk ? L("MARKET_HORSES_DEAD_OR_ALIVE_2") : FL_I18N.L("MARKET_HORSES_ALIVE")}</div><div class="wp-pic"></div>
        <div class="wp-name">${outlawName(outlaw)}</div><div class="wp-crime">${FL_I18N.L("MARKET_HORSES_FOR", { CRIME_LIST: crimeList(outlaw) })}</div>
        <div class="wp-rew">${FL_I18N.L("MARKET_HORSES_REWARD", { USD: usd(outlawReward(outlaw)) })}</div><div class="wp-seen">${FL_I18N.L("MARKET_HORSES_LAST_SEEN_NEAR_DANGER", { SEEN: outlaw.seen, REPEAT: "★".repeat(outlaw.danger), REPEAT_2: "☆".repeat(5 - outlaw.danger) })}</div></div>
      <button class="jm-apply ev-btn" id="wpGo">${state.hunt ? (state.hunt.o.id === outlaw.id ? L("MARKET_HORSES_CONTINUE_THE_HUNT") : L("MARKET_HORSES_ALREADY_ON_A_HUNT")) : L("MARKET_HORSES_TAKE_THE_BOUNTY")}</button></div>`;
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
      return notice(L("MARKET_HORSES_ALREADY_HUNTING"), L("MARKET_HORSES_FINISH_HUNTING_FIRST", { OUTLAW_NAME: outlawName(state.hunt.o) }), null, true);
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
        L("MARKET_HORSES_ENOUGH_FOR_ONE_YEAR"),
        L("MARKET_HORSES_EACH_HUNT_TAKES_WEEKS_ON"),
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
      say(L("MARKET_HORSES_I_TOOK_THE_BOUNTY_ON", { OUTLAW_NAME: outlawName(outlaw), CRIME_LIST: crimeList(outlaw) }));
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
    say(L("MARKET_HORSES_THE_TRAIL_OF_WENT_COLD", { OUTLAW_NAME: outlawName(outlaw) }));
    notice(
      L("MARKET_HORSES_TRAIL_GONE_COLD"),
      L("MARKET_HORSES_YOU_LOST_THE_TRAIL_OF", { OUTLAW_NAME: outlawName(outlaw) }),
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
    L("MARKET_HORSES_SAYS_WAS_SEEN_RIDING_TOWARD", { SOURCE: source, FIRST: hunt.o.first, TOWN: town }),
    L("MARKET_HORSES_HEARD_IS_HOLED_UP_NEAR", { SOURCE: source, FIRST: hunt.o.first, TOWN: town }),
    L("MARKET_HORSES_ACCORDING_TO_HAS_FRIENDS_IN", { TO_LOWER_CASE: source.toLowerCase(), FIRST: hunt.o.first, TOWN: town }),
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
  sTitle.textContent = FL_I18N.L("MARKET_HORSES_TRACKING");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openWantedBoard;
  const outlaw = hunt.o;
  const asked = (hunt.asked[hunt.town] ||= {});
  const trackRow = (key, img, title, detail, done) =>
    `<div class="row${done ? " dis" : ""}" data-ht="${key}"><img src="${img}" alt=""><div class="t"><b>${title}</b><span>${detail}</span></div>${done ? "" : DOTS}</div>`;
  sList.innerHTML = `<div class="row" data-ht="poster"><canvas class="wb-face" width="250" height="250"></canvas><div class="t"><b>${outlawName(outlaw)}</b><span>${FL_I18N.L("MARKET_HORSES_DAY_OF", { USD: usd(outlawReward(outlaw)), L: outlaw.deadOk ? L("MARKET_HORSES_DEAD_OR_ALIVE") : L("MARKET_HORSES_ALIVE_ONLY"), VALUE: hunt.day + 1, DAYS: hunt.days })}</span></div>${DOTS}</div><div class="sec">${FL_I18N.L("MARKET_HORSES_YOU_RE_IN", { TOWN: hunt.town })}</div>${trackRow("saloon", "jobev/beer-mugs.png", L("MARKET_HORSES_ASK_AT_THE_SALOON"), L("MARKET_HORSES_BUY_A_DRINK_FOR_AND", { USD: usd(eraCash(0.1)) }), asked.saloon)}${trackRow("sheriff", "jobev/policeman.png", L("MARKET_HORSES_QUESTION_THE_SHERIFF"), L("MARKET_HORSES_THE_LAW_USUALLY_KNOWS_SOMETHING"), asked.sheriff)}${trackRow("livery", "pets/horse3c.png", L("MARKET_HORSES_CHECK_THE_LIVERY_STABLE"), L("MARKET_HORSES_STABLEHANDS_REMEMBER_EVERY_RIDER"), asked.livery)}${trackRow("informant", "jobev/money-bag.png", L("MARKET_HORSES_PAY_AN_INFORMANT"), L("MARKET_HORSES_FOR_RELIABLE_WORD", { USD: usd(eraCash(5)) }), asked.informant)}${trackRow("search", "jobev/magnifier.png", FL_I18N.L("MARKET_HORSES_SEARCH", { TOWN: hunt.town }), L("MARKET_HORSES_LOOK_FOR_S_HIDEOUT_HERE", { FIRST: outlaw.first }))}${trackRow("ride", state.horses && state.horses.length ? horseImg(state.horses[0]) : "jobev/boot.png", L("MARKET_HORSES_RIDE_TO_ANOTHER_TOWN"), state.horses && state.horses.length ? L("MARKET_HORSES_TAKES_A_DAY_ON", { NAME: state.horses[0].name }) : L("MARKET_HORSES_NO_HORSE_SO_WALKING_TAKES"))}${trackRow("quit", "jobev/scroll.png", L("MARKET_HORSES_GIVE_UP_THE_HUNT"), L("MARKET_HORSES_LET_SOMEONE_ELSE_COLLECT_THIS"))}${hunt.clues.length ? `<div class="sec">${FL_I18N.L("MARKET_HORSES_CLUES")}</div>` + hunt.clues.map((clue) => `<div class="row"><img src="jobev/notebook.png" alt=""><div class="t"><span>${clue}</span></div></div>`).join("") : ""}`;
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
    return iosConfirm(L("KID_EVENTS_GIVE_UP"), L("MARKET_HORSES_GIVE_UP_HUNTING", { OUTLAW_NAME: outlawName(outlaw) }), () => {
      state.hunt = null;
      say(L("MARKET_HORSES_I_GAVE_UP_HUNTING", { OUTLAW_NAME: outlawName(outlaw) }));
      openWantedBoard();
    });
  }
  if (choice === "ride") {
    return jCard({
      tag: FL_I18N.L("MARKET_HORSES_TRACKING_2"),
      iconSrc: "jobev/map.png",
      title: L("MARKET_HORSES_RIDE_TO"),
      close: true,
      lead: L("MARKET_HORSES_WHERE_WILL_YOU_RIDE"),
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
                horseDies(horse, L("MARKET_HORSES_WAS_SHOT_OUT_FROM_UNDER", { FIRST: outlaw.first }));
              }
              return bountyHurt(
                L("MARKET_HORSES_S_GANG_AMBUSHED_ME_ON", { FIRST: outlaw.first, TOWN: town }),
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
        hunt.clues.unshift(L("MARKET_HORSES_WORD_IS_HEARD_SOMEONE_WAS", { FIRST: outlaw.first }));
      }
      return notice(
        L("MARKET_HORSES_NOTHING_HERE"),
        L("MARKET_HORSES_YOU_SEARCHED_FROM_END_TO", { TOWN: hunt.town, FIRST: outlaw.first }),
        openHuntTrack,
        true,
      );
    }
  }
  const option = {
    saloon: [0.55, L("MARKET_HORSES_A_DRUNK_AT_THE_SALOON"), eraCash(0.1)],
    sheriff: [0.75, L("MARKET_HORSES_THE_SHERIFF"), 0],
    livery: [0.6, L("MARKET_HORSES_THE_STABLEHAND"), 0],
    informant: [0.92, L("MARKET_HORSES_YOUR_INFORMANT"), eraCash(5)],
  }[choice];
  if (option[2] && state.money < option[2]) {
    return notice(L("MY_JOB_NOT_ENOUGH_MONEY"), L("ACCOUNT_MARKET_YOU_NEED", { USD: usd(option[2]) }), null, true);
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
      L("MARKET_HORSES_A_FRIEND_OF_STARTED_A", { FIRST: outlaw.first }),
      rint(5, 14),
      openHuntTrack,
    );
  }
  const result = chance(choice === "sheriff" ? 0.85 : 0.9)
    ? huntClue(hunt, option[0], option[1])
    : L("MARKET_HORSES_DIDN_T_KNOW_ANYTHING_USEFUL", { OPTION: option[1] });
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
    return setTimeout(() => die(L("MARKET_HORSES_BEING_SHOT_WHILE_HUNTING_AN")), 400);
  }
  notice(FL_I18N.L("WAR_AND_WOUNDED"), text, after, true);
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
        L("MARKET_HORSES_WINGED_YOU_AND_BOLTED_FOR", { FIRST: outlaw.first, VALUE: outlaw.g === "f" ? "her" : "his" }),
        rint(5, 12),
      );
    } else {
      bountyHurt(L("MARKET_HORSES_SHOT_ME_IN_A_GUNFIGHT", { OUTLAW_NAME: outlawName(outlaw) }), rint(15, 25) + outlaw.danger * 6, () => {
        state.hunt = null;
        openOccupation();
      });
      say(L("MARKET_HORSES_GOT_AWAY_AFTER_SHOOTING_ME", { OUTLAW_NAME: outlawName(outlaw) }));
      return;
    }
  };
  jCard({
    tag: FL_I18N.L("MARKET_HORSES_SHOWDOWN"),
    iconSrc: "jobev/gun.png",
    title: FL_I18N.L("MARKET_HORSES_FOUND", { FIRST: outlaw.first }),
    person: {
      name: outlawName(outlaw),
      look: outlaw.look,
      g: outlaw.g,
      age: outlaw.age,
      mood: "angry",
    },
    lead: `${FL_I18N.L("MARKET_HORSES_YOU_FIND_HIDING_OUT_IN", { OUTLAW_NAME: outlawName(outlaw), TOWN: hunt.town, VALUE: outlaw.g === "f" ? "She" : "He", VALUE_2: outlaw.g === "f" ? "her" : "his", VALUE_3: outlaw.g === "f" ? "her" : "his" })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
    choices: [
      [L("MARKET_HORSES_DRAW_YOUR_GUN"), draw],
      [
        L("MARKET_HORSES_ORDER_A_SURRENDER"),
        () =>
          chance(Math.max(0.05, 0.25 + (state.respect ?? 40) / 200 - outlaw.danger * 0.06))
            ? bountyWin(hunt, false)
            : chance(0.5)
              ? draw()
              : outlawChase(
                  hunt,
                  L("MARKET_HORSES_LAUGHED_AND_RAN_FOR_HORSE", { FIRST: outlaw.first, VALUE: outlaw.g === "f" ? "her" : "his" }),
                ),
      ],
      [
        L("MARKET_HORSES_SNEAK_UP_AND_TIE_THEM"),
        () =>
          chance(Math.max(0.08, 0.42 + skill * 0.002 - outlaw.danger * 0.06))
            ? bountyWin(hunt, false)
            : outlawChase(hunt, L("MARKET_HORSES_HEARD_YOU_COMING_AND_FLED", { FIRST: outlaw.first })),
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
  say(L("MARKET_HORSES_I_KILLED_BUT_THE_BOUNTY", { OUTLAW_NAME: outlawName(outlaw) }));
  notice(
    L("MARKET_HORSES_NO_REWARD"),
    `${FL_I18N.L("MARKET_HORSES_IS_DEAD_BUT_THE_POSTER", { OUTLAW_NAME: outlawName(outlaw) })} <b>alive</b>${FL_I18N.L("MARKET_HORSES_THE_SHERIFF_REFUSED_TO_PAY")}`,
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
    ? L("MARKET_HORSES_SHOT_DEAD", { OUTLAW_NAME: outlawName(outlaw) })
    : captured
      ? L("MARKET_HORSES_WOUNDED_AND_CAPTURED", { OUTLAW_NAME: outlawName(outlaw) })
      : L("MARKET_HORSES_CAPTURED_ALIVE", { OUTLAW_NAME: outlawName(outlaw) });
  say(L("MARKET_HORSES_I_AND_COLLECTED_THE_BOUNTY", { OUTCOME: outcome, USD: usd(reward) }));
  notice(
    L("MARKET_HORSES_BOUNTY_COLLECTED"),
    `${FL_I18N.L("MARKET_HORSES_YOU", { OUTCOME: outcome })}<br><br>${FL_I18N.L("MARKET_HORSES_THE_SHERIFF_PAID_YOU_THE", { USD: usd(reward) })}`,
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
    return setTimeout(() => die(L("MARKET_HORSES_BEING_SHOT_BY_AN_OUTLAW")), 400);
  }
  const mount = (state.horses || [])
    .filter((horse) => breedOf(horse).ride)
    .sort((horse, other) => breedOf(other).speed - breedOf(horse).speed)[0];
  if (!mount) {
    say(L("MARKET_HORSES_ESCAPED_ON_HORSEBACK_WHILE_I", { OUTLAW_NAME: outlawName(outlaw) }));
    outlaw.hide = pickR(bountyTowns());
    return notice(
      FL_I18N.L("MARKET_HORSES_ESCAPED"),
      `${text}<br><br>${FL_I18N.L("MARKET_HORSES_YOU_HAVE_NO_RIDING_HORSE", { FIRST: outlaw.first })}`,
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
    ev.innerHTML = `<div class="jcw"><div class="jm-tag" style="margin-top:12px">${FL_I18N.L("MONEY_AND_CHASE")}</div><h4><img src="${horseImg(mount)}" alt=""><span>${FL_I18N.L("MARKET_HORSES_CHASE")}</span></h4>
        <div class="lead">${note}</div>
        <div class="ch-track"><img class="ch-him" src="${rivalImg}" style="left:${Math.min(80, 30 + race.gap * 0.55)}%"><img class="ch-me" src="${horseImg(mount)}" style="left:${Math.max(0, 22 - race.gap * 0.2)}%"></div>
        <div class="ev-bars pct"><b>${FL_I18N.L("MARKET_HORSES_GAP")}</b><i><u style="width:${Math.max(2, race.gap)}%;background:#c0632b"></u></i><em>${Math.round(race.gap)}</em><b>${FL_I18N.L("MARKET_HORSES_S_WIND", { NAME: mount.name })}</b><i><u style="width:${Math.max(2, race.stamina)}%"></u></i><em>${Math.round(race.stamina)}</em></div>
        <button class="jm-apply ev-btn" data-ch="spur">${FL_I18N.L("MARKET_HORSES_SPUR_ON", { NAME: mount.name })}</button><button class="jm-apply ev-btn" data-ch="cut">${FL_I18N.L("MARKET_HORSES_CUT_THROUGH_THE_BRUSH")}</button><button class="jm-apply ev-btn" data-ch="shoot">${FL_I18N.L("MARKET_HORSES_FIRE_AT", { FIRST: outlaw.first })}</button></div>`;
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
        horseDies(mount, L("MARKET_HORSES_WAS_RIDDEN_PAST_EXHAUSTION_IN"), true);
        return;
      }
      race.gap -= speed * 0.32 * (race.stamina > 20 ? 1 : 0.4) * (0.7 + Math.random() * 0.6);
      race.stamina -= rint(14, 22);
      message = L("MARKET_HORSES_YOU_SPUR_ON_AND_CLOSE", { NAME: mount.name });
    }
    if (choice === "cut") {
      if (chance(0.55)) {
        race.gap -= 28;
        message = L("MARKET_HORSES_YOU_CUT_THROUGH_THE_BRUSH");
      } else {
        const brushDamage = rint(10, 22);
        state.stats.Health = clamp(state.stats.Health - brushDamage);
        renderStats();
        hurt();
        race.gap += 15;
        message = L("MARKET_HORSES_STUMBLED_IN_THE_BRUSH_AND", { NAME: mount.name });
        if (
          chance(0.2) &&
          (evWrap.classList.remove("open"), (outlaw.hide = pickR(bountyTowns())), state.stats.Health > 0)
        ) {
          horseDies(mount, L("MARKET_HORSES_BROKE_A_LEG_IN_THE"), true);
          return;
        }
        if (state.stats.Health <= 0) {
          evWrap.classList.remove("open");
          state.hunt = null;
          return setTimeout(() => die(L("MARKET_HORSES_A_FALL_FROM_A_HORSE")), 400);
        }
      }
    }
    if (choice === "shoot") {
      play("gunshot");
      const hitChance = Math.max(0.08, 0.22 + (bestGun().acc - 60) * 0.006 - race.gap * 0.003);
      if (chance(hitChance)) {
        evWrap.classList.remove("open");
        say(L("MARKET_HORSES_I_SHOT_OFF_HORSE_DURING", { OUTLAW_NAME: outlawName(outlaw), VALUE: outlaw.g === "f" ? "her" : "his" }));
        if (outlaw.deadOk || chance(0.5)) {
          return bountyWin(hunt, outlaw.deadOk, !outlaw.deadOk);
        } else {
          return bountyKilledAliveOnly(hunt);
        }
      }
      race.gap -= 4;
      message = L("MARKET_HORSES_YOUR_SHOT_WENT_WIDE");
    }
    race.gap += outlaw.speed * 0.22 * (0.6 + Math.random() * 0.8);
    race.stamina = Math.max(0, race.stamina + 4);
    if (outlaw.danger >= 3 && chance(0.15)) {
      const gunDamage = rint(6, 15);
      state.stats.Health = clamp(state.stats.Health - gunDamage);
      renderStats();
      hurt();
      play("gunshot");
      message += FL_I18N.L("MARKET_HORSES_FIRES_BACK_AND_GRAZES_YOU", { FIRST: outlaw.first });
      if (state.stats.Health <= 0) {
        evWrap.classList.remove("open");
        state.hunt = null;
        return setTimeout(() => die(L("MARKET_HORSES_BEING_SHOT_BY", { OUTLAW_NAME: outlawName(outlaw) })), 400);
      }
    }
    if (race.gap <= 0) {
      evWrap.classList.remove("open");
      play("horseNeigh");
      say(L("MARKET_HORSES_I_RAN_DOWN_ON_HORSEBACK", { OUTLAW_NAME: outlawName(outlaw) }));
      return bountyWin(hunt, false);
    } else if (race.gap >= 100 || race.round >= 7) {
      evWrap.classList.remove("open");
      outlaw.hide = pickR(bountyTowns());
      hunt.clues.unshift(L("MARKET_HORSES_ESCAPED_YOUR_CHASE_AND_FLED", { FIRST: outlaw.first }));
      say(L("MARKET_HORSES_OUTRAN_ME_ON_HORSEBACK", { OUTLAW_NAME: outlawName(outlaw) }));
      return notice(
        L("MARKET_HORSES_GOT_AWAY"),
        L("MARKET_HORSES_OUTRAN_YOU_AND_DISAPPEARED_OVER", { FIRST: outlaw.first }),
        openHuntTrack,
        true,
      );
    } else {
      showChase(message);
      return;
    }
  };
  evWrap.classList.remove("open");
  setTimeout(() => showChase(L("MARKET_HORSES_YOU_LEAP_ONTO_AND_GIVE", { TEXT: text, NAME: mount.name })), 60);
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
    t: L("MARKET_HORSES_VISIT_THE_MARKET"),
    s: L("MARKET_HORSES_BUY_GOODS_FOOD_AND_NECESSITIES"),
    ico: "emoji/1f9fa.png",
    age: 6,
    go: openMarket,
  },
  {
    k: "horses",
    t: L("MARKET_HORSES_VISIT_THE_HORSE_MARKET"),
    s: L("HOUSING_CARS_BUY_RIDE_RACE_AND_CARE"),
    ico: "pets/horse3c.png",
    age: 10,
    go: () => openHorseMarket(),
  },
  {
    k: "church",
    t: L("MARKET_HORSES_ATTEND_CHURCH"),
    s: L("MARKET_HORSES_PRAY_SEEK_GUIDANCE_IMPROVE_RESPECT"),
    ico: "emoji/26ea.png",
    age: 4,
    lead: L("MARKET_HORSES_THE_CHURCH_BELLS_RING_ACROSS"),
    ch: [
      [
        L("MARKET_HORSES_PRAY_QUIETLY"),
        [
          [
            1,
            L("MARKET_HORSES_I_PRAYED_QUIETLY_AT_CHURCH"),
            {
              Happiness: 5,
              Respect: 3,
            },
          ],
        ],
      ],
      [
        L("MARKET_HORSES_SING_THE_HYMNS"),
        [
          [
            3,
            L("MARKET_HORSES_I_SANG_THE_HYMNS_AT"),
            {
              Happiness: 6,
              Respect: 4,
            },
          ],
          [
            1,
            L("MARKET_HORSES_I_SANG_THE_HYMNS_SO"),
            {
              Happiness: -2,
            },
          ],
        ],
      ],
      [
        L("MARKET_HORSES_CONFESS_MY_SINS"),
        [
          [
            1,
            L("MARKET_HORSES_I_CONFESSED_MY_SINS_TO"),
            {
              Happiness: 8,
              Respect: 2,
            },
          ],
        ],
      ],
      [
        L("MARKET_HORSES_GOSSIP_IN_THE_PEWS"),
        [
          [
            1,
            L("MARKET_HORSES_I_WHISPERED_GOSSIP_IN_THE"),
            {
              Happiness: 4,
            },
          ],
          [
            1,
            L("MARKET_HORSES_I_WAS_CAUGHT_GOSSIPING_IN"),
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
    t: L("MARKET_HORSES_GO_HORSEBACK_RIDING"),
    s: L("MARKET_HORSES_RIDE_FOR_LEISURE_OR_SKILL"),
    ico: "pets/horse1c.png",
    age: 8,
    needHorse: "ride",
    lead: L("MARKET_HORSES_THE_STABLE_BOY_SADDLES_A"),
    ch: [
      [
        L("MARKET_HORSES_TAKE_A_GENTLE_RIDE"),
        [
          [
            1,
            L("MARKET_HORSES_I_TOOK_A_GENTLE_RIDE"),
            {
              Happiness: 5,
              Health: 2,
            },
          ],
        ],
      ],
      [
        L("MARKET_HORSES_GALLOP_ACROSS_THE_FIELDS"),
        [
          [
            3,
            L("MARKET_HORSES_I_GALLOPED_ACROSS_THE_FIELDS"),
            {
              Happiness: 9,
              Health: 3,
            },
          ],
          [
            1,
            L("MARKET_HORSES_I_WAS_THROWN_FROM_MY"),
            {
              Happiness: -6,
              Health: -12,
            },
          ],
        ],
      ],
      [
        L("MARKET_HORSES_PRACTICE_JUMPING_FENCES"),
        [
          [
            2,
            L("MARKET_HORSES_I_PRACTICED_JUMPING_FENCES_ON"),
            {
              Happiness: 5,
              Smarts: 2,
            },
          ],
          [
            1,
            L("MARKET_HORSES_MY_HORSE_REFUSED_A_FENCE"),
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
    t: L("MARKET_HORSES_COURT_SOMEONE"),
    s: L("MARKET_HORSES_PURSUE_A_ROMANTIC_RELATIONSHIP"),
    ico: "emoji/2764-fe0f.png",
    age: 16,
    go: () => eraCourt(),
  },
  {
    k: "paper",
    t: L("MARKET_HORSES_READ_THE_NEWSPAPER"),
    s: L("MARKET_HORSES_STAY_INFORMED_ABOUT_LOCAL_AND"),
    ico: "emoji/1f4f0.png",
    age: 8,
    lead: () =>
      L("MARKET_HORSES_THE_PAPER_BOY_IS_SHOUTING", { PICK_R: pickR([L("MARKET_HORSES_RAILWAY_TO_REACH_THE_COUNTY"), L("MARKET_HORSES_CHOLERA_OUTBREAK_IN_THE_CITY"), L("MARKET_HORSES_GRAIN_PRICES_FALL_AGAIN"), L("MARKET_HORSES_NEW_STEAMSHIP_CROSSES_THE_OCEAN"), L("MARKET_HORSES_BANK_ROBBERS_STILL_AT_LARGE"), L("MARKET_HORSES_FACTORY_WORKERS_STRIKE_FOR_BETTER"), L("MARKET_HORSES_TELEGRAPH_LINE_OPENS_TO_THE")]), USD: usd(eraCash(0.02)) }),
    ch: [
      [
        L("MARKET_HORSES_READ_THE_FRONT_PAGE"),
        [
          [
            1,
            L("MARKET_HORSES_I_READ_THE_FRONT_PAGE"),
            {
              Smarts: 3,
              money: -0.02,
            },
          ],
        ],
      ],
      [
        L("MARKET_HORSES_READ_THE_SOCIETY_PAGES"),
        [
          [
            1,
            L("MARKET_HORSES_I_READ_THE_SOCIETY_PAGES"),
            {
              Happiness: 3,
              Smarts: 1,
              money: -0.02,
            },
          ],
        ],
      ],
      [
        L("MARKET_HORSES_READ_THE_CLASSIFIEDS"),
        [
          [
            1,
            L("MARKET_HORSES_I_READ_THE_CLASSIFIEDS_AND"),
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
    t: L("MARKET_HORSES_WORK_EXTRA_HOURS"),
    s: L("MARKET_HORSES_EARN_MORE_MONEY"),
    ico: "emoji/1f528.png",
    age: 8,
    go: () => eraExtra(),
  },
  {
    k: "tavern",
    t: L("MARKET_HORSES_VISIT_A_TAVERN"),
    s: L("MARKET_HORSES_DRINK_SOCIALIZE_AND_MEET_PEOPLE"),
    ico: "emoji/1f37a.png",
    age: 16,
    go: () => openTaverns(),
  },
  {
    k: "timber",
    t: FL_I18N.L("MARKET_HORSES_WOODCUTTING"),
    s: L("MARKET_HORSES_FELL_TREES_AND_SELL_THE"),
    ico: "timber/axe-felling.png",
    age: 12,
    go: () => openTimber(),
  },
  {
    k: "farm",
    t: FL_I18N.L("JOBS_FARM"),
    s: L("MARKET_HORSES_BUY_LAND_PLANT_CROPS_AND"),
    ico: "jobev/wheat.png",
    age: 16,
    go: () => openFarm(),
  },
  {
    k: "biz",
    t: L("MARKET_HORSES_BUSINESS_INDUSTRY"),
    s: L("MARKET_HORSES_START_A_COMPANY_HIRE_WORKERS"),
    ico: "freelife/apple/1f4bc.png",
    age: 18,
    go: () => openBusiness(),
  },
  {
    k: "invent",
    t: FL_I18N.L("MARKET_HORSES_INVENTING"),
    s: L("MARKET_HORSES_TINKER_IN_YOUR_WORKSHOP_AND"),
    ico: "freelife/apple/1f9ea.png",
    age: 12,
    go: () => openInventing(),
  },
  {
    k: "mine",
    t: L("WAR_AND_MINING_PROSPECTING"),
    s: L("MARKET_HORSES_FIND_CAVES_DIG_ORE_AND"),
    ico: "mining/pick1.png",
    age: 12,
    go: () => openMining(),
  },
  {
    k: "hunt",
    t: L("MARKET_HORSES_HUNTING_FISHING"),
    s: L("MARKET_HORSES_HUNT_GAME_FISH_AND_SELL"),
    ico: "2018/emoji/1f98c.png",
    age: 6,
    go: () => openHunting(),
  },
  {
    k: "sew",
    t: FL_I18N.L("MARKET_HORSES_SEW"),
    s: L("MARKET_HORSES_MAKE_OR_REPAIR_CLOTHING"),
    ico: "emoji/1f9f5.png",
    age: 8,
    lead: L("MARKET_HORSES_YOU_FETCH_YOUR_NEEDLE_AND"),
    ch: [
      [
        L("MARKET_HORSES_MEND_MY_CLOTHES"),
        [
          [
            1,
            L("MARKET_HORSES_I_MENDED_THE_HOLES_IN"),
            {
              Looks: 3,
              Happiness: 2,
            },
          ],
        ],
      ],
      [
        L("MARKET_HORSES_SEW_SOMETHING_TO_SELL"),
        [
          [
            2,
            L("MARKET_HORSES_I_SEWED_A_SHIRT_AND"),
            {
              money: 0.75,
              Happiness: 2,
            },
          ],
          [
            1,
            L("MARKET_HORSES_I_SEWED_A_SHIRT_BUT"),
            {
              Happiness: -2,
            },
          ],
        ],
      ],
      [
        L("MARKET_HORSES_EMBROIDER_A_SAMPLER"),
        [
          [
            1,
            L("MARKET_HORSES_I_EMBROIDERED_A_PRETTY_SAMPLER"),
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
    t: L("MARKET_HORSES_ATTEND_A_TOWN_FAIR"),
    s: L("MARKET_HORSES_ENJOY_FOOD_GAMES_AND_ENTERTAINMENT"),
    ico: "freelife/apple/1f3aa.png",
    age: 4,
    lead: () => L("MARKET_HORSES_THE_TOWN_FAIR_HAS_COME", { USD: usd(eraCash(0.1)) }),
    ch: [
      [
        L("MARKET_HORSES_RIDE_THE_CAROUSEL"),
        [
          [
            1,
            L("MARKET_HORSES_I_RODE_THE_CAROUSEL_AT"),
            {
              Happiness: 6,
              money: -0.1,
            },
          ],
        ],
      ],
      [
        L("MARKET_HORSES_ENTER_THE_PIE_CONTEST"),
        [
          [
            1,
            L("MARKET_HORSES_I_WON_THE_PIE_CONTEST"),
            {
              Happiness: 10,
              Respect: 4,
              money: 2,
            },
          ],
          [
            3,
            L("MARKET_HORSES_I_ENTERED_THE_PIE_CONTEST"),
            {
              Happiness: 2,
              money: -0.1,
            },
          ],
        ],
      ],
      [
        L("MARKET_HORSES_WATCH_THE_STRONGMAN"),
        [
          [
            1,
            L("MARKET_HORSES_I_WATCHED_THE_STRONGMAN_BEND"),
            {
              Happiness: 4,
              money: -0.1,
            },
          ],
        ],
      ],
      [
        L("MARKET_HORSES_VISIT_THE_FORTUNE_TELLER"),
        [
          [
            1,
            L("MARKET_HORSES_THE_FORTUNE_TELLER_AT_THE"),
            {
              Happiness: 3,
              money: -0.1,
            },
          ],
          [
            1,
            L("MARKET_HORSES_THE_FORTUNE_TELLER_AT_THE_2"),
            {
              Happiness: 5,
              money: -0.1,
            },
          ],
          [
            1,
            L("MARKET_HORSES_THE_FORTUNE_TELLER_AT_THE_3"),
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
    t: L("MARKET_HORSES_WRITE_A_LETTER"),
    s: L("MARKET_HORSES_KEEP_IN_TOUCH_WITH_FAMILY"),
    ico: "freelife/apple/2709-fe0f.png",
    age: 7,
    go: () => eraLetter(),
  },
  {
    k: "society",
    t: L("MARKET_HORSES_JOIN_A_SOCIETY"),
    s: L("MARKET_HORSES_ACCUMULATE_KNOWLEDGE_OR_STATUS"),
    ico: "emoji/1f3a9.png",
    age: 18,
    go: () => eraSociety(),
  },
  {
    k: "music",
    t: L("MARKET_HORSES_PLAY_AN_INSTRUMENT"),
    s: L("MARKET_HORSES_PRACTICE_A_MUSICAL_INSTRUMENT"),
    ico: "emoji/1f3bb.png",
    age: 6,
    lead: L("MARKET_HORSES_YOU_PICK_UP_AN_INSTRUMENT"),
    ch: [
      [
        L("MARKET_HORSES_PRACTICE_THE_PIANO"),
        [
          [
            1,
            L("MARKET_HORSES_I_PRACTICED_THE_PIANO_FOR"),
            {
              Happiness: 4,
              Smarts: 3,
            },
          ],
        ],
      ],
      [
        L("MARKET_HORSES_PLAY_THE_VIOLIN"),
        [
          [
            2,
            L("MARKET_HORSES_I_PLAYED_THE_VIOLIN_BEAUTIFULLY"),
            {
              Happiness: 5,
              Smarts: 2,
            },
          ],
          [
            1,
            L("MARKET_HORSES_I_PLAYED_THE_VIOLIN_SO"),
            {
              Happiness: -2,
            },
          ],
        ],
      ],
      [
        L("MARKET_HORSES_FIDDLE_AT_THE_TAVERN_FOR"),
        [
          [
            2,
            L("MARKET_HORSES_I_FIDDLED_AT_THE_TAVERN"),
            {
              Happiness: 4,
              money: 0.25,
            },
          ],
          [
            1,
            L("MARKET_HORSES_I_FIDDLED_AT_THE_TAVERN_2"),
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
    t: FL_I18N.L("MILEV_GREENBERETS_VOLUNTEER"),
    s: L("MARKET_HORSES_HELP_IN_YOUR_COMMUNITY"),
    ico: "emoji/1f91d.png",
    age: 10,
    lead: L("MARKET_HORSES_THE_PARISH_IS_ALWAYS_LOOKING"),
    ch: [
      [
        L("MARKET_HORSES_HELP_AT_THE_ORPHANAGE"),
        [
          [
            1,
            L("MARKET_HORSES_I_HELPED_LOOK_AFTER_THE"),
            {
              Happiness: 6,
              Respect: 5,
            },
          ],
        ],
      ],
      [
        L("MARKET_HORSES_FEED_THE_POOR"),
        [
          [
            1,
            L("MARKET_HORSES_I_HANDED_OUT_BREAD_AND"),
            {
              Happiness: 5,
              Respect: 5,
            },
          ],
        ],
      ],
      [
        L("MARKET_HORSES_NURSE_THE_SICK"),
        [
          [
            5,
            L("MARKET_HORSES_I_HELPED_NURSE_THE_SICK"),
            {
              Happiness: 6,
              Smarts: 1,
              Respect: 6,
            },
          ],
          [
            1,
            L("MARKET_HORSES_I_HELPED_NURSE_THE_SICK_2"),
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
    return notice(L("MARKET_HORSES_NO_HORSE"), L("MARKET_HORSES_YOU_NEED_A_RIDING_HORSE"), null, true);
  } else {
    if (activity.k === "church") {
      play("churchBell");
    }
    if (activity.go) {
      return activity.go();
    } else if (done[activity.k] === state.age) {
      return notice(L("MARKET_HORSES_NOT_AGAIN"), L("MARKET_HORSES_YOU_ALREADY_DID_THAT_THIS"), null, true);
    } else {
      jCard({
        tag: FL_I18N.L("MONEY_AND_ACTIVITY"),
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
                    ? L("MARKET_HORSES_CAUGHT_A_HOOF_ON_A")
                    : L("MARKET_HORSES_STEPPED_IN_A_GOPHER_HOLE_3"),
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
        ["fraunces", L("MARKET_HORSES_FRAUNCES_TAVERN"), L("MARKET_HORSES_NEW_YORK"), 1800, "city", null],
        ["absinthe", L("MARKET_HORSES_THE_OLD_ABSINTHE_HOUSE"), L("MARKET_HORSES_NEW_ORLEANS"), 1807, "city", null],
        ["planters", L("MARKET_HORSES_THE_PLANTER_S_HOUSE"), L("MARKET_HORSES_ST_LOUIS"), 1817, "city", null],
        ["eldorado", L("MARKET_HORSES_THE_EL_DORADO"), L("MARKET_HORSES_SAN_FRANCISCO"), 1849, "mining", "ca"],
        ["bucket", L("MARKET_HORSES_THE_BUCKET_OF_BLOOD"), L("MARKET_HORSES_VIRGINIA_CITY"), 1860, "mining", "nv"],
        ["alamo", L("MARKET_HORSES_THE_ALAMO_SALOON"), FL_I18N.L("MARKET_HORSES_ABILENE"), 1867, "west", null],
        ["longbranch", L("MARKET_HORSES_THE_LONG_BRANCH_SALOON"), L("MARKET_HORSES_DODGE_CITY"), 1874, "west", null],
        ["gem", L("MARKET_HORSES_THE_GEM_SALOON"), FL_I18N.L("MARKET_HORSES_DEADWOOD"), 1876, "mining", "sd"],
        ["silverdollar", L("MARKET_HORSES_THE_SILVER_DOLLAR_SALOON"), FL_I18N.L("MARKET_HORSES_LEADVILLE"), 1879, "mining", "co"],
        ["crystal", L("MARKET_HORSES_THE_CRYSTAL_PALACE"), FL_I18N.L("MARKET_HORSES_TOMBSTONE"), 1879, "west", null],
      ]
    : [
        ["george", L("MARKET_HORSES_THE_GEORGE_INN"), FL_I18N.L("MARKET_HORSES_LONDON"), 1800, "city", null],
        ["brazen", L("MARKET_HORSES_THE_BRAZEN_HEAD"), FL_I18N.L("MARKET_HORSES_DUBLIN"), 1800, "city", null],
        ["sheep", L("MARKET_HORSES_THE_SHEEP_HEID_INN"), FL_I18N.L("MARKET_HORSES_EDINBURGH"), 1800, "city", null],
        ["adelphi", L("MARKET_HORSES_THE_ADELPHI"), FL_I18N.L("MARKET_HORSES_LIVERPOOL"), 1826, "city", null],
        ["miners", L("MARKET_HORSES_THE_MINERS_ARMS"), L("MARKET_HORSES_MERTHYR_TYDFIL"), 1800, "mining", "wal"],
        ["star", L("MARKET_HORSES_THE_STAR_INN"), L("MARKET_HORSES_ST_JUST_CORNWALL"), 1800, "mining", "cor"],
        ["bell", L("MARKET_HORSES_THE_OLD_BELL"), FL_I18N.L("MARKET_HORSES_DERBY"), 1800, "mining", "der"],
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
