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
  "Acoustic",
  "Black Rock Lounge",
  "The Diversity",
  "Club Neon",
  "Velvet Room",
  "Pulse",
  "The Warehouse",
  "Echo",
  "Skyline",
  "Bassment",
  "Glow",
  "Club Vortex",
  "Afterlife",
  "Sapphire",
];
const CLUB_NIGHTS = [
  () => `You drank ${rint(3, 9)} shots of tequila and danced on a table.`,
  () => `You drank ${rint(4, 12)} beers and lost your voice singing along.`,
  () => `You downed ${rint(3, 7)} vodka sodas and made a dozen new best friends.`,
  () => "You split a bottle of champagne at the bar and stayed until closing.",
  () => "A stranger handed you a pill of ecstasy and you danced all night.",
  () => "Someone in the bathroom offered you cocaine and you took a bump.",
  () => "You took some molly with a group you met on the dance floor.",
  () => "You smoked a joint out back with the bouncer.",
  () => "You ate a few magic mushrooms and the lights started talking to you.",
  () => "You mixed Jägerbombs all night and barely remember getting home.",
];
function openNightlife() {
  if (state.age < 18) {
    return notice("Too Young", "You must be at least 18 to go clubbing.", null, true);
  }
  jCard({
    tag: "Leisure",
    iconSrc: "night/club.png",
    title: "Clubbing",
    lead: "Which local nightclub will you go to?",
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
  say(`I went clubbing at ${club}.`);
  notice(
    any(["Cheers!", "Party animal", "Turn up"]),
    `You went clubbing at ${club}.`,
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
    `<div class="ev-bars nb"><b>Enjoyment</b><i><u style="width:${enjoyment}%;background:${barCol(enjoyment)}"></u></i></div>`,
  );
}

// =================================================================================================
// 2. DRINKS, DRUGS AND THE VICE CARD
// =================================================================================================
const DRINKS = [
  ["Gin and Tonic", "drink1"],
  ["Vodka Soda", "drink2"],
  ["Scotch", "drink3"],
  ["Sake", "drink4"],
  ["Old Fashioned", "drink5"],
  ["Red Wine", "drink6"],
  ["Cognac", "drink7"],
  ["Beer", "drink8"],
  ["Whiskey", "drink9"],
  ["Bourbon", "drink10"],
  ["Brandy", "drink11"],
  ["Mimosa", "drink12"],
  ["Blue Lagoon", "drink13"],
  ["Lager", "drink14"],
  ["Negroni", "drink15"],
  ["Margarita", "drink16"],
  ["Irish Coffee", "drink17"],
  ["Vodka Tonic", "drink18"],
  ["Rum and Coke", "drink19"],
  ["Martini", "drink20"],
  ["Sangria", "drink21"],
  ["Mojito", "drink22"],
  ["Gimlet", "drink23"],
  ["Jägerbomb", "drink24"],
  ["Whiskey Smash", "drink25"],
  ["Moscow Mule", "drink26"],
  ["Cosmopolitan", "drink27"],
  ["Manhattan", "drink28"],
  ["Piña Colada", "drink29"],
  ["Bloody Mary", "drink30"],
  ["Appletini", "drink31"],
  ["Limoncello", "drink32"],
  ["Tequila Sunrise", "drink33"],
  ["Mai Tai", "drink34"],
  ["Aperol Spritz", "drink35"],
  ["Strawberry Daiquiri", "drink36"],
  ["Sea Breeze", "drink37"],
  ["Hurricane", "drink38"],
  ["White Russian", "drink39"],
  ["Long Island Iced Tea", "drink"],
];
const DRUGS = [
  ["Weed", "vice/weed", "marijuana", [1, 4], 0],
  ["Ecstasy", "night/pill", "ecstasy", [4, 10], 0.02],
  ["Molly", "night/pill", "ecstasy", [4, 10], 0.02],
  ["Fentanyl", "night/syringe", "fentanyl", [12, 25], 0.18],
  ["Heroin", "night/syringe", "heroin", [10, 20], 0.1],
  ["Meth", "night/syringe", "meth", [8, 18], 0.05],
  ["Magic Mushrooms", "night/mushroom", "mushrooms", [2, 6], 0.005],
  ["Xanax", "night/pill", "Xanax", [3, 9], 0.04],
  ["Oxy", "night/pill", "painkillers", [6, 14], 0.06],
  ["Pills", "night/pill", "pills", [4, 10], 0.04],
  ["Sleeping Pills", "night/pill", "sleeping pills", [3, 8], 0.03],
  ["Cigarette", "vice/cigarette", "nicotine", [1, 3], 0],
];
const DRINK_SCENES = [
  [
    "Some ballers invite you to drink some {d}s while you are at the club.",
    "Are you feeling it?",
    "Let's ball!",
    "I'm no baller",
  ],
  [
    "While relaxing at a private table in the club, someone randomly orders your group a round of {d}s.",
    "Will you drink it?",
    "Bottoms up!",
    "Seems shady",
  ],
  [
    "A cocktail waitress at the club is pouring shots of {d} using a funnel.",
    "Will you take a funnel shot?",
    "Pour it down!",
    "That's too crazy for me",
  ],
  [
    "While watching a wet T-shirt contest at the nightclub, your friend brings you a {d}.",
    "Will you drink it?",
    "Don't mind if I do",
    "I'm busy",
  ],
  [
    "The DJ shouts out your name and sends a {d} over to you.",
    "Will you drink it?",
    "Cheers to that!",
    "Pass",
  ],
  [
    "A stranger at the bar bets you can't finish a {d} in one gulp.",
    "Will you take the bet?",
    "Watch me",
    "I'm good",
  ],
];
const DRUG_SCENES = [
  ["While at the club, the bouncer offers you {d}.", "What will you do?", "Sure thing beefy", "No way buffy"],
  ["Someone in the bathroom line offers you some {d}.", "What will you do?", "I'm in", "Hard pass"],
  [
    "A guy in sunglasses on the dancefloor slips you some {d}.",
    "Will you take it?",
    "Why not",
    "Absolutely not",
  ],
  [
    "Your friend pulls you aside and says they scored some {d}.",
    "Will you try it?",
    "Let's do it",
    "I'll sit this one out",
  ],
];
const DRINK_SCENES_OUT = [
  [
    "While at an airport bar, a good looking bartender offers you a {d}.",
    "Will you take it?",
    "I'll sip on that!",
    "Just a water please",
  ],
  [
    "Your neighbor invites you over for a {d} on their porch.",
    "Will you have one?",
    "Pour me one",
    "I'll pass",
  ],
  [
    "At a wedding reception, one of the groomsmen hands you a {d}.",
    "Will you drink it?",
    "Cheers to the couple!",
    "Not tonight",
  ],
  [
    "A coworker pours you a {d} at the office holiday party.",
    "Will you drink it?",
    "Bottoms up!",
    "I'm driving",
  ],
  [
    "On a long flight, the flight attendant offers you a complimentary {d}.",
    "Will you take it?",
    "Don't mind if I do",
    "Just pretzels, thanks",
  ],
];
const DRUG_SCENES_OUT = [
  [
    "At a music festival, a stranger in a flower crown offers you some {d}.",
    "What will you do?",
    "Peace and love!",
    "No thanks",
  ],
  [
    "Your cousin pulls you aside at a family barbecue and offers you some {d}.",
    "Will you take it?",
    "Why not",
    "Grandma's watching",
  ],
  [
    "A guy at the bus stop offers to sell you some {d} for cheap.",
    "Will you take it?",
    "I'll take it",
    "Keep walking",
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
  ["Laudanum", "vice/sizzurp", "laudanum", [3, 8], 0.02, 1800, 1930],
  ["Opium", "night/pill", "opium", [4, 10], 0.03, 1800, 1925],
  ["Morphine", "night/syringe", "morphine", [6, 14], 0.05, 1855, 1960],
  ["Cocaine", "night/pill", "cocaine", [5, 12], 0.04, 1860, 9999],
  ["Hashish", "vice/weed", "hashish", [1, 4], 0, 1800, 1930],
  ["Chloral Hydrate", "night/pill", "chloral", [3, 8], 0.04, 1869, 1950],
  ["Ether", "vice/sizzurp", "ether", [2, 6], 0.01, 1842, 1920],
  ["Snuff", "vice/cigarette", "nicotine", [1, 2], 0, 1800, 1910],
];
const OLD_DRINKS = [
  ["Ale", "drink8"],
  ["Whiskey", "drink9"],
  ["Rum", "drink19"],
  ["Gin", "drink1"],
  ["Brandy", "drink11"],
  ["Port Wine", "drink6"],
  ["Bourbon", "drink10"],
  ["Scotch", "drink3"],
  ["Cognac", "drink7"],
  ["Lager", "drink14"],
  ["Hard Cider", "drink8"],
  ["Moonshine", "drink9"],
];
const OLD_DRUG_SCENES = [
  [
    "A traveling medicine man swears his bottle of {d} cures whatever ails you.",
    "Will you try it?",
    "Hand it over",
    "No thank you",
  ],
  [
    "In a smoky den down by the docks, a man offers you some {d}.",
    "What will you do?",
    "Just this once",
    "Walk out",
  ],
  [
    "The apothecary slips you some {d} to calm your nerves.",
    "Will you take it?",
    "For my nerves",
    "I'll manage",
  ],
  [
    "A sailor at the tavern offers you some {d} he brought back from abroad.",
    "Will you try it?",
    "Why not",
    "Not for me",
  ],
];
const OLD_DRINK_SCENES = [
  ["A cowhand at the saloon buys you a {d}.", "Will you drink it?", "Much obliged", "I'll pass"],
  [
    "At a barn dance, your neighbor passes you a jug of {d}.",
    "Will you take a swig?",
    "Bottoms up",
    "Not tonight",
  ],
  [
    "At a wedding feast, the bride's father pours you a {d}.",
    "Will you drink it?",
    "To the happy couple!",
    "Just water",
  ],
  [
    "A stranger at the tavern bets you can't down a {d} in one go.",
    "Will you take the bet?",
    "Watch me",
    "I'm no fool",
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
  const title = coughSyrup ? "Cough Syrup" : viceName;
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
  const clubNote = outside || oldEra ? "" : " at the club";
  jCard({
    tag: "Vice",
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
            say(`I overdosed on ${shownName}.`);
            return notice(
              "Overdose",
              `You overdosed on ${shownName}.`,
              () => die(`an overdose of ${shownName}`),
              true,
            );
          }
          if (!isDrug && !coughSyrup) {
            drankAlcohol();
          }
          const addiction = coughSyrup ? "cough syrup" : category;
          const hooked = !addictions().includes(addiction) && chance(category === "alcohol" ? 0.03 : 0.3);
          notice(
            any(["Cheers!", "Party animal", "Lit"]),
            `You ${isDrug || coughSyrup ? "took" : "drank"} ${isDrug && !coughSyrup ? "some " : "a "}${shownName}.`,
            hooked
              ? () => {
                  addictions().push(addiction);
                  say(`I became addicted to ${addiction}.`);
                  queuePopup(() =>
                    illnessCard(
                      "vice/brain.png",
                      addiction[0].toUpperCase() + addiction.slice(1),
                      `You are now addicted to ${addiction}.`,
                      "Addiction",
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
          say(`I turned down ${isDrug && !coughSyrup ? "some " : "a "}${shownName}${clubNote}.`);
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
          "Drinking took the edge off my worries this year.",
          "A few drinks helped me forget my troubles this year.",
          "The bottle kept my nerves steady this year.",
        ]),
      );
    }
  }
  booze.streak = drinks >= 3 ? (booze.streak || 0) + 1 : Math.max(0, (booze.streak || 0) - 1);
  if (drinks >= 3 && !addictions().includes("alcohol")) {
    const risk = state.risk && state.risk.addiction ? 1 + state.risk.addiction : 1;
    if (chance(Math.min(0.65, ((drinks - 2) * 0.04 + booze.streak * 0.08) * risk))) {
      addictions().push("alcohol");
      say("I became addicted to alcohol from drinking so heavily, year after year.");
      queuePopup(() =>
        illnessCard(
          "vice/brain.png",
          "Alcohol",
          "Years of heavy drinking have caught up with you. You are now addicted to alcohol.",
          "Addiction",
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
  ["State-funded program", 0, 0.3, "a state-funded rehab program"],
  ["Outpatient clinic", [2000, 6000], 0.5, "an outpatient clinic"],
  ["Residential rehab", [15000, 30000], 0.72, "a residential rehab center"],
  ["Luxury rehab resort", [60000, 120000], 0.9, "a luxury rehab resort"],
];
function openRehab() {
  if (window.DRUG_USE) {
    return DRUG_USE.openRehab();
  }
  const list = addictions();
  if (!list.length) {
    return notice("Rehab", "You aren't addicted to anything right now.", null, true);
  }
  const costs = REHAB.map(([, range]) =>
    range
      ? state.era === "1800s"
        ? ep(rint(...range))
        : Math.round((rint(...range) * (PRICE_LVL[state.country] || 1)) / 100) * 100
      : 0,
  );
  ev.classList.remove("death18");
  ev.innerHTML = `<div class="jcw"><div class="jm-x" id="rhX" style="left:-14px;top:-14px">${CARD_X}</div><div class="jm-tag" style="margin-top:12px">Rehab</div>\n      <h4><img src="vice/brain.png" alt=""><span>Rehab</span></h4>\n      <div class="lead">Get help beating one of your addictions. Better programs cost more but work more often.</div>\n      <label class="hr-lab">Pick your addiction:</label><div class="hr-sel"><select id="rhAdd">${list.map((addiction, index) => `<option value="${index}">${capFirst(addiction)}</option>`).join("")}</select></div>\n      <label class="hr-lab">Pick your program:</label><div class="hr-sel"><select id="rhProg">${REHAB.map(([place], index) => `<option value="${index}">${place} (${costs[index] ? usd(costs[index]) : "Free"})</option>`).join("")}</select></div>\n      <button class="jm-apply ev-btn" id="rhGo">Check in</button></div>`;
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
      return notice("Flat broke", `You can't afford ${place}.`, null, false, brokeRows(cost));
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
            `I completed ${place} and beat my ${addiction} addiction!`,
          ),
        );
        return notice("Clean", `You completed ${place} and beat your ${addiction} addiction!`, null, true);
      } else {
        say(
          fx(
            {
              Happiness: -rint(1, 4),
            },
            `I went to ${place} for my ${addiction} addiction, but I relapsed.`,
          ),
        );
        notice(
          "Relapse",
          `You went to ${place} for your ${addiction} addiction, but you relapsed.<br><br>Don't give up. You can try again.`,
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
    say(`I managed to quit ${quit} on my own.`);
  }
  renderStats();
  const deadly = addictions().find((item) =>
    ["fentanyl", "heroin", "meth", "cocaine", "painkillers"].includes(item),
  );
  if (deadly && chance(0.04)) {
    say(`I overdosed on ${deadly}.`);
    setTimeout(() => die(`an overdose of ${deadly}`), 500);
  }
});

// =================================================================================================
// 4. CLUB ARGUMENTS AND FIGHTS
// =================================================================================================
const CLUB_FIGHT_MOVES = [
  "Roundhouse Kick",
  "Uppercut",
  "Punch",
  "Slap",
  "Headbutt",
  "Elbow Strike",
  "Body Slam",
  "Haymaker",
  "Karate Chop",
  "Knee Strike",
];
function clubArgument() {
  const gender = chance(0.75) ? "m" : "f";
  const them = gender === "f" ? "her" : "him";
  const subject = gender === "f" ? "She" : "He";
  const possessive = gender === "f" ? "Her" : "His";
  jCard({
    tag: "Conflict",
    iconSrc: "emoji/1f92c.png",
    title: "Argument",
    surprise: true,
    lead: `Someone on the dancefloor started arguing with you because you bumped into ${them}.`,
    choices: [
      [
        `Walk away from ${them}`,
        () => {
          say("I walked away from an argument at the club.");
        },
      ],
      [
        `Attack ${them}`,
        () =>
          setTimeout(() => {
            ev.classList.remove("death18");
            ev.innerHTML = `<div class="jcw"><div class="jm-tag" style="margin-top:12px">Conflict</div><h4><img src="kid/fist.png" alt=""><span>Attack</span></h4>\n            <div class="lead">How will you attack ${them}?</div>\n            <label class="hr-lab">Pick your move:</label><div class="hr-sel"><select id="cfMove">${CLUB_FIGHT_MOVES.map((move) => `<option>${move}</option>`).join("")}</select></div>\n            <label class="hr-lab">Pick your target:</label><div class="hr-sel"><select id="cfTarget">${ATTACK_TARGETS.map((part) => `<option value="${part}">${possessive} ${part}</option>`).join("")}</select></div>\n            <button class="jm-apply ev-btn" id="cfGo">Attack ${them}</button></div>`;
            evWrap.classList.add("open");
            document.getElementById("cfGo").onclick = () => {
              const attack = document.getElementById("cfMove").value.toLowerCase();
              const target = document.getElementById("cfTarget").value;
              const damage = rint(20, 100);
              evWrap.classList.remove("open");
              say("I attacked someone who argued with me at the club.");
              notice(
                "Take that",
                `You delivered a${/^[aeiou]/.test(attack) ? "n" : ""} ${attack} to ${gender === "f" ? "her" : "his"} ${target}!`,
                () => {
                  if (chance(0.4)) {
                    say(`${subject} called the cops on me.`);
                    notice(
                      "What a snitch",
                      `${subject} called the cops on you!`,
                      () => arrest("assault"),
                      true,
                    );
                  }
                },
                true,
                `<div class="ev-bars nb"><b>Damage</b><i><u style="width:${damage}%;background:#b3261e"></u></i></div>`,
              );
            };
          }, 80),
      ],
      [
        `Argue back to ${them}`,
        () => {
          if (chance(0.3)) {
            hurt();
            fx(
              {
                Health: -rint(4, 10),
              },
              "",
            );
            say(`I argued with someone at the club and ${gender === "f" ? "she" : "he"} punched me.`);
            return notice(
              "Ouch!",
              `You argued back and ${gender === "f" ? "she" : "he"} punched you in the face!`,
              null,
              true,
            );
          }
          say("I argued with someone at the club.");
          notice(
            "Heated",
            "You and the stranger shouted at each other until the bouncer split you up.",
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
  "Ryleigh",
  "Panther",
  "Zelda",
  "Moneypenny",
  "Dot",
  "Giovanni",
  "Fender",
  "Amaya",
  "Sheila",
  "Odin",
  "Slim",
  "Juju",
  "Christian",
  "Speck",
  "Oro",
  "Federico",
  "Monte",
  "Felix",
  "Biscuit",
  "Luna",
  "Max",
  "Bella",
  "Charlie",
  "Coco",
  "Rocky",
  "Daisy",
  "Milo",
  "Nala",
  "Simba",
  "Oreo",
  "Pepper",
  "Ziggy",
  "Bruno",
  "Mochi",
  "Peanut",
  "Shadow",
  "Ginger",
  "Buster",
  "Rosie",
  "Loki",
  "Tank",
  "Pickles",
  "Waffles",
  "Noodle",
  "Gizmo",
  "Pumpkin",
  "Snickers",
  "Duke",
  "Sasha",
  "Ace",
  "Bandit",
  "Cleo",
  "Kiwi",
  "Sunny",
  "Pip",
  "Hazel",
  "Rex",
  "Zeus",
  "Apollo",
  "Mittens",
  "Smokey",
  "Toffee",
  "Bubbles",
  "Nemo",
  "Scales",
  "Sir Hiss",
  "Chewie",
  "Kong",
];
const PET_COLORS = {
  Dog: ["Brown", "Black", "White", "Tan", "Golden", "Gray", "Brindle", "Spotted", "Red", "Cream"],
  Cat: ["Orange", "Black", "White", "Gray", "Calico", "Cream", "Brown", "Tabby"],
  Bird: ["Green", "Yellow", "Blue", "Red", "White", "Gray"],
  Fish: ["Orange", "Red", "Blue", "Purple", "Gold"],
  Snake: ["Brown", "Orange", "Green", "Yellow", "Black", "Striped"],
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
    ? `${pet.age}-Year Old ${pet.species}`
    : pet.species === "Dog"
      ? "Puppy"
      : pet.species === "Cat"
        ? "Kitten"
        : `Baby ${pet.species}`;
const pHim = (pet) => (pet.g === "m" ? "him" : "her");
const pHe = (pet) => (pet.g === "m" ? "He" : "She");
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
    color: pickR(PET_COLORS[template.sp] || ["Brown", "Gray", "Black", "White"]),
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
  sTitle.textContent = "PETS";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openActivities;
  const petRow = (key, img, title, detail, marker, disabled) =>
    `<div class="row${disabled ? " dis" : ""}" data-pt="${key}"><img src="pets/${img}.png"><div class="t"><b>${title}</b><span>${detail}</span></div>${disabled ? "" : marker}</div>`;
  sList.innerHTML =
    petRow("shelter", "ui-shelter", "Animal Shelter", "Rescue an animal in need", CHEV) +
    petRow("cats", "ui-cat", "Cat Breeders", "Buy a pure bred cat", CHEV) +
    petRow("dogs", "ui-dog", "Dog Breeders", "Buy a pure bred dog", CHEV) +
    petRow("exotic", "ui-exotic", "Exotic Pet Dealer", "Look for an exotic pet", DOTS, state.age < 18) +
    (mods.exoticMarket
      ? petRow(
          "market",
          "ui-exoticpet",
          "Exotic Animal Market",
          "Every exotic animal at real-world prices",
          CHEV,
          state.age < 18,
        )
      : "") +
    petRow("horse", "ui-horse", "Horse Ranch", "Buy a horse", "", true) +
    petRow("store", "ui-store", "Pet Store", "Visit the pet store", CHEV);
  sList.scrollTop = 0;
  sList.querySelectorAll("[data-pt]").forEach(
    (row) =>
      (row.onclick = () => {
        const kind = row.dataset.pt;
        if (!row.classList.contains("dis")) {
          if (kind === "market") {
            if (state.age < 18) {
              return notice(
                "Exotic Animal Market",
                "You must be at least 18 to buy an exotic pet.",
                null,
                true,
              );
            } else {
              return openExoticMarket();
            }
          } else if (kind === "shelter") {
            return petListing("ANIMAL SHELTER", state.petShop.shelter, "shelter");
          } else if (kind === "store") {
            return petListing("PET STORE", state.petShop.store, "store");
          } else if (kind === "cats") {
            return breedList("CAT BREEDERS", state.petShop.cats, "This Year's Breeds");
          } else if (kind === "dogs") {
            return breedList("DOG BREEDERS", state.petShop.dogs, "This Year's Breeds");
          } else if (kind === "exotic") {
            if (state.age < 18) {
              return notice("Exotic Pet Dealer", "You must be at least 18 to buy an exotic pet.", null, true);
            } else if (state.petShop.exotic) {
              return petBuyCard(state.petShop.exotic, "exotic");
            } else {
              return notice(
                "Exotic Pet Dealer",
                "The exotic pet dealer doesn't have any more animals this year. Check back next year!",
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
  sTitle.textContent = "EXOTIC MARKET";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openPets;
  const exotics = petPool("x")
    .map((pet) => [pet, EXOTIC_REAL_PRICES[pet.n] || 5000])
    .sort((first, second) => second[1] - first[1]);
  sList.innerHTML =
    '<div class="sec">Real-World Prices</div>' +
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
  `<div class="ev-tag" style="margin-top:12px"><img class="ev-av" src="${petSprite(pet)}" style="object-fit:contain"><span class="who">${pet.name}</span><span class="kind">${pet.species === "Dog" || pet.species === "Cat" ? pet.species : "Pet"}</span></div>`;
const petBars = (pet, withRelationship) =>
  `<div class="ev-bars">${(withRelationship ? [["Relationship", pet.rel]] : [])
    .concat([
      ["Health", pet.health],
      ["Happiness", pet.happy],
      ["Smarts", pet.smarts],
      ["Craziness", pet.crazy, "o"],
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
    shelter: "animal shelter",
    store: "pet store",
    breeder: "breeder",
    exotic: "exotic pet dealer",
    market: "exotic animal market",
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
    shelter: "Adoption",
    store: "Pet Store",
    breeder: "Breeder",
    exotic: "Exotic Pet",
    market: "Exotic Pet",
  }[source];
  const card = petCard(
    `${petHead(pet)}<h4><img src="${sourceImg}"><span>${sourceTitle}</span></h4>\n      <div class="lead">The ${sourceName} has ${/^[aeiou]/i.test(petWord(pet)) ? "an" : "a"} ${petWord(pet)} named ${pet.name} available for ${usd(pet.price)}.</div>\n      <table><tbody>${[
      ["Age", pet.age ? `${pet.age} Year${pet.age > 1 ? "s" : ""}` : petAgeLabel(pet)],
      ["Gender", pet.g === "m" ? "Male" : "Female"],
      ["Color", pet.color],
      ["Price", usd(pet.price)],
      ["Monthly Expense", usd(pet.expense)],
    ]
      .map(
        ([label, value]) =>
          `<tr><td style="text-align:center;padding-left:0"><b>${label}:</b> ${value}</td></tr>`,
      )
      .join(
        "",
      )}</tbody></table>\n      ${petBars(pet)}<button class="jm-apply ev-btn" id="petBuy">${source === "shelter" ? "Adopt" : "Buy"} ${pHim(pet)}</button>`,
  );
  document.getElementById("petBuy").onclick = () => {
    card();
    if (state.age < 15) {
      return notice("Too Young", "You must be at least 15 to get a pet of your own.", null, true);
    } else if (pet.exotic && state.age < 18) {
      return notice("Too Young", "You must be at least 18 to buy an exotic pet.", null, true);
    } else if (state.money < pet.price) {
      return notice("Not enough", `You need ${usd(pet.price)} to get ${pet.name}.`, null, true);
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
        `I ${source === "shelter" ? "adopted" : "bought"} ${/^[aeiou]/i.test(petWord(pet)) ? "an" : "a"} ${petWord(pet)} named ${pet.name} from the ${sourceName}. ${pHe(pet)} cost ${usd(pet.price)}.`,
      );
      notice(
        "True love",
        `You are now the owner of ${/^[aeiou]/i.test(petWord(pet)) ? "an" : "a"} ${petWord(pet)} named ${pet.name}.`,
        () => petNameCard(pet),
        true,
      );
      return;
    }
  };
}
function petNameCard(pet) {
  const close = petCard(
    `${petHead(pet)}<h4><img src="pets/ui-name.png"><span>Name</span></h4>\n      <div class="lead">You're thinking about changing your new ${pet.g === "m" ? "male" : "female"} ${petWord(pet)}'s name.<br><br>What will you do?</div>\n      <table><tbody><tr><td style="text-align:center;padding-left:0"><b>Current Name:</b> ${pet.name}</td></tr><tr><td style="text-align:center;padding-left:0"><b>New Name:</b> <span id="petNew">?</span></td></tr></tbody></table>\n      <label class="hr-lab">Name:</label><input class="pet-name-in" id="petIn" maxlength="20" value="${pet.name}">\n      <a class="pet-rand" id="petRand">Pick Random</a>\n      <button class="jm-apply ev-btn" id="petGo">Select name</button>`,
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
      say(`I renamed my ${petWord(pet)} from ${pet.name} to ${newName}.`);
      pet.name = newName;
    }
  };
}

// =================================================================================================
// 8. OWNING A PET
// =================================================================================================
const PET_TREATS = {
  Dog: ["a bone", "some bacon", "a chew toy", "a peanut butter biscuit"],
  Cat: ["some catnip", "a can of tuna", "a toy mouse", "some salmon"],
  Bird: ["some seeds", "a slice of apple", "a millet spray"],
  Fish: ["some fish flakes", "a bloodworm"],
  Snake: ["a frozen mouse", "a juicy rat"],
  "Big Cat": ["a slab of steak", "a whole chicken"],
  Primate: ["a banana", "some grapes"],
};
const PET_PASTIMES = {
  Dog: ["played catch with", "played tug-of-war with", "cuddled on the couch with", "taught a new trick to"],
  Cat: ["played with a laser pointer with", "brushed", "cuddled with", "watched birds out the window with"],
  Bird: ["taught a new word to", "let out of the cage to fly around"],
  Fish: ["watched", "cleaned the tank for"],
};
const WALK_PLACES = [
  "memory lane",
  "the park",
  "the neighborhood",
  "the beach",
  "a hiking trail",
  "the dog park",
  "downtown",
];
const petRelTitle = (pet) => pickR([" doesn't judge me", "Best buds", "Quality time", "Good times"]);
function openPet(index) {
  const pet = state.pets[index];
  if (!pet) {
    return openRelationships();
  }
  sTitle.textContent = (pet.species === "Dog" || pet.species === "Cat" ? pet.species : "Pet").toUpperCase();
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openRelationships;
  const actionRow = (key, icon, title, detail) =>
    `<div class="row sm" data-pa="${key}"><img src="pets/ui-${icon}.png"><div class="t"><b>${title}</b><span>${detail}</span></div>${DOTS}</div>`;
  const isDog = pet.species === "Dog";
  const canBathe = [
    "Dog",
    "Cat",
    "Rabbit",
    "Hamster",
    "Gerbil",
    "Guinea Pig",
    "Rat",
    "Primate",
    "Big Cat",
  ].includes(pet.species);
  sList.innerHTML = `<div class="row sm" data-pa="prof"><img src="${petSprite(pet)}"><div class="t"><b>${pet.name} <em>(Age ${pet.age})</em></b>${relBar(pet.rel)}</div>${DOTS}</div><div class="sec">Activities</div>${canBathe ? actionRow("bathe", "bathe", "Bathe", `Give ${pHim(pet)} a bath`) : ""}${actionRow("release", "release", "Release", `Release ${pHim(pet)} into the wild`)}${actionRow("sell", "sell", "Sell", `Sell ${pHim(pet)}`)}${actionRow("time", "time", "Spend Time", `Spend time with ${pHim(pet)}`)}${actionRow("treat", "treat", "Treat", `Give ${pHim(pet)} a treat`)}${actionRow("vet", "vet", "Veterinarian", `Take ${pHim(pet)} to the vet`)}${isDog ? actionRow("walk", "walk", "Walk", `Take ${pHim(pet)} on a walk`) : ""}`;
  sList.scrollTop = 0;
  const petRef = `your ${petWord(pet)}, ${pet.name}`;
  petWord(pet);
  pet.name;
  const appreciationBar = (value) =>
    `<div class="ev-bars nb"><b>${pet.g === "m" ? "His" : "Her"} Appreciation</b><i><u style="width:${value}%;background:${barCol(value)}"></u></i></div>`;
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
          say(`I gave ${petRef} a bath.`);
          notice("That's better", `You gave ${petRef}, a bath.`, backToPet, true, appreciationBar(bathScore));
          return;
        }
        if (action === "treat") {
          const treat = pickR(PET_TREATS[pet.species] || ["a tasty snack"]);
          const treatScore = clamp(rint(55, 100));
          changeMood(rint(5, 10), rint(4, 9));
          say(`I gave ${petRef}, ${treat}.`);
          notice(
            "Just for you",
            `You gave ${petRef}, ${treat}.`,
            backToPet,
            true,
            appreciationBar(treatScore),
          );
          return;
        }
        if (action === "time") {
          const pastime = pickR(PET_PASTIMES[pet.species] || ["spent some quality time with"]);
          changeMood(rint(5, 12), rint(5, 10));
          fx(
            {
              Happiness: 3,
            },
            "",
          );
          say(`I ${pastime} ${petRef}.`);
          notice(petRelTitle(pet), `You ${pastime} ${petRef}.`, backToPet, true);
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
          say(`I took ${petRef}, on a walk through ${pickR(WALK_PLACES)}.`);
          notice(
            "We both needed it",
            `You took ${petRef}, on a walk through ${pickR(WALK_PLACES)}.`,
            backToPet,
            true,
            `<div class="ev-bars nb"><b>Your Enjoyment</b><i><u style="width:${enjoyment}%;background:${barCol(enjoyment)}"></u></i><b>${pet.g === "m" ? "His" : "Her"} Enjoyment</b><i><u style="width:${delight}%;background:${barCol(delight)}"></u></i></div>`,
          );
          return;
        }
        if (action !== "vet") {
          if (action === "release") {
            return iosConfirm("Confirm", `Are you sure you want to release ${petRef}, into the wild?`, () => {
              state.pets.splice(state.pets.indexOf(pet), 1);
              say(`I released ${petRef}, into the wild.`);
              openRelationships();
            });
          }
          if (action !== "sell");
          else {
            const dismiss = petCard(
              `${petHead(pet)}<h4><img src="pets/ui-sell.png"><span>Sell</span></h4>\n          <div class="lead">You're thinking about ways that you could sell ${petRef}.<br><br>What will you do?</div>\n          <button class="jm-apply ev-btn" data-s="ad">Post an ad online</button><button class="jm-apply ev-btn" data-s="shelter">Just take ${pHim(pet)} to the shelter</button>`,
            );
            ev.querySelectorAll("[data-s]").forEach(
              (sellButton) =>
                (sellButton.onclick = () => {
                  dismiss();
                  if (sellButton.dataset.s === "shelter") {
                    state.pets.splice(state.pets.indexOf(pet), 1);
                    say(`I took ${petRef}, to the animal shelter.`);
                    notice("Goodbye", `You dropped ${petRef}, off at the animal shelter.`, null, true);
                    return openRelationships();
                  }
                  const offer = Math.max(5, Math.round(pet.price * (0.1 + Math.random() * 0.5)));
                  const job = pickR([
                    "skater",
                    "nurse",
                    "retiree",
                    "college student",
                    "chef",
                    "farmer",
                    "teacher",
                    "trucker",
                  ]);
                  const buyer = uname(chance(0.5) ? "m" : "f");
                  setTimeout(() => {
                    const offerCard = petCard(
                      `${petHead(pet)}<h4><img src="pets/ui-offer.png"><span>Offer</span></h4>\n            <div class="lead">A ${job} named ${buyer} responds to your ad and offers to give you ${usd(offer)} for ${petRef}.<br><br>What will you do?</div>\n            <button class="jm-apply ev-btn" data-o="1">Sell ${pHim(pet)}</button><button class="jm-apply ev-btn" data-o="0">Never mind</button>\n            <div class="ev-surprise"><img src="emoji/1f3b2.png"><span>Surprise me!</span></div>`,
                    );
                    const answer = (accepted) => {
                      offerCard();
                      if (!accepted) {
                        return say(`I decided not to sell ${petRef}.`);
                      }
                      state.pets.splice(state.pets.indexOf(pet), 1);
                      state.money += offer;
                      renderStats();
                      say(`I sold ${petRef}, to a ${job} named ${buyer} for ${usd(offer)}.`);
                      notice(
                        "Sold",
                        `You sold ${petRef}, to a ${job} named ${buyer} for ${usd(offer)}.`,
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
            `<div class="jm-tag" style="margin-top:12px">Veterinarian</div><h4><img src="pets/ui-vet.png"><span>${`${pickR(["Swank", "Happy Paws", "Sunny Side", "Furry Friends", "Pine Hill", "Oak Tree"])} Veterinary Clinic`}</span></h4>\n          <div class="lead">Take ${petRef}, to the local vet today!</div><table><tbody><tr><td style="text-align:center;padding-left:0"><b>Consultation Fee:</b> ${usd(vetFee)}</td></tr></tbody></table>\n          <button class="jm-apply ev-btn" id="petVet">Take ${pHim(pet)} to the vet</button>`,
          );
          document.getElementById("petVet").onclick = () => {
            vetCard();
            if (state.money < vetFee) {
              return notice(
                "Not enough",
                `You need ${usd(vetFee)} to take ${pet.name} to the vet.`,
                null,
                true,
              );
            }
            state.money -= vetFee;
            renderStats();
            const sick = pet.health < 50;
            pet.health = clamp(pet.health + rint(15, 35));
            changeMood(rint(-2, 3), rint(0, 4));
            say(`I took ${petRef}, to the vet.`);
            notice(
              sick ? "On the mend" : "Clean bill of health",
              sick
                ? `The vet treated ${petRef}. ${pHe(pet)} should feel better soon.`
                : `The vet says ${petRef}, is perfectly healthy!`,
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
    `${petHead(pet)}<h4><img src="act/profile.png"><span>Profile</span></h4>\n      <table><tbody>${[
      ["Type", pet.breed],
      ["Age", pet.age ? `${pet.age} Year${pet.age > 1 ? "s" : ""}` : petAgeLabel(pet)],
      ["Gender", pet.g === "m" ? "Male" : "Female"],
      ["Color", pet.color],
      ["Monthly Expense", usd(pet.expense)],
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
  dialog.innerHTML = `<div class="ios-box"><h4>${title}</h4><p>${message}</p><button data-y="1">Yes</button><button data-y="0"><b>Cancel</b></button></div>`;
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
        `My ${petWord(pet)}, ${pet.name}, died of ${pet.age >= pet.life * 0.8 ? "old age" : pickR(["an illness", "a sudden illness", "heart failure"])}.`,
      );
      setTimeout(
        () =>
          notice(
            "Rest in peace",
            `Your ${petWord(pet)}, ${pet.name}, has passed away at the age of ${pet.age}.`,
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
  ["barber", "Barber", "Customize your hairstyle"],
  ["dye", "Dye Job", "Customize your hair color"],
  ["massage", "Massage", "Get a massage"],
  ["nails", "Nail Salon", "Get your nails done"],
  ["shave", "Shave", "Customize your facial hair"],
  ["tanning", "Tanning Salon", "Work on your tan"],
  ["waxing", "Waxing Salon", "Get waxed"],
];
const SALON_COLORS = [
  ["Black", "#1c1a1a"],
  ["Dark Brown", "#3b2416"],
  ["Brown", "#6b4226"],
  ["Auburn", "#8c3b1c"],
  ["Ginger", "#c4602a"],
  ["Strawberry Blonde", "#d99a6c"],
  ["Blonde", "#e2c27a"],
  ["Platinum", "#ece4cf"],
  ["Gray", "#9a9a9a"],
  ["White", "#f2f2f2"],
  ["Red", "#e3262b"],
  ["Pink", "#ff5fae"],
  ["Purple", "#8c4fd6"],
  ["Blue", "#2f6fe0"],
  ["Teal", "#1fc2c2"],
  ["Green", "#33c45a"],
  ["Orange", "#ff8a1f"],
];
