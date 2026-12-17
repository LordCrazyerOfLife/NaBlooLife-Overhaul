// Nightlife (clubs, drinks, drugs, rehab) and pets. All relationship, love and marriage code is in 06-relationships-and-love.js.

// Clubs, drinks and drugs (the vice card and yearly checks), rehab, club arguments and fights, and pets
// (the pet shop, pet cards, owning a pet, pet profiles and the salon).
//
// HOW IT FITS IN: a plain <script> loaded with the other core files, in order. Top-level names are
// used by other files, so they are not renamed. Player text is kept exactly as written (translations).
// The notice on the first line is kept as it was.
//
// CONTENTS
//  1. CLUBS
//  2. DRINKS, DRUGS AND THE VICE CARD
//  3. REHAB AND ADDICTION
//  4. CLUB ARGUMENTS AND FIGHTS
//  5. PET NAMES AND HELPERS
//  6. PET SHOP AND EXOTIC MARKET
//  7. PET CARDS AND BUYING
//  8. OWNING A PET
//  9. PET PROFILE AND CONFIRM DIALOG
//  10. PET AGEING
//  11. SALON


// =================================================================================================
// 1. CLUBS
// =================================================================================================
const CLUB_NAMES = [
  FL_I18N.L("22B_NIGHTLIFE_ACOUSTIC"),
  L("22B_NIGHTLIFE_BLACK_ROCK_LOUNGE"),
  L("22B_NIGHTLIFE_THE_DIVERSITY"),
  L("22B_NIGHTLIFE_CLUB_NEON"),
  L("22B_NIGHTLIFE_VELVET_ROOM"),
  FL_I18N.L("AVATAR_AND_PULSE"),
  L("22B_NIGHTLIFE_THE_WAREHOUSE"),
  FL_I18N.L("ACCOUNT_MARKET_ECHO"),
  FL_I18N.L("22B_NIGHTLIFE_SKYLINE"),
  FL_I18N.L("22B_NIGHTLIFE_BASSMENT"),
  FL_I18N.L("22B_NIGHTLIFE_GLOW"),
  L("22B_NIGHTLIFE_CLUB_VORTEX"),
  FL_I18N.L("22B_NIGHTLIFE_AFTERLIFE"),
  FL_I18N.L("AVATAR_AND_SAPPHIRE"),
];
const CLUB_NIGHTS = [
  () => L("22B_NIGHTLIFE_YOU_DRANK_SHOTS_OF_TEQUILA", { RINT: rint(3, 9) }),
  () => L("22B_NIGHTLIFE_YOU_DRANK_BEERS_AND_LOST", { RINT: rint(4, 12) }),
  () => L("22B_NIGHTLIFE_YOU_DOWNED_VODKA_SODAS_AND", { RINT: rint(3, 7) }),
  () => L("22B_NIGHTLIFE_YOU_SPLIT_A_BOTTLE_OF"),
  () => L("22B_NIGHTLIFE_A_STRANGER_HANDED_YOU_A"),
  () => L("22B_NIGHTLIFE_SOMEONE_IN_THE_BATHROOM_OFFERED"),
  () => L("22B_NIGHTLIFE_YOU_TOOK_SOME_MOLLY_WITH"),
  () => L("22B_NIGHTLIFE_YOU_SMOKED_A_JOINT_OUT"),
  () => L("22B_NIGHTLIFE_YOU_ATE_A_FEW_MAGIC"),
  () => L("22B_NIGHTLIFE_YOU_MIXED_JA_GERBOMBS_ALL"),
];
function openNightlife() {
  if (state.age < 18) {
    return notice(L("JOBS_AND_TOO_YOUNG"), L("22B_NIGHTLIFE_YOU_MUST_BE_AT_LEAST"), null, true);
  }
  jCard({
    tag: FL_I18N.L("TIMBER_METALS_LEISURE"),
    iconSrc: "night/club.png",
    title: FL_I18N.L("22B_NIGHTLIFE_CLUBBING"),
    lead: L("22B_NIGHTLIFE_WHICH_LOCAL_NIGHTCLUB_WILL_YOU"),
    close: true,
    choices: (state.clubList ||= [...CLUB_NAMES]
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .sort()).map((club) => [club, () => goClub(club)]),
  });
}
function goClub(club) {
  screen.classList.remove("open");
  if (state.clubAge !== state.age) {
    state.clubAge = state.age;
    state.clubNights = 0;
  }
  state.clubNights++;
  const enjoyment = rint(2, 100);
  fx(
    {
      Happiness: Math.round((enjoyment - 40) / 10),
      Health: -rint(0, 2),
    },
    "",
  );
  say(L("22B_NIGHTLIFE_I_WENT_CLUBBING_AT", { CLUB: club }));
  notice(
    any([FL_I18N.L("22B_NIGHTLIFE_CHEERS"), L("22B_NIGHTLIFE_PARTY_ANIMAL"), L("22B_NIGHTLIFE_TURN_UP")]),
    L("22B_NIGHTLIFE_YOU_WENT_CLUBBING_AT", { CLUB: club }),
    () => {
      if (state.clubNights <= 4 && chance(0.5)) {
        const lover = makeLover({
          g: crushGender() || (chance(0.5) ? "m" : "f"),
          ages: [18, Math.max(25, state.age + 6)],
        });
        return setTimeout(() => hookupCard(lover, club), 120);
      }
      if (chance(0.25)) {
        return setTimeout(clubArgument, 120);
      } else if (chance(0.85)) {
        return setTimeout(() => viceCard(), 120);
      } else {
        return undefined;
      }
    },
    true,
    `<div class="ev-bars nb"><b>${FL_I18N.L("22B_NIGHTLIFE_ENJOYMENT")}</b><i><u style="width:${enjoyment}%;background:${barCol(enjoyment)}"></u></i></div>`,
  );
}

// =================================================================================================
// 2. DRINKS, DRUGS AND THE VICE CARD
// =================================================================================================
const DRINKS = [
  [L("22B_NIGHTLIFE_GIN_AND_TONIC"), "drink1"],
  [L("22B_NIGHTLIFE_VODKA_SODA"), "drink2"],
  [FL_I18N.L("22B_NIGHTLIFE_SCOTCH"), "drink3"],
  [FL_I18N.L("22B_NIGHTLIFE_SAKE"), "drink4"],
  [L("22B_NIGHTLIFE_OLD_FASHIONED"), "drink5"],
  [L("22B_NIGHTLIFE_RED_WINE"), "drink6"],
  [FL_I18N.L("22B_NIGHTLIFE_COGNAC"), "drink7"],
  [FL_I18N.L("22B_NIGHTLIFE_BEER"), "drink8"],
  [FL_I18N.L("ACCOUNT_MARKET_WHISKEY"), "drink9"],
  [FL_I18N.L("22B_NIGHTLIFE_BOURBON"), "drink10"],
  [FL_I18N.L("22B_NIGHTLIFE_BRANDY"), "drink11"],
  [FL_I18N.L("22B_NIGHTLIFE_MIMOSA"), "drink12"],
  [L("22B_NIGHTLIFE_BLUE_LAGOON"), "drink13"],
  [FL_I18N.L("22B_NIGHTLIFE_LAGER"), "drink14"],
  [FL_I18N.L("22B_NIGHTLIFE_NEGRONI"), "drink15"],
  [FL_I18N.L("22B_NIGHTLIFE_MARGARITA"), "drink16"],
  [L("22B_NIGHTLIFE_IRISH_COFFEE"), "drink17"],
  [L("22B_NIGHTLIFE_VODKA_TONIC"), "drink18"],
  [L("22B_NIGHTLIFE_RUM_AND_COKE"), "drink19"],
  [FL_I18N.L("22B_NIGHTLIFE_MARTINI"), "drink20"],
  [FL_I18N.L("22B_NIGHTLIFE_SANGRIA"), "drink21"],
  [FL_I18N.L("22B_NIGHTLIFE_MOJITO"), "drink22"],
  [FL_I18N.L("22B_NIGHTLIFE_GIMLET"), "drink23"],
  ["Jägerbomb", "drink24"],
  [L("22B_NIGHTLIFE_WHISKEY_SMASH"), "drink25"],
  [L("22B_NIGHTLIFE_MOSCOW_MULE"), "drink26"],
  [FL_I18N.L("22B_NIGHTLIFE_COSMOPOLITAN"), "drink27"],
  [FL_I18N.L("22B_NIGHTLIFE_MANHATTAN"), "drink28"],
  [L("22B_NIGHTLIFE_PIN_A_COLADA"), "drink29"],
  [L("22B_NIGHTLIFE_BLOODY_MARY"), "drink30"],
  [FL_I18N.L("22B_NIGHTLIFE_APPLETINI"), "drink31"],
  [FL_I18N.L("22B_NIGHTLIFE_LIMONCELLO"), "drink32"],
  [L("22B_NIGHTLIFE_TEQUILA_SUNRISE"), "drink33"],
  [L("22B_NIGHTLIFE_MAI_TAI"), "drink34"],
  [L("22B_NIGHTLIFE_APEROL_SPRITZ"), "drink35"],
  [L("22B_NIGHTLIFE_STRAWBERRY_DAIQUIRI"), "drink36"],
  [L("22B_NIGHTLIFE_SEA_BREEZE"), "drink37"],
  [FL_I18N.L("22B_NIGHTLIFE_HURRICANE"), "drink38"],
  [L("22B_NIGHTLIFE_WHITE_RUSSIAN"), "drink39"],
  [L("22B_NIGHTLIFE_LONG_ISLAND_ICED_TEA"), "drink"],
];
const DRUGS = [
  [FL_I18N.L("22B_NIGHTLIFE_WEED"), "vice/weed", "marijuana", [1, 4], 0],
  [FL_I18N.L("22B_NIGHTLIFE_ECSTASY"), "night/pill", "ecstasy", [4, 10], 0.02],
  [FL_I18N.L("MARKET_HORSES_MOLLY"), "night/pill", "ecstasy", [4, 10], 0.02],
  [FL_I18N.L("22B_NIGHTLIFE_FENTANYL"), "night/syringe", "fentanyl", [12, 25], 0.18],
  [FL_I18N.L("22B_NIGHTLIFE_HEROIN"), "night/syringe", "heroin", [10, 20], 0.1],
  [FL_I18N.L("22B_NIGHTLIFE_METH"), "night/syringe", "meth", [8, 18], 0.05],
  [L("22B_NIGHTLIFE_MAGIC_MUSHROOMS"), "night/mushroom", "mushrooms", [2, 6], 0.005],
  [FL_I18N.L("22B_NIGHTLIFE_XANAX"), "night/pill", FL_I18N.L("22B_NIGHTLIFE_XANAX"), [3, 9], 0.04],
  [FL_I18N.L("22B_NIGHTLIFE_OXY"), "night/pill", "painkillers", [6, 14], 0.06],
  [FL_I18N.L("22B_NIGHTLIFE_PILLS"), "night/pill", "pills", [4, 10], 0.04],
  [L("22B_NIGHTLIFE_SLEEPING_PILLS"), "night/pill", L("22B_NIGHTLIFE_SLEEPING_PILLS_2"), [3, 8], 0.03],
  [FL_I18N.L("22B_NIGHTLIFE_CIGARETTE"), "vice/cigarette", "nicotine", [1, 3], 0],
];
const DRINK_SCENES = [
  [
    "Some ballers invite you to drink some {d}s while you are at the club.",
    L("22B_NIGHTLIFE_ARE_YOU_FEELING_IT"),
    L("22B_NIGHTLIFE_LET_S_BALL"),
    L("22B_NIGHTLIFE_I_M_NO_BALLER"),
  ],
  [
    "While relaxing at a private table in the club, someone randomly orders your group a round of {d}s.",
    L("22B_NIGHTLIFE_WILL_YOU_DRINK_IT"),
    L("22B_NIGHTLIFE_BOTTOMS_UP"),
    L("22B_NIGHTLIFE_SEEMS_SHADY"),
  ],
  [
    "A cocktail waitress at the club is pouring shots of {d} using a funnel.",
    L("22B_NIGHTLIFE_WILL_YOU_TAKE_A_FUNNEL"),
    L("22B_NIGHTLIFE_POUR_IT_DOWN"),
    L("22B_NIGHTLIFE_THAT_S_TOO_CRAZY_FOR"),
  ],
  [
    "While watching a wet T-shirt contest at the nightclub, your friend brings you a {d}.",
    L("22B_NIGHTLIFE_WILL_YOU_DRINK_IT"),
    L("22B_NIGHTLIFE_DON_T_MIND_IF_I"),
    L("22B_NIGHTLIFE_I_M_BUSY"),
  ],
  [
    "The DJ shouts out your name and sends a {d} over to you.",
    L("22B_NIGHTLIFE_WILL_YOU_DRINK_IT"),
    L("22B_NIGHTLIFE_CHEERS_TO_THAT"),
    FL_I18N.L("MILEV_GREENBERETS_PASS"),
  ],
  [
    "A stranger at the bar bets you can't finish a {d} in one gulp.",
    L("22B_NIGHTLIFE_WILL_YOU_TAKE_THE_BET"),
    L("22B_NIGHTLIFE_WATCH_ME"),
    L("22B_NIGHTLIFE_I_M_GOOD"),
  ],
];
const DRUG_SCENES = [
  ["While at the club, the bouncer offers you {d}.", L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO"), L("22B_NIGHTLIFE_SURE_THING_BEEFY"), L("22B_NIGHTLIFE_NO_WAY_BUFFY")],
  ["Someone in the bathroom line offers you some {d}.", L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO"), L("22B_NIGHTLIFE_I_M_IN"), L("22B_NIGHTLIFE_HARD_PASS")],
  [
    "A guy in sunglasses on the dancefloor slips you some {d}.",
    L("22B_NIGHTLIFE_WILL_YOU_TAKE_IT"),
    L("22B_NIGHTLIFE_WHY_NOT"),
    L("22B_NIGHTLIFE_ABSOLUTELY_NOT"),
  ],
  [
    "Your friend pulls you aside and says they scored some {d}.",
    L("22B_NIGHTLIFE_WILL_YOU_TRY_IT"),
    L("22B_NIGHTLIFE_LET_S_DO_IT"),
    L("22B_NIGHTLIFE_I_LL_SIT_THIS_ONE"),
  ],
];
const DRINK_SCENES_OUT = [
  [
    "While at an airport bar, a good looking bartender offers you a {d}.",
    L("22B_NIGHTLIFE_WILL_YOU_TAKE_IT"),
    L("22B_NIGHTLIFE_I_LL_SIP_ON_THAT"),
    L("22B_NIGHTLIFE_JUST_A_WATER_PLEASE"),
  ],
  [
    "Your neighbor invites you over for a {d} on their porch.",
    L("22B_NIGHTLIFE_WILL_YOU_HAVE_ONE"),
    L("22B_NIGHTLIFE_POUR_ME_ONE"),
    L("22B_NIGHTLIFE_I_LL_PASS"),
  ],
  [
    "At a wedding reception, one of the groomsmen hands you a {d}.",
    L("22B_NIGHTLIFE_WILL_YOU_DRINK_IT"),
    L("22B_NIGHTLIFE_CHEERS_TO_THE_COUPLE"),
    L("22B_NIGHTLIFE_NOT_TONIGHT"),
  ],
  [
    "A coworker pours you a {d} at the office holiday party.",
    L("22B_NIGHTLIFE_WILL_YOU_DRINK_IT"),
    L("22B_NIGHTLIFE_BOTTOMS_UP"),
    L("22B_NIGHTLIFE_I_M_DRIVING"),
  ],
  [
    "On a long flight, the flight attendant offers you a complimentary {d}.",
    L("22B_NIGHTLIFE_WILL_YOU_TAKE_IT"),
    L("22B_NIGHTLIFE_DON_T_MIND_IF_I"),
    L("22B_NIGHTLIFE_JUST_PRETZELS_THANKS"),
  ],
];
const DRUG_SCENES_OUT = [
  [
    "At a music festival, a stranger in a flower crown offers you some {d}.",
    L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO"),
    L("22B_NIGHTLIFE_PEACE_AND_LOVE"),
    L("KID_EVENTS_NO_THANKS"),
  ],
  [
    "Your cousin pulls you aside at a family barbecue and offers you some {d}.",
    L("22B_NIGHTLIFE_WILL_YOU_TAKE_IT"),
    L("22B_NIGHTLIFE_WHY_NOT"),
    L("22B_NIGHTLIFE_GRANDMA_S_WATCHING"),
  ],
  [
    "A guy at the bus stop offers to sell you some {d} for cheap.",
    L("22B_NIGHTLIFE_WILL_YOU_TAKE_IT"),
    L("22B_NIGHTLIFE_I_LL_TAKE_IT"),
    L("MILEV_GREENBERETS_KEEP_WALKING"),
  ],
];
const addictions = () => (state.addictions ||= []);
const DRUG_FROM = {
  Weed: 1920,
  Ecstasy: 1985,
  Molly: 1990,
  Fentanyl: 2013,
  Heroin: 1898,
  Meth: 1950,
  "Magic Mushrooms": 1957,
  Xanax: 1981,
  Oxy: 1996,
  Pills: 1955,
  "Sleeping Pills": 1950,
  Cigarette: 1880,
};
const OLD_DRUGS = [
  [FL_I18N.L("22B_NIGHTLIFE_LAUDANUM"), "vice/sizzurp", "laudanum", [3, 8], 0.02, 1800, 1930],
  [FL_I18N.L("22B_NIGHTLIFE_OPIUM"), "night/pill", "opium", [4, 10], 0.03, 1800, 1925],
  [FL_I18N.L("22B_NIGHTLIFE_MORPHINE"), "night/syringe", "morphine", [6, 14], 0.05, 1855, 1960],
  [FL_I18N.L("22B_NIGHTLIFE_COCAINE"), "night/pill", "cocaine", [5, 12], 0.04, 1860, 9999],
  [FL_I18N.L("22B_NIGHTLIFE_HASHISH"), "vice/weed", "hashish", [1, 4], 0, 1800, 1930],
  [L("22B_NIGHTLIFE_CHLORAL_HYDRATE"), "night/pill", "chloral", [3, 8], 0.04, 1869, 1950],
  [FL_I18N.L("22B_NIGHTLIFE_ETHER"), "vice/sizzurp", "ether", [2, 6], 0.01, 1842, 1920],
  [FL_I18N.L("22B_NIGHTLIFE_SNUFF"), "vice/cigarette", "nicotine", [1, 2], 0, 1800, 1910],
];
const OLD_DRINKS = [
  [FL_I18N.L("ACCOUNT_MARKET_ALE"), "drink8"],
  [FL_I18N.L("ACCOUNT_MARKET_WHISKEY"), "drink9"],
  [FL_I18N.L("22B_NIGHTLIFE_RUM"), "drink19"],
  [FL_I18N.L("22B_NIGHTLIFE_GIN"), "drink1"],
  [FL_I18N.L("22B_NIGHTLIFE_BRANDY"), "drink11"],
  [L("22B_NIGHTLIFE_PORT_WINE"), "drink6"],
  [FL_I18N.L("22B_NIGHTLIFE_BOURBON"), "drink10"],
  [FL_I18N.L("22B_NIGHTLIFE_SCOTCH"), "drink3"],
  [FL_I18N.L("22B_NIGHTLIFE_COGNAC"), "drink7"],
  [FL_I18N.L("22B_NIGHTLIFE_LAGER"), "drink14"],
  [L("22B_NIGHTLIFE_HARD_CIDER"), "drink8"],
  [FL_I18N.L("22B_NIGHTLIFE_MOONSHINE"), "drink9"],
];
const OLD_DRUG_SCENES = [
  [
    "A traveling medicine man swears his bottle of {d} cures whatever ails you.",
    L("22B_NIGHTLIFE_WILL_YOU_TRY_IT"),
    L("KID_SOCIAL_HAND_IT_OVER"),
    L("22B_NIGHTLIFE_NO_THANK_YOU"),
  ],
  [
    "In a smoky den down by the docks, a man offers you some {d}.",
    L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO"),
    L("22B_NIGHTLIFE_JUST_THIS_ONCE"),
    L("MILEV_GREENBERETS_WALK_OUT"),
  ],
  [
    "The apothecary slips you some {d} to calm your nerves.",
    L("22B_NIGHTLIFE_WILL_YOU_TAKE_IT"),
    L("22B_NIGHTLIFE_FOR_MY_NERVES"),
    L("22B_NIGHTLIFE_I_LL_MANAGE"),
  ],
  [
    "A sailor at the tavern offers you some {d} he brought back from abroad.",
    L("22B_NIGHTLIFE_WILL_YOU_TRY_IT"),
    L("22B_NIGHTLIFE_WHY_NOT"),
    L("22B_NIGHTLIFE_NOT_FOR_ME"),
  ],
];
const OLD_DRINK_SCENES = [
  ["A cowhand at the saloon buys you a {d}.", L("22B_NIGHTLIFE_WILL_YOU_DRINK_IT"), L("22B_NIGHTLIFE_MUCH_OBLIGED"), L("22B_NIGHTLIFE_I_LL_PASS")],
  [
    "At a barn dance, your neighbor passes you a jug of {d}.",
    L("22B_NIGHTLIFE_WILL_YOU_TAKE_A_SWIG"),
    L("22B_NIGHTLIFE_BOTTOMS_UP_2"),
    L("22B_NIGHTLIFE_NOT_TONIGHT"),
  ],
  [
    "At a wedding feast, the bride's father pours you a {d}.",
    L("22B_NIGHTLIFE_WILL_YOU_DRINK_IT"),
    L("22B_NIGHTLIFE_TO_THE_HAPPY_COUPLE"),
    L("22B_NIGHTLIFE_JUST_WATER"),
  ],
  [
    "A stranger at the tavern bets you can't down a {d} in one go.",
    L("22B_NIGHTLIFE_WILL_YOU_TAKE_THE_BET"),
    L("22B_NIGHTLIFE_WATCH_ME"),
    L("22B_NIGHTLIFE_I_M_NO_FOOL"),
  ],
];
const viceYear = () => state.birthYear + state.age;
const drugPool = () => {
  const year = viceYear();
  return [
    ...DRUGS.filter((drug) => year >= (DRUG_FROM[drug[0]] || 0)),
    ...OLD_DRUGS.filter((drug) => year >= drug[5] && year < drug[6]),
  ];
};
const isBooze = (drink) =>
  /^(ale|wine|whiskey|rum|gin|brandy|cider|beer|mead|port|sherry|moonshine)/.test(drink);
function drankAlcohol(count = 1) {
  (state.booze && state.booze.age === state.age
    ? state.booze
    : (state.booze = {
        age: state.age,
        n: 0,
        streak: (state.booze || {}).streak || 0,
      })
  ).n += count;
}
function viceCard(outside) {
  const oldEra = isOldEra();
  const pool = drugPool();
  const isDrug = pool.length > 0 && chance(0.4);
  const [viceName, imageName, category, harm, overdoseChance] = isDrug
    ? any(pool)
    : [(drinkEntry = any(oldEra ? OLD_DRINKS : DRINKS))[0], drinkEntry[1], "alcohol", [1, 5], 0.006];
  var drinkEntry;
  const coughSyrup = isDrug && !oldEra && viceYear() >= 1990 && chance(0.12);
  const title = coughSyrup ? L("22B_NIGHTLIFE_COUGH_SYRUP") : viceName;
  const shownName = coughSyrup ? "sizzurp" : viceName.toLowerCase().replace("lsd", "LSD");
  const [scene, aftermath, takeLabel, declineLabel] = any(
    oldEra
      ? isDrug
        ? OLD_DRUG_SCENES
        : OLD_DRINK_SCENES
      : isDrug || coughSyrup
        ? outside
          ? DRUG_SCENES_OUT
          : DRUG_SCENES
        : outside
          ? DRINK_SCENES_OUT
          : DRINK_SCENES,
  );
  const clubNote = outside || oldEra ? "" : FL_I18N.L("22B_NIGHTLIFE_AT_THE_CLUB");
  jCard({
    tag: FL_I18N.L("22B_NIGHTLIFE_VICE"),
    iconSrc: coughSyrup ? "vice/sizzurp.png" : isDrug ? `${imageName}.png` : `vice/${imageName}.png`,
    title: title,
    lead: `${scene.replace("{d}", shownName)}<br><br>${aftermath}`,
    surprise: true,
    choices: [
      [
        takeLabel,
        () => {
          fx(
            {
              Health: -rint(...(coughSyrup ? [3, 8] : harm)),
              Happiness: +rint(2, 8),
            },
            "",
          );
          say(
            `I ${isDrug || coughSyrup ? "took" : "drank"} ${isDrug && !coughSyrup ? "some " : "a "}${shownName}${clubNote}.`,
          );
          if (chance(coughSyrup ? 0.03 : overdoseChance)) {
            say(L("22B_NIGHTLIFE_I_OVERDOSED_ON", { SHOWN_NAME: shownName }));
            return notice(
              FL_I18N.L("22B_NIGHTLIFE_OVERDOSE"),
              L("22B_NIGHTLIFE_YOU_OVERDOSED_ON", { SHOWN_NAME: shownName }),
              () => die(L("22B_NIGHTLIFE_AN_OVERDOSE_OF", { SHOWN_NAME: shownName })),
              true,
            );
          }
          if (!isDrug && !coughSyrup) {
            drankAlcohol();
          }
          const addiction = coughSyrup ? L("22B_NIGHTLIFE_COUGH_SYRUP_2") : category;
          const hooked = !addictions().includes(addiction) && chance(category === "alcohol" ? 0.03 : 0.3);
          notice(
            any([FL_I18N.L("22B_NIGHTLIFE_CHEERS"), L("22B_NIGHTLIFE_PARTY_ANIMAL"), FL_I18N.L("22B_NIGHTLIFE_LIT")]),
            FL_I18N.L("22B_NIGHTLIFE_YOU", { VALUE: isDrug || coughSyrup ? "took" : "drank", VALUE_2: isDrug && !coughSyrup ? "some " : "a ", SHOWN_NAME: shownName }),
            hooked
              ? () => {
                  addictions().push(addiction);
                  say(L("22B_NIGHTLIFE_I_BECAME_ADDICTED_TO", { ADDICTION: addiction }));
                  queuePopup(() =>
                    illnessCard(
                      "vice/brain.png",
                      addiction[0].toUpperCase() + addiction.slice(1),
                      L("22B_NIGHTLIFE_YOU_ARE_NOW_ADDICTED_TO", { ADDICTION: addiction }),
                      FL_I18N.L("22B_NIGHTLIFE_ADDICTION"),
                    ),
                  );
                }
              : null,
            true,
          );
        },
      ],
      [
        declineLabel,
        () => {
          say(L("22B_NIGHTLIFE_I_TURNED_DOWN", { VALUE: isDrug && !coughSyrup ? "some " : "a ", SHOWN_NAME: shownName, CLUB_NOTE: clubNote }));
        },
      ],
    ],
  });
}
document.getElementById("ageBtn").addEventListener("click", () => {
  if (state.dead || !state.booze) {
    return;
  }
  const booze = state.booze;
  const drinks = booze.age === state.age - 1 ? booze.n : 0;
  if (drinks > 0) {
    mindBump(-Math.min(3, Math.ceil(drinks / 3)), Math.min(6, 1 + Math.floor(drinks / 2)));
    if (drinks >= 3 && chance(0.4)) {
      say(
        pickR([
          L("22B_NIGHTLIFE_DRINKING_TOOK_THE_EDGE_OFF"),
          L("22B_NIGHTLIFE_A_FEW_DRINKS_HELPED_ME"),
          L("22B_NIGHTLIFE_THE_BOTTLE_KEPT_MY_NERVES"),
        ]),
      );
    }
  }
  booze.streak = drinks >= 3 ? (booze.streak || 0) + 1 : Math.max(0, (booze.streak || 0) - 1);
  if (drinks >= 3 && !addictions().includes("alcohol")) {
    const risk = state.risk && state.risk.addiction ? 1 + state.risk.addiction : 1;
    if (chance(Math.min(0.65, ((drinks - 2) * 0.04 + booze.streak * 0.08) * risk))) {
      addictions().push("alcohol");
      say(L("22B_NIGHTLIFE_I_BECAME_ADDICTED_TO_ALCOHOL"));
      queuePopup(() =>
        illnessCard(
          "vice/brain.png",
          FL_I18N.L("22B_NIGHTLIFE_ALCOHOL"),
          L("22B_NIGHTLIFE_YEARS_OF_HEAVY_DRINKING_HAVE"),
          FL_I18N.L("22B_NIGHTLIFE_ADDICTION"),
        ),
      );
    }
  }
  state.booze = {
    age: state.age,
    n: 0,
    streak: booze.streak,
  };
});
// Rehab programs: [label, cost range or 0 for free, chance to beat the addiction, place name].

// =================================================================================================
// 3. REHAB AND ADDICTION
// =================================================================================================
const REHAB = [
  [L("22B_NIGHTLIFE_STATE_FUNDED_PROGRAM"), 0, 0.3, L("22B_NIGHTLIFE_A_STATE_FUNDED_REHAB_PROGRAM")],
  [L("22B_NIGHTLIFE_OUTPATIENT_CLINIC"), [2000, 6000], 0.5, L("22B_NIGHTLIFE_AN_OUTPATIENT_CLINIC")],
  [L("22B_NIGHTLIFE_RESIDENTIAL_REHAB"), [15000, 30000], 0.72, L("22B_NIGHTLIFE_A_RESIDENTIAL_REHAB_CENTER")],
  [L("22B_NIGHTLIFE_LUXURY_REHAB_RESORT"), [60000, 120000], 0.9, L("22B_NIGHTLIFE_A_LUXURY_REHAB_RESORT")],
];
function openRehab() {
  if (window.DRUG_USE) {
    return DRUG_USE.openRehab();
  }
  const list = addictions();
  if (!list.length) {
    return notice(FL_I18N.L("TIMBER_METALS_REHAB"), L("22B_NIGHTLIFE_YOU_AREN_T_ADDICTED_TO"), null, true);
  }
  const costs = REHAB.map(([, range]) =>
    range
      ? state.era === "1800s"
        ? ep(rint(...range))
        : Math.round((rint(...range) * (PRICE_LVL[state.country] || 1)) / 100) * 100
      : 0,
  );
  ev.classList.remove("death18");
  ev.innerHTML = `<div class="jcw"><div class="jm-x" id="rhX" style="left:-14px;top:-14px">${CARD_X}</div><div class="jm-tag" style="margin-top:12px">${FL_I18N.L("TIMBER_METALS_REHAB")}</div>
      <h4><img src="vice/brain.png" alt=""><span>${FL_I18N.L("TIMBER_METALS_REHAB")}</span></h4>
      <div class="lead">${FL_I18N.L("22B_NIGHTLIFE_GET_HELP_BEATING_ONE_OF")}</div>
      <label class="hr-lab">${FL_I18N.L("22B_NIGHTLIFE_PICK_YOUR_ADDICTION")}</label><div class="hr-sel"><select id="rhAdd">${list.map((addiction, index) => `<option value="${index}">${capFirst(addiction)}</option>`).join("")}</select></div>
      <label class="hr-lab">${FL_I18N.L("22B_NIGHTLIFE_PICK_YOUR_PROGRAM")}</label><div class="hr-sel"><select id="rhProg">${REHAB.map(([place], index) => `<option value="${index}">${place} (${costs[index] ? usd(costs[index]) : FL_I18N.L("ACCOUNT_MARKET_FREE")})</option>`).join("")}</select></div>
      <button class="jm-apply ev-btn" id="rhGo">${FL_I18N.L("22B_NIGHTLIFE_CHECK_IN")}</button></div>`;
  ev.style.overflow = "visible";
  const close = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  document.getElementById("rhX").onclick = close;
  document.getElementById("rhGo").onclick = () => {
    const addiction = list[+document.getElementById("rhAdd").value];
    const index = +document.getElementById("rhProg").value;
    const [, , odds, place] = REHAB[index];
    const cost = costs[index];
    if (state.money < cost) {
      return notice(L("HOUSING_CARS_FLAT_BROKE"), L("22B_NIGHTLIFE_YOU_CAN_T_AFFORD", { PLACE: place }), null, false, brokeRows(cost));
    } else {
      close();
      screen.classList.remove("open");
      if (cost) {
        state.money -= cost;
        chaChing();
      }
      if (chance(Math.min(0.95, odds + state.stats.Smarts / 1000))) {
        list.splice(list.indexOf(addiction), 1);
        say(
          fx(
            {
              Health: +rint(4, 10),
              Happiness: +rint(6, 12),
            },
            L("22B_NIGHTLIFE_I_COMPLETED_AND_BEAT_MY", { PLACE: place, ADDICTION: addiction }),
          ),
        );
        return notice(FL_I18N.L("22B_NIGHTLIFE_CLEAN"), L("22B_NIGHTLIFE_YOU_COMPLETED_AND_BEAT_YOUR", { PLACE: place, ADDICTION: addiction }), null, true);
      } else {
        say(
          fx(
            {
              Happiness: -rint(1, 4),
            },
            L("22B_NIGHTLIFE_I_WENT_TO_FOR_MY", { PLACE: place, ADDICTION: addiction }),
          ),
        );
        notice(
          FL_I18N.L("22B_NIGHTLIFE_RELAPSE"),
          `${FL_I18N.L("22B_NIGHTLIFE_YOU_WENT_TO_FOR_YOUR", { PLACE: place, ADDICTION: addiction })}<br><br>${FL_I18N.L("22B_NIGHTLIFE_DON_T_GIVE_UP_YOU")}`,
          null,
          true,
        );
        return;
      }
    }
  };
  evWrap.classList.add("open");
}
document.getElementById("ageBtn").addEventListener("click", () => {
  if (state.dead || !addictions().length) {
    return;
  }
  let healthLoss = 0;
  let moodLoss = 0;
  for (const addiction of addictions()) {
    healthLoss += rint(1, 4);
    moodLoss += rint(0, 3);
  }
  state.stats.Health = clamp(state.stats.Health - Math.min(healthLoss, 7));
  state.stats.Happiness = clamp(state.stats.Happiness - Math.min(moodLoss, 5));
  const quit = addictions().find(() => chance(0.04));
  if (quit) {
    addictions().splice(addictions().indexOf(quit), 1);
    say(L("22B_NIGHTLIFE_I_MANAGED_TO_QUIT_ON", { QUIT: quit }));
  }
  renderStats();
  const deadly = addictions().find((item) =>
    ["fentanyl", "heroin", "meth", "cocaine", "painkillers"].includes(item),
  );
  if (deadly && chance(0.04)) {
    say(L("22B_NIGHTLIFE_I_OVERDOSED_ON_2", { DEADLY: deadly }));
    setTimeout(() => die(L("22B_NIGHTLIFE_AN_OVERDOSE_OF_2", { DEADLY: deadly })), 500);
  }
});

// =================================================================================================
// 4. CLUB ARGUMENTS AND FIGHTS
// =================================================================================================
const CLUB_FIGHT_MOVES = [
  L("22B_NIGHTLIFE_ROUNDHOUSE_KICK"),
  FL_I18N.L("22B_NIGHTLIFE_UPPERCUT"),
  FL_I18N.L("22B_NIGHTLIFE_PUNCH"),
  FL_I18N.L("22B_NIGHTLIFE_SLAP"),
  FL_I18N.L("22B_NIGHTLIFE_HEADBUTT"),
  L("22B_NIGHTLIFE_ELBOW_STRIKE"),
  L("22B_NIGHTLIFE_BODY_SLAM"),
  FL_I18N.L("22B_NIGHTLIFE_HAYMAKER"),
  L("22B_NIGHTLIFE_KARATE_CHOP"),
  L("22B_NIGHTLIFE_KNEE_STRIKE"),
];
function clubArgument() {
  const gender = chance(0.75) ? "m" : "f";
  const them = gender === "f" ? "her" : "him";
  const subject = gender === "f" ? FL_I18N.L("LIFE_EVENTS_SHE") : "He";
  const possessive = gender === "f" ? FL_I18N.L("WAR_AND_HER") : FL_I18N.L("WAR_AND_HIS");
  jCard({
    tag: FL_I18N.L("WAR_AND_CONFLICT"),
    iconSrc: "emoji/1f92c.png",
    title: FL_I18N.L("FIGHT_EVENTS_ARGUMENT"),
    surprise: true,
    lead: L("22B_NIGHTLIFE_SOMEONE_ON_THE_DANCEFLOOR_STARTED", { THEM: them }),
    choices: [
      [
        L("22B_NIGHTLIFE_WALK_AWAY_FROM", { THEM: them }),
        () => {
          say(L("22B_NIGHTLIFE_I_WALKED_AWAY_FROM_AN"));
        },
      ],
      [
        FL_I18N.L("22B_NIGHTLIFE_ATTACK", { THEM: them }),
        () =>
          setTimeout(() => {
            ev.classList.remove("death18");
            ev.innerHTML = `<div class="jcw"><div class="jm-tag" style="margin-top:12px">${FL_I18N.L("WAR_AND_CONFLICT")}</div><h4><img src="kid/fist.png" alt=""><span>${FL_I18N.L("CRIME_AND_ATTACK_2")}</span></h4>
            <div class="lead">${FL_I18N.L("22B_NIGHTLIFE_HOW_WILL_YOU_ATTACK", { THEM: them })}</div>
            <label class="hr-lab">${FL_I18N.L("CRIME_AND_PICK_YOUR_MOVE")}</label><div class="hr-sel"><select id="cfMove">${CLUB_FIGHT_MOVES.map((move) => `<option>${move}</option>`).join("")}</select></div>
            <label class="hr-lab">${FL_I18N.L("CRIME_AND_PICK_YOUR_TARGET")}</label><div class="hr-sel"><select id="cfTarget">${ATTACK_TARGETS.map((part) => `<option value="${part}">${possessive} ${part}</option>`).join("")}</select></div>
            <button class="jm-apply ev-btn" id="cfGo">${FL_I18N.L("22B_NIGHTLIFE_ATTACK", { THEM: them })}</button></div>`;
            evWrap.classList.add("open");
            document.getElementById("cfGo").onclick = () => {
              const attack = document.getElementById("cfMove").value.toLowerCase();
              const target = document.getElementById("cfTarget").value;
              const damage = rint(20, 100);
              evWrap.classList.remove("open");
              say(L("22B_NIGHTLIFE_I_ATTACKED_SOMEONE_WHO_ARGUED"));
              notice(
                L("CRIME_AND_TAKE_THAT"),
                L("22B_NIGHTLIFE_YOU_DELIVERED_A_TO", { VALUE: /^[aeiou]/.test(attack) ? "n" : "", ATTACK: attack, VALUE_2: gender === "f" ? "her" : "his", TARGET: target }),
                () => {
                  if (chance(0.4)) {
                    say(L("22B_NIGHTLIFE_CALLED_THE_COPS_ON_ME", { SUBJECT: subject }));
                    notice(
                      L("RELATIONSHIPS_AND_WHAT_A_SNITCH"),
                      L("22B_NIGHTLIFE_CALLED_THE_COPS_ON_YOU", { SUBJECT: subject }),
                      () => arrest("assault"),
                      true,
                    );
                  }
                },
                true,
                `<div class="ev-bars nb"><b>${FL_I18N.L("ERA_ACTIVITIES_DAMAGE")}</b><i><u style="width:${damage}%;background:#b3261e"></u></i></div>`,
              );
            };
          }, 80),
      ],
      [
        L("22B_NIGHTLIFE_ARGUE_BACK_TO", { THEM: them }),
        () => {
          if (chance(0.3)) {
            hurt();
            fx(
              {
                Health: -rint(4, 10),
              },
              "",
            );
            say(L("22B_NIGHTLIFE_I_ARGUED_WITH_SOMEONE_AT", { VALUE: gender === "f" ? "she" : "he" }));
            return notice(
              L("22B_NIGHTLIFE_OUCH"),
              L("22B_NIGHTLIFE_YOU_ARGUED_BACK_AND_PUNCHED", { VALUE: gender === "f" ? "she" : "he" }),
              null,
              true,
            );
          }
          say(L("22B_NIGHTLIFE_I_ARGUED_WITH_SOMEONE_AT_2"));
          notice(
            FL_I18N.L("22B_NIGHTLIFE_HEATED"),
            L("22B_NIGHTLIFE_YOU_AND_THE_STRANGER_SHOUTED"),
            null,
            true,
          );
        },
      ],
    ],
  });
}
const hit = (kind) => {
  const base = (window.LifeEvents && LifeEvents.HAPPY_HIT[kind]) || 10;
  return Math.max(1, Math.round(base * (0.8 + Math.random() * 0.2)));
};

// =================================================================================================
// 5. PET NAMES AND HELPERS
// =================================================================================================
state.pets = [];
const PET_NAMES = [
  FL_I18N.L("22B_NIGHTLIFE_RYLEIGH"),
  FL_I18N.L("22B_NIGHTLIFE_PANTHER"),
  FL_I18N.L("22B_NIGHTLIFE_ZELDA"),
  FL_I18N.L("22B_NIGHTLIFE_MONEYPENNY"),
  FL_I18N.L("22B_NIGHTLIFE_DOT"),
  FL_I18N.L("22B_NIGHTLIFE_GIOVANNI"),
  FL_I18N.L("22B_NIGHTLIFE_FENDER"),
  FL_I18N.L("22B_NIGHTLIFE_AMAYA"),
  FL_I18N.L("22B_NIGHTLIFE_SHEILA"),
  FL_I18N.L("22B_NIGHTLIFE_ODIN"),
  FL_I18N.L("CRIME_AND_SLIM"),
  FL_I18N.L("22B_NIGHTLIFE_JUJU"),
  FL_I18N.L("22B_NIGHTLIFE_CHRISTIAN"),
  FL_I18N.L("22B_NIGHTLIFE_SPECK"),
  FL_I18N.L("22B_NIGHTLIFE_ORO"),
  FL_I18N.L("22B_NIGHTLIFE_FEDERICO"),
  FL_I18N.L("22B_NIGHTLIFE_MONTE"),
  FL_I18N.L("22B_NIGHTLIFE_FELIX"),
  FL_I18N.L("CRIME_AND_BISCUIT"),
  FL_I18N.L("22B_NIGHTLIFE_LUNA"),
  FL_I18N.L("CRIME_AND_MAX"),
  FL_I18N.L("22B_NIGHTLIFE_BELLA"),
  FL_I18N.L("22B_NIGHTLIFE_CHARLIE"),
  FL_I18N.L("ACCOUNT_MARKET_COCO"),
  FL_I18N.L("22B_NIGHTLIFE_ROCKY"),
  FL_I18N.L("MARKET_HORSES_DAISY"),
  FL_I18N.L("22B_NIGHTLIFE_MILO"),
  FL_I18N.L("22B_NIGHTLIFE_NALA"),
  FL_I18N.L("22B_NIGHTLIFE_SIMBA"),
  FL_I18N.L("22B_NIGHTLIFE_OREO"),
  FL_I18N.L("MARKET_HORSES_PEPPER"),
  FL_I18N.L("22B_NIGHTLIFE_ZIGGY"),
  FL_I18N.L("22B_NIGHTLIFE_BRUNO"),
  FL_I18N.L("22B_NIGHTLIFE_MOCHI"),
  FL_I18N.L("22B_NIGHTLIFE_PEANUT"),
  FL_I18N.L("MARKET_HORSES_SHADOW"),
  FL_I18N.L("MARKET_HORSES_GINGER"),
  FL_I18N.L("22B_NIGHTLIFE_BUSTER"),
  FL_I18N.L("22B_NIGHTLIFE_ROSIE"),
  FL_I18N.L("ACCOUNT_MARKET_LOKI"),
  FL_I18N.L("CRIME_AND_TANK"),
  FL_I18N.L("22B_NIGHTLIFE_PICKLES"),
  FL_I18N.L("22B_NIGHTLIFE_WAFFLES"),
  FL_I18N.L("22B_NIGHTLIFE_NOODLE"),
  FL_I18N.L("22B_NIGHTLIFE_GIZMO"),
  FL_I18N.L("22B_NIGHTLIFE_PUMPKIN"),
  FL_I18N.L("22B_NIGHTLIFE_SNICKERS"),
  FL_I18N.L("SETUP_AND_DUKE"),
  FL_I18N.L("22B_NIGHTLIFE_SASHA"),
  FL_I18N.L("22B_NIGHTLIFE_ACE"),
  FL_I18N.L("22B_NIGHTLIFE_BANDIT"),
  FL_I18N.L("22B_NIGHTLIFE_CLEO"),
  FL_I18N.L("ACCOUNT_MARKET_KIWI"),
  FL_I18N.L("JOBS_AND_SUNNY"),
  FL_I18N.L("22B_NIGHTLIFE_PIP"),
  FL_I18N.L("HAIR_AND_HAZEL"),
  FL_I18N.L("22B_NIGHTLIFE_REX"),
  FL_I18N.L("22B_NIGHTLIFE_ZEUS"),
  FL_I18N.L("ACCOUNT_MARKET_APOLLO"),
  FL_I18N.L("22B_NIGHTLIFE_MITTENS"),
  FL_I18N.L("22B_NIGHTLIFE_SMOKEY"),
  FL_I18N.L("22B_NIGHTLIFE_TOFFEE"),
  FL_I18N.L("22B_NIGHTLIFE_BUBBLES"),
  FL_I18N.L("22B_NIGHTLIFE_NEMO"),
  FL_I18N.L("22B_NIGHTLIFE_SCALES"),
  L("22B_NIGHTLIFE_SIR_HISS"),
  FL_I18N.L("22B_NIGHTLIFE_CHEWIE"),
  FL_I18N.L("22B_NIGHTLIFE_KONG"),
];
const PET_COLORS = {
  Dog: [FL_I18N.L("BUSINESSES_AND_BROWN"), FL_I18N.L("AVATAR_AND_BLACK"), FL_I18N.L("AVATAR_AND_WHITE"), FL_I18N.L("HAIR_AND_TAN"), FL_I18N.L("JOBS_AND_GOLDEN"), FL_I18N.L("AVATAR_AND_GRAY"), FL_I18N.L("22B_NIGHTLIFE_BRINDLE"), FL_I18N.L("22B_NIGHTLIFE_SPOTTED"), FL_I18N.L("MARKET_HORSES_RED"), FL_I18N.L("22B_NIGHTLIFE_CREAM")],
  Cat: [FL_I18N.L("HAIR_AND_ORANGE"), FL_I18N.L("AVATAR_AND_BLACK"), FL_I18N.L("AVATAR_AND_WHITE"), FL_I18N.L("AVATAR_AND_GRAY"), FL_I18N.L("22B_NIGHTLIFE_CALICO"), FL_I18N.L("22B_NIGHTLIFE_CREAM"), FL_I18N.L("BUSINESSES_AND_BROWN"), FL_I18N.L("22B_NIGHTLIFE_TABBY")],
  Bird: [FL_I18N.L("JOBS_AND_GREEN"), FL_I18N.L("HAIR_AND_YELLOW"), FL_I18N.L("JOBS_AND_BLUE"), FL_I18N.L("MARKET_HORSES_RED"), FL_I18N.L("AVATAR_AND_WHITE"), FL_I18N.L("AVATAR_AND_GRAY")],
  Fish: [FL_I18N.L("HAIR_AND_ORANGE"), FL_I18N.L("MARKET_HORSES_RED"), FL_I18N.L("JOBS_AND_BLUE"), FL_I18N.L("HAIR_AND_PURPLE"), FL_I18N.L("ACCOUNT_MARKET_GOLD")],
  Snake: [FL_I18N.L("BUSINESSES_AND_BROWN"), FL_I18N.L("HAIR_AND_ORANGE"), FL_I18N.L("JOBS_AND_GREEN"), FL_I18N.L("HAIR_AND_YELLOW"), FL_I18N.L("AVATAR_AND_BLACK"), FL_I18N.L("22B_NIGHTLIFE_STRIPED")],
};
const petSprite = (pet) => `pets/${pet.sprite}.png`;
const petWord = (pet) => {
  if (pet.breed === "Mutt") {
    return "mutt";
  }
  if (!(pet.species === "Dog")) {
    pet.species;
  }
  return pet.breed.toLowerCase();
};
const petAgeLabel = (pet) =>
  pet.age > 0
    ? L("22B_NIGHTLIFE_YEAR_OLD", { AGE: pet.age, SPECIES: pet.species })
    : pet.species === "Dog"
      ? FL_I18N.L("22B_NIGHTLIFE_PUPPY")
      : pet.species === "Cat"
        ? FL_I18N.L("22B_NIGHTLIFE_KITTEN")
        : FL_I18N.L("22B_NIGHTLIFE_BABY", { SPECIES: pet.species });
const pHim = (pet) => (pet.g === "m" ? "him" : "her");
const pHe = (pet) => (pet.g === "m" ? "He" : FL_I18N.L("LIFE_EVENTS_SHE"));
function makePet(template, source) {
  let pet = template;
  if (template.n === "Mutt") {
    const dogs = PETS.filter(
      (candidate) => candidate.sp === "Dog" && candidate.n !== "Mutt" && candidate.w.includes("b"),
    );
    if (source === "shelter" && chance(0.3)) {
      template = pet = pickR(dogs);
    } else {
      pet = pickR(dogs);
    }
  }
  const gender = chance(0.5) ? "m" : "f";
  const age = template.sp === "Fish" ? rint(0, 1) : rint(0, Math.min(12, Math.round(template.life * 0.6)));
  let price = rint(
    {
      shelter: 40,
      store: 120,
      breeder: 600,
      exotic: 500,
    }[source],
    {
      shelter: 350,
      store: 1500,
      breeder: 4500,
      exotic: 3000,
    }[source],
  );
  if (source === "exotic") {
    price =
      {
        "Big Cat": rint(20000, 120000),
        Primate: rint(8000, 60000),
        Lizard: rint(15000, 40000),
        Pangolin: rint(10000, 30000),
        Platypus: rint(15000, 50000),
        Zebra: rint(3000, 12000),
        Sloth: rint(5000, 15000),
        Skunk: rint(300, 800),
        Dog: rint(2000, 9000),
        Cat: rint(900, 8000),
        Snake: rint(500, 3000),
        Bird: rint(1000, 4000),
      }[template.sp] || price;
  }
  return {
    breed: template.n,
    species: template.sp,
    sprite: pet.s + pickR([...pet.v]),
    name: pickR(PET_NAMES),
    g: gender,
    age: age,
    life: template.life,
    color: pickR(PET_COLORS[template.sp] || [FL_I18N.L("BUSINESSES_AND_BROWN"), FL_I18N.L("AVATAR_AND_GRAY"), FL_I18N.L("AVATAR_AND_BLACK"), FL_I18N.L("AVATAR_AND_WHITE")]),
    price: price,
    expense: Math.max(15, Math.min(3000, Math.round(price * (0.08 + Math.random() * 0.05)))),
    health: rint(50, 100),
    happy: rint(45, 100),
    smarts: rint(5, 100),
    crazy: rint(0, 100),
    rel: rint(5, 30),
    exotic: source === "exotic",
  };
}
const petPool = (codes) => PETS.filter((pet) => [...codes].some((code) => pet.w.includes(code)));
const shelterList = () =>
  Array.from(
    {
      length: rint(9, 15),
    },
    () => makePet(pickR(petPool("d")), "shelter"),
  );
const storeList = () =>
  Array.from(
    {
      length: rint(9, 15),
    },
    () => makePet(pickR(petPool("ds")), "store"),
  );
const dogBreeds = () =>
  [...PETS.filter((pet) => pet.sp === "Dog" && pet.w === "b")]
    .sort(() => Math.random() - 0.5)
    .slice(0, rint(10, 16))
    .sort((first, second) => first.n.localeCompare(second.n));
const catBreeds = () =>
  [...PETS.filter((pet) => pet.sp === "Cat" && pet.w.includes("b"))]
    .sort(() => Math.random() - 0.5)
    .slice(0, rint(6, 9))
    .sort((first, second) => first.n.localeCompare(second.n));

// =================================================================================================
// 6. PET SHOP AND EXOTIC MARKET
// =================================================================================================
function openPets() {
  state.petShop ||= {
    shelter: shelterList(),
    store: storeList(),
    dogs: dogBreeds(),
    cats: catBreeds(),
    exotic: makePet(pickR(petPool("x")), "exotic"),
  };
  sTitle.textContent = FL_I18N.L("22B_NIGHTLIFE_PETS");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openActivities;
  const petRow = (key, img, title, detail, marker, disabled) =>
    `<div class="row${disabled ? " dis" : ""}" data-pt="${key}"><img src="pets/${img}.png"><div class="t"><b>${title}</b><span>${detail}</span></div>${disabled ? "" : marker}</div>`;
  sList.innerHTML =
    petRow("shelter", "ui-shelter", L("HOUSING_CARS_ANIMAL_SHELTER"), L("22B_NIGHTLIFE_RESCUE_AN_ANIMAL_IN_NEED"), CHEV) +
    petRow("cats", "ui-cat", L("22B_NIGHTLIFE_CAT_BREEDERS"), L("22B_NIGHTLIFE_BUY_A_PURE_BRED_CAT"), CHEV) +
    petRow("dogs", "ui-dog", L("22B_NIGHTLIFE_DOG_BREEDERS"), L("22B_NIGHTLIFE_BUY_A_PURE_BRED_DOG"), CHEV) +
    petRow("exotic", "ui-exotic", L("22B_NIGHTLIFE_EXOTIC_PET_DEALER"), L("22B_NIGHTLIFE_LOOK_FOR_AN_EXOTIC_PET"), DOTS, state.age < 18) +
    (mods.exoticMarket
      ? petRow(
          "market",
          "ui-exoticpet",
          L("22B_NIGHTLIFE_EXOTIC_ANIMAL_MARKET"),
          L("22B_NIGHTLIFE_EVERY_EXOTIC_ANIMAL_AT_REAL"),
          CHEV,
          state.age < 18,
        )
      : "") +
    petRow("horse", "ui-horse", L("22B_NIGHTLIFE_HORSE_RANCH"), L("22B_NIGHTLIFE_BUY_A_HORSE"), "", true) +
    petRow("store", "ui-store", L("22B_NIGHTLIFE_PET_STORE"), L("22B_NIGHTLIFE_VISIT_THE_PET_STORE"), CHEV);
  sList.scrollTop = 0;
  sList.querySelectorAll("[data-pt]").forEach(
    (row) =>
      (row.onclick = () => {
        const kind = row.dataset.pt;
        if (!row.classList.contains("dis")) {
          if (kind === "market") {
            if (state.age < 18) {
              return notice(
                L("22B_NIGHTLIFE_EXOTIC_ANIMAL_MARKET"),
                L("22B_NIGHTLIFE_YOU_MUST_BE_AT_LEAST_2"),
                null,
                true,
              );
            } else {
              return openExoticMarket();
            }
          } else if (kind === "shelter") {
            return petListing(L("22B_NIGHTLIFE_ANIMAL_SHELTER"), state.petShop.shelter, "shelter");
          } else if (kind === "store") {
            return petListing(L("22B_NIGHTLIFE_PET_STORE_2"), state.petShop.store, "store");
          } else if (kind === "cats") {
            return breedList(L("22B_NIGHTLIFE_CAT_BREEDERS_2"), state.petShop.cats, L("22B_NIGHTLIFE_THIS_YEAR_S_BREEDS"));
          } else if (kind === "dogs") {
            return breedList(L("22B_NIGHTLIFE_DOG_BREEDERS_2"), state.petShop.dogs, L("22B_NIGHTLIFE_THIS_YEAR_S_BREEDS"));
          } else if (kind === "exotic") {
            if (state.age < 18) {
              return notice(L("22B_NIGHTLIFE_EXOTIC_PET_DEALER"), L("22B_NIGHTLIFE_YOU_MUST_BE_AT_LEAST_2"), null, true);
            } else if (state.petShop.exotic) {
              return petBuyCard(state.petShop.exotic, "exotic");
            } else {
              return notice(
                L("22B_NIGHTLIFE_EXOTIC_PET_DEALER"),
                L("22B_NIGHTLIFE_THE_EXOTIC_PET_DEALER_DOESN"),
                null,
                true,
              );
            }
          } else {
            return undefined;
          }
        }
      }),
  );
}
state.petShop = null;
document.getElementById("ageBtn").addEventListener("click", () => {
  if (!state.dead) {
    state.petShop = null;
  }
});
const EXOTIC_REAL_PRICES = {
  Gorilla: 400000,
  Platypus: 100000,
  Chimpanzee: 65000,
  "Komodo Dragon": 50000,
  Pangolin: 25000,
  Lion: 15000,
  "Black Panther": 15000,
  Leopard: 10000,
  Jaguar: 8000,
  "Bengal Tiger": 7500,
  Sloth: 7500,
  Macaque: 6000,
  Zebra: 6000,
  "Squirrel Monkey": 5000,
  Macaw: 4000,
  Wolf: 3500,
  "Sphynx Cat": 3000,
  Wildcat: 3000,
  Parrot: 2500,
  Bobcat: 2500,
  "Mountain Lion": 2500,
  Dingo: 1000,
  Coyote: 700,
  Skunk: 350,
  "Boa Constrictor": 300,
  "Burmese Python": 250,
};
function openExoticMarket() {
  sTitle.textContent = L("22B_NIGHTLIFE_EXOTIC_MARKET");
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openPets;
  const exotics = petPool("x")
    .map((pet) => [pet, EXOTIC_REAL_PRICES[pet.n] || 5000])
    .sort((first, second) => second[1] - first[1]);
  sList.innerHTML =
    `<div class="sec">${FL_I18N.L("22B_NIGHTLIFE_REAL_WORLD_PRICES")}</div>` +
    exotics
      .map(
        ([pet, price], index) =>
          `<div class="row" data-em="${index}"><img src="pets/${pet.s}a.png"><div class="t"><b>${pet.n}${pet.sp !== pet.n ? ` <em>(${pet.sp})</em>` : ""}</b><span class="sal">${usd(price)}</span></div>${DOTS}</div>`,
      )
      .join("");
  sList.scrollTop = 0;
  sList.querySelectorAll("[data-em]").forEach(
    (row) =>
      (row.onclick = () => {
        const [pet, price] = exotics[+row.dataset.em];
        const exotic = makePet(pet, "exotic");
        exotic.price = price;
        exotic.expense = Math.max(30, Math.min(8000, Math.round(price * 0.015 + rint(20, 200))));
        petBuyCard(exotic, "market");
      }),
  );
}
function petListing(title, pets, mode) {
  sTitle.textContent = title;
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openPets;
  sList.innerHTML = pets
    .map(
      (pet, index) =>
        `<div class="row" data-pi="${index}"><img src="${petSprite(pet)}"><div class="t"><b>${pet.name} <em>(${pet.breed})</em></b><span>${petAgeLabel(pet)}</span></div>${DOTS}</div>`,
    )
    .join("");
  sList.scrollTop = 0;
  sList
    .querySelectorAll("[data-pi]")
    .forEach((row) => (row.onclick = () => petBuyCard(pets[+row.dataset.pi], mode, pets)));
}
function breedList(title, pets, heading) {
  sTitle.textContent = title;
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openPets;
  sList.innerHTML =
    (heading ? `<div class="sec">${heading}</div>` : "") +
    pets
      .map(
        (breed, index) =>
          `<div class="row" data-bi="${index}"><img src="pets/${breed.s}a.png"><div class="t"><b>${breed.n}</b></div>${CHEV}</div>`,
      )
      .join("");
  sList.scrollTop = 0;
  sList
    .querySelectorAll("[data-bi]")
    .forEach((row) => (row.onclick = () => petBuyCard(makePet(pets[+row.dataset.bi], "breeder"), "breeder")));
}

// =================================================================================================
// 7. PET CARDS AND BUYING
// =================================================================================================
const petHead = (pet) =>
  `<div class="ev-tag" style="margin-top:12px"><img class="ev-av" src="${petSprite(pet)}" style="object-fit:contain"><span class="who">${pet.name}</span><span class="kind">${pet.species === "Dog" || pet.species === "Cat" ? pet.species : FL_I18N.L("KID_EVENTS_PET")}</span></div>`;
const petBars = (pet, withRelationship) =>
  `<div class="ev-bars">${(withRelationship ? [[FL_I18N.L("WAR_AND_RELATIONSHIP"), pet.rel]] : [])
    .concat([
      [FL_I18N.L("KID_EVENTS_HEALTH"), pet.health],
      [FL_I18N.L("LIFE_EVENTS_HAPPINESS"), pet.happy],
      [FL_I18N.L("LIFE_EVENTS_SMARTS"), pet.smarts],
      [FL_I18N.L("RELATIONSHIPS_AND_CRAZINESS"), pet.crazy, "o"],
    ])
    .map(
      ([label, value, flip]) =>
        `<b>${label}</b><i><u style="width:${Math.max(value, 1)}%;background:${barCol(flip ? 100 - value : value)}"></u></i>`,
    )
    .join("")}</div>`;
const X_CARD =
  '<svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg>';
function petCard(html) {
  ev.innerHTML = `<div class="jm-x" id="propX" style="left:-14px;top:-14px">${X_CARD}</div>${html}`;
  ev.style.overflow = "visible";
  const close = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  document.getElementById("propX").onclick = close;
  evWrap.classList.add("open");
  return close;
}
function petBuyCard(pet, source, list) {
  const sourceName = {
    shelter: L("22B_NIGHTLIFE_ANIMAL_SHELTER_2"),
    store: L("22B_NIGHTLIFE_PET_STORE_3"),
    breeder: "breeder",
    exotic: L("22B_NIGHTLIFE_EXOTIC_PET_DEALER_2"),
    market: L("22B_NIGHTLIFE_EXOTIC_ANIMAL_MARKET_2"),
  }[source];
  const sourceImg =
    source === "exotic" || source === "market"
      ? "pets/ui-exoticpet.png"
      : source === "shelter"
        ? "pets/ui-shelter.png"
        : source === "store"
          ? "pets/ui-store.png"
          : `pets/ui-${pet.species === "Cat" ? "cat" : "dog"}.png`;
  const sourceTitle = {
    shelter: FL_I18N.L("TIMBER_METALS_ADOPTION"),
    store: L("22B_NIGHTLIFE_PET_STORE"),
    breeder: FL_I18N.L("22B_NIGHTLIFE_BREEDER"),
    exotic: L("22B_NIGHTLIFE_EXOTIC_PET"),
    market: L("22B_NIGHTLIFE_EXOTIC_PET"),
  }[source];
  const card = petCard(
    `${petHead(pet)}<h4><img src="${sourceImg}"><span>${sourceTitle}</span></h4>
      <div class="lead">${FL_I18N.L("22B_NIGHTLIFE_THE_HAS_NAMED_AVAILABLE_FOR", { SOURCE_NAME: sourceName, VALUE: /^[aeiou]/i.test(petWord(pet)) ? "an" : "a", PET_WORD: petWord(pet), NAME: pet.name, USD: usd(pet.price) })}</div>
      <table><tbody>${[
      [FL_I18N.L("GAME_HTML_AGE"), pet.age ? FL_I18N.L("HOUSING_CARS_YEAR", { AGE: pet.age, VALUE: pet.age > 1 ? "s" : "" }) : petAgeLabel(pet)],
      [FL_I18N.L("WAR_AND_GENDER_2"), pet.g === "m" ? FL_I18N.L("WAR_AND_MALE") : FL_I18N.L("WAR_AND_FEMALE")],
      [FL_I18N.L("22B_NIGHTLIFE_COLOR"), pet.color],
      [FL_I18N.L("HOUSING_CARS_PRICE"), usd(pet.price)],
      [L("HOUSING_CARS_MONTHLY_EXPENSE"), usd(pet.expense)],
    ]
      .map(
        ([label, value]) =>
          `<tr><td style="text-align:center;padding-left:0"><b>${label}:</b> ${value}</td></tr>`,
      )
      .join(
        "",
      )}</tbody></table>
      ${petBars(pet)}<button class="jm-apply ev-btn" id="petBuy">${source === "shelter" ? FL_I18N.L("22B_NIGHTLIFE_ADOPT") : FL_I18N.L("22B_NIGHTLIFE_BUY")} ${pHim(pet)}</button>`,
  );
  document.getElementById("petBuy").onclick = () => {
    card();
    if (state.age < 15) {
      return notice(L("JOBS_AND_TOO_YOUNG"), L("22B_NIGHTLIFE_YOU_MUST_BE_AT_LEAST_3"), null, true);
    } else if (pet.exotic && state.age < 18) {
      return notice(L("JOBS_AND_TOO_YOUNG"), L("22B_NIGHTLIFE_YOU_MUST_BE_AT_LEAST_2"), null, true);
    } else if (state.money < pet.price) {
      return notice(L("JOBS_AND_NOT_ENOUGH"), L("22B_NIGHTLIFE_YOU_NEED_TO_GET", { USD: usd(pet.price), NAME: pet.name }), null, true);
    } else {
      state.money -= pet.price;
      renderStats();
      screen.classList.remove("open");
      if (list) {
        list.splice(list.indexOf(pet), 1);
      }
      if (source === "exotic" && state.petShop) {
        state.petShop.exotic = null;
      }
      pet.rel = rint(15, 35);
      state.pets.push(pet);
      say(
        L("22B_NIGHTLIFE_I_NAMED_FROM_THE_COST", { VALUE: source === "shelter" ? "adopted" : "bought", VALUE_2: /^[aeiou]/i.test(petWord(pet)) ? "an" : "a", PET_WORD: petWord(pet), NAME: pet.name, SOURCE_NAME: sourceName, P_HE: pHe(pet), USD: usd(pet.price) }),
      );
      notice(
        L("22B_NIGHTLIFE_TRUE_LOVE"),
        L("22B_NIGHTLIFE_YOU_ARE_NOW_THE_OWNER", { VALUE: /^[aeiou]/i.test(petWord(pet)) ? "an" : "a", PET_WORD: petWord(pet), NAME: pet.name }),
        () => petNameCard(pet),
        true,
      );
      return;
    }
  };
}
function petNameCard(pet) {
  const close = petCard(
    `${petHead(pet)}<h4><img src="pets/ui-name.png"><span>${FL_I18N.L("WAR_AND_NAME")}</span></h4>
      <div class="lead">${FL_I18N.L("22B_NIGHTLIFE_YOU_RE_THINKING_ABOUT_CHANGING", { VALUE: pet.g === "m" ? "male" : "female", PET_WORD: petWord(pet) })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}</div>
      <table><tbody><tr><td style="text-align:center;padding-left:0"><b>${FL_I18N.L("22B_NIGHTLIFE_CURRENT_NAME")}</b> ${pet.name}</td></tr><tr><td style="text-align:center;padding-left:0"><b>${FL_I18N.L("22B_NIGHTLIFE_NEW_NAME")}</b> <span id="petNew">?</span></td></tr></tbody></table>
      <label class="hr-lab">${FL_I18N.L("RELATIONSHIPS_AND_NAME")}</label><input class="pet-name-in" id="petIn" maxlength="20" value="${pet.name}">
      <a class="pet-rand" id="petRand">${FL_I18N.L("RELATIONSHIPS_AND_PICK_RANDOM")}</a>
      <button class="jm-apply ev-btn" id="petGo">${FL_I18N.L("RELATIONSHIPS_AND_SELECT_NAME")}</button>`,
  );
  const input = document.getElementById("petIn");
  const preview = document.getElementById("petNew");
  input.oninput = () => (preview.textContent = input.value.trim() || "?");
  document.getElementById("petRand").onclick = () => {
    input.value = pickR(PET_NAMES);
    input.oninput();
  };
  document.getElementById("petGo").onclick = () => {
    const newName = input.value.trim();
    close();
    if (newName && newName !== pet.name) {
      say(L("22B_NIGHTLIFE_I_RENAMED_MY_FROM_TO", { PET_WORD: petWord(pet), NAME: pet.name, NEW_NAME: newName }));
      pet.name = newName;
    }
  };
}

// =================================================================================================
// 8. OWNING A PET
// =================================================================================================
const PET_TREATS = {
  Dog: ["a bone", L("22B_NIGHTLIFE_SOME_BACON"), L("22B_NIGHTLIFE_A_CHEW_TOY"), L("22B_NIGHTLIFE_A_PEANUT_BUTTER_BISCUIT")],
  Cat: [L("22B_NIGHTLIFE_SOME_CATNIP"), L("22B_NIGHTLIFE_A_CAN_OF_TUNA"), L("22B_NIGHTLIFE_A_TOY_MOUSE"), L("22B_NIGHTLIFE_SOME_SALMON")],
  Bird: [L("22B_NIGHTLIFE_SOME_SEEDS"), L("22B_NIGHTLIFE_A_SLICE_OF_APPLE"), L("22B_NIGHTLIFE_A_MILLET_SPRAY")],
  Fish: [L("22B_NIGHTLIFE_SOME_FISH_FLAKES"), "a bloodworm"],
  Snake: [L("22B_NIGHTLIFE_A_FROZEN_MOUSE"), L("22B_NIGHTLIFE_A_JUICY_RAT")],
  "Big Cat": [L("22B_NIGHTLIFE_A_SLAB_OF_STEAK"), L("22B_NIGHTLIFE_A_WHOLE_CHICKEN")],
  Primate: ["a banana", L("22B_NIGHTLIFE_SOME_GRAPES")],
};
const PET_PASTIMES = {
  Dog: [L("22B_NIGHTLIFE_PLAYED_CATCH_WITH"), L("22B_NIGHTLIFE_PLAYED_TUG_OF_WAR_WITH"), L("22B_NIGHTLIFE_CUDDLED_ON_THE_COUCH_WITH"), L("22B_NIGHTLIFE_TAUGHT_A_NEW_TRICK_TO")],
  Cat: [L("22B_NIGHTLIFE_PLAYED_WITH_A_LASER_POINTER"), "brushed", L("22B_NIGHTLIFE_CUDDLED_WITH"), L("22B_NIGHTLIFE_WATCHED_BIRDS_OUT_THE_WINDOW")],
  Bird: [L("22B_NIGHTLIFE_TAUGHT_A_NEW_WORD_TO"), L("22B_NIGHTLIFE_LET_OUT_OF_THE_CAGE")],
  Fish: ["watched", L("22B_NIGHTLIFE_CLEANED_THE_TANK_FOR")],
};
const WALK_PLACES = [
  L("22B_NIGHTLIFE_MEMORY_LANE"),
  L("22B_NIGHTLIFE_THE_PARK"),
  L("22B_NIGHTLIFE_THE_NEIGHBORHOOD"),
  L("RELATIONSHIPS_AND_THE_BEACH"),
  L("22B_NIGHTLIFE_A_HIKING_TRAIL"),
  L("22B_NIGHTLIFE_THE_DOG_PARK"),
  "downtown",
];
const petRelTitle = (pet) => pickR([FL_I18N.L("22B_NIGHTLIFE_DOESN_T_JUDGE_ME"), L("22B_NIGHTLIFE_BEST_BUDS"), L("RELATIONSHIPS_AND_QUALITY_TIME"), L("22B_NIGHTLIFE_GOOD_TIMES")]);
function openPet(index) {
  const pet = state.pets[index];
  if (!pet) {
    return openRelationships();
  }
  sTitle.textContent = (pet.species === "Dog" || pet.species === "Cat" ? pet.species : FL_I18N.L("KID_EVENTS_PET")).toUpperCase();
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openRelationships;
  const actionRow = (key, icon, title, detail) =>
    `<div class="row sm" data-pa="${key}"><img src="pets/ui-${icon}.png"><div class="t"><b>${title}</b><span>${detail}</span></div>${DOTS}</div>`;
  const isDog = pet.species === "Dog";
  const canBathe = [
    FL_I18N.L("PETS_DOG"),
    FL_I18N.L("PETS_CAT"),
    FL_I18N.L("PETS_RABBIT"),
    FL_I18N.L("PETS_HAMSTER"),
    FL_I18N.L("PETS_GERBIL"),
    L("PETS_GUINEA_PIG"),
    FL_I18N.L("PETS_RAT"),
    FL_I18N.L("PETS_PRIMATE"),
    L("PETS_BIG_CAT"),
  ].includes(pet.species);
  sList.innerHTML = `<div class="row sm" data-pa="prof"><img src="${petSprite(pet)}"><div class="t"><b>${pet.name} <em>(Age ${pet.age})</em></b>${relBar(pet.rel)}</div>${DOTS}</div><div class="sec">${FL_I18N.L("GAME_HTML_ACTIVITIES")}</div>${canBathe ? actionRow("bathe", "bathe", FL_I18N.L("22B_NIGHTLIFE_BATHE"), L("22B_NIGHTLIFE_GIVE_A_BATH", { P_HIM: pHim(pet) })) : ""}${actionRow("release", "release", FL_I18N.L("22B_NIGHTLIFE_RELEASE"), L("22B_NIGHTLIFE_RELEASE_INTO_THE_WILD", { P_HIM: pHim(pet) }))}${actionRow("sell", "sell", FL_I18N.L("HOUSING_CARS_SELL"), FL_I18N.L("22B_NIGHTLIFE_SELL", { P_HIM: pHim(pet) }))}${actionRow("time", "time", L("WAR_AND_SPEND_TIME"), L("22B_NIGHTLIFE_SPEND_TIME_WITH", { P_HIM: pHim(pet) }))}${actionRow("treat", "treat", FL_I18N.L("22B_NIGHTLIFE_TREAT"), L("22B_NIGHTLIFE_GIVE_A_TREAT", { P_HIM: pHim(pet) }))}${actionRow("vet", "vet", FL_I18N.L("JOBS_VETERINARIAN"), L("22B_NIGHTLIFE_TAKE_TO_THE_VET", { P_HIM: pHim(pet) }))}${isDog ? actionRow("walk", "walk", FL_I18N.L("22B_NIGHTLIFE_WALK"), L("22B_NIGHTLIFE_TAKE_ON_A_WALK", { P_HIM: pHim(pet) })) : ""}`;
  sList.scrollTop = 0;
  const petRef = `your ${petWord(pet)}, ${pet.name}`;
  petWord(pet);
  pet.name;
  const appreciationBar = (value) =>
    `<div class="ev-bars nb"><b>${FL_I18N.L("22B_NIGHTLIFE_APPRECIATION", { VALUE: pet.g === "m" ? FL_I18N.L("WAR_AND_HIS") : FL_I18N.L("WAR_AND_HER") })}</b><i><u style="width:${value}%;background:${barCol(value)}"></u></i></div>`;
  const changeMood = (relDelta, happyDelta) => {
    pet.rel = clamp(pet.rel + relDelta);
    pet.happy = clamp(pet.happy + happyDelta);
  };
  const backToPet = () => openPet(state.pets.indexOf(pet));
  sList.querySelectorAll("[data-pa]").forEach(
    (button) =>
      (button.onclick = () => {
        const action = button.dataset.pa;
        if (action === "prof") {
          return petProfile(pet);
        }
        if (action === "bathe") {
          const bathScore = clamp(Math.round(80 - pet.crazy * 0.6 + rint(-20, 20)));
          changeMood(bathScore > 40 ? rint(3, 8) : rint(-3, 2), rint(2, 6));
          say(L("22B_NIGHTLIFE_I_GAVE_A_BATH", { PET_REF: petRef }));
          notice(L("22B_NIGHTLIFE_THAT_S_BETTER"), L("22B_NIGHTLIFE_YOU_GAVE_A_BATH", { PET_REF: petRef }), backToPet, true, appreciationBar(bathScore));
          return;
        }
        if (action === "treat") {
          const treat = pickR(PET_TREATS[pet.species] || [L("22B_NIGHTLIFE_A_TASTY_SNACK")]);
          const treatScore = clamp(rint(55, 100));
          changeMood(rint(5, 10), rint(4, 9));
          say(FL_I18N.L("22B_NIGHTLIFE_I_GAVE", { PET_REF: petRef, TREAT: treat }));
          notice(
            L("22B_NIGHTLIFE_JUST_FOR_YOU"),
            L("22B_NIGHTLIFE_YOU_GAVE", { PET_REF: petRef, TREAT: treat }),
            backToPet,
            true,
            appreciationBar(treatScore),
          );
          return;
        }
        if (action === "time") {
          const pastime = pickR(PET_PASTIMES[pet.species] || [L("22B_NIGHTLIFE_SPENT_SOME_QUALITY_TIME_WITH")]);
          changeMood(rint(5, 12), rint(5, 10));
          fx(
            {
              Happiness: 3,
            },
            "",
          );
          say(`I ${pastime} ${petRef}.`);
          notice(petRelTitle(pet), FL_I18N.L("22B_NIGHTLIFE_YOU_2", { PASTIME: pastime, PET_REF: petRef }), backToPet, true);
          return;
        }
        if (action === "walk") {
          const enjoyment = rint(50, 100);
          const delight = rint(60, 100);
          changeMood(rint(4, 9), rint(5, 10));
          pet.health = clamp(pet.health + rint(1, 4));
          fx(
            {
              Health: 2,
              Happiness: 3,
            },
            "",
          );
          say(L("22B_NIGHTLIFE_I_TOOK_ON_A_WALK", { PET_REF: petRef, PICK_R: pickR(WALK_PLACES) }));
          notice(
            L("22B_NIGHTLIFE_WE_BOTH_NEEDED_IT"),
            L("22B_NIGHTLIFE_YOU_TOOK_ON_A_WALK", { PET_REF: petRef, PICK_R: pickR(WALK_PLACES) }),
            backToPet,
            true,
            `<div class="ev-bars nb"><b>${FL_I18N.L("RELATIONSHIPS_AND_YOUR_ENJOYMENT")}</b><i><u style="width:${enjoyment}%;background:${barCol(enjoyment)}"></u></i><b>${FL_I18N.L("22B_NIGHTLIFE_ENJOYMENT_2", { VALUE: pet.g === "m" ? FL_I18N.L("WAR_AND_HIS") : FL_I18N.L("WAR_AND_HER") })}</b><i><u style="width:${delight}%;background:${barCol(delight)}"></u></i></div>`,
          );
          return;
        }
        if (action !== "vet") {
          if (action === "release") {
            return iosConfirm(FL_I18N.L("JOBS_AND_CONFIRM"), L("22B_NIGHTLIFE_ARE_YOU_SURE_YOU_WANT", { PET_REF: petRef }), () => {
              state.pets.splice(state.pets.indexOf(pet), 1);
              say(L("22B_NIGHTLIFE_I_RELEASED_INTO_THE_WILD", { PET_REF: petRef }));
              openRelationships();
            });
          }
          if (action !== "sell");
          else {
            const dismiss = petCard(
              `${petHead(pet)}<h4><img src="pets/ui-sell.png"><span>${FL_I18N.L("HOUSING_CARS_SELL")}</span></h4>
          <div class="lead">${FL_I18N.L("22B_NIGHTLIFE_YOU_RE_THINKING_ABOUT_WAYS", { PET_REF: petRef })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}</div>
          <button class="jm-apply ev-btn" data-s="ad">${FL_I18N.L("HOUSING_CARS_POST_AN_AD_ONLINE")}</button><button class="jm-apply ev-btn" data-s="shelter">${FL_I18N.L("22B_NIGHTLIFE_JUST_TAKE_TO_THE_SHELTER", { P_HIM: pHim(pet) })}</button>`,
            );
            ev.querySelectorAll("[data-s]").forEach(
              (sellButton) =>
                (sellButton.onclick = () => {
                  dismiss();
                  if (sellButton.dataset.s === "shelter") {
                    state.pets.splice(state.pets.indexOf(pet), 1);
                    say(L("22B_NIGHTLIFE_I_TOOK_TO_THE_ANIMAL", { PET_REF: petRef }));
                    notice(FL_I18N.L("RELATIONSHIPS_AND_GOODBYE"), L("22B_NIGHTLIFE_YOU_DROPPED_OFF_AT_THE", { PET_REF: petRef }), null, true);
                    return openRelationships();
                  }
                  const offer = Math.max(5, Math.round(pet.price * (0.1 + Math.random() * 0.5)));
                  const job = pickR([
                    "skater",
                    "nurse",
                    "retiree",
                    L("JOBS_AND_COLLEGE_STUDENT"),
                    "chef",
                    "farmer",
                    "teacher",
                    "trucker",
                  ]);
                  const buyer = uname(chance(0.5) ? "m" : "f");
                  setTimeout(() => {
                    const offerCard = petCard(
                      `${petHead(pet)}<h4><img src="pets/ui-offer.png"><span>${FL_I18N.L("WAR_AND_OFFER")}</span></h4>
            <div class="lead">${FL_I18N.L("22B_NIGHTLIFE_A_NAMED_RESPONDS_TO_YOUR", { JOB: job, BUYER: buyer, USD: usd(offer), PET_REF: petRef })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}</div>
            <button class="jm-apply ev-btn" data-o="1">${FL_I18N.L("22B_NIGHTLIFE_SELL", { P_HIM: pHim(pet) })}</button><button class="jm-apply ev-btn" data-o="0">${FL_I18N.L("SOCIAL_ACCOUNTS_NEVER_MIND")}</button>
            <div class="ev-surprise"><img src="emoji/1f3b2.png"><span>${FL_I18N.L("RELATIONSHIPS_AND_SURPRISE_ME")}</span></div>`,
                    );
                    const answer = (accepted) => {
                      offerCard();
                      if (!accepted) {
                        return say(L("22B_NIGHTLIFE_I_DECIDED_NOT_TO_SELL", { PET_REF: petRef }));
                      }
                      state.pets.splice(state.pets.indexOf(pet), 1);
                      state.money += offer;
                      renderStats();
                      say(L("22B_NIGHTLIFE_I_SOLD_TO_A_NAMED", { PET_REF: petRef, JOB: job, BUYER: buyer, USD: usd(offer) }));
                      notice(
                        FL_I18N.L("ACCOUNT_SECURITY_SOLD_2"),
                        L("22B_NIGHTLIFE_YOU_SOLD_TO_A_NAMED", { PET_REF: petRef, JOB: job, BUYER: buyer, USD: usd(offer) }),
                        null,
                        true,
                      );
                      openRelationships();
                    };
                    ev.querySelectorAll("[data-o]").forEach(
                      (option) => (option.onclick = () => answer(option.dataset.o === "1")),
                    );
                    ev.querySelector(".ev-surprise").onclick = () => answer(chance(0.5));
                  }, 250);
                }),
            );
          }
        } else {
          const vetFee = pet.exotic ? rint(400, 2000) : rint(80, 200);
          const vetCard = petCard(
            `<div class="jm-tag" style="margin-top:12px">${FL_I18N.L("JOBS_VETERINARIAN")}</div><h4><img src="pets/ui-vet.png"><span>${L("22B_NIGHTLIFE_VETERINARY_CLINIC", { PICK_R: pickR([FL_I18N.L("22B_NIGHTLIFE_SWANK"), L("22B_NIGHTLIFE_HAPPY_PAWS"), L("22B_NIGHTLIFE_SUNNY_SIDE"), L("22B_NIGHTLIFE_FURRY_FRIENDS"), L("22B_NIGHTLIFE_PINE_HILL"), L("22B_NIGHTLIFE_OAK_TREE")]) })}</span></h4>
          <div class="lead">${FL_I18N.L("22B_NIGHTLIFE_TAKE_TO_THE_LOCAL_VET", { PET_REF: petRef })}</div><table><tbody><tr><td style="text-align:center;padding-left:0"><b>${FL_I18N.L("22B_NIGHTLIFE_CONSULTATION_FEE")}</b> ${usd(vetFee)}</td></tr></tbody></table>
          <button class="jm-apply ev-btn" id="petVet">${FL_I18N.L("22B_NIGHTLIFE_TAKE_TO_THE_VET", { P_HIM: pHim(pet) })}</button>`,
          );
          document.getElementById("petVet").onclick = () => {
            vetCard();
            if (state.money < vetFee) {
              return notice(
                L("JOBS_AND_NOT_ENOUGH"),
                L("22B_NIGHTLIFE_YOU_NEED_TO_TAKE_TO", { USD: usd(vetFee), NAME: pet.name }),
                null,
                true,
              );
            }
            state.money -= vetFee;
            renderStats();
            const sick = pet.health < 50;
            pet.health = clamp(pet.health + rint(15, 35));
            changeMood(rint(-2, 3), rint(0, 4));
            say(L("22B_NIGHTLIFE_I_TOOK_TO_THE_VET", { PET_REF: petRef }));
            notice(
              sick ? L("22B_NIGHTLIFE_ON_THE_MEND") : L("22B_NIGHTLIFE_CLEAN_BILL_OF_HEALTH"),
              sick
                ? L("22B_NIGHTLIFE_THE_VET_TREATED_SHOULD_FEEL", { PET_REF: petRef, P_HE: pHe(pet) })
                : L("22B_NIGHTLIFE_THE_VET_SAYS_IS_PERFECTLY", { PET_REF: petRef }),
              backToPet,
              true,
            );
          };
        }
      }),
  );
}

// =================================================================================================
// 9. PET PROFILE AND CONFIRM DIALOG
// =================================================================================================
function petProfile(pet) {
  petCard(
    `${petHead(pet)}<h4><img src="act/profile.png"><span>${FL_I18N.L("WAR_AND_PROFILE")}</span></h4>
      <table><tbody>${[
      [FL_I18N.L("MINING_AND_TYPE"), pet.breed],
      [FL_I18N.L("GAME_HTML_AGE"), pet.age ? FL_I18N.L("HOUSING_CARS_YEAR", { AGE: pet.age, VALUE: pet.age > 1 ? "s" : "" }) : petAgeLabel(pet)],
      [FL_I18N.L("WAR_AND_GENDER_2"), pet.g === "m" ? FL_I18N.L("WAR_AND_MALE") : FL_I18N.L("WAR_AND_FEMALE")],
      [FL_I18N.L("22B_NIGHTLIFE_COLOR"), pet.color],
      [L("HOUSING_CARS_MONTHLY_EXPENSE"), usd(pet.expense)],
    ]
      .map(
        ([label, value]) =>
          `<tr><td style="text-align:center;padding-left:0"><b>${label}:</b> ${value}</td></tr>`,
      )
      .join("")}</tbody></table>${petBars(pet, true)}`,
  );
}
function iosConfirm(title, message, onYes) {
  const dialog = document.createElement("div");
  dialog.className = "ios-wrap";
  dialog.innerHTML = `<div class="ios-box"><h4>${title}</h4><p>${message}</p><button data-y="1">${FL_I18N.L("WAR_AND_YES")}</button><button data-y="0"><b>${FL_I18N.L("MILEV_RANGERS_CANCEL")}</b></button></div>`;
  dialog.querySelectorAll("button").forEach(
    (button) =>
      (button.onclick = () => {
        dialog.remove();
        if (button.dataset.y === "1") {
          onYes();
        }
      }),
  );
  document.querySelector(".phone").append(dialog);
}

// =================================================================================================
// 10. PET AGEING
// =================================================================================================
document.getElementById("ageBtn").addEventListener("click", () => {
  if (state.dead || !state.pets.length || window.PETPLUS) {
    return;
  }
  let yearlyCost = 0;
  [...state.pets].forEach((pet) => {
    pet.age++;
    yearlyCost += pet.expense * 12;
    pet.happy = clamp(pet.happy - rint(0, 8));
    pet.rel = clamp(pet.rel - rint(0, 5));
    if (pet.age > pet.life * 0.7) {
      pet.health = clamp(pet.health - rint(4, 15));
    }
    const dieChance =
      pet.health <= 0
        ? 1
        : pet.age >= pet.life
          ? 0.35 + (pet.age - pet.life) * 0.15
          : pet.age > pet.life * 0.8
            ? 0.06
            : 0.005;
    if (chance(dieChance)) {
      state.pets.splice(state.pets.indexOf(pet), 1);
      fx(
        {
          Happiness: -rint(5, 12),
        },
        "",
      );
      say(
        L("22B_NIGHTLIFE_MY_DIED_OF", { PET_WORD: petWord(pet), NAME: pet.name, VALUE: pet.age >= pet.life * 0.8 ? L("22B_NIGHTLIFE_OLD_AGE") : pickR([L("22B_NIGHTLIFE_AN_ILLNESS"), L("22B_NIGHTLIFE_A_SUDDEN_ILLNESS"), L("22B_NIGHTLIFE_HEART_FAILURE")]) }),
      );
      setTimeout(
        () =>
          notice(
            L("22B_NIGHTLIFE_REST_IN_PEACE"),
            L("22B_NIGHTLIFE_YOUR_HAS_PASSED_AWAY_AT", { PET_WORD: petWord(pet), NAME: pet.name, AGE: pet.age }),
          ),
        600,
      );
    }
  });
  state.money = Math.max(0, state.money - yearlyCost);
  renderStats();
});

// =================================================================================================
// 11. SALON
// =================================================================================================
const SALON = [
  ["barber", FL_I18N.L("22B_NIGHTLIFE_BARBER"), L("22B_NIGHTLIFE_CUSTOMIZE_YOUR_HAIRSTYLE")],
  ["dye", L("22B_NIGHTLIFE_DYE_JOB"), L("22B_NIGHTLIFE_CUSTOMIZE_YOUR_HAIR_COLOR")],
  ["massage", FL_I18N.L("22B_NIGHTLIFE_MASSAGE"), L("22B_NIGHTLIFE_GET_A_MASSAGE")],
  ["nails", L("22B_NIGHTLIFE_NAIL_SALON"), L("22B_NIGHTLIFE_GET_YOUR_NAILS_DONE")],
  ["shave", FL_I18N.L("22B_NIGHTLIFE_SHAVE"), L("22B_NIGHTLIFE_CUSTOMIZE_YOUR_FACIAL_HAIR")],
  ["tanning", L("22B_NIGHTLIFE_TANNING_SALON"), L("22B_NIGHTLIFE_WORK_ON_YOUR_TAN")],
  ["waxing", L("22B_NIGHTLIFE_WAXING_SALON"), L("22B_NIGHTLIFE_GET_WAXED")],
];
const SALON_COLORS = [
  [FL_I18N.L("AVATAR_AND_BLACK"), "#1c1a1a"],
  [L("HAIR_AND_DARK_BROWN"), "#3b2416"],
  [FL_I18N.L("BUSINESSES_AND_BROWN"), "#6b4226"],
  [FL_I18N.L("HAIR_AND_AUBURN"), "#8c3b1c"],
  [FL_I18N.L("MARKET_HORSES_GINGER"), "#c4602a"],
  [L("22B_NIGHTLIFE_STRAWBERRY_BLONDE"), "#d99a6c"],
  [FL_I18N.L("22B_NIGHTLIFE_BLONDE"), "#e2c27a"],
  [FL_I18N.L("ACCOUNT_MARKET_PLATINUM"), "#ece4cf"],
  [FL_I18N.L("AVATAR_AND_GRAY"), "#9a9a9a"],
  [FL_I18N.L("AVATAR_AND_WHITE"), "#f2f2f2"],
  [FL_I18N.L("MARKET_HORSES_RED"), "#e3262b"],
  [FL_I18N.L("HAIR_AND_PINK"), "#ff5fae"],
  [FL_I18N.L("HAIR_AND_PURPLE"), "#8c4fd6"],
  [FL_I18N.L("JOBS_AND_BLUE"), "#2f6fe0"],
  [FL_I18N.L("HAIR_AND_TEAL"), "#1fc2c2"],
  [FL_I18N.L("JOBS_AND_GREEN"), "#33c45a"],
  [FL_I18N.L("HAIR_AND_ORANGE"), "#ff8a1f"],
];
