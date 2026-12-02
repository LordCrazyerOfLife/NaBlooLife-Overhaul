// Life and family events: injuries and haircuts, friends and crushes, vacations and cruises,
// relatives and births, deaths and funerals, inheritance, the big list of life events (mostly data),
// featured events and the event screen (openEvent).
//
// HOW IT FITS IN: a plain <script> loaded with the other core files, in order. Top-level names are
// used by other files, so they are not renamed. Player text is kept exactly as written (translations).
//
// CONTENTS
//  1. INJURIES AND THE HURT EFFECT
//  2. HAIRCUTS AND HAIR DYE
//  3. FRIENDS
//  4. VACATIONS AND CRUISES
//  5. FRIEND AND ROMANCE EVENTS
//  6. CRUSHES AND THE CASH CHECK
//  7. EXTENDED FAMILY EVENT CHOICES
//  8. FAMILY MEMBERS AND BIRTHS
//  9. DEATHS, FUNERALS AND INHERITANCE
//  10. FAMILY RULES AND FAMILY EVENTS
//  11. SIBLINGS, VACATION SPOTS AND LOVERS
//  12. MAIN EVENTS LIST
//  13. PETS AND PET EVENTS
//  14. HELPERS AND SQUABBLE EVENTS
//  15. HANGOUTS
//  16. OLD-ERA EVENT DATA
//  17. OLD-ERA HANGOUTS AND FILTERS
//  18. PARTY, FAMILY ROLES AND FEATURED EVENTS
//  19. PARENT MOMENTS
//  20. EVENT SCREEN AND THE OPEN EVENT
//  21. TEXT HELPERS AND EVENT PICKING
//  22. EVENT PACKS AND BUCKETS

// =================================================================================================
// 1. INJURIES AND THE HURT EFFECT
// =================================================================================================
/** Shakes the phone and plays the hurt sound. */
function hurt() {
  if (PG() === "f") {
    crimeSnd("DamageFemale");
  } else {
    play("damage");
  }
  const phone = document.querySelector(".phone");
  phone.classList.remove("hurt");
  phone.offsetWidth;
  phone.classList.add("hurt");
  setTimeout(() => phone.classList.remove("hurt"), 1000);
}
let pendingHit = null;
function suitAssault(text) {
  const match = text.match(
    /^(?:My ([a-z -]+), )?([A-Z][\w'-]+(?: [A-Z][\w'-]+)?),? (?:[^.!?]*? )?(?:beat me up|attacked me|punched me)/,
  );
  if (match && !/^(I|He|She|They|It|The|A|An)$/.test(match[2])) {
    addSuit({
      name: match[2],
      who: match[1] ? capFirst(match[1]) : "Assailant",
      reason: "assault",
      strength: /\b(caught me|after I|when I)\b/.test(text) ? 0.25 : 0.45,
      scale: localPrice(rint(10, 60) * 1000),
    });
  }
}
const hitTitle = (text) =>
  /\bbit\b|bites/i.test(text)
    ? "Chomp"
    : /burn|fryer|fire/i.test(text)
      ? "Hot hot hot"
      : /crash|forklift|rear-ended/i.test(text)
        ? "Crash"
        : /push|shove|slam|trampl/i.test(text)
          ? any(["Shoved", "Watch it!", "Ouch!"])
          : any(["Ouch!", "That hurt", "Owie"]);
const dmgBar = (dmg) =>
  `<div class="ev-bars nb"><b>Damage</b><i><u style="width:${dmg}%;background:#b3261e"></u></i></div>`;
function showHit(hit, img) {
  if (!state.dead) {
    notice(hitTitle(hit.text), hit.text, img || null, false, dmgBar(hit.dmg));
  }
}
const runFx = (effect, said) => {
  if (effect && effect.cut) {
    newHaircut();
  }
  if (effect && effect.dye) {
    dyeHair(effect.dye);
  }
  if (
    effect &&
    effect.hit &&
    /^I (attacked|fought|punched|slapped|kicked)\b/i.test(said || "") &&
    !/\bme\b/.test(said || "")
  ) {
    hurt();
  } else if (effect && effect.hit) {
    hurt();
    suitAssault(said || "");
    const pending = (pendingHit = {
      text: toYou(said || ""),
      dmg: Math.max(15, Math.min(95, Math.abs(effect.he || 5) * 7 + rint(0, 15))),
    });
    setTimeout(() => {
      if (pendingHit === pending) {
        pendingHit = null;
        showHit(pending);
      }
    }, 0);
  }
  return fx(toFx(effect), said);
};
// =================================================================================================
// 2. HAIRCUTS AND HAIR DYE
// =================================================================================================
function newHaircut() {
  const cut = state.look.hairCut;
  do {
    state.look.hairCut = rint(0, 999);
  } while (state.look.hairCut === cut);
  delete state.look.xHair;
  state.mod.xHair = null;
  renderAvatar();
}
const DYES = {
  blue: "#2f6fe0",
  pink: "#ff5fae",
  green: "#33c45a",
  purple: "#8c4fd6",
  red: "#e3262b",
  platinum: "#ece4cf",
  orange: "#ff8a1f",
  teal: "#1fc2c2",
};
function dyeHair(color) {
  if (color === "random") {
    color = pickR(Object.keys(DYES));
  }
  if (state.dyeAge == null) {
    state.dyeRevert = state.mod.color;
  }
  state.mod.color = DYES[color] || color;
  state.dyeAge = state.age;
  renderAvatar();
}
document.getElementById("ageBtn").addEventListener("click", () => {
  if (state.dyeAge != null && !(state.age <= state.dyeAge)) {
    state.mod.color = state.dyeRevert;
    state.dyeAge = null;
    state.dyeRevert = null;
    say("My hair dye washed out.");
    renderAvatar();
  }
});
// =================================================================================================
// 3. FRIENDS
// =================================================================================================
/** Friends who are not away, with relationship at least min (default 0). */
const frLive = (min = 0) => state.friends.filter((friend) => (friend.rel ?? 50) >= min && !friend.away);
const frCard = (friend) => ({
  who: `${friend.first} ${friend.last}`,
  av: friend.g === "m" ? "1f466" : "1f467",
  person: {
    look: friend.look,
    g: friend.g,
    age: friendAge(friend),
  },
  table: [
    ["Name", `${friend.first} ${friend.last}`],
    ["Relationship", friend.best ? "Best Friend" : "Friend"],
    ["Age", friendAge(friend)],
  ],
  bars: [["Relationship", friend.rel ?? 50]],
});
const frRel = (friend, amount) => {
  friend.rel = clamp((friend.rel ?? 50) + amount);
};
const frEnd = (friend) => {
  const index = state.friends.indexOf(friend);
  if (index >= 0) {
    state.friends.splice(index, 1);
  }
};
const frPr = (friend) =>
  friend.g === "m"
    ? {
        him: "him",
        he: "he",
        his: "his",
        He: "He",
      }
    : {
        him: "her",
        he: "she",
        his: "her",
        He: "She",
      };
const FEV = (min, max, file, title, okText, action) =>
  EVENTS.push({
    min: min,
    max: max,
    kind: "Friend",
    src: "friend",
    t: title,
    ok: okText,
    make: () => ({
      iconSrc: `kidev/${file}.png`,
      title: title,
      ...action(),
    }),
  });
function unfriendCard(friend) {
  if (!state.friends.includes(friend)) {
    return;
  }
  const pronouns = frPr(friend);
  openEvent({
    kind: "Friend",
    make: () => ({
      ...frCard(friend),
      table: null,
      bars: null,
      icon: "1f62c",
      title: "Unfriended",
      feedback: true,
      desc: `Your friend, ${friend.first}, has unfriended you.<br><br>What will you do?`,
      choices: [
        [
          `Insult ${pronouns.him} one last time`,
          () => {
            frEnd(friend);
            fx(
              {
                Happiness: -Math.round(hit("unfriended") * 0.5),
              },
              "",
            );
            return `I insulted ${friend.first} one last time after ${pronouns.he} unfriended me.`;
          },
        ],
        [
          `Let ${pronouns.him} go`,
          () => {
            frEnd(friend);
            fx(
              {
                Happiness: -Math.round(hit("unfriended") * 0.8),
              },
              "",
            );
            return `${friend.first} unfriended me, and I let ${pronouns.him} go.`;
          },
        ],
        [
          "Try to salvage our friendship",
          () => {
            if (chance(0.25 + (friend.rel ?? 0) / 200)) {
              friend.rel = rint(25, 40);
              friend.lowYears = 0;
              return `I salvaged my friendship with ${friend.first}.`;
            }
            frEnd(friend);
            fx(
              {
                Happiness: -hit("unfriended"),
              },
              "",
            );
            return `I tried to salvage my friendship with ${friend.first}, but ${pronouns.he} wanted nothing to do with me.`;
          },
        ],
      ],
    }),
  });
}
// =================================================================================================
// 4. VACATIONS AND CRUISES
// =================================================================================================
/** Vacation menu: pick a country or a cruise. */
function openVacation() {
  if (state.age < 18) {
    return notice("Too Young", "You must be at least 18 to go on vacation.", null, true);
  }
  if (state.vacationAt === state.age) {
    return notice("Vacation", "You already went on vacation this year.", null, true);
  }
  const countries = Object.keys(COUNTRIES)
    .filter((country) => country !== state.country)
    .sort(() => Math.random() - 0.5)
    .slice(0, 3)
    .map((country) => ({
      c: country,
      name: COUNTRIES[country][0],
      cost: localPrice(rint(15, 60) * 100),
    }));
  const trip = {
    cruise: true,
    name: "a cruise",
    cost: localPrice(rint(25, 80) * 100),
  };
  jCard({
    tag: "Vacation",
    iconSrc: LEV + "vacation.png",
    title: "Vacation",
    lead: "Where would you like to go?",
    close: true,
    choices: [
      ...countries.map((going) => [`${going.name} (${usd(going.cost)})`, () => takeTrip(going)]),
      [`Take a cruise (${usd(trip.cost)})`, () => takeTrip(trip)],
    ],
  });
}
function takeTrip(trip) {
  if (state.money < trip.cost) {
    return notice(
      "Not enough",
      `You need another ${usd(trip.cost - state.money)} for that trip.`,
      null,
      true,
    );
  }
  state.money -= trip.cost;
  state.vacationAt = state.age;
  screen.classList.remove("open");
  state.stats.Happiness = clamp(state.stats.Happiness + rint(6, 14));
  state.stats.Health = clamp(state.stats.Health + rint(0, 3));
  renderStats();
  say(trip.cruise ? "I went on a cruise." : `I went on vacation to ${trip.name}.`);
  const kinds = trip.cruise
    ? ["contest", "scavenger", "transport", "disconnected"]
    : ["accent", "disconnected"];
  const seen = (state.tripSeen ||= {});
  const fresh = kinds.filter((kind) => !seen[kind] || state.age - seen[kind] >= 8);
  if (!fresh.length || !chance(0.65)) {
    return notice(
      trip.cruise ? "Bon voyage" : "Wish you were here",
      trip.cruise ? "You had a relaxing time on your cruise." : `You had a great time in ${trip.name}.`,
      null,
      true,
    );
  }
  const pick = any(fresh);
  seen[pick] = state.age;
  setTimeout(() => tripMoment(pick, trip), 120);
}
function tripMoment(kind, trip) {
  const card = (icon, title, text, choices) =>
    jCard({
      tag: "Vacation",
      iconSrc: LEV + icon,
      title: title,
      lead: `${text}<br><br>What will you do?`,
      surprise: true,
      choices: choices,
    });
  const choose = (label, result, line, effect = {}) => {
    fx(effect, "");
    say(line);
    renderStats();
    notice(label, result, null, true);
  };
  const place = trip.cruise ? "the cruise ship" : trip.name;
  if (kind === "accent") {
    return card("accent.png", "What Accent?", `A local in ${trip.name} keeps making fun of your accent.`, [
      [
        "Mock their accent back",
        () =>
          chance(0.5)
            ? choose(
                "Touché",
                "They laughed and bought you a drink.",
                `I mocked a local's accent back in ${trip.name}, and we became friends.`,
                {
                  Happiness: 3,
                },
              )
            : choose(
                "Bad move",
                "They got really offended.",
                `I mocked a local's accent in ${trip.name}, and it didn't go well.`,
                {
                  Happiness: -3,
                },
              ),
      ],
      [
        "Ignore it",
        () =>
          choose(
            "Moving on",
            "You ignored them and kept enjoying your trip.",
            `I ignored someone making fun of my accent in ${trip.name}.`,
          ),
      ],
      [
        "Insult them",
        () =>
          choose(
            "Heated",
            "It turned into a shouting match in the street.",
            `I got into a shouting match with a local in ${trip.name}.`,
            {
              Happiness: -2,
            },
          ),
      ],
    ]);
  }
  if (kind === "disconnected") {
    return card(
      "disconnected.png",
      "Disconnected",
      `Your room on ${place} has no TV and no cell reception.`,
      [
        [
          "Read a book",
          () =>
            choose(
              "Bookworm",
              "You finally finished that book you brought.",
              "I read a book on vacation since there was no TV.",
              {
                Smarts: 2,
              },
            ),
        ],
        [
          "Complain to the front desk",
          () => {
            if (chance(0.4)) {
              const cash = localPrice(rint(1, 5) * 100);
              state.money += cash;
              return choose(
                "Refund",
                `They refunded you ${usd(cash)}.`,
                `I complained about my room on vacation and got ${usd(cash)} back.`,
              );
            }
            choose(
              "No luck",
              "The front desk shrugged.",
              "I complained about my room on vacation, but nothing happened.",
              {
                Happiness: -1,
              },
            );
          },
        ],
        [
          "Go explore instead",
          () =>
            choose(
              "Adventure",
              "You spent the day exploring and loved it.",
              "I went exploring on vacation instead of sitting in my room.",
              {
                Happiness: 4,
              },
            ),
        ],
      ],
    );
  }
  if (kind === "contest") {
    return card("contest.png", "Contest Time", "The cruise is holding contests on the deck today.", [
      [
        "Limbo",
        () =>
          chance(0.3 + state.stats.Health / 300)
            ? choose(
                "Limbo champion",
                "You won the limbo contest!",
                "I won the limbo contest on my cruise.",
                {
                  Happiness: 6,
                },
              )
            : choose("Ouch", "You fell flat on your back.", "I lost the limbo contest on my cruise.", {
                Happiness: -1,
              }),
      ],
      [
        "Singing",
        () =>
          chance(0.35)
            ? choose("Star", "You won the singing contest!", "I won the singing contest on my cruise.", {
                Happiness: 6,
              })
            : choose("Off key", "The crowd was not impressed.", "I lost the singing contest on my cruise."),
      ],
      [
        "Trivia",
        () =>
          chance(0.2 + state.stats.Smarts / 200)
            ? choose("Genius", "You won the trivia contest!", "I won the trivia contest on my cruise.", {
                Happiness: 6,
              })
            : choose("So close", "You came in second.", "I lost the trivia contest on my cruise."),
      ],
      [
        "None of them",
        () => choose("Spectator", "You watched from a deck chair.", "I skipped the contests on my cruise."),
      ],
    ]);
  }
  if (kind === "scavenger") {
    const duck = any([
      "a rubber duck",
      "a captain's hat",
      "a seashell",
      "a souvenir keychain",
      "a flamingo float",
    ]);
    return card(
      "scavenger.png",
      "Scavenger Hunt",
      `The cruise scavenger hunt says you need to find ${duck}.`,
      [
        [
          "Ask other passengers",
          () =>
            chance(0.5)
              ? choose(
                  "Found it",
                  `Another passenger gave you ${duck}. You won the scavenger hunt!`,
                  "I won the scavenger hunt on my cruise.",
                  {
                    Happiness: 5,
                  },
                )
              : choose(
                  "No luck",
                  "Nobody had one.",
                  `I couldn't find ${duck} for the cruise scavenger hunt.`,
                ),
        ],
        [
          "Buy one at the gift shop",
          () => {
            const cost = localPrice(rint(20, 80));
            state.money = Math.max(0, state.money - cost);
            choose(
              "Winner",
              `You bought ${duck} for ${usd(cost)} and won the scavenger hunt!`,
              "I bought my way to winning the cruise scavenger hunt.",
              {
                Happiness: 4,
              },
            );
          },
        ],
        [
          "Steal one",
          () =>
            chance(0.6)
              ? choose(
                  "Sneaky",
                  `You swiped ${duck} and won the scavenger hunt.`,
                  "I stole an item to win the cruise scavenger hunt.",
                  {
                    Happiness: 4,
                  },
                )
              : choose(
                  "Caught",
                  "Security caught you and disqualified you.",
                  "I got caught stealing during the cruise scavenger hunt.",
                  {
                    Happiness: -4,
                  },
                ),
        ],
      ],
    );
  }
  if (kind === "transport") {
    const port = any(["Cozumel", "Nassau", "St. Thomas", "Barcelona", "Santorini", "Juneau"]);
    return card(
      "transport.png",
      "Transportation",
      `Your cruise has docked in ${port}. How will you get around?`,
      [
        [
          "Scooter",
          () =>
            chance(0.8)
              ? choose(
                  "Zoom",
                  `You zipped around ${port} on a scooter.`,
                  `I rode a scooter around ${port}.`,
                  {
                    Happiness: 4,
                  },
                )
              : choose(
                  "Wipeout",
                  "You crashed the scooter into a fruit stand.",
                  `I crashed a scooter in ${port}.`,
                  {
                    Health: -rint(2, 6),
                  },
                ),
        ],
        [
          "Bicycle",
          () =>
            choose("Scenic", `You biked along the coast of ${port}.`, `I biked around ${port}.`, {
              Happiness: 3,
              Health: 2,
            }),
        ],
        [
          "Rent a car",
          () => {
            const cost = localPrice(rint(60, 150));
            state.money = Math.max(0, state.money - cost);
            choose(
              "Road trip",
              `You rented a car for ${usd(cost)} and saw the whole island.`,
              `I rented a car in ${port}.`,
              {
                Happiness: 4,
              },
            );
          },
        ],
        [
          "Walk",
          () =>
            choose("On foot", `You explored ${port} on foot.`, `I walked around ${port}.`, {
              Happiness: 2,
              Health: 1,
            }),
        ],
      ],
    );
  }
}
// =================================================================================================
// 5. FRIEND AND ROMANCE EVENTS
// =================================================================================================
// FEV(min, max, img, title, okText, action) adds one event to EVENTS.
// min and max are the age range the event can fire in.
FEV(6, 90, "f-hug", "New Friend Request", null, () => {
  const someone = person(Math.max(6, state.age - 2), state.age + 2);
  const when =
    state.school && state.age < 18
      ? "at school"
      : state.job && chance(0.4)
        ? "at work"
        : any(["at the gym", "at a coffee shop", "in your neighborhood", "at the park"]);
  return {
    ...personCard(someone),
    desc: `${someone.first}, someone you met ${when}, wants to be your friend.`,
    choices: [
      [
        `Accept ${someone.him}`,
        () => {
          addFriend(someone, rint(50, 75));
          return fx(
            {
              Happiness: 4,
            },
            `I became friends with ${someone.full}.`,
          );
        },
      ],
      [`Reject ${someone.him}`, () => `I turned down ${someone.first}'s friendship.`],
    ],
  };
});
FEV(
  5,
  90,
  "f-bff",
  "Best Friends",
  () => frLive(65).some((friend) => !friend.best),
  () => {
    const friend = any(frLive(65).filter((other) => !other.best));
    const pronouns = frPr(friend);
    return {
      ...frCard(friend),
      desc: `${friend.first} says you're the best friend ${pronouns.he}'s ever had and wants to be best friends.`,
      choices: [
        [
          "Be best friends",
          () => {
            state.friends.forEach((other) => {
              other.best = false;
            });
            friend.best = true;
            frRel(friend, 10);
            fx(
              {
                Happiness: 5,
              },
              "",
            );
            return `I became best friends with ${friend.first}!`;
          },
        ],
        [
          "Just stay friends",
          () => {
            frRel(friend, -8);
            return `I told ${friend.first} I'd rather just stay friends.`;
          },
        ],
      ],
    };
  },
);
FEV(
  6,
  90,
  "f-ear",
  "Friend Needs Advice",
  () => frLive().length,
  () => {
    const friend = any(frLive());
    const pronouns = frPr(friend);
    const bully = any(
      state.age < 13
        ? ["a bully at school", "a fight with their sibling", "a bad grade", "a crush"]
        : state.age < 18
          ? ["a crush", "their parents", "a failing class", "a friend who betrayed them"]
          : ["their relationship", "their boss", "money problems", "whether to move cities"],
    );
    return {
      ...frCard(friend),
      desc: `${friend.first} is having trouble with ${bully.replace("their", pronouns.his)} and is asking for your advice.`,
      choices: [
        [
          "Give good advice",
          () => {
            frRel(friend, 7);
            fx(
              {
                Smarts: 1,
              },
              "",
            );
            return `I gave ${friend.first} some great advice.`;
          },
        ],
        [
          "Give bad advice",
          () => {
            if (chance(0.4)) {
              frRel(friend, 2);
              return `I gave ${friend.first} terrible advice, and somehow it worked.`;
            }
            frRel(friend, -8);
            return `I gave ${friend.first} bad advice and it backfired on ${pronouns.him}.`;
          },
        ],
        [
          "Refuse to help",
          () => {
            frRel(friend, -5);
            return `I refused to help ${friend.first}.`;
          },
        ],
        [
          "Ignore " + pronouns.him,
          () => {
            frRel(friend, -8);
            return `I ignored ${friend.first} when ${pronouns.he} needed advice.`;
          },
        ],
      ],
    };
  },
);
FEV(
  10,
  70,
  "f-mic",
  "Concert",
  () => frLive(30).length,
  () => {
    const friend = any(frLive(30));
    const pronouns = prOf(friend.g);
    const concert = any([
      "Britney Spears",
      "Taylor Swift",
      "Coldplay",
      "Bad Bunny",
      "BTS",
      "Ed Sheeran",
      "Beyoncé",
      "Drake",
      "Billie Eilish",
      "The Weeknd",
      "Imagine Dragons",
      "Metallica",
      "Lady Gaga",
    ]);
    return {
      ...frCard(friend),
      table: [["Concert", concert]],
      bars: null,
      iconSrc: "emoji/1f3a4.png",
      desc: `Your friend, ${friend.first}, has tickets to a ${concert} concert and invites you to go with ${pronouns.him}.<br><br>What will you do?`,
      choices: [
        [
          "Let's go!",
          () => {
            const ticket = rint(15, 100);
            const num = rint(15, 100);
            frRel(friend, Math.round((ticket + num) / 25));
            fx(
              {
                Happiness: Math.round(ticket / 15),
              },
              "",
            );
            return {
              msg: `I went to the ${concert} concert with my friend, ${friend.first}.`,
              title: ticket >= 35 ? "Hands in the air!" : "Off key",
              bars: joyBars(ticket, num, pronouns),
              text: `You and your friend, ${friend.first}, went to the ${concert} concert.`,
            };
          },
        ],
        [
          "I don't feel like it",
          () => {
            frRel(friend, -3);
            return `I turned down my friend, ${friend.first}'s, invitation to the ${concert} concert.`;
          },
        ],
      ],
    };
  },
);
FEV(
  6,
  90,
  "f-mad",
  "Friend Insults You",
  () => frLive().length,
  () => {
    const friend = any(frLive());
    const pronouns = frPr(friend);
    const jab = any([
      "your haircut",
      "your clothes",
      "your laugh",
      "how you talk",
      "your taste in music",
      "your cooking",
    ]);
    return {
      ...frCard(friend),
      angry: true,
      desc: `${friend.first} made fun of ${jab} in front of everyone.`,
      choices: [
        [
          "Confront " + pronouns.him,
          () => {
            if (chance(0.55)) {
              frRel(friend, 3);
              return `I confronted ${friend.first} and ${pronouns.he} apologized.`;
            }
            frRel(friend, -6);
            return `I confronted ${friend.first}, and ${pronouns.he} doubled down.`;
          },
        ],
        [
          "Insult " + pronouns.him + " back",
          () => {
            frRel(friend, -8);
            fx(
              {
                Happiness: 2,
              },
              "",
            );
            return `I insulted ${friend.first} right back.`;
          },
        ],
        [
          "Forgive " + pronouns.him,
          () => {
            frRel(friend, 3);
            fx(
              {
                Happiness: -2,
              },
              "",
            );
            return `I forgave ${friend.first} for making fun of me.`;
          },
        ],
        [
          "End the friendship",
          () => {
            frEnd(friend);
            return `I ended my friendship with ${friend.first}.`;
          },
        ],
      ],
    };
  },
);
document.getElementById("ageBtn").addEventListener("click", () => {
  if (state.dead || !state.friends || !state.friends.length) {
    return;
  }
  let friend = null;
  for (const info of state.friends) {
    if (!info.away) {
      info.rel = clamp((info.rel ?? 50) - rint(0, 4));
    }
    info.lowYears = (info.rel ?? 50) < 20 ? (info.lowYears || 0) + 1 : 0;
    info.unfriendAfter ??= rint(2, 4);
    if (!friend && info.lowYears >= info.unfriendAfter) {
      friend = info;
    }
  }
  if (friend) {
    queuePopup(() => unfriendCard(friend));
  }
});
document.getElementById("ageBtn").addEventListener("click", () => {
  if (state.dead || !state.friends || !state.friends.length) {
    return;
  }
  const friend = state.friends.find(
    (other) => friendAge(other) >= 40 && chance(relDeathChance(friendAge(other))),
  );
  if (!friend) {
    return;
  }
  const years = friendAge(friend);
  frEnd(friend);
  say(`My friend, ${friend.first} ${friend.last}, passed away at the age of ${years}.`);
  deathQueue.push({
    name: `${friend.first} ${friend.last}`,
    title: friend.best ? "Best Friend" : "Friend",
    age: years,
    look: friend.look,
    g: friend.g,
    rel: friend.rel ?? 50,
    parent: false,
    p: null,
  });
  setTimeout(showDeaths, 420);
});
document.getElementById("ageBtn").addEventListener("click", () => {
  if (!state.dead) {
    if (state.age === 100) {
      setTimeout(() => showAchievement("Centenarian", "Live to be 100 years old"), 700);
    }
  }
});
FEV(
  13,
  60,
  "f-party",
  "Party Invitation",
  () => frLive(25).length,
  () => {
    const friend = any(frLive(25));
    frPr(friend);
    return {
      ...frCard(friend),
      desc: `${friend.first} is throwing a party this weekend and invited you!`,
      choices: [
        [
          "Go to the party",
          () => {
            frRel(friend, 6);
            if (state.age >= 16 && chance(0.25)) {
              fx(
                {
                  Happiness: 3,
                  Health: -3,
                },
                "",
              );
              return `I went to ${friend.first}'s party and got way too drunk.`;
            } else {
              fx(
                {
                  Happiness: 6,
                },
                "",
              );
              return `I had a blast at ${friend.first}'s party.`;
            }
          },
        ],
        [
          "Stay home",
          () => {
            frRel(friend, -3);
            return `I skipped ${friend.first}'s party.`;
          },
        ],
      ],
    };
  },
);
FEV(
  16,
  90,
  "f-money",
  "Friend Needs Money",
  () => frLive(20).length && state.money >= 50,
  () => {
    const friend = any(frLive(20));
    frPr(friend);
    const debt = Math.max(
      20,
      Math.min(Math.round((state.money * 0.2) / 10) * 10, localPrice(any([100, 250, 500, 1000, 2500]))),
    );
    return {
      ...frCard(friend),
      desc: `${friend.first} is short on cash and is asking you for ${usd(debt)}.`,
      choices: [
        [
          "Lend it",
          () => {
            state.money -= debt;
            friend.debt = (friend.debt || 0) + debt;
            frRel(friend, 6);
            renderStats();
            return `I lent ${friend.first} ${usd(debt)}.`;
          },
        ],
        [
          "Give it as a gift",
          () => {
            state.money -= debt;
            frRel(friend, 12);
            renderStats();
            return `I gave ${friend.first} ${usd(debt)}.`;
          },
        ],
        [
          "Refuse",
          () => {
            frRel(friend, -6);
            return `I refused to give ${friend.first} money.`;
          },
        ],
      ],
    };
  },
);
FEV(
  10,
  90,
  "f-rumor",
  "Friend Spreads Rumor",
  () => frLive().length,
  () => {
    const friend = any(frLive());
    const pronouns = frPr(friend);
    const gossip = any(
      state.age < 18
        ? [
            "you still sleep with a stuffed animal",
            "you cheated on a test",
            "you have a secret crush on a teacher",
            "you got rejected by your crush",
            "you can't swim",
            "you still wet the bed",
          ]
        : [
            "you got fired",
            "you cheated on your partner",
            "you're broke",
            "you lied on your resume",
            "you still live with your parents",
            "you can't swim",
          ],
    );
    return {
      ...frCard(friend),
      angry: true,
      desc: `You found out ${friend.first} has been telling people that ${gossip}.`,
      choices: [
        [
          "Confront " + pronouns.him,
          () => {
            if (chance(0.5)) {
              frRel(friend, -2);
              return `I confronted ${friend.first} about the rumor and ${pronouns.he} apologized.`;
            }
            frRel(friend, -10);
            fx(
              {
                Happiness: -2,
              },
              "",
            );
            return `I confronted ${friend.first} about the rumor and we got into a huge fight.`;
          },
        ],
        [
          "Forgive " + pronouns.him,
          () => {
            frRel(friend, -2);
            fx(
              {
                Happiness: -3,
              },
              "",
            );
            return `I forgave ${friend.first} for spreading a rumor about me.`;
          },
        ],
        [
          "Cut ties",
          () => {
            frEnd(friend);
            return `I cut ties with ${friend.first} for spreading rumors about me.`;
          },
        ],
      ],
    };
  },
);
// =================================================================================================
// 6. CRUSHES AND THE CASH CHECK
// =================================================================================================
const frCrushes = () =>
  frLive(40).filter(
    (friend) =>
      friend.g !== PG() &&
      friendAge(friend) >= 14 &&
      Math.abs(friendAge(friend) - state.age) <= 6 &&
      canDate(friendAge(friend)),
  );
FEV(
  14,
  70,
  "f-heart",
  "Friend Confesses Feelings",
  () => frCrushes().length,
  () => {
    const crush = any(frCrushes());
    const pronouns = frPr(crush);
    return {
      ...frCard(crush),
      desc: `${crush.first} admits ${pronouns.he}'s had feelings for you for a long time.`,
      choices: [
        [
          "Start dating " + pronouns.him,
          () => {
            const lover = makeLover({
              g: crush.g,
              ages: [friendAge(crush), friendAge(crush)],
            });
            Object.assign(lover, {
              first: crush.first,
              last: crush.last,
              look: crush.look,
              rel: Math.max(60, crush.rel ?? 60),
            });
            frEnd(crush);
            const newLover = addLover(lover);
            fx(
              {
                Happiness: 8,
              },
              "",
            );
            return {
              msg: `I started dating my friend ${crush.first}.`,
              title: "Love is in the air",
              text: `You are now dating ${crush.first} ${crush.last}!${newLover}`,
            };
          },
        ],
        [
          "Let " + pronouns.him + " down gently",
          () => {
            frRel(crush, -5);
            return `I let ${crush.first} down gently.`;
          },
        ],
        [
          "Avoid " + pronouns.him,
          () => {
            frRel(crush, -12);
            return `I avoided ${crush.first} after ${pronouns.he} confessed ${pronouns.his} feelings.`;
          },
        ],
      ],
    };
  },
);
FEV(
  8,
  90,
  "f-cry",
  "Friend in Crisis",
  () => frLive().length,
  () => {
    const friend = any(frLive());
    const pronouns = frPr(friend);
    const why = any(
      state.age < 18
        ? [
            `${pronouns.his} parents are getting divorced`,
            `${pronouns.his} dog died`,
            `${pronouns.he} is being bullied`,
            `${pronouns.his} grandma passed away`,
          ]
        : [
            `${pronouns.he} just lost ${pronouns.his} job`,
            `${pronouns.he} went through a bad breakup`,
            `${pronouns.his} mom is very sick`,
            `${pronouns.he} is being evicted`,
          ],
    );
    return {
      ...frCard(friend),
      desc: `${friend.first} is devastated because ${why}.`,
      choices: [
        [
          "Comfort " + pronouns.him,
          () => {
            frRel(friend, 8);
            return `I comforted ${friend.first} through a hard time.`;
          },
        ],
        [
          "Offer to help",
          () => {
            frRel(friend, 11);
            fx(
              {
                Happiness: 2,
              },
              "",
            );
            return `I helped ${friend.first} get through a hard time.`;
          },
        ],
        [
          "Ignore " + pronouns.him,
          () => {
            frRel(friend, -12);
            return `I ignored ${friend.first} when ${pronouns.he} needed me most.`;
          },
        ],
      ],
    };
  },
);
FEV(
  6,
  90,
  "f-luggage",
  "Friend Moving Away",
  () => frLive().length,
  () => {
    const friend = any(frLive());
    const pronouns = frPr(friend);
    const here = state.city || city;
    const cities = ((window.CITIES || {})[state.country] || []).filter((other) => other !== here);
    const destination =
      cities.length && chance(0.7) ? any(cities) : any(["another country", "across the country", "overseas"]);
    const place = /^(another|across|overseas)/.test(destination) ? destination : `to ${destination}`;
    return {
      ...frCard(friend),
      desc: `${friendAge(friend) >= 18 ? `${friend.first} is` : `${friend.first}'s family is`} moving ${place.replace(/^another/, "to another")}.`,
      choices: [
        [
          "Promise to keep in touch",
          () => {
            friend.away = destination;
            frRel(friend, -4);
            return `${friend.first} moved ${place.replace(/^another/, "to another")}. We promised to keep in touch.`;
          },
        ],
        [
          "Throw a goodbye party",
          () => {
            friend.away = destination;
            frRel(friend, 6);
            fx(
              {
                Happiness: 2,
              },
              "",
            );
            return `I threw ${friend.first} a goodbye party before ${pronouns.he} moved away.`;
          },
        ],
        [
          "Just say goodbye",
          () => {
            friend.away = destination;
            frRel(friend, -12);
            return `${friend.first} moved away.`;
          },
        ],
      ],
    };
  },
);
document.getElementById("ageBtn").addEventListener("click", () =>
  state.friends.forEach((friend) => {
    if (friend.debt && !state.dead && chance(0.35)) {
      state.money += friend.debt;
      say(`${friend.first} paid me back the ${usd(friend.debt)} I lent ${frPr(friend).him}.`);
      friend.debt = 0;
      renderStats();
    }
  }),
);
const afford = (pay, getPay) => {
  const need = pay && pay.m < 0 ? (isOldEra() ? eraCash(-pay.m / 100) : -pay.m) : 0;
  if (need && state.money < need) {
    return fx(
      {
        Happiness: -2,
      },
      `I couldn't afford to spend ${usd(need)}.`,
    );
  } else {
    return getPay();
  }
};
// =================================================================================================
// 7. EXTENDED FAMILY EVENT CHOICES
// =================================================================================================
const EXT_RE = /\b(grand(ma|pa|mother|father|parents?)|cousins?|aunts?|uncles?)\b/i;
const extEvent = (evt) => EXT_RE.test(`${evt.k || ""} ${evt.t || ""} ${evt.d || ""}`);
const extChoices = (choice) => {
  if (mods.extFamily) {
    return choice;
  }
  const kept = choice.filter((cell) => !EXT_RE.test(`${cell[0]} ${cell[2] || ""}`));
  if (kept.length) {
    return kept;
  } else {
    return choice;
  }
};
for (const H of [
  ...(window.KID_EVENTS || []),
  ...(window.SPEND_EVENTS || []),
  ...(window.FIGHT_EVENTS || []),
]) {
  EVENTS.push({
    txt: H.d,
    home: H.k === "Home",
    min: H.a[0],
    max: H.a[1],
    kind: H.k,
    ext: extEvent(H),
    src: (window.KID_EVENTS || []).includes(H)
      ? "kid"
      : (window.SPEND_EVENTS || []).includes(H)
        ? "spend"
        : "fight",
    t: H.t,
    make() {
      let who = H.p ? person(Math.max(2, state.age - 1), state.age + 1) : null;
      while (who && H.opp && who.g === PG()) {
        who = person(Math.max(2, state.age - 1), state.age + 1);
      }
      const fill = (line) =>
        who
          ? line
              .replace(/\{first\}/g, who.first)
              .replace(/\{him\}/g, who.him)
              .replace(/\{his\}/g, who.he === "he" ? "his" : "her")
              .replace(/\{He\}/g, who.he === "he" ? "He" : "She")
              .replace(/\{he\}/g, who.he)
          : line;
      const art = H.src ? H.src.replace("{g}", PG() === "f" ? "f" : "m") : null;
      return {
        ...(who
          ? personCard(who)
          : {
              who: H.t,
              av: H.i,
              avSrc: art,
            }),
        icon: H.i,
        iconSrc: art,
        title: H.t,
        desc: fill(H.d),
        feedback: (window.FIGHT_EVENTS || []).includes(H),
        angry: (window.FIGHT_EVENTS || []).includes(H),
        choices: extChoices(H.c).map(([label, cost, pick, bonus, alt, done]) => [
          fill(label),
          () =>
            afford(cost.m < 0 ? cost : alt, () =>
              bonus == null ||
              chance(
                ROMANCE_ASK.test(label)
                  ? romanceOdds(who || {}, {
                      base: bonus,
                    })
                  : bonus,
              )
                ? runFx(cost, fill(pick))
                : runFx(alt, fill(done)),
            ),
        ]),
      };
    },
  });
}
// =================================================================================================
// 8. FAMILY MEMBERS AND BIRTHS
// =================================================================================================
const PICON = {
  Mother: "1f469",
  Father: "1f468",
};
const relAge = (ageOffset) => state.age + ageOffset.ageOffset;
// Relatives that only appear when the extended-family setting is on (mods.extFamily).
const EXT_KINDS = ["grandparent", "auntuncle", "cousin", "cousinkid"];
const famOn = (kind) => !EXT_KINDS.includes(kind.kind) || !!mods.extFamily;
const famMember = (kind, gender, age, last) => {
  const surname = Math.max(0, age);
  return {
    kind: kind,
    g: gender,
    first: uname(gender),
    last: last,
    ageOffset: age,
    look: randomLook(gender, surname),
    rel: rint(55, 90),
  };
};
state.family = [
  ...Array.from(
    {
      length: rint(2, 4),
    },
    (unused, k) => famMember("grandparent", k % 2 ? "f" : "m", rint(48, 72), k < 2 ? SURNAME : any(LAST)),
  ),
  ...Array.from(
    {
      length: rint(0, 3),
    },
    () => {
      let offset = rint(-8, 8);
      if (offset === 0) {
        offset = 2;
      }
      return famMember("sibling", Math.random() < 0.5 ? "m" : "f", offset, SURNAME);
    },
  ),
  ...Array.from(
    {
      length: rint(1, 4),
    },
    () => famMember("auntuncle", Math.random() < 0.5 ? "m" : "f", rint(22, 42), any(LAST)),
  ),
  ...Array.from(
    {
      length: rint(0, 4),
    },
    () => famMember("cousin", Math.random() < 0.5 ? "m" : "f", rint(-5, 6), any(LAST)),
  ),
];
const BIRTH_STORIES = [
  "I was the result of a random Tinder hookup.",
  "I was conceived on a family vacation.",
  "My parents had been trying for a baby for years.",
  "I was an unplanned pregnancy.",
  "I was conceived on my parents' wedding night.",
  "I was a happy accident.",
  "My parents met at a bar and I was the result.",
  "I was born after a long and difficult labor.",
  "I was born in the back of a taxi.",
  "I was born two weeks early.",
];
setTimeout(() => {
  if (state.age !== 0 || state.birthInfo || log.children.length !== 1) {
    return;
  }
  state.birthInfo = true;
  const lines = log.firstElementChild.querySelectorAll("p");
  const intro = [
    `My name is ${state.first} ${SURNAME}.`,
    ...["Mother", "Father"].map((role) => {
      wanted = role;
      const found = state.parents.find((p) => p.role === wanted);
      var wanted;
      if (found) {
        return `My ${role.toLowerCase()} is ${found.first} ${SURNAME}, ${((p) => {
          const job = (profileOf(p, p.ageAtBirth).job || "Unemployed").split(" at ")[0];
          if (/^(Unemployed|None|Retired|Student)$/.test(job)) {
            return `who is ${job === "None" ? "unemployed" : job.toLowerCase()}`;
          } else {
            return `${/^[aeiou]/i.test(job) ? "an" : "a"} ${job.toLowerCase()}`;
          }
        })(found)} (age ${found.ageAtBirth}).`;
      } else {
        return `My ${role.toLowerCase()} is unknown.`;
      }
    }),
    ...state.family
      .filter((kind) => kind.kind === "sibling" && kind.ageOffset > 0)
      .map(
        (p) => `I have an older ${p.g === "m" ? "brother" : "sister"} named ${p.first} (age ${p.ageOffset}).`,
      ),
  ];
  if (lines[0]) {
    lines[0].insertAdjacentHTML("beforeend", ` ${any(BIRTH_STORIES)}`);
  }
  if (lines[1]) {
    lines[1].insertAdjacentHTML("beforeend", " I am a Taurus.");
    lines[1].insertAdjacentHTML("afterend", `<p>${intro.join("<br>")}</p>`);
  }
}, 0);
const relLabel = (kind) =>
  ({
    grandparent: kind.g === "m" ? "grandpa" : "grandma",
    sibling: kind.g === "m" ? "brother" : "sister",
    auntuncle: kind.g === "m" ? "uncle" : "aunt",
    cousin: "cousin",
    cousinkid: "cousin",
    nibling: kind.g === "m" ? "nephew" : "niece",
    child: kind.g === "m" ? "son" : "daughter",
    stepparent: kind.g === "m" ? "stepfather" : "stepmother",
    exstepparent: kind.g === "m" ? "ex-stepfather" : "ex-stepmother",
    stepsibling: kind.g === "m" ? "stepbrother" : "stepsister",
    exstepsibling: kind.g === "m" ? "ex-stepbrother" : "ex-stepsister",
    halfsibling: kind.g === "m" ? "half-brother" : "half-sister",
  })[kind.kind];
const relTitle = (kind) =>
  kind.kind === "sibling"
    ? `${kind.ageOffset > 0 ? "Older" : "Younger"} ${kind.g === "m" ? "Brother" : "Sister"}`
    : kind.kind === "cousinkid"
      ? "Cousin's " + (kind.g === "m" ? "Son" : "Daughter")
      : /^(ex)?step|^half/.test(kind.kind)
        ? relLabel(kind).replace(/(^|-)([a-z])/g, (whole, lead, letter) => lead + letter.toUpperCase())
        : relLabel(kind)[0].toUpperCase() + relLabel(kind).slice(1);
const relDeathChance = (age) =>
  age < 40
    ? 0.001
    : age < 60
      ? 0.004
      : age < 75
        ? 0.02 + (age - 60) * 0.004
        : age < 90
          ? 0.08 + (age - 75) * 0.012
          : age < 105
            ? 0.4
            : 1;
const newBaby = (kind, last) => {
  const gender =
    (window.FL_PERKS && FL_PERKS.owns("pacifier") && FL_PERKS.babySex()) || (Math.random() < 0.5 ? "m" : "f");
  const // [Perks pack]
    baby = {
      kind: kind,
      g: gender,
      first: uname(gender),
      last: last,
      ageOffset: -state.age,
      look: randomLook(gender, 0),
      rel: rint(60, 85),
      announced: true,
    };
  state.family.push(baby);
  return baby;
};
// =================================================================================================
// 9. DEATHS, FUNERALS AND INHERITANCE
// =================================================================================================
const deathQueue = [];
const DEATH_CAUSES = [
  "a heart attack",
  "a stroke",
  "cancer",
  "pneumonia",
  "heart disease",
  "kidney failure",
  "liver failure",
  "a car accident",
  "a fall down the stairs",
  "diabetes complications",
  "an aneurysm",
  "the flu",
  "lung disease",
  "sepsis",
  "a drug overdose",
  "a motorcycle crash",
  "drowning",
  "a house fire",
  "leukemia",
  "complications from surgery",
];
function funeralCard(relative) {
  const title = relative.title.toLowerCase();
  const him = relative.g === "f" ? "her" : "him";
  const his = relative.g === "f" ? "her" : "his";
  relative.fun ||= [
    ["Burial", ep(rint(70, 110) * 100), `Bury ${him}`, `buried ${him}`, "bury"],
    ["Cremation", ep(rint(8, 16) * 100), `Cremate ${him}`, `had ${him} cremated`, "cremate"],
    ["Taxidermy", ep(rint(40, 60) * 1000), `Have ${him} taxidermied`, `had ${him} taxidermied`, "taxidermy"],
    ["Donate to Science", 0, `Donate ${his} body to science`, `donated ${his} body to science`, "donate"],
  ];
  jCard({
    tag: relative.title,
    person: {
      name: relative.name,
      look: relative.look,
      g: relative.g,
      age: relative.age,
      mood: "sad",
    },
    iconSrc: "prison/coffin.png",
    title: "Funeral Planning",
    lead: `It's time to decide what to do with your ${title}'s remains.<br><br>What will you do?`,
    rows: relative.fun.map(([label, cost]) => [label, usd(cost)]),
    choices: relative.fun.map(([, cost, act, planned, broke]) => [
      act,
      () => {
        if (state.money < cost) {
          return notice(
            "Flat broke",
            `You don't have enough money to ${broke} your ${title}.<br><br>${state.money ? "You can't afford it." : "You are broke."}`,
            () => funeralCard(relative),
            false,
            brokeRows(cost),
          );
        }
        if (cost) {
          state.money -= cost;
          renderStats();
        }
        say(`I planned ${his} funeral and ${planned}.`);
        state.funeralPending = false;
        setTimeout(() => {
          inheritance(relative);
          showDeaths();
        }, 300);
      },
    ]),
  });
}
function inheritance(death) {
  const owner = death.p;
  if (!owner || death.inherited || state.dead) {
    return;
  }
  death.inherited = true;
  const kind = death.parent ? "parent" : owner.kind;
  if (!["parent", "grandparent", "auntuncle"].includes(kind) || death.age < 30) {
    return;
  }
  const profile = profileOf(owner, death.age);
  const money = Math.max(0, Math.round((profile && profile.money) || 0));
  death.g;
  const his = death.g === "f" ? "her" : "his";
  if (!chance(kind === "parent" ? 0.85 : kind === "grandparent" ? 0.45 : 0.25) || money < 500) {
    if (money >= 500) {
      say(`I was left out of my ${death.title.toLowerCase()}'s will.`);
      queuePopup(() =>
        notice("Left out", `You weren't mentioned in your ${death.title.toLowerCase()}'s will.`),
      );
    }
    return;
  }
  const hasOther = kind === "parent" && state.parents.some((other) => other !== owner && !other.dead);
  const share = hasOther ? (money * rint(40, 60)) / 100 : money;
  const siblings = state.family.filter(
    (sib) => sib.kind === "sibling" && !sib.dead && relAge(sib) >= 0,
  ).length;
  const heirs = kind === "parent" ? 1 + siblings : rint(2, 6);
  const gift = Math.round(((share / heirs) * (kind === "parent" ? 1 : 0.5 + Math.random())) / 10) * 10;
  if (!(gift < 100)) {
    state.money += gift;
    renderStats();
    say(
      `I inherited ${usd(gift)} from my ${death.title.toLowerCase()}${heirs > 1 ? ", split with " + (kind === "parent" ? "my sibling" + (siblings > 1 ? "s" : "") : "the rest of the family") : ""}.`,
    );
    queuePopup(() => {
      chaChing();
      notice(
        "To help the healing",
        `You inherited ${usd(gift)}.`,
        null,
        false,
        heirs > 1 || hasOther
          ? `<table class="nt"><tr><td><b>Estate:</b> ${usd(money)}</td></tr>${hasOther ? `<tr><td><b>To ${his} spouse:</b> ${usd(Math.round(money - share))}</td></tr>` : ""}<tr><td><b>Split Between:</b> ${heirs} heir${heirs > 1 ? "s" : ""}</td></tr></table>`
          : "",
      );
    });
  }
}
function showDeaths() {
  const busy =
    evWrap.classList.contains("open") ||
    jmWrap.classList.contains("open") ||
    toast.classList.contains("show") ||
    !!document.querySelector(".notice-wrap");
  if (state.dead) {
    deathQueue.length = 0;
    return;
  }
  if (!deathQueue.length) {
    return;
  }
  if (busy) {
    setTimeout(showDeaths, 500);
    return;
  }
  const death = deathQueue.shift();
  const age =
    death.p && death.p.kind === "child"
      ? hit("childDeath")
      : state.spouse && death.p === state.spouse
        ? hit("spouseDeath")
        : death.parent
          ? rint(25, 40)
          : death.p && /sibling/.test(death.p.kind)
            ? rint(15, 30)
            : Math.round(4 + death.rel / 6);
  const subject = death.g === "f" ? "She" : "He";
  const possessive = death.g === "f" ? "her" : "his";
  const cause = death.age >= 75 && chance(0.7) ? "complications from old age" : any(DEATH_CAUSES);
  const penalty = (attended) => {
    state.stats.Happiness = clamp(state.stats.Happiness - (attended ? Math.max(2, age - 3) : age));
    renderStats();
    setTimeout(() => {
      inheritance(death);
      showDeaths();
    }, 300);
    if (attended) {
      return `I attended the funeral of my ${death.title.toLowerCase()}, ${death.name}.`;
    } else {
      return `I skipped the funeral of my ${death.title.toLowerCase()}, ${death.name}.`;
    }
  };
  if (death.murdered) {
    const title = death.title.toLowerCase();
    const duty =
      (death.parent ||
        (death.p && (death.p.kind === "child" || /sibling/.test(death.p.kind))) ||
        (state.spouse && death.p === state.spouse)) &&
      state.age >= 18;
    const note = (text) => {
      setTimeout(() => {
        inheritance(death);
        showDeaths();
      }, 300);
      return text;
    };
    state.stats.Happiness = clamp(state.stats.Happiness - age);
    renderStats();
    return openEvent({
      kind: death.title,
      make: () => ({
        who: death.name,
        av: "2620-fe0f",
        icon: "2620-fe0f",
        title: "Death",
        feedback: true,
        desc: `Your ${title} passed away at the age of ${death.age}.<br><br>${subject} was murdered.${duty ? `<br><br>It is your responsibility to plan ${possessive} funeral.` : ""}`,
        person: {
          look: death.look,
          g: death.g,
          age: death.age,
        },
        choices: [
          ...(duty
            ? [
                [
                  `Plan ${possessive} funeral`,
                  () => {
                    state.funeralPending = true;
                    const retry = () => (overlayOpen() ? setTimeout(retry, 400) : funeralCard(death));
                    setTimeout(retry, 300);
                    return `My ${title} was murdered.`;
                  },
                ],
              ]
            : []),
          [
            duty ? "Go but let someone else plan it" : `Attend ${possessive} funeral`,
            () => note(`I attended the funeral of my ${title}, ${death.name}.`),
          ],
          [
            duty ? "Skip it altogether" : "Skip it",
            () => note(`I skipped the funeral of my ${title}, ${death.name}.`),
          ],
        ],
      }),
    });
  }
  openEvent({
    kind: death.title,
    make: () => ({
      who: death.name,
      av: "2620-fe0f",
      icon: "2620-fe0f",
      title: "Death",
      desc: `Your ${death.title.toLowerCase()} passed away at the age of ${death.age}.<br><br>${subject} died of ${cause}.`,
      person: {
        look: death.look,
        g: death.g,
        age: death.age,
      },
      table: [
        ["Name", death.name],
        ["Relation", death.title],
        ["Age", death.age],
      ],
      bars: [["Relationship", death.rel]],
      choices: [
        ...(death.parent && state.age >= 18
          ? [
              [
                `Plan ${possessive} funeral`,
                () => {
                  state.funeralPending = true;
                  state.stats.Happiness = clamp(state.stats.Happiness - Math.max(2, age - 3));
                  renderStats();
                  const again = () => (overlayOpen() ? setTimeout(again, 400) : funeralCard(death));
                  setTimeout(again, 300);
                  return `I planned the funeral of my ${death.title.toLowerCase()}, ${death.name}.`;
                },
              ],
            ]
          : []),
        [`Attend ${possessive} funeral`, () => penalty(true)],
        ["Skip it", () => penalty(false)],
      ],
    }),
  });
}
document.getElementById("ageBtn").addEventListener("click", () => {
  if (state.dead) {
    return;
  }
  const addLine = (text) => log.lastElementChild.insertAdjacentHTML("beforeend", `<p>${text}</p>`);
  state.family
    .filter((rel) => rel.kind === "sibling" && relAge(rel) === 0 && !rel.announced)
    .forEach((who) => {
      who.announced = true;
      addLine(`My mom gave birth to my baby ${relLabel(who)}, ${who.first}.`);
    });
  if (state.family.length < 45) {
    const mom = state.parents.find((parent) => parent.role === "Mother" && !parent.dead);
    if (
      mom &&
      (!state.pm || state.pm.status === "married") &&
      mom.ageAtBirth + state.age >= 20 &&
      mom.ageAtBirth + state.age <= 44 &&
      chance(0.05)
    ) {
      const sib = newBaby("sibling", SURNAME);
      addLine(`My mom gave birth to my baby ${relLabel(sib)}, ${sib.first}!`);
    }
    for (const rel of state.family.filter((who) => !who.dead && relAge(who) >= 0 && famOn(who))) {
      const age = relAge(rel);
      if (
        rel.kind === "sibling" &&
        rel.ageOffset > 0 &&
        rel.g === "f" &&
        age >= 20 &&
        age <= 42 &&
        chance(0.06)
      ) {
        const birth = FAMILY_FACTS.birth(rel);
        addLine(
          `My older sister ${rel.first} had a baby ${birth.babyKind}, ${birth.baby}. Meet my new ${birth.babyKind === "boy" ? "nephew" : "niece"}!`,
        );
      } else if (rel.kind === "auntuncle" && age >= 22 && age <= 45 && chance(0.05)) {
        const birth = FAMILY_FACTS.birth(rel);
        addLine(
          `My ${relLabel(rel)} ${rel.first} had a baby ${birth.babyKind}, my new cousin ${birth.baby}.`,
        );
      } else if (rel.kind === "cousin" && age >= 20 && age <= 42 && chance(0.05)) {
        const birth = FAMILY_FACTS.birth(rel);
        addLine(`My cousin ${rel.first} had a baby ${birth.babyKind}, ${birth.baby}.`);
      } else if (rel.kind === "grandparent" && rel.g === "f" && age <= 52 && mods.extFamily && chance(0.01)) {
        const aunt = newBaby("auntuncle", rel.last);
        addLine(
          `Surprise! My grandma ${rel.first} had a baby ${aunt.g === "m" ? "boy" : "girl"}, my new ${relLabel(aunt)} ${aunt.first}!`,
        );
      }
    }
  }
  const markDead = (who, name, title, age, look, g, parent) => {
    who.dead = true;
    who.diedAt = state.age;
    who.diedAge = age;
    addLine(`My ${title.toLowerCase()}, ${name}, passed away at the age of ${age}.`);
    deathQueue.push({
      name: name,
      title: title,
      age: age,
      look: look,
      g: g,
      rel: who.rel,
      parent: parent,
      p: who,
    });
  };
  state.parents.forEach((rel) => {
    const age = rel.ageAtBirth + state.age;
    if (!rel.dead && chance(relDeathChance(age))) {
      markDead(rel, `${rel.first} ${SURNAME}`, rel.role, age, rel.look, rel.gender, true);
    }
  });
  state.family.forEach((rel) => {
    const age = relAge(rel);
    if (!rel.dead && age >= 1 && famOn(rel) && chance(relDeathChance(age))) {
      markDead(rel, `${rel.first} ${rel.last}`, relTitle(rel), age, rel.look, rel.g, false);
    }
  });
  if (deathQueue.length) {
    setTimeout(showDeaths, 420);
  }
});
// =================================================================================================
// 10. FAMILY RULES AND FAMILY EVENTS
// =================================================================================================
const famFits = (rule, rel) =>
  rel.kind === rule.r &&
  !rel.dead &&
  famOn(rel) &&
  relAge(rel) >= (rule.r === "sibling" ? 2 : 0) &&
  !rel.away &&
  (!(window.FAMILY_RULES || {})[rule.t] || !FAMILY_RULES[rule.t].when || FAMILY_RULES[rule.t].when(rel));
for (const fam of window.FAMILY_EVENTS || []) {
  EVENTS.push({
    txt: fam.d,
    min: fam.a[0],
    max: fam.a[1],
    kind: "Family",
    family: true,
    src: "fam",
    t: `${fam.r}:${fam.t}`,
    ok: () => state.family.some((rel) => famFits(fam, rel)),
    make() {
      const rel = any(state.family.filter((member) => famFits(fam, member)));
      const rules = (window.FAMILY_RULES || {})[fam.t] || {};
      const result = (rules.happen && rules.happen(rel)) || {};
      const pronoun = rel.g === "f" ? "she" : "he";
      const label = relLabel(rel);
      const fill = (text) =>
        text
          .replace(/\{(baby|babyKind)\}/g, (fallback, key) => result[key] ?? fallback)
          .replace(/\{name\}/g, rel.first)
          .replace(/\{rel\}/g, label)
          .replace(/\{Rel\}/g, label[0].toUpperCase() + label.slice(1))
          .replace(/\{him\}/g, pronoun === "he" ? "him" : "her")
          .replace(/\{his\}/g, pronoun === "he" ? "his" : "her")
          .replace(/\{He\}/g, pronoun === "he" ? "He" : "She")
          .replace(/\{he\}/g, pronoun);
      this.kind = relTitle(rel);
      const choose = (opts, arg) => {
        if ((opts = opts || {}).r) {
          rel.rel = clamp(rel.rel + opts.r);
        }
        return runFx(opts, fill(arg));
      };
      return {
        who: `${rel.first} ${rel.last}`,
        av: fam.i,
        icon: fam.i,
        title: fill(fam.t),
        desc: fill(fam.d),
        person: {
          look: rel.look,
          g: rel.g,
          age: relAge(rel),
        },
        bars: [["Relationship", rel.rel]],
        choices: fam.c.map(([text, cost, pick, odds, alt, then], key) => [
          fill(text),
          () => {
            if (rules.choice && rules.choice[key]) {
              rules.choice[key](rel);
            }
            return afford(cost.m < 0 ? cost : alt, () =>
              odds == null || chance(odds) ? choose(cost, pick) : choose(alt, then),
            );
          },
        ]),
      };
    },
  });
}
const aliveParents = (which) =>
  state.parents.filter((parent) => !parent.dead && (!which || which === "any" || parent.role === which));
for (const rule of window.KID_SOCIAL_EVENTS || []) {
  EVENTS.push({
    min: rule.a[0],
    max: rule.a[1],
    kind: "New Friend",
    ext: extEvent(rule),
    src: "social",
    t: rule.t,
    ok: () => !rule.par || aliveParents(rule.par).length > 0,
    make() {
      const parent = rule.par ? any(aliveParents(rule.par)) : null;
      const kid = rule.kid ? person(Math.max(2, state.age - 1), state.age + 1) : null;
      const kidPronoun = kid && kid.g === "f" ? "she" : "he";
      const parentPronoun = parent && parent.gender === "f" ? "she" : "he";
      const parentName = parent ? (parent.role === "Mother" ? "mom" : "dad") : "mom";
      const fill = (text) =>
        text
          .replace(/\{first\}/g, kid ? kid.first : "")
          .replace(/\{kid\}/g, kid ? (kid.g === "m" ? "boy" : "girl") : "kid")
          .replace(/\{him\}/g, kidPronoun === "he" ? "him" : "her")
          .replace(/\{his\}/g, kidPronoun === "he" ? "his" : "her")
          .replace(/\{He\}/g, kidPronoun === "he" ? "He" : "She")
          .replace(/\{he\}/g, kidPronoun)
          .replace(/\{his_kid\}/g, "their")
          .replace(/\{his_parent\}/g, parentPronoun === "he" ? "his" : "her")
          .replace(/\{him_parent\}/g, parentPronoun === "he" ? "him" : "her")
          .replace(/\{he_parent\}/g, parentPronoun)
          .replace(/\{mom\}/g, parentName)
          .replace(/\{Mom\}/g, parentName[0].toUpperCase() + parentName.slice(1));
      this.kind = kid ? "New Friend" : parent ? parent.role : "Family";
      const choose = (opts, arg) => {
        if ((opts = opts || {}).f && kid) {
          addFriend(kid, opts.f);
        }
        if (opts.pr && parent) {
          parent.rel = clamp(parent.rel + opts.pr);
        }
        return runFx(opts, fill(arg));
      };
      return {
        ...(kid
          ? personCard(kid)
          : parent
            ? {
                who: `${parent.first} ${SURNAME}`,
                av: rule.i,
                person: {
                  look: parent.look,
                  g: parent.gender,
                  age: parent.ageAtBirth + state.age,
                },
                bars: [["Relationship", parent.rel]],
              }
            : {
                who: rule.t,
                av: rule.i,
              }),
        icon: rule.i,
        title: rule.t,
        desc: fill(rule.d),
        choices: rule.c.map(([label, cost, pick, odds, alt, onPick]) => [
          fill(label),
          () =>
            afford(cost.m < 0 ? cost : alt, () =>
              odds == null || chance(odds) ? choose(cost, pick) : choose(alt, onPick),
            ),
        ]),
      };
    },
  });
}
for (const rule of window.PARENT_EVENTS || []) {
  EVENTS.push({
    txt: rule.d,
    min: rule.a[0],
    max: rule.a[1],
    kind: "Family",
    family: true,
    ext: extEvent(rule),
    src: "parent",
    t: rule.t,
    ok: () => aliveParents(rule.p).length > 0,
    make() {
      const parent = any(aliveParents(rule.p));
      this.kind = parent.role;
      return parentMoment(rule, parent);
    },
  });
}
state.featSeen = new Set();
// =================================================================================================
// 11. SIBLINGS, VACATION SPOTS AND LOVERS
// =================================================================================================
const sibPhrase = () => {
  const sibs = state.family.filter((sib) => sib.kind === "sibling" && !sib.dead && relAge(sib) >= 0);
  if (sibs.length) {
    if (sibs.length > 1) {
      return "you and your siblings";
    } else {
      return `you and your ${sibs[0].ageOffset > 0 ? "big" : "little"} ${relLabel(sibs[0])}`;
    }
  } else {
    return "you";
  }
};
const VACATION_SPOTS = [
  "Madrid",
  "Paris",
  "Rome",
  "London",
  "Tokyo",
  "Cancún",
  "Orlando",
  "Honolulu",
  "Barcelona",
  "Lisbon",
  "Amsterdam",
  "Las Vegas",
  "Sydney",
  "Bali",
  "Dubai",
  "New York",
];
const MISCHIEF_WINS = [
  "I egged my neighbor's house!",
  "I toilet-papered the tree in my neighbor's front yard!",
  "I rang my neighbor's doorbell and ran away!",
  "I put salt in the sugar bowl!",
  "I drew a mustache on a sleeping relative!",
  "I let the air out of my neighbor's tires!",
];
const parHead = (parent) => ({
  who: `${parent.first} ${SURNAME}`,
  av: PICON[parent.role],
  person: {
    look: parent.look,
    g: parent.gender,
    age: parent.ageAtBirth + state.age,
  },
});
// Prefix for the life event icons.
const LEV = "lifeev/";
const sibOf = () => state.family.filter((sib) => sib.kind === "sibling" && !sib.dead && relAge(sib) >= 3);
const mainLover = () => (state.lovers || []).find((lover) => lover.main);
// =================================================================================================
// 12. MAIN EVENTS LIST
// =================================================================================================
EVENTS.push(
  {
    min: 0,
    max: 1,
    kind: "Mother",
    key: "once:mouth-noises",
    ok: () => aliveParents("Mother").length > 0,
    make() {
      const mom = aliveParents("Mother")[0];
      return {
        ...parHead(mom),
        iconSrc: LEV + "mouth-noises.png",
        title: "Mouth Noises",
        desc: "Your mother speaks gently to you, encouraging you to make a sound.<br><br>What will you do?",
        choices: [
          [
            'Say "mama"',
            () => {
              mom.rel = clamp(mom.rel + 8);
              return fx(
                {
                  Happiness: 3,
                },
                'I said "mama" for the first time. My mom cried happy tears.',
              );
            },
          ],
          [
            "Make another sound",
            () => {
              mom.rel = clamp(mom.rel + 2);
              return fx(
                {
                  Happiness: 1,
                },
                "I blew a raspberry at my mom instead of talking.",
              );
            },
          ],
          ["Remain silent", () => "I stared at my mom and said nothing."],
        ],
      };
    },
  },
  {
    min: 2,
    max: 4,
    kind: "Mother",
    key: "once:lunchtime",
    ok: () => aliveParents().length > 0,
    make() {
      const mom = aliveParents("Mother")[0] || aliveParents()[0];
      const parentWord = mom.role === "Mother" ? "mother" : "father";
      return {
        ...parHead(mom),
        iconSrc: LEV + "lunchtime.png",
        title: "Lunchtime",
        desc: `You're watching cartoons when your ${parentWord} offers you some lunch.<br><br>What will you eat?`,
        choices: [
          [
            "Mac and cheese",
            () =>
              fx(
                {
                  Happiness: 4,
                  Health: -1,
                },
                "I ate a big bowl of mac and cheese in front of the TV.",
              ),
          ],
          [
            "A sandwich",
            () =>
              fx(
                {
                  Happiness: 2,
                  Health: 1,
                },
                "I ate a sandwich while watching cartoons.",
              ),
          ],
          [
            "Yogurt and fruit",
            () =>
              fx(
                {
                  Health: 3,
                },
                "I ate yogurt and fruit for lunch.",
              ),
          ],
          [
            "Banana and turkey",
            () =>
              fx(
                {
                  Health: 2,
                  Happiness: 1,
                },
                "I ate a banana and some turkey for lunch.",
              ),
          ],
        ],
      };
    },
  },
  {
    min: 5,
    max: 12,
    kind: "Friend",
    t: "Gross Dinner",
    make() {
      const date = person(state.age, state.age + 1);
      return {
        ...personCard(date),
        table: null,
        bars: null,
        iconSrc: LEV + "gross-dinner.png",
        title: "Gross Dinner",
        desc: `You're having dinner at your friend ${date.first}'s house, and ${date.his || (date.g === "m" ? "his" : "her")} parents serve something you think is disgusting.<br><br>What will you do?`,
        choices: [
          [
            "Refuse to eat it",
            () =>
              fx(
                {
                  Happiness: -1,
                },
                `I refused to eat dinner at ${date.first}'s house. ${date.he === "he" ? "His" : "Her"} parents were offended.`,
              ),
          ],
          [
            "Eat it anyway",
            () =>
              fx(
                {
                  Health: 1,
                  Happiness: -2,
                },
                `I choked down a gross dinner at ${date.first}'s house to be polite.`,
              ),
          ],
          [
            "Sneak it to the dog",
            () =>
              chance(0.6)
                ? fx(
                    {
                      Happiness: 3,
                    },
                    `I fed my dinner to ${date.first}'s dog under the table. Nobody noticed!`,
                  )
                : fx(
                    {
                      Happiness: -3,
                    },
                    `I got caught feeding my dinner to ${date.first}'s dog.`,
                  ),
          ],
        ],
      };
    },
  },
  {
    min: 6,
    max: 12,
    kind: "School",
    t: "Picking Teams",
    ok: () => !!state.school && !!state.school.classmates && !!(state.school.classmates.length >= 2),
    make() {
      const [pal, rival] = [...state.school.classmates].sort(() => Math.random() - 0.5);
      return {
        who: "Gym Class",
        av: "1f3c0",
        iconSrc: LEV + "picking-teams.png",
        title: "Picking Teams",
        plain: true,
        desc: `You're a team captain in gym class, and it's down to the last pick: ${pal.first}, who is great at sports, or ${rival.first}, who nobody ever picks.<br><br>Who will you pick?`,
        choices: [
          [
            `Pick ${pal.first}`,
            () => {
              pal.rel = clamp(pal.rel + 4);
              rival.rel = clamp(rival.rel - 4);
              return fx(
                {
                  Happiness: 2,
                },
                `I picked ${pal.first} for my team, and we won.`,
              );
            },
          ],
          [
            `Pick ${rival.first}`,
            () => {
              rival.rel = clamp(rival.rel + 12);
              return fx(
                {
                  Happiness: 3,
                },
                `I picked ${rival.first} for my team. ${rival.g === "m" ? "He" : "She"} was so happy to be picked.`,
              );
            },
          ],
          [
            "Pick nobody",
            () => {
              pal.rel = clamp(pal.rel - 2);
              rival.rel = clamp(rival.rel - 2);
              return "I refused to pick anyone, and the gym teacher picked for me.";
            },
          ],
        ],
      };
    },
  },
  {
    min: 5,
    max: 17,
    kind: "Sibling",
    t: "Sibling Argument",
    again: 3,
    ok: () => sibOf().length > 0,
    make() {
      const sib = any(sibOf());
      const rel = relLabel(sib);
      const him = sib.g === "m" ? "him" : "her";
      return {
        who: `${sib.first} ${sib.last}`,
        av: "1f620",
        person: {
          look: sib.look,
          g: sib.g,
          age: relAge(sib),
        },
        angry: true,
        iconSrc: LEV + "sibling-argument.png",
        title: "Family Argument",
        desc: `You and your ${rel}, ${sib.first}, are arguing over who gets to use the TV.<br><br>What will you do?`,
        choices: [
          [
            "Apologize",
            () => {
              sib.rel = clamp(sib.rel + 6);
              return `I apologized to my ${rel}, ${sib.first}, and let ${him} watch TV.`;
            },
          ],
          [
            "Keep arguing",
            () => {
              sib.rel = clamp(sib.rel - 6);
              return fx(
                {
                  Happiness: -1,
                },
                `My ${rel}, ${sib.first}, and I argued until we were both in tears.`,
              );
            },
          ],
          [
            `Insult ${him}`,
            () => {
              sib.rel = clamp(sib.rel - 12);
              return `I insulted my ${rel}, ${sib.first}, during an argument.`;
            },
          ],
          [
            "Complain to my parents",
            () => {
              if (chance(0.5)) {
                sib.rel = clamp(sib.rel - 8);
                return `I told on my ${rel}, ${sib.first}, who got in trouble.`;
              }
              return fx(
                {
                  Happiness: -3,
                },
                `I complained to my parents about my ${rel}, ${sib.first}, but they grounded me instead.`,
              );
            },
          ],
        ],
      };
    },
  },
  {
    min: 11,
    max: 15,
    kind: "Crush",
    key: "once:first-kiss",
    ok: () => !!state.school,
    make() {
      let date = person(state.age, state.age + 1);
      const gender = crushGender();
      while (gender && date.g !== gender) {
        date = person(state.age, state.age + 1);
      }
      return {
        ...personCard(date),
        table: null,
        bars: [
          [
            "Attractiveness",
            date.looks,
            "",
            date.looks >= 65 ? "#2fa03b" : date.looks >= 35 ? "#f5a01f" : "#d32f2f",
          ],
        ],
        iconSrc: LEV + "first-kiss.png",
        title: "First Kiss",
        desc: `Your classmate ${date.first} leans in for a kiss behind the bleachers.<br><br>What will you do?`,
        choices: [
          [
            "Kiss with tongue",
            () =>
              chance(0.65)
                ? fx(
                    {
                      Happiness: 8,
                    },
                    `I had my first kiss with ${date.first}. It was magical.`,
                  )
                : fx(
                    {
                      Happiness: -4,
                    },
                    `I tried to kiss ${date.first} with tongue, and it was really awkward.`,
                  ),
          ],
          [
            "Kiss without tongue",
            () =>
              fx(
                {
                  Happiness: 6,
                },
                `I had my first kiss with ${date.first}.`,
              ),
          ],
          [
            "Run away",
            () =>
              fx(
                {
                  Happiness: -1,
                },
                `I ran away when ${date.first} tried to kiss me.`,
              ),
          ],
        ],
      };
    },
  },
  {
    min: 10,
    max: 15,
    kind: "Growing Up",
    key: "once:first-period",
    ok: () => PG() === "f" && !state.firstPeriod,
    make() {
      state.firstPeriod = state.age;
      const mom = aliveParents("Mother")[0];
      const sib = state.family.find(
        (member) =>
          member.kind === "sibling" && member.g === "f" && !member.dead && relAge(member) > state.age,
      );
      return {
        plain: true,
        iconSrc: LEV + "first-period.png",
        title: "Period",
        desc: "You just got your first period.<br><br>What will you do?",
        choices: [
          ...(mom
            ? [
                [
                  "Tell my mother",
                  () => {
                    mom.rel = clamp(mom.rel + 6);
                    return "I told my mom I got my first period. She helped me with everything.";
                  },
                ],
              ]
            : []),
          ...(sib
            ? [
                [
                  "Tell my sister",
                  () => {
                    sib.rel = clamp(sib.rel + 6);
                    return `I told my sister, ${sib.first}, about my first period.`;
                  },
                ],
              ]
            : []),
          [
            "Tell a friend",
            () =>
              fx(
                {
                  Happiness: 2,
                },
                "I told a friend about my first period.",
              ),
          ],
          [
            "Keep it a secret",
            () =>
              fx(
                {
                  Happiness: -2,
                },
                "I got my first period and kept it a secret.",
              ),
          ],
        ],
      };
    },
  },
  {
    min: 17,
    max: 17,
    kind: "School",
    key: "once:prom-royalty",
    ok: () => !!state.school && state.school.level === "High School",
    make() {
      const schoolData = state.school;
      const crown = PG() === "f" ? "queen" : "king";
      const roll = (bump) => {
        const won = chance(Math.min(0.85, (schoolData.popularity ?? 40) / 120 + bump));
        if (won) {
          schoolData.popularity = clamp((schoolData.popularity ?? 40) + 10);
        }
        if (won) {
          return fx(
            {
              Happiness: 12,
            },
            `I was crowned prom ${crown}!`,
          );
        } else {
          return fx(
            {
              Happiness: -5,
            },
            `I was nominated for prom ${crown}, but I lost.`,
          );
        }
      };
      return {
        plain: true,
        iconSrc: LEV + "prom-royalty.png",
        title: "Prom Royalty",
        desc: `You've been nominated for prom ${crown}!<br><br>What will you do?`,
        choices: [
          ["Campaign hard", () => roll(0.25)],
          ["Let the votes decide", () => roll(0.1)],
          ["Drop out of the race", () => `I dropped out of the race for prom ${crown}.`],
        ],
      };
    },
  },
  {
    min: 12,
    max: 17,
    kind: "Classmate",
    t: "School Fight",
    again: 3,
    school: true,
    ok: () => !!state.school && !!state.school.classmates && !!state.school.classmates.length,
    make() {
      const classmate = any(state.school.classmates);
      return {
        who: `${classmate.first} ${classmate.last}`,
        av: "1f620",
        person: {
          look: classmate.look,
          g: classmate.g,
          age: state.age,
        },
        angry: true,
        iconSrc: LEV + "school-fight.png",
        title: "School Fight",
        desc: `${classmate.first} shoves you in the hallway and wants to fight.<br><br>What will you do?`,
        choices: [
          [
            "Fight back",
            () => {
              classmate.rel = clamp(classmate.rel - 15);
              if (chance(0.35)) {
                setTimeout(() => schoolTrouble(1, true, "fighting"), 0);
              }
              if (chance(0.55)) {
                return fx(
                  {
                    Happiness: 3,
                  },
                  `I got into a fight with ${classmate.first} in the hallway and won.`,
                );
              } else {
                return fx(
                  {
                    Health: -rint(5, 12),
                    Happiness: -4,
                  },
                  `I got into a fight with ${classmate.first} in the hallway and lost.`,
                );
              }
            },
          ],
          [
            "Walk away",
            () =>
              fx(
                {
                  Happiness: -2,
                },
                `I walked away when ${classmate.first} tried to start a fight.`,
              ),
          ],
          [
            "Report it to a teacher",
            () => {
              classmate.rel = clamp(classmate.rel - 8);
              return `I reported ${classmate.first} to a teacher for trying to fight me.`;
            },
          ],
        ],
      };
    },
  },
  {
    min: 15,
    max: 17,
    kind: "Party",
    t: "House Party",
    again: 2,
    ok: () => aliveParents().length > 0,
    make: () => ({
      plain: true,
      iconSrc: LEV + "house-party.png",
      title: "House Party",
      desc: "Your parents are going out of town for the weekend. You're thinking about throwing a house party.<br><br>What will you do?",
      choices: [
        [
          "Ask for permission",
          () => {
            if (chance(0.4)) {
              setTimeout(() => partyPlanning(true), 300);
              return "My parents said I could throw a party while they were away!";
            }
            return fx(
              {
                Happiness: -2,
              },
              "I asked my parents if I could throw a party, and they said no.",
            );
          },
        ],
        [
          "Throw it without asking",
          () => {
            setTimeout(() => partyPlanning(false), 300);
            return "I decided to throw a party while my parents were away, without telling them.";
          },
        ],
        ["Don't throw a party", () => "I decided not to throw a party."],
      ],
    }),
  },
  {
    min: 13,
    max: 17,
    kind: "Parents",
    t: "Parents Disapprove",
    ok: () => !!mainLover() && aliveParents().length > 0,
    make() {
      const lover = mainLover();
      const parents = aliveParents();
      const title = loverTitle(lover).toLowerCase();
      const him = lover.g === "m" ? "him" : "her";
      return {
        ...parHead(parents[0]),
        angry: true,
        iconSrc: LEV + "parents-disapprove.png",
        title: "Parents Disapprove",
        desc: `Your parents found out your ${title}, ${lover.first}, has been sleeping over, and they're not happy about it.<br><br>What will you do?`,
        choices: [
          [
            "Promise it won't happen again",
            () => {
              parents.forEach((rel) => (rel.rel = clamp(rel.rel + 3)));
              return `I promised my parents ${lover.first} wouldn't sleep over again.`;
            },
          ],
          [
            "Argue with them",
            () => {
              parents.forEach((rel) => (rel.rel = clamp(rel.rel - 8)));
              return fx(
                {
                  Happiness: -2,
                },
                `I argued with my parents about my ${title}, ${lover.first}, sleeping over.`,
              );
            },
          ],
          [
            "Sneak around anyway",
            () => {
              if (chance(0.5)) {
                return fx(
                  {
                    Happiness: 3,
                  },
                  `I kept sneaking my ${title}, ${lover.first}, over without my parents knowing.`,
                );
              }
              parents.forEach((rel) => (rel.rel = clamp(rel.rel - 10)));
              return fx(
                {
                  Happiness: -4,
                },
                `My parents caught me sneaking ${lover.first} over and grounded me.`,
              );
            },
          ],
          [
            `Break up with ${him}`,
            () => {
              toEx(lover);
              return fx(
                {
                  Happiness: -6,
                },
                `My parents made me break up with my ${title}, ${lover.first}.`,
              );
            },
          ],
        ],
      };
    },
  },
  {
    min: 16,
    max: 60,
    kind: "Love",
    t: "Premarital Relations",
    again: 4,
    ok: () => {
      const lover = mainLover();
      return !!lover && state.spouse !== lover && !lover.intimate && !isVirgin();
    },
    make() {
      const lover = mainLover();
      const title = loverTitle(lover).toLowerCase();
      return {
        who: `${lover.first} ${lover.last}`,
        av: "1f496",
        person: {
          look: lover.look,
          g: lover.g,
          age: loverAge(lover),
        },
        iconSrc: LEV + "premarital.png",
        title: "Premarital Relations",
        desc: `Your ${title}, ${lover.first}, wants to take your relationship to the next level.<br><br>What will you do?`,
        choices: [
          [
            "Agree",
            () => {
              lover.intimate = true;
              state.notVirgin = true;
              lover.rel = clamp(lover.rel + 6);
              hookupSound();
              if (lover.g !== BIO() && chance(0.08)) {
                (state.babies ||= []).push({
                  due: state.age + 1,
                  keep: BIO() === "f" || chance(0.7),
                  other: {
                    first: lover.first,
                    last: lover.last,
                    g: lover.g,
                    look: lover.look,
                  },
                });
              }
              return fx(
                {
                  Happiness: 6,
                },
                `My ${title}, ${lover.first}, and I took our relationship to the next level.`,
              );
            },
          ],
          [
            "Wait until marriage",
            () => {
              lover.rel = clamp(lover.rel - rint(2, 8));
              return `I told my ${title}, ${lover.first}, I want to wait until marriage.`;
            },
          ],
          [
            "Not yet",
            () => {
              lover.rel = clamp(lover.rel - 2);
              return `I told my ${title}, ${lover.first}, I'm not ready yet.`;
            },
          ],
        ],
      };
    },
  },
);
// =================================================================================================
// 13. PETS AND PET EVENTS
// =================================================================================================
const homePets = () =>
  (state.pets || []).filter((pet) => (pet.status ?? "home") === "home" && pet.owner !== "family");
EVENTS.push(
  {
    min: 18,
    max: 100,
    kind: "Pets",
    t: "Pet Kidnapping",
    again: 15,
    ok: () => homePets().length > 0,
    make() {
      const pet = any(homePets());
      const species = (pet.species || "pet").toLowerCase();
      const ransom = localPrice(rint(5, 40) * 100);
      const him = pet.g === "f" ? "her" : "him";
      const pay = (msg) => {
        const idx = state.pets.indexOf(pet);
        if (idx >= 0) {
          state.pets.splice(idx, 1);
        }
        pet.status = "kidnapped";
        pet.goneAt = state.age;
        return fx(
          {
            Happiness: -rint(8, 15),
          },
          msg,
        );
      };
      return {
        who: "Pet Kidnappers",
        av: "1f6a8",
        iconSrc: LEV + "pet-kidnapping.png",
        title: "Pet Kidnapping",
        plain: true,
        desc: `Criminals kidnapped your ${species}, ${pet.name}, and are demanding ${usd(ransom)} for ${petHis(pet)} safe return.<br><br>What will you do?`,
        choices: [
          [
            `Pay the ransom (${usd(ransom)})`,
            () => {
              if (state.money < ransom) {
                return pay(
                  `I couldn't afford the ransom for my ${species}, ${pet.name}, and never saw ${him} again.`,
                );
              }
              state.money -= ransom;
              renderStats();
              return chance(0.85)
                ? fx(
                    {
                      Happiness: 3,
                    },
                    `I paid ${usd(ransom)} to get my ${species}, ${pet.name}, back from kidnappers.`,
                  )
                : pay(`I paid the kidnappers, but they never returned my ${species}, ${pet.name}.`);
            },
          ],
          [
            "Call the police",
            () =>
              chance(0.5)
                ? fx(
                    {
                      Happiness: 5,
                    },
                    `The police rescued my ${species}, ${pet.name}, from kidnappers!`,
                  )
                : pay(`The police couldn't find my kidnapped ${species}, ${pet.name}.`),
          ],
          [
            "Refuse to pay",
            () =>
              chance(0.3)
                ? fx(
                    {
                      Happiness: 4,
                    },
                    `I refused to pay the kidnappers, and my ${species}, ${pet.name}, escaped and came home on ${petHis(pet)} own!`,
                  )
                : pay(`I refused to pay the kidnappers, and I never saw my ${species}, ${pet.name}, again.`),
          ],
        ],
      };
    },
  },
  {
    min: 16,
    max: 80,
    kind: "Emergency",
    t: "Emergency Rescue",
    again: 8,
    make() {
      const scene = any([
        "a child drowning in a lake",
        "a man trapped in a burning car",
        "a woman who fell onto the subway tracks",
        "a kid stuck on thin ice",
      ]);
      return {
        who: "Emergency",
        av: "1f6a8",
        iconSrc: LEV + "emergency-rescue.png",
        title: "Emergency Rescue",
        plain: true,
        desc: `You see ${scene}!<br><br>What will you do?`,
        choices: [
          [
            "Jump in and help",
            () =>
              chance(0.75)
                ? fx(
                    {
                      Happiness: 10,
                    },
                    `I rescued ${scene.replace(/^a /, "a ")}. People are calling me a hero!`,
                  )
                : fx(
                    {
                      Health: -rint(5, 15),
                      Happiness: -3,
                    },
                    `I tried to rescue ${scene}, but I got hurt in the process.`,
                  ),
          ],
          [
            "Call 911",
            () =>
              fx(
                {
                  Happiness: 2,
                },
                `I called 911 when I saw ${scene}. Help arrived in time.`,
              ),
          ],
          [
            "Ignore it",
            () =>
              fx(
                {
                  Happiness: -4,
                },
                `I ignored ${scene}. I can't stop thinking about it.`,
              ),
          ],
        ],
      };
    },
  },
  {
    min: 14,
    max: 90,
    kind: "Crime",
    t: "Witnessed Crime",
    again: 8,
    make() {
      const scene = any([
        "mugging an old woman",
        "breaking into a car",
        "shoplifting from a store",
        "spray painting a wall",
      ]);
      return {
        who: "Witness",
        av: "1f694",
        iconSrc: LEV + "witnessed-crime.png",
        title: "Witnessed Crime",
        plain: true,
        desc: `You see someone ${scene}.<br><br>What will you do?`,
        choices: [
          [
            "Report it",
            () =>
              fx(
                {
                  Happiness: 2,
                },
                `I reported someone I saw ${scene} to the police.`,
              ),
          ],
          [
            "Intervene",
            () =>
              chance(0.6)
                ? fx(
                    {
                      Happiness: 6,
                    },
                    `I stopped someone from ${scene}!`,
                  )
                : fx(
                    {
                      Health: -rint(5, 12),
                      Happiness: -3,
                    },
                    `I tried to stop someone from ${scene} and got hurt.`,
                  ),
          ],
          ["Avoid it", () => `I saw someone ${scene} and walked away.`],
        ],
      };
    },
  },
  {
    min: 3,
    max: 90,
    kind: "Family",
    src: "family",
    t: "Quality Time",
    w: 3,
    again: 3,
    ok: () => qtPool().length > 0,
    make() {
      const pal = any(qtPool());
      const role = famRole(pal).replace(/-/g, " ");
      const pr = prOf(pal.g || pal.gender || (pal.role === "Father" ? "m" : "f"));
      const [verb, phrase] = any(state.age < 18 ? QT_KID : QT_ADULT);
      return {
        ...famHead(pal),
        kindText: capWords(role),
        iconSrc: "emoji/1f570-fe0f.png",
        title: "Quality Time",
        desc: `Your ${role}, ${pal.first}, wants to ${verb}.<br><br>Will you go with ${pr.him}?`,
        choices: [
          [
            "Of course I will",
            () => {
              const base = rint(10, 100);
              const score = Math.max(10, Math.min(100, base + rint(-30, 30)));
              pal.rel = clamp(pal.rel + Math.round((base + score) / 25));
              pal.seenAt = state.age;
              fx(
                {
                  Happiness: Math.round(base / 20),
                },
                "",
              );
              return {
                msg: `My ${role}, ${pal.first}, and I ${phrase}.`,
                title: base >= 35 ? any(["Bonding", "Quality time", "Family fun"]) : "Awkward",
                bars: joyBars(base, score, pr),
                text: `You and your ${role}, ${pal.first}, ${phrase}.`,
              };
            },
          ],
          [
            "I'm too busy right now",
            () => {
              pal.rel = clamp(pal.rel - rint(3, 7));
              return `I told my ${role}, ${pal.first}, I was too busy to spend time with ${pr.him}.`;
            },
          ],
          [
            `Argue with ${pr.him}`,
            () => {
              pal.rel = clamp(pal.rel - rint(6, 12));
              return fx(
                {
                  Happiness: -2,
                },
                `My ${role}, ${pal.first}, wanted to spend time with me, and we ended up arguing.`,
              );
            },
          ],
        ],
      };
    },
  },
  {
    min: 18,
    max: 90,
    kind: "Family",
    src: "adult",
    t: "Spat",
    w: 3,
    again: 3,
    ok: () => famPool().length > 0,
    make() {
      const pal = any(famPool());
      const role = famRole(pal);
      const male = pal.g === "m" || pal.gender === "m" || pal.role === "Father" ? "him" : "her";
      const topic = any([
        "money",
        "politics",
        "the holidays",
        "your love life",
        "your career choices",
        "an old family grudge",
        "how you live your life",
      ]);
      return {
        ...famHead(pal),
        angry: true,
        iconSrc: LEV + "spat.png",
        title: "Spat",
        desc: `You and your ${role}, ${pal.first}, are having a disagreement about ${topic}.<br><br>What will you do?`,
        choices: [
          [
            "Apologize",
            () => {
              pal.rel = clamp(pal.rel + rint(3, 8));
              return `I apologized to my ${role}, ${pal.first}, after we disagreed about ${topic}.`;
            },
          ],
          [
            "Disagree",
            () => {
              pal.rel = clamp(pal.rel - rint(3, 8));
              return `My ${role}, ${pal.first}, and I agreed to disagree about ${topic}.`;
            },
          ],
          [
            `Insult ${male}`,
            () => {
              pal.rel = clamp(pal.rel - rint(10, 18));
              return fx(
                {
                  Happiness: -2,
                },
                `I insulted my ${role}, ${pal.first}, during an argument about ${topic}.`,
              );
            },
          ],
          [
            `Fight ${male}`,
            () => {
              pal.rel = clamp(pal.rel - rint(15, 25));
              if (chance(0.5)) {
                return fx(
                  {
                    Happiness: 1,
                  },
                  `I got into a fistfight with my ${role}, ${pal.first}, and won.`,
                );
              } else {
                return runFx(
                  {
                    he: -rint(4, 10),
                    hit: 1,
                  },
                  `My ${role}, ${pal.first}, beat me up during a family fight.`,
                );
              }
            },
          ],
        ],
      };
    },
  },
  {
    min: 21,
    max: 90,
    kind: "Child",
    src: "adult",
    t: "Child Behavior",
    w: 3,
    again: 3,
    ok: () => myKids().length > 0,
    make() {
      const kid = any(myKids());
      const role = relLabel(kid);
      const age = relAge(kid);
      const him = kid.g === "m" ? "him" : "her";
      const he = kid.g === "m" ? "he" : "she";
      const trait = any(
        age < 6
          ? [
              "threw a tantrum in the grocery store",
              "drew on the walls with crayons",
              "bit another kid at daycare",
              "flushed your keys down the toilet",
            ]
          : age < 13
            ? [
                "got sent to the principal's office",
                "lied about finishing homework",
                "broke a neighbor's window",
                "stole candy from the store",
              ]
            : [
                "snuck out of the house at night",
                "got caught skipping school",
                "came home drunk",
                "crashed your car",
                "got caught vaping",
              ],
      );
      return {
        who: `${kid.first} ${kid.last}`,
        av: "1f61f",
        person: {
          look: kid.look,
          g: kid.g,
          age: age,
        },
        angry: true,
        iconSrc: LEV + "child-behavior.png",
        title: "Child Behavior",
        desc: `Your ${role}, ${kid.first}, ${trait}.<br><br>What will you do?`,
        choices: [
          [
            "Ignore it",
            () => {
              kid.rel = clamp(kid.rel + 1);
              kid.brat = (kid.brat || 0) + 1;
              return `My ${role}, ${kid.first}, ${trait}. I ignored it.`;
            },
          ],
          [
            `Discipline ${him}`,
            () => {
              kid.rel = clamp(kid.rel - rint(2, 6));
              kid.brat = Math.max(0, (kid.brat || 0) - 1);
              return `I disciplined my ${role}, ${kid.first}, after ${he} ${trait}.`;
            },
          ],
          [
            "Discuss it",
            () => {
              if (chance(0.6)) {
                kid.rel = clamp(kid.rel + rint(3, 7));
                kid.brat = 0;
                return `I had a talk with my ${role}, ${kid.first}, after ${he} ${trait}. ${he === "he" ? "He" : "She"} promised to do better.`;
              }
              return `I tried to talk to my ${role}, ${kid.first}, after ${he} ${trait}, but ${he} didn't listen.`;
            },
          ],
          [
            `Yell at ${him}`,
            () => {
              kid.rel = clamp(kid.rel - rint(8, 14));
              return fx(
                {
                  Happiness: -1,
                },
                `I yelled at my ${role}, ${kid.first}, after ${he} ${trait}.`,
              );
            },
          ],
        ],
      };
    },
  },
  {
    min: 18,
    max: 70,
    kind: "Love",
    src: "adult",
    t: "Proposal",
    w: 3,
    again: 3,
    ok: () => {
      const lover = mainLover();
      return (
        !!lover &&
        state.spouse !== lover &&
        !lover.bride &&
        !lover.married &&
        lover.rel >= 55 &&
        loverAge(lover) >= 18 &&
        state.age - (lover.since ?? state.age - 2) >= 1
      );
    },
    make() {
      const lover = mainLover();
      const title = loverTitle(lover).toLowerCase();
      const him = lover.g === "m" ? "him" : "her";
      const he = lover.g === "m" ? "he" : "she";
      lover.since ??= state.age;
      return {
        who: `${lover.first} ${lover.last}`,
        av: "1f48d",
        person: {
          look: lover.look,
          g: lover.g,
          age: loverAge(lover),
        },
        iconSrc: LEV + "proposal.png",
        title: "Proposal",
        desc: `Your ${title}, ${lover.first}, got down on one knee and asked you to marry ${him}!<br><br>What will you do?`,
        choices: [
          [
            "Accept",
            () => {
              lover.bride = true;
              lover.rel = clamp(lover.rel + rint(8, 15));
              return fx(
                {
                  Happiness: +rint(8, 14),
                },
                `My ${title}, ${lover.first}, proposed to me, and I said yes! We're engaged.`,
              );
            },
          ],
          [
            "Reject",
            () => {
              lover.rel = clamp(lover.rel - rint(20, 35));
              if (lover.rel < 25 || chance(0.35)) {
                toEx(lover);
                return fx(
                  {
                    Happiness: -rint(5, 10),
                  },
                  `I turned down ${lover.first}'s marriage proposal, and ${he} broke up with me.`,
                );
              } else {
                return fx(
                  {
                    Happiness: -2,
                  },
                  `I turned down my ${title}, ${lover.first}'s marriage proposal.`,
                );
              }
            },
          ],
        ],
      };
    },
  },
  {
    min: 18,
    max: 50,
    kind: "Love",
    src: "adult",
    t: "Pregnancy",
    w: 3,
    again: 4,
    ok: () => {
      const lover = mainLover() || (state.spouse && !state.spouse.dead ? state.spouse : null);
      if (
        !lover ||
        lover.g === BIO() ||
        (!lover.intimate && !lover.bride && state.spouse !== lover) ||
        (window.LOVE && LOVE.onBC(lover))
      ) {
        return false;
      }
      const age = BIO() === "f" ? state.age : loverAge(lover);
      return age >= 18 && age <= 44 && !(state.babies || []).length;
    },
    make() {
      const lover = mainLover() || state.spouse;
      const role =
        state.spouse === lover ? (lover.g === "f" ? "wife" : "husband") : loverTitle(lover).toLowerCase();
      const female = BIO() === "f";
      const save = (keep) =>
        (state.babies ||= []).push({
          due: state.age + 1,
          keep: keep,
          adopt: !keep,
          role: role,
          other: {
            first: lover.first,
            last: lover.last,
            g: lover.g,
            look: lover.look,
          },
        });
      return {
        who: `${lover.first} ${lover.last}`,
        av: "1f930",
        person: {
          look: lover.look,
          g: lover.g,
          age: loverAge(lover),
        },
        iconSrc: LEV + "pregnancy.png",
        title: "Pregnancy",
        desc: female
          ? `You found out you're pregnant with your ${role}, ${lover.first}'s baby!<br><br>What will you do?`
          : `Your ${role}, ${lover.first}, just told you ${lover.g === "f" ? "she" : "he"}'s pregnant!<br><br>What will you do?`,
        choices: [
          [
            "Keep the baby",
            () => {
              save(true);
              lover.rel = clamp(lover.rel + rint(4, 10));
              return fx(
                {
                  Happiness: +rint(5, 10),
                },
                female
                  ? `I found out I'm pregnant with ${lover.first}'s baby. We're keeping it!`
                  : `My ${role}, ${lover.first}, is pregnant with my baby. We're keeping it!`,
              );
            },
          ],
          [
            "Put it up for adoption",
            () => {
              save(false);
              lover.rel = clamp(lover.rel - rint(3, 10));
              if (female) {
                return `I found out I'm pregnant, and ${lover.first} and I decided to put the baby up for adoption.`;
              } else {
                return `My ${role}, ${lover.first}, is pregnant, and we decided to put the baby up for adoption.`;
              }
            },
          ],
        ],
      };
    },
  },
);
// =================================================================================================
// 14. HELPERS AND SQUABBLE EVENTS
// =================================================================================================
const capWords = (text) =>
  text.replace(/(^|\s)([a-z])/g, (whole, lead, letter) => lead + letter.toUpperCase());
const prOf = (g) =>
  g === "m"
    ? {
        he: "he",
        him: "him",
        his: "his",
        He: "He",
        His: "His",
      }
    : {
        he: "she",
        him: "her",
        his: "her",
        He: "She",
        His: "Her",
      };
const joyBars = (value, title, pr, mine) => [
  [mine ? "Your enjoyment" : "Your Enjoyment", value],
  [`${pr.His} ${mine ? "enjoyment" : "Enjoyment"}`, title],
];
const isVirgin = () =>
  !state.notVirgin &&
  !(state.lovers || []).some((lover) => lover.intimate) &&
  !(state.exes || []).some((lover) => lover.intimate);
const sibsAll = () =>
  state.family.filter(
    (sib) => ["sibling", "halfsibling", "stepsibling"].includes(sib.kind) && !sib.dead && relAge(sib) >= 2,
  );
const qtPool = () =>
  state.age < 18 ? [...aliveParents(), ...sibsAll().filter((rel) => relAge(rel) >= 10)] : famPool();
const QT_KID = [
  ["take you to attend a goat yoga class", "attended a goat yoga class"],
  ["take you to the zoo", "went to the zoo"],
  ["take you out for ice cream", "went out for ice cream"],
  ["take you mini golfing", "went mini golfing"],
  ["take you to the aquarium", "went to the aquarium"],
  ["take you to a magic show", "went to a magic show"],
  ["take you to a monster truck rally", "went to a monster truck rally"],
  ["take you to the science museum", "went to the science museum"],
  ["take you to a water park", "went to a water park"],
  ["take you to a pottery class", "took a pottery class"],
  ["take you fishing", "went fishing"],
  ["take you to a petting zoo", "went to a petting zoo"],
  ["take you roller skating", "went roller skating"],
];
const QT_ADULT = [
  ["go out for lunch", "went out for lunch"],
  ["watch a movie together", "watched a movie together"],
  ["go for a walk in the park", "went for a walk in the park"],
  ["come over for dinner", "had dinner together"],
  ["go shopping together", "went shopping together"],
  ["play some board games", "played board games"],
  ["take a cooking class together", "took a cooking class"],
  ["go to a baseball game", "went to a baseball game"],
  ["go to a wine tasting", "went to a wine tasting"],
  ["attend a goat yoga class", "attended a goat yoga class"],
];
const SLEEP_DID = [
  "got busy baking",
  "built a giant pillow fort",
  "stayed up all night watching scary movies",
  "played video games until sunrise",
  "told ghost stories by flashlight",
  "made prank calls",
];
const SLEEP_DARES = [
  "You played truth or dare with {him} and had to eat a spoonful of mustard on a dare.",
  "You played truth or dare with {him} and had to lick the bottom of a shoe.",
  "You had a pillow fight and knocked over a lamp.",
  "You played truth or dare with {him} and had to call your crush.",
  "",
  "",
];
const SQ_KID = [
  "{him} not sharing {his} candy with you",
  "who gets to sit in the front seat",
  "whose turn it is on the swing",
  "{him} breaking your favorite toy",
  "who gets the last cookie",
  "{him} hogging the TV remote",
];
const SQ_TEEN = [
  "whether or not {he} has been snooping in your room",
  "{him} borrowing your clothes without asking",
  "who has to do the dishes tonight",
  "{him} reading your diary",
  "who gets the bathroom first in the morning",
  "{him} eating your leftovers",
];
const SQ_MOVES = [
  ["Bite", "bit"],
  ["Punch", "punched"],
  ["Kick", "kicked"],
  ["Slap", "slapped"],
  ["Scratch", "scratched"],
  ["Pinch", "pinched"],
  ["Headbutt", "headbutted"],
  ["Shove", "shoved"],
];
const SQ_TARGETS = [
  "mouth",
  "nose",
  "face",
  "arm",
  "leg",
  "ear",
  "stomach",
  "hand",
  "foot",
  "back",
  "shin",
  "toes",
];
function sqAttack(target, rel) {
  const pr = prOf(target.g);
  ev.classList.remove("death18");
  ev.innerHTML = `<div class="jcw"><div class="jm-tag" style="margin-top:12px">Conflict</div><h4><img src="kid/fist.png" alt=""><span>Attack</span></h4>\n      <div class="lead">How will you attack your ${rel}, ${target.first}?</div>\n      <label class="hr-lab">Pick your move:</label><div class="hr-sel"><select id="sqMove">${SQ_MOVES.map(([label], key) => `<option value="${key}">${label}</option>`).join("")}</select></div>\n      <label class="hr-lab">Pick your target:</label><div class="hr-sel"><select id="sqTarget">${SQ_TARGETS.map((sub) => `<option value="${sub}">${pr.His} ${sub}</option>`).join("")}</select></div>\n      <button class="jm-apply ev-btn" id="sqGo">Attack ${pr.him}</button></div>`;
  evWrap.classList.add("open");
  document.getElementById("sqGo").onclick = () => {
    const move = SQ_MOVES[+document.getElementById("sqMove").value][1];
    const aim = document.getElementById("sqTarget").value;
    const dmg = rint(10, 95);
    evWrap.classList.remove("open");
    target.rel = clamp(target.rel - rint(15, 30));
    say(`I ${move} my ${rel}, ${target.first}'s, ${aim}.`);
    const after = chance(0.35)
      ? () => {
          const drop = rint(3, 10);
          fx(
            {
              Health: -drop,
            },
            "",
          );
          say(`My ${rel}, ${target.first}, fought back.`);
          hurt();
          notice(
            "Payback",
            `Your ${rel}, ${target.first}, fought back and ${any(KID_HITS)} you!`,
            null,
            false,
            dmgBar(drop * 8),
          );
        }
      : null;
    notice(
      any(["Try me again", "Take that", "Not today"]),
      `You ${move} your ${rel}, ${target.first}'s, ${aim}!`,
      after,
      false,
      dmgBar(dmg),
    );
  };
}
EVENTS.push(
  {
    min: 16,
    max: 40,
    kind: "Love",
    t: "Virginity",
    again: 3,
    ok: () => {
      const lover = mainLover();
      return !!lover && state.spouse !== lover && !lover.intimate && isVirgin();
    },
    make() {
      const lover = mainLover();
      const title = loverTitle(lover).toLowerCase();
      const pr = prOf(lover.g);
      const mood = rint(15, 100);
      return {
        who: `${lover.first} ${lover.last}`,
        av: "1f496",
        person: {
          look: lover.look,
          g: lover.g,
          age: loverAge(lover),
        },
        kindText: "",
        iconSrc: "hang/cherries.png",
        title: "Virginity",
        desc: `Even though you're a virgin, your ${title}, ${lover.first}, wants to take your relationship to the next level.<br><br>How will you react?`,
        choices: [
          [
            `${pr.He} needs to wait until marriage`,
            () => {
              lover.rel = clamp(lover.rel + (mood >= 40 ? 2 : -rint(5, 12)));
              return {
                msg: `I told my ${title}, ${lover.first}, that I want to wait until marriage.`,
                title: "The wait will be worth it",
                bar: [`${pr.His} Understanding`, mood],
                text: `You told your ${title}, ${lover.first}, that it's important to wait until marriage to consummate your relationship.<br><br>${mood >= 40 ? `${pr.He} said ${pr.he} understands and respects your position.` : `${pr.He} said ${pr.he} isn't sure ${pr.he} can wait that long.`}`,
              };
            },
          ],
          [
            "Let's do it",
            () => {
              lover.intimate = true;
              state.notVirgin = true;
              lover.rel = clamp(lover.rel + rint(4, 10));
              fx(
                {
                  Happiness: +rint(4, 9),
                },
                "",
              );
              hookupSound();
              if (lover.g !== BIO() && chance(0.08)) {
                (state.babies ||= []).push({
                  due: state.age + 1,
                  keep: BIO() === "f" || chance(0.7),
                  other: {
                    first: lover.first,
                    last: lover.last,
                    g: lover.g,
                    look: lover.look,
                  },
                });
              }
              return {
                msg: `I lost my virginity to my ${title}, ${lover.first}.`,
                title: "Rite of passage",
                bars: joyBars(rint(20, 100), rint(20, 100), pr),
                text: `You lost your virginity to your ${title}, ${lover.first}.`,
              };
            },
          ],
          [
            "Hmmm, not yet",
            () => {
              lover.rel = clamp(lover.rel - (mood >= 50 ? 0 : rint(2, 6)));
              return {
                msg: `I told my ${title}, ${lover.first}, that I'm not ready yet.`,
                title: "Not ready",
                bar: [`${pr.His} Understanding`, mood],
                text: `You told your ${title}, ${lover.first}, that you're not ready yet.<br><br>${mood >= 50 ? `${pr.He} said ${pr.he}'ll wait until you are.` : `${pr.He} seemed disappointed.`}`,
              };
            },
          ],
          [
            `Break up with ${pr.him}`,
            () => {
              toEx(lover);
              fx(
                {
                  Happiness: -rint(3, 7),
                },
                "",
              );
              return {
                msg: `I broke up with my ${title}, ${lover.first}, after ${pr.he} wanted to take things to the next level.`,
                title: "Moving on",
                text: `You broke up with your ${title}, ${lover.first}.`,
              };
            },
          ],
        ],
      };
    },
  },
  {
    min: 3,
    max: 17,
    kind: "Sibling",
    t: "Squabble",
    w: 2,
    again: 2,
    ok: () => sibsAll().length > 0,
    make() {
      const sib = any(sibsAll());
      const rel = relLabel(sib).replace(/-/g, " ");
      const pr = prOf(sib.g);
      const fight = any(state.age < 11 ? SQ_KID : SQ_TEEN)
        .replace(/\{him\}/g, pr.him)
        .replace(/\{his\}/g, pr.his)
        .replace(/\{he\}/g, pr.he);
      const mom = aliveParents("Mother")[0] || aliveParents()[0];
      const role = mom && mom.role.toLowerCase();
      const momPr = mom && prOf(mom.gender);
      const options = [
        ...(mom
          ? [
              [
                `Complain to ${role}`,
                () => {
                  const punish = chance(0.45);
                  sib.rel = clamp(sib.rel - rint(4, 9));
                  if (!punish) {
                    fx(
                      {
                        Happiness: -2,
                      },
                      "",
                    );
                  }
                  return {
                    msg: `I complained to my ${role} about my ${rel}, ${sib.first}.`,
                    title: "Snitch",
                    text: `You complained about ${pr.him} to your ${role}.<br><br>${momPr.He} ${punish ? `grounded your ${rel} for a week.` : `reamed you for bickering with your ${rel}.`}`,
                  };
                },
              ],
            ]
          : []),
        [
          `Apologize to ${pr.him}`,
          () => {
            const peace = chance(0.7);
            sib.rel = clamp(sib.rel + (peace ? rint(5, 10) : 1));
            return {
              msg: `I apologized to my ${rel}, ${sib.first}, for bickering.`,
              title: peace ? "Peacemaker" : "Cold shoulder",
              text: `You apologized to your ${rel}, ${sib.first}.<br><br>${peace ? `${pr.He} accepted your apology.` : `${pr.He} refused to accept your apology.`}`,
            };
          },
        ],
        [
          `Insult ${pr.him}`,
          () => {
            const insult = pickR(INSULTS);
            sib.rel = clamp(sib.rel - rint(8, 15));
            return {
              msg: `I called my ${rel}, ${sib.first}, ${insult}.`,
              title: any(["Burn", "Zing", "Oof"]),
              text: `You called your ${rel}, ${sib.first}, ${insult}.`,
            };
          },
        ],
        [
          `Attack ${pr.him}`,
          () => {
            setTimeout(() => sqAttack(sib, rel), 80);
            return `My ${rel}, ${sib.first}, and I got into a squabble.`;
          },
        ],
      ];
      return {
        who: `${sib.first} ${sib.last}`,
        av: "1f620",
        person: {
          look: sib.look,
          g: sib.g,
          age: relAge(sib),
        },
        kindText: capWords(rel),
        iconSrc: "emoji/1f5e3-fe0f.png",
        title: "Squabble",
        desc: `You and your ${rel}, ${sib.first}, are ${any(["bickering", "feuding", "arguing"])} about ${fight}.<br><br>What will you do?`,
        choices: options.sort(() => Math.random() - 0.5),
      };
    },
  },
  {
    min: 2,
    max: 7,
    kind: "Childhood",
    t: "Canine Courtesy",
    again: 99,
    ok: () => aliveParents().length > 0,
    make() {
      const thing = any([
        "a dating coach",
        "a dentist",
        "a mail carrier",
        "a lawyer",
        "a plumber",
        "a magician",
        "a pastry chef",
        "a firefighter",
        "a yoga instructor",
        "a tax accountant",
      ]);
      const mom = aliveParents("Mother")[0] || aliveParents()[0];
      const role = mom.role.toLowerCase();
      return {
        plain: true,
        iconSrc: "hang/newspaper.png",
        title: "Canine Courtesy",
        desc: `You're being taken on a walk when you encounter ${thing} walking his dog. You want to pet it, but he says the dog won't like that.<br><br>What will you do?`,
        choices: [
          [
            "Pet the dog anyway",
            () => {
              if (chance(0.45)) {
                const amt = rint(3, 8);
                fx(
                  {
                    Health: -amt,
                    Happiness: -3,
                  },
                  "",
                );
                hurt();
                return {
                  msg: `I tried to pet ${thing}'s dog anyway, and it bit me!`,
                  title: "Ouch!",
                  text: "You tried to pet the dog anyway, and it bit you!",
                  bar: ["Damage", amt * 9, "#b3261e"],
                };
              }
              fx(
                {
                  Happiness: 3,
                },
                "",
              );
              return {
                msg: `I pet ${thing}'s dog anyway. It licked my face!`,
                title: "Good doggy",
                text: "You pet the dog anyway, and it licked your face!<br><br>Its owner was not amused.",
              };
            },
          ],
          [
            "Scream at him",
            () => {
              mom.rel = clamp(mom.rel - 3);
              return {
                msg: `I screamed at ${thing} for not letting me pet his dog.`,
                title: "Tantrum",
                text: `You screamed at ${thing} for not letting you pet his dog.<br><br>Your ${role} was mortified.`,
              };
            },
          ],
          [
            "Wave to the dog",
            () => {
              fx(
                {
                  Happiness: 2,
                },
                "",
              );
              return {
                msg: `I waved to ${thing}'s dog.`,
                title: "Hi, doggy!",
                text: "You waved to the dog, and it wagged its tail at you.",
              };
            },
          ],
          [
            "Shrink back",
            () => ({
              msg: `I shrank back from ${thing}'s dog.`,
              title: "Scaredy-cat",
              text: `You shrank back and hid behind your ${role}.`,
            }),
          ],
        ],
      };
    },
  },
  {
    min: 3,
    max: 90,
    kind: "Pet",
    t: "Behavior",
    w: 2,
    again: 2,
    ok: () => (state.pets || []).some((pet) => (pet.status ?? "home") === "home"),
    make() {
      const pet = any(state.pets.filter((p) => (p.status ?? "home") === "home"));
      const pr = prOf(pet.g === "f" ? "f" : "m");
      const sex = pet.g === "f" ? "girl" : "boy";
      const type = /mongrel|mixed|mutt/i.test(pet.breed || "")
        ? "mutt"
        : (pet.species || "pet").toLowerCase();
      if (window.PET_SOUND) {
        PET_SOUND(pet);
      }
      const [trained, verb, lesson] = any([
        [
          "While you are relaxing on the couch",
          "is trying to climb on you to get your attention",
          "climb on you",
        ],
        ["While you are eating dinner", "is begging for scraps at the table", "beg at the table"],
        ["When you get home", "has chewed up one of your shoes", "chew your shoes"],
        ["In the middle of the night", "keeps waking you up for attention", "wake you up at night"],
        ["While you are watching TV", "knocked a glass off the coffee table", "knock things over"],
        ["When you have guests over", "keeps jumping all over them", "jump on your guests"],
      ]);
      const temptation = any([
        "a couple of large meaty breasts",
        "a juicy bone",
        "a handful of treats",
        "a squeaky toy",
        "a long belly rub",
        "a piece of cheese",
      ]);
      const addRel = (delta) => {
        pet.rel = clamp((pet.rel ?? 50) + delta);
      };
      return {
        who: pet.name,
        avSrc: petSprite(pet),
        kindText: "Pet",
        iconSrc: "hang/grimace.png",
        title: "Behavior",
        desc: `${trained}, your ${type}, ${pet.name}, ${verb}.<br><br>What will you do?`,
        choices: [
          [
            `Train ${pr.him} not to do that`,
            () => {
              const works = chance(0.55);
              addRel(works ? rint(2, 6) : -1);
              return {
                msg: `I ${works ? "trained" : "tried to train"} my ${type}, ${pet.name}, not to ${lesson}.`,
                title: works ? `Good ${sex}` : "Stubborn",
                bar: [`${pr.His} Obedience`, works ? rint(60, 100) : rint(5, 40)],
                text: works
                  ? `You trained your ${type}, ${pet.name}, not to ${lesson}.`
                  : `You tried to train your ${type}, ${pet.name}, not to ${lesson}, but ${pr.he} ignored you.`,
              };
            },
          ],
          [
            "Do nothing",
            () => ({
              msg: `My ${type}, ${pet.name}, ${verb}. I let it slide.`,
              title: "Whatever",
              text: `You let your ${type}, ${pet.name}, ${lesson}.`,
            }),
          ],
          [
            `Yell at ${pr.him}`,
            () => {
              addRel(-rint(5, 12));
              return {
                msg: `I yelled at my ${type}, ${pet.name}.`,
                title: `Bad ${sex}`,
                text: `You yelled at your ${type}, ${pet.name}.<br><br>${pr.He} slunk away and hid.`,
              };
            },
          ],
          [
            `Reward ${pr.him}`,
            () => {
              addRel(rint(5, 10));
              return {
                msg: `My ${type}, ${pet.name}, tried to ${lesson}, and I rewarded ${pr.him} with ${temptation}.`,
                title: `Isn't ${pr.he} cute?`,
                bar: [`${pr.His} Appreciation`, rint(70, 100)],
                text: `You rewarded your ${type}, ${pet.name}, with ${temptation}.`,
              };
            },
          ],
        ],
      };
    },
  },
  {
    min: 14,
    max: 15,
    kind: "Education",
    key: "once:extracurricular",
    ok: () => isHS() && !state.school.club,
    make: () => ({
      plain: true,
      iconSrc: "hang/soccer.png",
      title: "Extracurricular Activity",
      bars: [["Your Athleticism", athleticism()]],
      desc: "Now that you're in high school, you are thinking about participating in an extracurricular activity.<br><br>What will you do?",
      choices: [
        [
          "See what my school offers",
          () => {
            setTimeout(() => {
              screen.classList.add("open");
              openClubs();
            }, 60);
            return "I looked into the extracurricular activities at my school.";
          },
          {
            hi: true,
          },
        ],
        ["I'm not interested in that", () => "I decided I'm not interested in extracurricular activities."],
      ],
    }),
  },
  {
    min: 16,
    max: 90,
    kind: "Love",
    t: "Date Night",
    w: 2,
    again: 2,
    ok: () => !!mainLover() || (!!state.spouse && !state.spouse.dead),
    make() {
      const lover = mainLover() || state.spouse;
      const title =
        state.spouse === lover ? (lover.g === "f" ? "wife" : "husband") : loverTitle(lover).toLowerCase();
      const pr = prOf(lover.g);
      const [verb, phrase] = any([
        ["go out for a romantic dinner", "went out for a romantic dinner"],
        ["go dancing", "went dancing"],
        ["see a movie", "saw a movie together"],
        ["take a walk on the beach at sunset", "took a walk on the beach at sunset"],
        ["have a picnic in the park", "had a picnic in the park"],
        ["go ice skating", "went ice skating"],
        ["take a cooking class together", "took a cooking class together"],
        ["go stargazing", "went stargazing"],
        ["try a new restaurant", "tried a new restaurant"],
      ]);
      return {
        who: `${lover.first} ${lover.last}`,
        av: "1f496",
        person: {
          look: lover.look,
          g: lover.g,
          age: loverAge(lover),
        },
        kindText: capWords(title),
        iconSrc: "hang/date.png",
        title: "Date Night",
        desc: `Your ${title}, ${lover.first}, wants to ${verb}.<br><br>What will you do?`,
        choices: [
          [
            "Sounds romantic",
            () => {
              const base = rint(15, 100);
              const score = Math.max(10, Math.min(100, base + rint(-30, 30)));
              lover.rel = clamp(lover.rel + Math.round((base + score) / 20) - 2);
              fx(
                {
                  Happiness: Math.round(base / 15),
                },
                "",
              );
              return {
                msg: `My ${title}, ${lover.first}, and I ${phrase}.`,
                title: base >= 35 ? any(["Love is in the air", "Date night", "Swoon"]) : "Awkward",
                bars: joyBars(base, score, pr),
                text: `You and your ${title}, ${lover.first}, ${phrase}.`,
              };
            },
          ],
          [
            "Not tonight",
            () => {
              lover.rel = clamp(lover.rel - rint(3, 8));
              return `I told my ${title}, ${lover.first}, I wasn't in the mood to go out.`;
            },
          ],
        ],
      };
    },
  },
);
// =================================================================================================
// 15. HANGOUTS
// =================================================================================================
const HANGOUTS = [
  [
    "Movie Night",
    "hang/movie.png",
    [8, 90],
    "wants to see {x} at the movies with you",
    "went to see {x}",
    "Let's go!",
    "Not tonight",
    ["Two thumbs up", "Popcorn party"],
    [
      "{He} spilled popcorn all over you.",
      "You both cried at the ending.",
      "Someone behind you kicked your seat the whole time.",
    ],
    0,
    [
      "the new superhero movie",
      "a horror movie",
      "a romantic comedy",
      "an animated movie",
      "a sci-fi blockbuster",
    ],
  ],
  [
    "Mall Trip",
    "hang/mall.png",
    [10, 40],
    "wants to go shopping at the mall with you",
    "went shopping at the mall",
    "Sure!",
    "I'm broke",
    ["Shop till you drop", "Retail therapy"],
    ["You tried on ridiculous hats together.", "{He} talked you into buying sunglasses you will never wear."],
  ],
  [
    "Arcade",
    "hang/arcade.png",
    [7, 30],
    "wants to go to the arcade with you",
    "played games at the arcade",
    "Let's play!",
    "Maybe next time",
    ["High score", "Game on"],
    ["You won enough tickets for a rubber spider.", "{He} beat you at air hockey five times in a row."],
  ],
  [
    "Bowling",
    "hang/bowling.png",
    [8, 85],
    "wants to go bowling with you",
    "went bowling",
    "I'm in!",
    "No thanks",
    ["Strike!", "Right down the middle"],
    ["You bowled a 47.", "{He} rolled three strikes in a row.", "Your ball ended up in the next lane."],
  ],
  [
    "Karaoke Night",
    "emoji/1f3a4.png",
    [16, 70],
    "wants to go to a karaoke bar with you",
    "sang karaoke",
    "Hand me the mic!",
    "I can't sing",
    ["Encore!", "Rock star"],
    ["You belted out a power ballad.", "{He} sang a duet with a total stranger."],
  ],
  [
    "Beach Day",
    "hang/beach.png",
    [6, 80],
    "wants to spend the day at the beach with you",
    "spent the day at the beach",
    "Sounds fun!",
    "Too much sun",
    ["Sun and sand", "Life is a beach"],
    ["You built a huge sandcastle.", "You got a terrible sunburn.", "A seagull stole your sandwich."],
  ],
  [
    "Road Trip",
    "hang/roadtrip.png",
    [17, 60],
    "wants to go on a road trip to {x} with you",
    "went on a road trip to {x}",
    "Road trip!",
    "I can't get away",
    ["On the road again", "Miles of smiles"],
    ["The car broke down halfway there.", "You sang along to the radio the whole way."],
    0,
    ["the Grand Canyon", "Las Vegas", "the coast", "the mountains", "a national park"],
  ],
  [
    "Camping Trip",
    "hang/camping.png",
    [8, 70],
    "wants to go camping with you",
    "went camping",
    "I'll pack the tent",
    "I hate bugs",
    ["Happy camper", "S'more fun"],
    ["A raccoon got into your food.", "You told ghost stories around the campfire."],
  ],
  [
    "Theme Park",
    "emoji/1f3a2.png",
    [8, 60],
    "has passes to {x} and invites you along",
    "went to {x}",
    "Let's ride!",
    "Rides make me sick",
    ["What a rush", "Again! Again!"],
    ["You threw up after the roller coaster.", "You waited two hours for one ride."],
    0,
    ["a theme park", "a water park", "the county fair"],
  ],
  [
    "Game Night",
    "emoji/1f3ae.png",
    [7, 50],
    "wants you to come over and play {x}",
    "played {x} together",
    "I'll be right over",
    "I'm busy",
    ["Game over", "Player two"],
    ["You stayed up way too late.", "{He} accused you of cheating."],
    0,
    ["video games", "board games", "card games", "a new video game"],
  ],
  [
    "Hike",
    "hang/hiking.png",
    [12, 75],
    "wants to go on a hike with you",
    "went on a hike",
    "Let's go!",
    "I'd rather not",
    ["Summit reached", "Breath of fresh air"],
    ["You saw a deer on the trail.", "You both got lost for an hour."],
    2,
  ],
  [
    "Big Game",
    "hang/stadium.png",
    [10, 85],
    "has tickets to a {x} game and wants you to come",
    "went to a {x} game",
    "Go team!",
    "I don't like sports",
    ["Home team wins", "What a game"],
    ["You caught a foul ball!", "You ended up on the kiss cam."],
    0,
    ["baseball", "basketball", "football", "hockey", "soccer"],
  ],
  [
    "Coffee Catch-Up",
    "hang/coffee.png",
    [16, 95],
    "wants to grab coffee and catch up",
    "grabbed coffee and caught up",
    "Sounds good",
    "I don't have time",
    ["Spill the tea", "Good chat"],
    ["You talked for three hours.", "{He} told you some juicy gossip."],
  ],
  [
    "Laser Tag",
    "hang/lasertag.png",
    [7, 30],
    "wants to play laser tag with you",
    "played laser tag",
    "Pew pew!",
    "No thanks",
    ["Target acquired", "Direct hit"],
    ["You came in first place.", "A ten-year-old destroyed you both."],
  ],
  [
    "Fishing Trip",
    "hang/fishing.png",
    [6, 90],
    "wants to go fishing with you",
    "went fishing",
    "Grab the poles",
    "Too boring",
    ["Big catch", "Reel good time"],
    ["You caught a huge bass.", "You caught nothing but an old boot."],
  ],
  [
    "Pizza Party",
    "hang/pizza.png",
    [6, 40],
    "is throwing a pizza party and invites you",
    "went to a pizza party",
    "I'm there!",
    "Pass",
    ["Slice of life", "Extra cheese"],
    ["You ate eight slices.", "Someone ordered pineapple pizza and started a debate."],
  ],
  [
    "Zoo Trip",
    "hang/zoo.png",
    [5, 80],
    "wants to go to the zoo with you",
    "went to the zoo",
    "Wild!",
    "Not today",
    ["Animal kingdom", "Wild time"],
    ["A monkey threw something at you.", "You watched the penguins for an hour."],
  ],
  [
    "Golf Outing",
    "hang/golf.png",
    [25, 90],
    "wants to play a round of golf with you",
    "played a round of golf",
    "Fore!",
    "Not my sport",
    ["Hole in one", "On the green"],
    ["You lost six balls in the pond.", "{He} hit a hole in one!"],
  ],
  [
    "Surf Lesson",
    "hang/surf.png",
    [14, 50],
    "wants to take a surfing lesson with you",
    "took a surfing lesson",
    "Cowabunga!",
    "I can barely swim",
    ["Hang ten", "Totally tubular"],
    ["You stood up on your first try!", "You swallowed half the ocean."],
    2,
  ],
];
HANGOUTS.forEach(([title, img, [min, max], lead, extra, yes, no, scores, pool, stats = 0, tags]) =>
  EVENTS.push({
    min: min,
    max: max,
    kind: "Friend",
    src: "hangout",
    t: title,
    again: 3,
    ok: () => frLive(25).length > 0,
    make() {
      const pal = any(frLive(25));
      const pr = prOf(pal.g);
      const tagWord = tags ? any(tags) : "";
      const label = pal.best ? "best friend" : "friend";
      const fill = (text) =>
        text
          .replace(/\{x\}/g, tagWord)
          .replace(/\{He\}/g, pr.He)
          .replace(/\{he\}/g, pr.he)
          .replace(/\{him\}/g, pr.him)
          .replace(/\{his\}/g, pr.his);
      return {
        ...frCard(pal),
        table: null,
        bars: null,
        iconSrc: img,
        title: title,
        desc: `Your ${label}, ${pal.first}, ${fill(lead)}.<br><br>What will you do?`,
        choices: [
          [
            yes,
            () => {
              const value = rint(5, 100);
              const step = Math.max(5, Math.min(100, value + rint(-35, 35)));
              frRel(pal, Math.round((value + step) / 20) - 2);
              fx(
                {
                  Happiness: Math.round((value - 30) / 10),
                  ...(stats
                    ? {
                        Health: stats,
                      }
                    : {}),
                },
                "",
              );
              const line = chance(0.7) ? `<br><br>${fill(any(pool))}` : "";
              return {
                msg: `My ${label}, ${pal.first}, and I ${fill(extra)}.`,
                title: any(value >= 35 ? scores : ["Meh", "Could have been better", "Not my thing"]),
                bars: joyBars(value, step, pr),
                text: `You and your ${label}, ${pal.first}, ${fill(extra)}.${line}`,
              };
            },
          ],
          [
            no,
            () => {
              frRel(pal, -rint(2, 5));
              return `I turned down my ${label}, ${pal.first}'s, ${title.toLowerCase()} invitation.`;
            },
          ],
        ],
      };
    },
  }),
);
// =================================================================================================
// 16. OLD-ERA EVENT DATA
// =================================================================================================
// Old-era event rows: [min, max, title, img, kind, build, choices].
const OLD_EV_DATA = [
  [
    2,
    4,
    "Rag Doll",
    "1f9f8",
    "Your Mother",
    "Your mother stitched you a rag doll from old flour sacks and buttons.",
    [
      [
        "Hug it tight",
        {
          Happiness: 8,
        },
        "I hugged my new rag doll all day.",
      ],
      [
        "Chew on its button eye",
        {
          Happiness: 3,
          Health: -3,
        },
        "I chewed off the doll's button eye.",
        0.5,
        {
          Happiness: 4,
        },
        "I gnawed on the doll but the button held fast.",
      ],
    ],
  ],
  [
    2,
    4,
    "Muddy Puddle",
    "1f438",
    "The Weather",
    "A spring rain left a fine big mud puddle right by the porch steps.",
    [
      [
        "Stomp in it",
        {
          Happiness: 10,
          Looks: -3,
        },
        "I stomped in the puddle until Mother hollered.",
        0.6,
        {
          Happiness: 4,
          Health: -4,
        },
        "I splashed in the puddle and caught a chill.",
      ],
      ["Stay on the porch", {}, "I watched the puddle from the porch."],
    ],
  ],
  [
    2,
    5,
    "The Rooster",
    "1f414",
    "The Barnyard",
    "The big red rooster is strutting toward you with his feathers puffed up.",
    [
      [
        "Chase him",
        {
          Happiness: 6,
        },
        "I chased the rooster around the yard.",
        0.6,
        {
          Health: -4,
          Happiness: -5,
        },
        "The rooster chased me back and pecked my leg.",
      ],
      [
        "Run to Mother",
        {
          Happiness: -2,
        },
        "I ran crying to Mother's apron.",
      ],
      [
        "Offer him corn",
        {
          Happiness: 4,
        },
        "I tossed the rooster some corn and he forgot me.",
      ],
    ],
  ],
  [
    2,
    5,
    "New Puppy",
    "1f415",
    "The Barn",
    "The farm dog had puppies in the barn and one keeps licking your face.",
    [
      [
        "Name the puppy",
        {
          Happiness: 10,
        },
        "I named the puppy and followed it everywhere.",
      ],
      [
        "Pull its tail",
        {
          Happiness: -3,
          Health: -2,
        },
        "I pulled the puppy's tail and got nipped.",
      ],
    ],
  ],
  [
    3,
    5,
    "Little Cousin",
    "1f476",
    "child",
    "Your baby cousin {n} is visiting and keeps grabbing your toys.",
    [
      [
        "Share with {him}",
        {
          Happiness: 3,
          friend: 1,
        },
        "I let little {n} play with my wooden blocks.",
      ],
      [
        "Snatch them back",
        {
          Happiness: 2,
          Respect: -2,
        },
        "I snatched my blocks back from {n}.",
      ],
    ],
  ],
  [
    3,
    5,
    "Thunderstorm",
    "1f47b",
    "The Weather",
    "A loud thunderstorm is shaking the windows of the farmhouse tonight.",
    [
      [
        "Hide under the quilt",
        {
          Happiness: -2,
        },
        "I hid under the quilt until the thunder passed.",
      ],
      [
        "Climb into Mother's bed",
        {
          Happiness: 4,
        },
        "I crawled into Mother's bed and felt safe.",
      ],
      [
        "Watch the lightning",
        {
          Happiness: 3,
          Smarts: 2,
        },
        "I watched the lightning flash over the fields.",
      ],
    ],
  ],
  [
    4,
    6,
    "Loose Tooth",
    "1f9b7",
    "Your Father",
    "Your front tooth is wobbly, and Father wants to tie a string to it and the door.",
    [
      [
        "Let him yank it",
        {
          Health: -2,
          Happiness: 3,
        },
        "Father yanked my tooth out with a string and a slammed door.",
      ],
      [
        "Wiggle it yourself",
        {
          Happiness: 1,
        },
        "I wiggled my tooth loose on my own.",
      ],
    ],
  ],
  [
    4,
    7,
    "Barn Kittens",
    "1f408",
    "The Hayloft",
    "You found a litter of kittens hidden up in the hayloft.",
    [
      [
        "Play with them",
        {
          Happiness: 8,
        },
        "I spent the afternoon playing with kittens in the hay.",
      ],
      [
        "Bring one inside",
        {
          Happiness: 5,
        },
        "I snuck a kitten into the house.",
        0.4,
        {
          Happiness: -4,
        },
        "I snuck a kitten inside and Mother sent it right back out.",
      ],
    ],
  ],
  [
    5,
    7,
    "First School Day",
    "1f3eb",
    "The Schoolmistress",
    "Today is your first day at the one-room schoolhouse, and the schoolmistress is pointing to the front bench.",
    [
      [
        "Sit up straight",
        {
          Smarts: 3,
          Respect: 2,
        },
        "I sat on the front bench and minded my manners.",
      ],
      [
        "Cry for Mother",
        {
          Happiness: -5,
        },
        "I cried for Mother on my first day of school.",
      ],
      [
        "Wave at the big kids",
        {
          Happiness: 3,
        },
        "I waved at the big kids in the back row.",
      ],
    ],
  ],
  [
    5,
    8,
    "Gathering Eggs",
    "1f95a",
    "Your Mother",
    "Mother handed you a basket and sent you to gather eggs from the henhouse.",
    [
      [
        "Gather them gently",
        {
          Respect: 2,
        },
        "I gathered every egg without cracking one.",
        0.7,
        {
          Happiness: -3,
        },
        "I tripped and broke half the eggs.",
      ],
      [
        "Juggle a few",
        {
          Happiness: 4,
          Respect: -2,
        },
        "I tried juggling eggs and made a sticky mess.",
      ],
    ],
  ],
  [
    5,
    9,
    "Hoop Rolling",
    "1f3c3",
    "peer",
    "{n} is racing an iron hoop down the lane with a stick and dares you to keep up.",
    [
      [
        "Race {him}",
        {
          Happiness: 7,
          Health: 2,
          friend: 1,
        },
        "I raced {n} down the lane rolling hoops.",
      ],
      ["Just watch", {}, "I watched {n} roll {his} hoop by."],
    ],
  ],
  [
    6,
    9,
    "Marbles Match",
    "1f3b2",
    "peer",
    "{n} wants to play marbles for keeps in the schoolyard dirt.",
    [
      [
        "Play for keeps",
        {
          Happiness: 6,
        },
        "I won a fine glass marble from {n}.",
        0.5,
        {
          Happiness: -5,
        },
        "I lost my best marble to {n}.",
      ],
      [
        "Play for fun",
        {
          Happiness: 4,
          friend: 1,
        },
        "I shot marbles with {n} just for fun.",
      ],
    ],
  ],
  [
    6,
    10,
    "Slate Mishap",
    "1f4dd",
    "The Schoolmaster",
    "You dropped your writing slate and it cracked right down the middle.",
    [
      [
        "Tell the schoolmaster",
        {
          Respect: 2,
          Happiness: -2,
        },
        "I owned up to cracking my slate.",
      ],
      [
        "Hide it in your desk",
        {
          Happiness: -1,
        },
        "I hid my cracked slate in my desk.",
        0.5,
        {
          Respect: -3,
        },
        "The schoolmaster found my cracked slate and scolded me.",
      ],
    ],
  ],
  [
    6,
    10,
    "Penny Candy",
    "1f36c",
    "The General Store",
    "You have a penny burning a hole in your pocket at the general store candy jar.",
    [
      [
        "Buy horehound drops",
        {
          Happiness: 5,
          money: -1,
        },
        "I bought horehound drops with my penny.",
      ],
      [
        "Buy a licorice whip",
        {
          Happiness: 6,
          money: -1,
        },
        "I bought a licorice whip and made it last all day.",
      ],
      [
        "Save the penny",
        {
          money: 1,
        },
        "I kept my penny in my pocket.",
      ],
    ],
  ],
  [
    6,
    11,
    "Spinning Tops",
    "1f3c5",
    "peer",
    "{n} brought a painted wooden top to school and says {his} spins the longest.",
    [
      [
        "Challenge {him}",
        {
          Happiness: 5,
        },
        "My top spun longer than {n}'s.",
        0.5,
        {
          Happiness: -2,
        },
        "My top wobbled and fell before {n}'s.",
      ],
      [
        "Ask to borrow it",
        {
          Happiness: 3,
          friend: 1,
        },
        "{n} let me spin {his} top.",
      ],
    ],
  ],
  [
    6,
    11,
    "Measles",
    "1f912",
    "The Doctor",
    "You broke out in red spots and a fever, and the doctor says it is the measles.",
    [
      [
        "Rest in a dark room",
        {
          Health: -5,
          Happiness: -4,
        },
        "I lay in a dark room for weeks with the measles.",
      ],
      [
        "Try the peddler's tonic",
        {
          Health: -8,
          Happiness: -3,
        },
        "I drank a foul tonic and felt even worse.",
        0.3,
        {
          Health: -2,
        },
        "I drank a tonic and somehow pulled through quickly.",
      ],
    ],
  ],
  [
    6,
    12,
    "McGuffey Reader",
    "1f4da",
    "The Schoolmistress",
    "The schoolmistress wants you to read a lesson aloud from the McGuffey Reader.",
    [
      [
        "Read it proudly",
        {
          Smarts: 4,
          Respect: 2,
        },
        "I read my McGuffey lesson without a stumble.",
        0.6,
        {
          Happiness: -3,
        },
        "I stumbled over the big words and the class giggled.",
      ],
      [
        "Mumble through it",
        {
          Smarts: 1,
          Respect: -1,
        },
        "I mumbled through my reading lesson.",
      ],
    ],
  ],
  [
    6,
    12,
    "Hauling Water",
    "1fa99",
    "Your Father",
    "Father says you must haul two buckets of water from the well before breakfast.",
    [
      [
        "Haul them",
        {
          Health: 3,
          Respect: 2,
        },
        "I hauled water from the well before breakfast.",
      ],
      [
        "Grumble and spill",
        {
          Happiness: -3,
          Respect: -2,
        },
        "I grumbled and spilled half the water.",
      ],
    ],
  ],
  [
    6,
    12,
    "Swimming Hole",
    "1f3ca",
    "peer",
    "{n} is heading to the swimming hole at the creek and asks if you want to come.",
    [
      [
        "Jump right in",
        {
          Happiness: 8,
          Health: 2,
          friend: 1,
        },
        "I swam at the creek with {n} all afternoon.",
        0.8,
        {
          Health: -6,
        },
        "I swallowed creek water and came home sick.",
      ],
      [
        "Stay home and do chores",
        {
          Respect: 2,
        },
        "I stayed home and finished my chores.",
      ],
    ],
  ],
  [
    6,
    12,
    "Kite Flying",
    "1fa81",
    "The Weather",
    "A good stiff wind is blowing across the meadow, perfect for your paper kite.",
    [
      [
        "Fly it high",
        {
          Happiness: 7,
        },
        "I flew my kite high above the meadow.",
        0.7,
        {
          Happiness: -4,
        },
        "My kite snagged in an oak tree and tore.",
      ],
      [
        "Make a longer tail",
        {
          Smarts: 2,
          Happiness: 4,
        },
        "I tied a longer rag tail and my kite flew steady.",
      ],
    ],
  ],
  [
    7,
    10,
    "Dunce Cap",
    "1f3a9",
    "The Schoolmaster",
    "You forgot your times tables and the schoolmaster is reaching for the dunce cap.",
    [
      [
        "Wear it quietly",
        {
          Happiness: -5,
          Respect: -2,
        },
        "I sat in the corner wearing the dunce cap.",
      ],
      [
        "Beg for another try",
        {
          Smarts: 2,
        },
        "I begged for another try and got the answer right.",
        0.5,
        {
          Happiness: -6,
        },
        "I begged for another try, failed, and wore the dunce cap anyway.",
      ],
    ],
  ],
  [
    7,
    11,
    "Jacks Contest",
    "2b50",
    "peer",
    "{n} challenges you to a game of jacks on the schoolhouse steps.",
    [
      [
        "Play your best",
        {
          Happiness: 5,
          friend: 1,
        },
        "I beat {n} at jacks on the steps.",
        0.5,
        {
          Happiness: 2,
          friend: 1,
        },
        "{n} beat me at jacks, but we had fun.",
      ],
      [
        "Say jacks are silly",
        {
          Respect: -2,
        },
        "I told {n} jacks were silly.",
      ],
    ],
  ],
  [
    7,
    11,
    "Sunday School",
    "26ea",
    "The Preacher",
    "The preacher asks you to recite a Bible verse in front of the whole Sunday school.",
    [
      [
        "Recite it",
        {
          Respect: 3,
          Smarts: 2,
        },
        "I recited my verse in Sunday school.",
        0.7,
        {
          Happiness: -3,
        },
        "I forgot my verse halfway through.",
      ],
      [
        "Pretend to have a cough",
        {
          Respect: -2,
        },
        "I faked a cough to get out of reciting.",
      ],
    ],
  ],
  [
    7,
    12,
    "Churning Butter",
    "1f9c8",
    "Your Mother",
    "Mother sets the butter churn in front of you and says not to stop until it turns.",
    [
      [
        "Churn steadily",
        {
          Health: 2,
          Respect: 2,
        },
        "I churned until the butter came.",
      ],
      [
        "Sneak off to play",
        {
          Happiness: 4,
          Respect: -3,
        },
        "I sneaked off from the butter churn.",
        0.4,
        {
          Happiness: -5,
        },
        "Mother caught me sneaking off and gave me extra chores.",
      ],
    ],
  ],
  [
    7,
    12,
    "Sick Sister",
    "1f630",
    "Your Mother",
    "Your little sister has scarlet fever, and Mother says to keep away from the sickroom.",
    [
      [
        "Pray for her",
        {
          Happiness: -3,
          Respect: 2,
        },
        "I said my prayers every night for my little sister.",
      ],
      [
        "Leave her a drawing",
        {
          Happiness: -1,
        },
        "I left a drawing outside my sister's door.",
      ],
      [
        "Sneak in to see her",
        {
          Happiness: 2,
          Health: -6,
        },
        "I sneaked in to see my sister and caught a fever.",
        0.5,
        {
          Happiness: 3,
        },
        "I sneaked in to see my sister and she smiled at me.",
      ],
    ],
  ],
  [
    7,
    12,
    "Schoolyard Bully",
    "1f621",
    "peer",
    "{n} snatched your lunch pail and is laughing about it.",
    [
      [
        "Fight {him}",
        {
          Respect: 3,
          Health: -3,
        },
        "I fought {n} and got my lunch pail back.",
        0.5,
        {
          Health: -5,
          Happiness: -4,
        },
        "I fought {n} and got a bloody nose.",
      ],
      [
        "Tell the schoolmistress",
        {
          Respect: -1,
        },
        "I told on {n} to the schoolmistress.",
      ],
      [
        "Let {him} have it",
        {
          Happiness: -4,
          Health: -1,
        },
        "I went hungry while {n} ate my lunch.",
      ],
    ],
  ],
  [
    7,
    12,
    "Traveling Peddler",
    "1f48a",
    "Traveling Peddler",
    "A peddler with a painted wagon offers you a bottle of miracle tonic for ten cents.",
    [
      [
        "Buy a bottle",
        {
          money: -10,
          Health: -3,
        },
        "I bought the peddler's tonic and it tasted like turpentine.",
      ],
      [
        "Buy a tin whistle instead",
        {
          money: -5,
          Happiness: 5,
        },
        "I bought a tin whistle from the peddler.",
      ],
      ["Walk on by", {}, "I walked past the peddler's wagon."],
    ],
  ],
  [
    7,
    13,
    "Sledding Hill",
    "1f6f7",
    "peer",
    "Fresh snow covers the big hill, and {n} has a homemade sled built for two.",
    [
      [
        "Ride with {him}",
        {
          Happiness: 8,
          friend: 1,
        },
        "I flew down the hill on {n}'s sled.",
        0.75,
        {
          Health: -6,
        },
        "We crashed into a fence post at the bottom.",
      ],
      [
        "Build a snow fort instead",
        {
          Happiness: 5,
        },
        "I built a snow fort by the hill.",
      ],
    ],
  ],
  [
    7,
    13,
    "Fishing Trip",
    "1f3a3",
    "Your Grandfather",
    "Grandfather is going down to the river with cane poles and a can of worms.",
    [
      [
        "Go fishing",
        {
          Happiness: 6,
          Smarts: 1,
        },
        "I caught a fat catfish with Grandfather.",
        0.5,
        {
          Happiness: 3,
        },
        "I caught nothing but enjoyed Grandfather's stories.",
      ],
      ["Stay and play", {}, "I stayed home instead of fishing."],
    ],
  ],
  [
    8,
    11,
    "Haunted House",
    "1f383",
    "peer",
    "{n} dares you to touch the door of the old abandoned house on the hill at dusk.",
    [
      [
        "Take the dare",
        {
          Happiness: 5,
          Respect: 3,
        },
        "I touched the old house door and ran like the wind.",
        0.7,
        {
          Happiness: -5,
        },
        "Something moaned inside and I ran home crying.",
      ],
      [
        "Refuse",
        {
          Respect: -2,
        },
        "I refused the dare and {n} called me a chicken.",
      ],
    ],
  ],
  [
    8,
    12,
    "Spelling Bee",
    "1f41d",
    "The Schoolmaster",
    'The schoolhouse spelling bee is down to you and one other pupil, and your word is "rhinoceros."',
    [
      [
        "Spell it slowly",
        {
          Smarts: 4,
          Happiness: 6,
          Respect: 3,
        },
        "I spelled rhinoceros and won the spelling bee.",
        0.5,
        {
          Happiness: -3,
        },
        "I missed one letter and lost the spelling bee.",
      ],
      [
        "Guess quickly",
        {
          Smarts: 1,
        },
        "I rattled it off and hoped for the best.",
        0.3,
        {
          Happiness: -4,
        },
        "I guessed wrong and sat down red-faced.",
      ],
    ],
  ],
  [
    8,
    12,
    "Chopping Kindling",
    "1fa93",
    "Your Father",
    "Father hands you the hatchet and points at the woodpile for kindling.",
    [
      [
        "Chop with care",
        {
          Health: 2,
          Respect: 2,
        },
        "I chopped a fine pile of kindling.",
      ],
      [
        "Hurry through it",
        {
          Respect: 1,
        },
        "I hurried through the woodpile.",
        0.6,
        {
          Health: -6,
        },
        "I hurried and nicked my thumb with the hatchet.",
      ],
    ],
  ],
  [
    8,
    12,
    "County Fair",
    "1f3aa",
    "The County Fair",
    "The county fair is in town with prize pigs, pie contests, and a man who swallows fire.",
    [
      [
        "See the fire swallower",
        {
          Happiness: 7,
          money: -5,
        },
        "I paid five cents to watch the fire swallower.",
      ],
      [
        "Enter the sack race",
        {
          Happiness: 5,
          Health: 2,
        },
        "I won a ribbon in the sack race.",
        0.4,
        {
          Happiness: 2,
          Looks: -2,
        },
        "I tumbled in the sack race but laughed anyway.",
      ],
      [
        "Look at the livestock",
        {
          Smarts: 2,
        },
        "I studied the prize hogs and cattle.",
      ],
    ],
  ],
  [
    8,
    12,
    "Fourth of July",
    "1f386",
    "The Town Square",
    "The town is celebrating the Fourth of July with a brass band, speeches, and firecrackers.",
    [
      [
        "Light a firecracker",
        {
          Happiness: 7,
        },
        "I lit a firecracker and it popped grand.",
        0.75,
        {
          Health: -5,
        },
        "A firecracker went off too soon and singed my fingers.",
      ],
      [
        "Listen to the speeches",
        {
          Smarts: 2,
          Respect: 1,
        },
        "I listened to the long patriotic speeches.",
      ],
      [
        "Eat at the picnic",
        {
          Happiness: 5,
          Health: 1,
        },
        "I ate fried chicken and pie at the picnic.",
      ],
    ],
  ],
  [
    8,
    13,
    "Milking Time",
    "1f404",
    "The Barn",
    "Old Bessie the cow is mooing to be milked, and it is your turn.",
    [
      [
        "Milk her",
        {
          Respect: 2,
        },
        "I milked Bessie and filled the pail.",
        0.7,
        {
          Happiness: -3,
        },
        "Bessie kicked over the pail and splashed me.",
      ],
      [
        "Squirt milk at the cat",
        {
          Happiness: 5,
        },
        "I squirted milk at the barn cat and it lapped it up.",
      ],
    ],
  ],
  [
    8,
    13,
    "Railroad Arrives",
    "1f682",
    "The Town",
    "The new railroad line has reached town, and the first locomotive is chugging into the depot.",
    [
      [
        "Run to see it",
        {
          Happiness: 8,
          Smarts: 2,
        },
        "I ran to the depot and saw the first train come in.",
      ],
      [
        "Put a penny on the rail",
        {
          Happiness: 5,
          money: -1,
        },
        "I put a penny on the rail and the train flattened it.",
      ],
      ["Stay away from the noise", {}, "I stayed home while the whole town went to the depot."],
    ],
  ],
  [
    8,
    13,
    "The Switch",
    "1f4cf",
    "The Schoolmaster",
    "The schoolmaster caught you dipping a girl's braid in the inkwell and is reaching for his switch.",
    [
      [
        "Take your punishment",
        {
          Health: -3,
          Respect: 1,
        },
        "I took my licks from the schoolmaster's switch.",
      ],
      [
        "Blame the boy behind you",
        {
          Respect: -3,
        },
        "I blamed the boy behind me.",
        0.4,
        {
          Health: -4,
          Respect: -4,
        },
        "Nobody believed me and I got double the licks.",
      ],
      [
        "Apologize to her",
        {
          Respect: 2,
          Health: -2,
        },
        "I apologized and still got a light switching.",
      ],
    ],
  ],
  [
    9,
    13,
    "Harvest Time",
    "1f33e",
    "Your Father",
    "It is harvest time and every hand is needed in the wheat fields from sunup to sundown.",
    [
      [
        "Work the whole day",
        {
          Health: 2,
          Respect: 3,
          Happiness: -2,
        },
        "I worked the harvest from dawn to dusk.",
      ],
      [
        "Sneak a nap in the shade",
        {
          Happiness: 4,
          Respect: -3,
        },
        "I napped under a haystack during harvest.",
      ],
    ],
  ],
  [
    9,
    13,
    "Hard Winter",
    "1f525",
    "The Weather",
    "A brutal winter has buried the farm in snow, and the family is burning the last of the firewood.",
    [
      [
        "Help chop more wood",
        {
          Health: 2,
          Respect: 3,
        },
        "I helped chop wood through the hard winter.",
      ],
      [
        "Huddle by the stove",
        {
          Happiness: -3,
          Health: -2,
        },
        "I huddled by the stove all winter.",
      ],
    ],
  ],
  [
    9,
    13,
    "Telegram Boy",
    "1f4dc",
    "The Telegraph Office",
    "The telegraph clerk needs a quick boy or girl to run a telegram across town for two cents.",
    [
      [
        "Run it",
        {
          money: 2,
          Health: 1,
        },
        "I ran a telegram across town and earned two cents.",
      ],
      [
        "Read it on the way",
        {
          money: 2,
          Smarts: 1,
          Respect: -2,
        },
        "I peeked at the telegram before delivering it.",
      ],
    ],
  ],
  [
    9,
    14,
    "Steamboat",
    "1f6a2",
    "The River Landing",
    "A big paddlewheel steamboat has docked at the landing, blowing its whistle.",
    [
      [
        "Sneak aboard",
        {
          Happiness: 7,
        },
        "I snuck aboard the steamboat and explored the decks.",
        0.5,
        {
          Respect: -3,
          Happiness: -3,
        },
        "A deckhand caught me and tossed me off the boat.",
      ],
      [
        "Wave from the dock",
        {
          Happiness: 4,
        },
        "I waved at the steamboat passengers from the dock.",
      ],
    ],
  ],
  [
    9,
    14,
    "Recitation Day",
    "1f3ad",
    "The Schoolmistress",
    "Parents are coming to the schoolhouse to hear each pupil recite a poem.",
    [
      [
        "Recite with feeling",
        {
          Respect: 4,
          Smarts: 2,
        },
        "I recited my poem and the parents clapped.",
        0.6,
        {
          Happiness: -4,
        },
        "My voice cracked and I forgot the last verse.",
      ],
      [
        "Recite it fast",
        {
          Smarts: 1,
        },
        "I rattled off my poem as fast as I could.",
      ],
    ],
  ],
  [
    9,
    14,
    "Orchard Raid",
    "1f34e",
    "peer",
    "{n} wants to sneak into Farmer Brown's orchard and fill your shirts with apples.",
    [
      [
        "Go with {him}",
        {
          Happiness: 6,
          friend: 1,
        },
        "I raided Farmer Brown's orchard with {n}.",
        0.6,
        {
          Respect: -4,
          Happiness: -4,
        },
        "Farmer Brown chased us off with a pitchfork.",
      ],
      [
        "Say no",
        {
          Respect: 1,
        },
        "I told {n} stealing apples was wrong.",
      ],
    ],
  ],
  [
    10,
    14,
    "Newsboy Work",
    "1f4f0",
    "The Newspaper Office",
    "The newspaper office is hiring newsboys to hawk the evening edition on the street corner.",
    [
      [
        "Sell papers",
        {
          money: 15,
          Health: -1,
        },
        'I hollered "Extra!" and sold a stack of papers.',
      ],
      ["Turn it down", {}, "I passed on selling newspapers."],
    ],
  ],
  [
    10,
    15,
    "Barn Dance",
    "1f3bb",
    "The Neighbors",
    "The neighbors are throwing a barn dance with a fiddler and lanterns hung from the rafters.",
    [
      [
        "Dance a reel",
        {
          Happiness: 8,
          Looks: 1,
        },
        "I danced a reel at the barn dance.",
      ],
      [
        "Stand by the cider",
        {
          Happiness: 3,
        },
        "I stood by the cider barrel and watched.",
      ],
      [
        "Ask the fiddler to teach you",
        {
          Smarts: 2,
          Happiness: 4,
        },
        "The fiddler showed me a few notes.",
      ],
    ],
  ],
  [
    11,
    15,
    "Mill Work",
    "1f9f5",
    "The Mill Foreman",
    "The cotton mill foreman says he will pay you a dollar a week to tend the spindles.",
    [
      [
        "Take the job",
        {
          money: 100,
          Health: -5,
          Happiness: -3,
        },
        "I worked long hours at the cotton mill.",
      ],
      [
        "Stay in school",
        {
          Smarts: 3,
        },
        "I turned down the mill and stayed in school.",
      ],
    ],
  ],
  [
    12,
    15,
    "Love Letter",
    "1f48c",
    "peer",
    '{n} slipped a folded letter into your McGuffey Reader that says "Will you walk with me after church?"',
    [
      [
        "Write back yes",
        {
          Happiness: 8,
          friend: 1,
        },
        "I wrote {n} back and said yes.",
      ],
      [
        "Show it to your friends",
        {
          Respect: -3,
          Happiness: 3,
        },
        "I showed {n}'s letter around and {he} was mortified.",
      ],
      ["Pretend you never saw it", {}, "I tucked {n}'s letter away and said nothing."],
    ],
  ],
  [
    12,
    16,
    "Apprenticeship Offer",
    "1f528",
    "The Blacksmith",
    "The village blacksmith says he needs an apprentice and thinks you have strong arms.",
    [
      [
        "Take it",
        {
          Health: 3,
          Smarts: 2,
          Respect: 3,
        },
        "I became the blacksmith's apprentice.",
      ],
      [
        "Ask for pay",
        {
          money: 25,
          Respect: 1,
        },
        "I asked for wages and the blacksmith agreed.",
        0.5,
        {
          Respect: -2,
        },
        "The blacksmith laughed at my asking for wages.",
      ],
      ["Decline", {}, "I turned down the blacksmith."],
    ],
  ],
  [
    12,
    16,
    "Sewing Circle",
    "1f457",
    "Your Aunt",
    "Your aunt invites you to her quilting and sewing circle with the ladies of the church.",
    [
      [
        "Join the circle",
        {
          Smarts: 2,
          Respect: 2,
        },
        "I stitched quilt squares with the church ladies.",
      ],
      [
        "Listen for gossip",
        {
          Happiness: 4,
        },
        "I heard all the town gossip at the sewing circle.",
      ],
      [
        "Make an excuse",
        {
          Respect: -1,
        },
        "I made an excuse to skip the sewing circle.",
      ],
    ],
  ],
  [
    12,
    16,
    "Tobacco Dare",
    "1f480",
    "peer",
    "{n} has a plug of chewing tobacco and dares you to take a bite behind the woodshed.",
    [
      [
        "Take a chaw",
        {
          Health: -4,
          Respect: 2,
        },
        "I chewed tobacco and turned green as a frog.",
        0.4,
        {
          Respect: 4,
        },
        "I chewed tobacco without flinching and {n} was impressed.",
      ],
      [
        "Refuse",
        {
          Respect: -1,
          Health: 1,
        },
        "I refused {n}'s tobacco.",
      ],
    ],
  ],
  [
    13,
    17,
    "Church Social",
    "1f967",
    "The Church",
    "The church is holding a pie social, and the pies are auctioned so bidders can share them with the bakers.",
    [
      [
        "Bid on a pie",
        {
          money: -20,
          Happiness: 7,
        },
        "I won a pie at auction and shared it with its baker.",
      ],
      [
        "Bake a pie yourself",
        {
          Smarts: 1,
          Respect: 3,
        },
        "I baked a pie for the church social.",
        0.6,
        {
          Happiness: -3,
        },
        "My pie came out burnt on the bottom.",
      ],
      [
        "Just enjoy the singing",
        {
          Happiness: 3,
        },
        "I listened to the hymn singing at the social.",
      ],
    ],
  ],
  [
    13,
    17,
    "Sweetheart",
    "1f483",
    "peer",
    "{n} asked to escort you home from the singing school, carrying a lantern.",
    [
      [
        "Walk with {him}",
        {
          Happiness: 9,
          friend: 1,
        },
        "I walked home with {n} under the stars.",
      ],
      [
        "Bring your brother along",
        {
          Happiness: 3,
          Respect: 2,
        },
        "I let {n} walk me home, with my brother tagging along.",
      ],
      ["Turn {him} down", {}, "I politely turned {n} down."],
    ],
  ],
  [
    14,
    17,
    "Run Away West",
    "1f40e",
    "peer",
    "{n} wants to run away out West and join a cattle drive, and asks you to come.",
    [
      [
        "Talk {him} out of it",
        {
          Respect: 2,
          friend: 1,
        },
        "I talked {n} out of running away.",
      ],
      [
        "Pack your bag",
        {
          Happiness: 5,
          Respect: -4,
        },
        "I packed a bag to run away with {n}.",
        0.3,
        {
          Happiness: -6,
        },
        "Father caught me at the crossroads and marched me home.",
      ],
    ],
  ],
  [
    14,
    17,
    "Store Clerk",
    "1f3ea",
    "The Storekeeper",
    "The general store owner needs help stocking shelves and weighing out flour and sugar.",
    [
      [
        "Work the counter",
        {
          money: 50,
          Smarts: 2,
        },
        "I clerked at the general store for the season.",
      ],
      [
        "Ask for a discount instead",
        {
          Happiness: 3,
        },
        "I traded my work for store goods.",
      ],
      ["Decline", {}, "I turned down the storekeeper."],
    ],
  ],
  [
    15,
    17,
    "Teaching School",
    "1f514",
    "The School Board",
    "The school board needs someone to teach the little ones at the country schoolhouse for the summer term.",
    [
      [
        "Take the post",
        {
          Smarts: 4,
          Respect: 4,
          money: 300,
        },
        "I taught the summer term at the country schoolhouse.",
        0.7,
        {
          Happiness: -5,
          Respect: -2,
        },
        "The big boys ran wild and I quit within a month.",
      ],
      ["Decline", {}, "I turned down the teaching post."],
    ],
  ],
  [
    18,
    30,
    "Barn Raising",
    "1f528",
    "peer",
    "{full} is swinging a hammer beside you at the neighbor's barn raising and keeps cracking jokes between beams.",
    [
      [
        "Share your lunch pail",
        {
          Happiness: 5,
          friend: 1,
        },
        "I shared my cornbread with {n} and we laughed until the foreman hollered.",
      ],
      [
        "Keep to your work",
        {
          Respect: 3,
        },
        "I kept my head down and drove nails until sundown.",
      ],
    ],
  ],
  [
    18,
    35,
    "Church Supper",
    "26ea",
    "peer",
    "At the church social, {full} sits beside you on the bench and asks if you made the peach pie.",
    [
      [
        "Strike up a talk",
        {
          Happiness: 6,
          friend: 1,
        },
        "I talked with {n} through two hymns and a plate of pie.",
        0.8,
        {
          Happiness: -2,
        },
        "I tried talking with {n}, but the parson's wife kept interrupting.",
      ],
      ["Nod politely", {}, "I nodded politely and went back to my pie."],
    ],
  ],
  [
    20,
    45,
    "Saloon Stranger",
    "1f37a",
    "adult",
    "A traveling man named {full} buys you a whiskey at the saloon and asks where a fellow can find honest work.",
    [
      [
        "Point the way",
        {
          Happiness: 4,
          friend: 1,
          Respect: 2,
        },
        "I told {n} about the mill hiring hands and we drank to {his} luck.",
      ],
      [
        "Drink and leave",
        {
          Health: -2,
        },
        "I drank the whiskey and left without a word.",
      ],
      [
        "Refuse the drink",
        {
          Respect: 1,
        },
        "I refused the whiskey and went home sober.",
      ],
    ],
  ],
  [
    25,
    60,
    "Quilting Bee",
    "1f9f5",
    "peer",
    "{full} pulls up a chair at the quilting bee and admires your stitching.",
    [
      [
        "Swap patterns",
        {
          Happiness: 5,
          Smarts: 2,
          friend: 1,
        },
        "I swapped quilt patterns with {n} and promised to visit {him} come spring.",
      ],
      [
        "Gossip instead",
        {
          Happiness: 3,
          Respect: -2,
        },
        "I spent the bee gossiping about the miller's daughter.",
      ],
    ],
  ],
  [
    18,
    40,
    "Stagecoach Seat",
    "1f40e",
    "peer",
    "{full} shares a cramped stagecoach seat with you on the long road east.",
    [
      [
        "Pass the miles talking",
        {
          Happiness: 6,
          friend: 1,
        },
        "I talked with {n} for three hundred bumpy miles and made a true friend.",
      ],
      [
        "Pretend to sleep",
        {
          Health: 2,
        },
        "I pretended to sleep the whole way.",
      ],
    ],
  ],
  [
    40,
    80,
    "Old Veteran",
    "1f396-fe0f",
    "elder",
    "{full}, an old soldier with a wooden leg, sits on the porch of the general store telling war stories.",
    [
      [
        "Listen a while",
        {
          Smarts: 4,
          friend: 1,
        },
        "I listened to {n} tell of old battles and came back the next day for more.",
      ],
      [
        "Buy him tobacco",
        {
          money: -25,
          Happiness: 4,
          friend: 1,
          Respect: 3,
        },
        "I bought {n} a plug of tobacco and earned a friend for life.",
      ],
      ["Walk on by", {}, "I tipped my hat and walked on."],
    ],
  ],
  [
    30,
    70,
    "Horse Trader",
    "1f40e",
    "adult",
    "{full}, a horse trader with a silver tooth, offers to sell you a fine mare cheap.",
    [
      [
        "Buy the mare",
        {
          money: -3000,
          Happiness: 8,
          friend: 1,
        },
        "I bought the mare from {n} and she proved a fine animal.",
        0.5,
        {
          money: -3000,
          Happiness: -8,
        },
        "I bought the mare from {n} and she went lame within a week.",
      ],
      [
        "Haggle all day",
        {
          Smarts: 2,
          friend: 1,
        },
        "I haggled with {n} until dark, bought nothing, and we parted friends.",
      ],
      ["Send him off", {}, "I sent the horse trader on his way."],
    ],
  ],
  [
    18,
    50,
    "Boarding House",
    "1f3e8",
    "peer",
    "A new boarder, {full}, moves into the room across the hall and knocks to borrow a candle.",
    [
      [
        "Lend the candle",
        {
          Happiness: 4,
          friend: 1,
        },
        "I lent {n} a candle and we talked by its light until midnight.",
      ],
      ["Keep the door shut", {}, "I pretended not to hear the knock."],
    ],
  ],
  [
    50,
    95,
    "Rocking Chairs",
    "1fa91",
    "elder",
    "{full} rocks in the chair beside yours on the porch of the general store.",
    [
      [
        "Talk about old times",
        {
          Happiness: 6,
          friend: 1,
        },
        "I rocked with {n} all afternoon talking about the old days.",
      ],
      [
        "Doze off",
        {
          Health: 2,
        },
        "I dozed off in my rocking chair.",
      ],
    ],
  ],
  [
    20,
    55,
    "Railroad Crew",
    "1f682",
    "peer",
    "{full} works beside you laying railroad track and saves you from a falling tie.",
    [
      [
        "Thank {him} properly",
        {
          Happiness: 5,
          friend: 1,
          Respect: 2,
        },
        "I bought {n} supper to thank {him} and we have been friends ever since.",
      ],
      ["Grunt your thanks", {}, "I grunted my thanks and kept swinging the hammer."],
    ],
  ],
  [
    25,
    70,
    "Revival Tent",
    "1f64f",
    "adult",
    "At the revival meeting, {full} weeps beside you and grabs your hand when the preacher shouts.",
    [
      [
        "Pray with {him}",
        {
          Happiness: 4,
          Respect: 3,
          friend: 1,
        },
        "I prayed with {n} and walked {him} home after the meeting.",
      ],
      [
        "Slip out the back",
        {
          Respect: -2,
        },
        "I slipped out of the tent before the collection plate came round.",
      ],
    ],
  ],
  [
    30,
    75,
    "Fishing Hole",
    "1f3a3",
    "peer",
    "{full} is already sitting at your favorite fishing hole when you arrive.",
    [
      [
        "Share the bank",
        {
          Happiness: 5,
          friend: 1,
        },
        "I fished beside {n} all morning and we split a fine string of catfish.",
      ],
      ["Find another spot", {}, "I grumbled and found another spot downstream."],
    ],
  ],
  [
    18,
    28,
    "Courting Call",
    "1f490",
    "Local Suitor",
    "A nervous young suitor arrives at your door with wildflowers, hat in hand, asking permission to call on you.",
    [
      [
        "Allow the visit",
        {
          Happiness: 8,
        },
        "I allowed the suitor to sit with me in the parlor, chaperoned of course.",
      ],
      [
        "Send them off",
        {
          Respect: 2,
        },
        "I sent the suitor away with polite regrets.",
      ],
    ],
  ],
  [
    18,
    30,
    "Harvest Dance",
    "1f3bb",
    "The Fiddler",
    "The fiddler strikes up a reel at the harvest barn dance and everyone grabs a partner.",
    [
      [
        "Dance the reel",
        {
          Happiness: 8,
          Health: 2,
        },
        "I danced the Virginia reel until my feet ached.",
      ],
      [
        "Stand by the wall",
        {
          Happiness: -2,
        },
        "I stood by the wall drinking cider while others danced.",
      ],
    ],
  ],
  [
    20,
    35,
    "Wedding Banns",
    "1f492",
    "The Parson",
    "The parson reads the wedding banns of your childhood sweetheart to another person.",
    [
      [
        "Object loudly",
        {
          Respect: -6,
          Happiness: -3,
        },
        "I stood up and objected in church, and the whole town talked of it for months.",
      ],
      [
        "Hold your tongue",
        {
          Happiness: -5,
        },
        "I held my tongue and wished them well through gritted teeth.",
      ],
    ],
  ],
  [
    18,
    40,
    "Factory Shift",
    "1f3ed",
    "The Foreman",
    "The mill foreman demands you work a fourteen-hour shift with no extra pay.",
    [
      [
        "Work the shift",
        {
          money: 150,
          Health: -6,
        },
        "I worked the long shift until my hands bled.",
      ],
      [
        "Refuse",
        {
          Respect: 3,
        },
        "I refused the extra shift.",
        0.5,
        {
          money: -200,
          Respect: 3,
        },
        "I refused the extra shift and was docked a week's wages.",
      ],
    ],
  ],
  [
    20,
    50,
    "Mill Strike",
    "270a",
    "Union Men",
    "The mill hands are walking out on strike for a ten-hour day and want you to join them.",
    [
      [
        "Join the strike",
        {
          Respect: 5,
          money: -400,
        },
        "I walked out with the strikers and went hungry for the cause.",
        0.6,
        {
          Respect: 3,
          money: -1200,
        },
        "I joined the strike, and the owners locked us out for a month.",
      ],
      [
        "Cross the line",
        {
          money: 300,
          Respect: -8,
        },
        "I crossed the picket line and was called a scab.",
      ],
    ],
  ],
  [
    18,
    45,
    "Gold Fever",
    "26cf-fe0f",
    "Gold Seeker",
    "Word comes of gold in California, and a wagon party is leaving at dawn.",
    [
      [
        "Join the rush",
        {
          money: 5000,
          Happiness: 10,
        },
        "I struck a fine vein of gold in the hills.",
        0.2,
        {
          money: -2000,
          Health: -10,
        },
        "I went West for gold and came back thin and broke.",
      ],
      ["Stay home", {}, "I stayed home and minded my work."],
    ],
  ],
  [
    20,
    50,
    "Wagon West",
    "1f6de",
    "Wagon Master",
    "A wagon master is gathering families for the Oregon Trail and has one berth left.",
    [
      [
        "Sign on",
        {
          Happiness: 8,
          Health: -5,
        },
        "I signed on for the long trail West and saw the great plains.",
      ],
      ["Decline", {}, "I declined and stayed in the settled country."],
    ],
  ],
  [
    25,
    60,
    "Snake Oil",
    "1f9ea",
    "Medicine Show",
    "A medicine show man swears his elixir cures rheumatism, baldness and heartache.",
    [
      [
        "Buy a bottle",
        {
          money: -100,
          Health: -3,
        },
        "I bought a bottle of snake oil and it tasted of turpentine.",
        0.3,
        {
          money: -100,
          Happiness: 5,
        },
        "I bought the elixir and somehow felt better for a week.",
      ],
      [
        "Heckle him",
        {
          Respect: 3,
          Happiness: 3,
        },
        "I heckled the snake-oil man off his wagon to the crowd's delight.",
      ],
    ],
  ],
  [
    18,
    70,
    "Circus Comes",
    "1f3aa",
    "Traveling Circus",
    "A traveling circus has pitched its tent outside town, with an elephant and a strongman.",
    [
      [
        "Buy a ticket",
        {
          money: -50,
          Happiness: 8,
        },
        "I saw the elephant and the strongman at the circus.",
      ],
      [
        "Peek under the tent",
        {
          Happiness: 4,
          Respect: -2,
        },
        "I peeked under the tent flap until a clown chased me off.",
      ],
    ],
  ],
  [
    20,
    80,
    "Cholera Outbreak",
    "1f912",
    "Town Doctor",
    "Cholera has broken out in town and the doctor warns everyone to boil their water.",
    [
      [
        "Boil every drop",
        {
          Health: 3,
          Smarts: 2,
        },
        "I boiled every drop of water and stayed well through the outbreak.",
      ],
      [
        "Drink from the well",
        {
          Health: -12,
        },
        "I drank from the town well and fell terribly ill.",
        0.5,
        {},
        "I drank from the well and somehow came through untouched.",
      ],
    ],
  ],
  [
    30,
    90,
    "Leeches",
    "1f48a",
    "Town Doctor",
    "The doctor says your fever calls for a good bleeding with leeches.",
    [
      [
        "Allow the leeches",
        {
          Health: -4,
          money: -100,
        },
        "I let the doctor apply leeches and felt weaker for it.",
      ],
      [
        "Refuse and rest",
        {
          Health: 3,
        },
        "I refused the leeches and rested in bed with broth.",
      ],
    ],
  ],
  [
    25,
    70,
    "Yellow Fever",
    "1f912",
    "The Weather",
    "A hot, wet summer brings yellow fever up the river from the port towns.",
    [
      [
        "Flee to the hills",
        {
          money: -500,
          Health: 4,
        },
        "I fled to the hills until the fever season passed.",
      ],
      [
        "Stay and nurse the sick",
        {
          Respect: 8,
          Health: -8,
        },
        "I stayed and nursed the sick, and the town will not forget it.",
      ],
    ],
  ],
  [
    20,
    75,
    "A Telegram",
    "2709-fe0f",
    "Telegraph Office",
    "A boy runs up from the telegraph office with a telegram addressed to you.",
    [
      [
        "Open it at once",
        {
          Happiness: 6,
        },
        "I opened the telegram and it was good news from my cousin back East.",
        0.6,
        {
          Happiness: -8,
        },
        "I opened the telegram and it told of a death in the family.",
      ],
      [
        "Tip the boy",
        {
          money: -10,
          Respect: 2,
        },
        "I tipped the telegraph boy a dime before reading.",
      ],
    ],
  ],
  [
    18,
    90,
    "Letter by Post",
    "1f48c",
    "The Postmaster",
    "The postmaster hands you a letter, the first in months, with postage due.",
    [
      [
        "Pay the postage",
        {
          money: -25,
          Happiness: 5,
        },
        "I paid the postage and read the letter by the stove three times over.",
      ],
      [
        "Refuse it",
        {
          Happiness: -3,
        },
        "I refused to pay the postage and the letter went back unread.",
      ],
    ],
  ],
  [
    25,
    65,
    "Stagecoach Robbery",
    "1f52b",
    "Road Agents",
    "Masked road agents stop your stagecoach and demand every passenger's valuables.",
    [
      [
        "Hand over your purse",
        {
          money: -1500,
          Health: 0,
        },
        "I handed over my purse to the bandits and was glad to keep my life.",
      ],
      [
        "Hide your money in your boot",
        {
          money: -200,
          Smarts: 3,
        },
        "I hid my money in my boot and the robbers only got my pocket change.",
        0.6,
        {
          money: -2000,
          Health: -8,
        },
        "The robbers found my boot money and roughed me up for the trick.",
      ],
    ],
  ],
  [
    30,
    70,
    "Bank Panic",
    "1f3e6",
    "The Bank",
    "Rumors of a panic send a crowd running to the bank to withdraw their savings.",
    [
      [
        "Join the run",
        {
          money: 500,
        },
        "I pushed through the crowd and got my savings out in time.",
        0.5,
        {
          money: -3000,
          Happiness: -10,
        },
        "I reached the window just as the bank shut its doors for good.",
      ],
      [
        "Trust the bank",
        {
          money: -2000,
          Happiness: -6,
        },
        "I trusted the bank, and it failed with my savings inside.",
        0.5,
        {
          Respect: 3,
        },
        "I trusted the bank, and it weathered the panic.",
      ],
    ],
  ],
  [
    25,
    65,
    "Land Deed",
    "1f4dc",
    "Land Office",
    "The land office has a quarter section of prairie for sale at a fair price.",
    [
      [
        "Buy the land",
        {
          money: -4000,
          Happiness: 8,
          Respect: 4,
        },
        "I bought a quarter section and signed my name on the deed.",
      ],
      ["Keep your money", {}, "I kept my money in the coffee tin."],
    ],
  ],
  [
    18,
    60,
    "Faro Table",
    "2660-fe0f",
    "Riverboat Gambler",
    "A gambler on the riverboat invites you to a game of faro.",
    [
      [
        "Play a few hands",
        {
          money: 800,
          Happiness: 6,
        },
        "I won big at faro on the riverboat.",
        0.35,
        {
          money: -800,
          Happiness: -6,
        },
        "I lost a month's pay at the faro table.",
      ],
      [
        "Decline",
        {
          Respect: 2,
        },
        "I declined the gambler's invitation.",
      ],
    ],
  ],
  [
    30,
    70,
    "Stump Speech",
    "1f5e3-fe0f",
    "The Candidate",
    "A candidate for Congress climbs a tree stump in the square and asks for your vote.",
    [
      [
        "Cheer him on",
        {
          Happiness: 3,
        },
        "I cheered the candidate and drank his free cider.",
      ],
      [
        "Heckle him",
        {
          Respect: 4,
        },
        "I heckled the candidate about the tariff until the crowd roared.",
        0.6,
        {
          Health: -5,
        },
        "I heckled the candidate and his supporters gave me a black eye.",
      ],
    ],
  ],
  [
    21,
    90,
    "Election Day",
    "1f5f3-fe0f",
    "Election Judges",
    "It is election day, and the polling place is a tavern full of shouting men.",
    [
      [
        "Cast your vote",
        {
          Respect: 3,
        },
        "I pushed through the crowd and cast my vote.",
      ],
      ["Stay home", {}, "I stayed home and let others decide."],
    ],
  ],
  [
    25,
    85,
    "Town Gossip",
    "1f5e3-fe0f",
    "The Town Gossip",
    "The town gossip has been spreading tales that you were seen leaving the saloon at dawn.",
    [
      [
        "Confront her",
        {
          Respect: 4,
        },
        "I confronted the gossip in front of the dry goods store.",
        0.5,
        {
          Respect: -4,
        },
        "I confronted the gossip and only made the tale juicier.",
      ],
      [
        "Ignore it",
        {
          Happiness: -3,
        },
        "I ignored the gossip and it slowly died out.",
      ],
    ],
  ],
  [
    18,
    70,
    "Rent Day",
    "1f3e0",
    "Your Landlord",
    "Your landlord knocks to say the rent is going up by a dollar a month.",
    [
      [
        "Pay up",
        {
          money: -100,
        },
        "I paid the higher rent without complaint.",
      ],
      [
        "Argue",
        {
          Respect: 2,
        },
        "I argued with the landlord and he backed down.",
        0.4,
        {
          money: -300,
          Happiness: -5,
        },
        "I argued with the landlord and he raised it even more.",
      ],
    ],
  ],
  [
    18,
    80,
    "Pickpocket",
    "1f45b",
    "The Market",
    "In the crowded market square, you feel a hand slip into your coat pocket.",
    [
      [
        "Grab the thief",
        {
          Respect: 5,
        },
        "I caught the pickpocket by the wrist and hauled him to the constable.",
        0.5,
        {
          money: -300,
        },
        "I grabbed for the thief but he slipped away with my purse.",
      ],
      [
        "Check your purse",
        {
          money: -300,
          Happiness: -4,
        },
        "I checked my purse too late; it was gone.",
      ],
    ],
  ],
  [
    20,
    50,
    "Duel Challenge",
    "2694-fe0f",
    "An Offended Gentleman",
    "An offended gentleman slaps your face with his glove and demands satisfaction at dawn.",
    [
      [
        "Accept the duel",
        {
          Respect: 8,
        },
        "I fired into the air at dawn and honor was satisfied.",
        0.6,
        {
          Health: -15,
          Respect: 5,
        },
        "I met him at dawn and took a ball in the shoulder.",
      ],
      [
        "Apologize",
        {
          Respect: -6,
        },
        "I apologized and was called a coward in the newspaper.",
      ],
    ],
  ],
  [
    18,
    90,
    "Town Fire",
    "1f525",
    "Fire Brigade",
    "The fire bell rings; a blaze has broken out on Main Street.",
    [
      [
        "Join the bucket line",
        {
          Respect: 6,
          Health: -3,
        },
        "I passed buckets in the line until the fire was out.",
      ],
      [
        "Save your own goods",
        {
          Respect: -3,
        },
        "I ran home to drag my own goods into the street.",
      ],
    ],
  ],
  [
    20,
    90,
    "Spring Flood",
    "1f30a",
    "The Weather",
    "The river has burst its banks and water is rising toward your door.",
    [
      [
        "Move to the loft",
        {
          Health: -2,
        },
        "I hauled what I could to the loft and waited out the flood.",
      ],
      [
        "Save the livestock",
        {
          Respect: 4,
          Health: -6,
        },
        "I waded out to save the livestock and nearly drowned.",
      ],
    ],
  ],
  [
    20,
    90,
    "Blizzard",
    "2744-fe0f",
    "The Weather",
    "A howling blizzard has buried the road and the woodpile is running low.",
    [
      [
        "Burn the furniture",
        {
          Health: 2,
          Happiness: -4,
        },
        "I burned two chairs to keep warm through the blizzard.",
      ],
      [
        "Trek to the woodpile",
        {
          Health: -6,
        },
        "I tied a rope to the door and trekked to the woodpile in the storm.",
      ],
    ],
  ],
  [
    20,
    75,
    "Wolves at Night",
    "1f415",
    "The Weather",
    "Wolves have been howling near the pasture and a lamb went missing.",
    [
      [
        "Sit up with the rifle",
        {
          Health: -2,
          Respect: 3,
        },
        "I sat up all night with my rifle and drove the wolves off.",
      ],
      ["Bar the barn door", {}, "I barred the barn door and hoped for the best."],
    ],
  ],
  [
    20,
    75,
    "Thrown Shoe",
    "1f40e",
    "Your Horse",
    "Your horse has thrown a shoe halfway to market.",
    [
      [
        "Walk to the smithy",
        {
          money: -50,
          Health: -2,
        },
        "I led my horse three miles to the blacksmith.",
      ],
      [
        "Ride on anyway",
        {
          money: -500,
        },
        "I rode on and my horse came up lame.",
      ],
    ],
  ],
  [
    25,
    60,
    "Good Harvest",
    "1f33e",
    "The Harvest",
    "The wheat stands tall and golden; this year's harvest looks to be the best in memory.",
    [
      [
        "Sell it all",
        {
          money: 2500,
          Happiness: 6,
        },
        "I sold the whole harvest at a fine price.",
      ],
      [
        "Store some for winter",
        {
          money: 1200,
          Smarts: 2,
        },
        "I sold half the harvest and filled the root cellar with the rest.",
      ],
    ],
  ],
  [
    25,
    70,
    "Locust Year",
    "1f41b",
    "The Weather",
    "Clouds of grasshoppers descend on the fields and strip the crops bare.",
    [
      [
        "Fight them with fire",
        {
          Health: -4,
          money: -500,
        },
        "I burned smudge fires all week and saved a few rows.",
      ],
      [
        "Pray for rain",
        {
          money: -1500,
          Happiness: -6,
        },
        "I prayed while the locusts ate every last stalk.",
      ],
    ],
  ],
  [
    30,
    75,
    "Debtor's Notice",
    "1f4dd",
    "The Sheriff",
    "The sheriff serves you notice of an unpaid debt to the general store.",
    [
      [
        "Pay it off",
        {
          money: -1000,
        },
        "I paid my debt in full at the store.",
      ],
      [
        "Skip town",
        {
          Respect: -6,
          Happiness: -4,
        },
        "I skipped town by night to escape the debt.",
      ],
    ],
  ],
  [
    40,
    80,
    "Inheritance Squabble",
    "2696-fe0f",
    "The Lawyer",
    "Your late uncle's will has left the farm to be split, and your cousins are already quarreling.",
    [
      [
        "Take your share",
        {
          money: 3000,
          Respect: -3,
        },
        "I took my share of the farm money and my cousins stopped writing.",
      ],
      [
        "Give it up",
        {
          Respect: 6,
          Happiness: 3,
        },
        "I signed away my share for the sake of family peace.",
      ],
    ],
  ],
  [
    40,
    95,
    "Mourning Clothes",
    "26b0-fe0f",
    "The Undertaker",
    "A dear neighbor has died, and custom says you should wear black and sit with the body.",
    [
      [
        "Sit the wake",
        {
          Respect: 5,
          Happiness: -3,
        },
        "I sat up all night at the wake and wore black for a month.",
      ],
      [
        "Send flowers only",
        {
          money: -50,
        },
        "I sent a wreath and kept my distance.",
      ],
    ],
  ],
  [
    50,
    95,
    "Grandchildren Visit",
    "1f476",
    "Your Grandchildren",
    "Your grandchildren arrive by wagon and beg you for a story.",
    [
      [
        "Tell a tall tale",
        {
          Happiness: 8,
        },
        "I told the grandchildren about the bear I once wrestled.",
      ],
      [
        "Give them pennies",
        {
          money: -20,
          Happiness: 5,
        },
        "I gave each grandchild a penny for candy.",
      ],
    ],
  ],
  [
    65,
    100,
    "Ear Trumpet",
    "1f442",
    "The Doctor",
    "The doctor says you have grown hard of hearing and suggests an ear trumpet.",
    [
      [
        "Buy the trumpet",
        {
          money: -200,
          Happiness: 3,
        },
        "I bought a brass ear trumpet and heard the birds again.",
      ],
      [
        "Refuse it",
        {
          Happiness: -3,
        },
        "I refused the ear trumpet and nodded along to everything.",
      ],
    ],
  ],
  [
    60,
    100,
    "A Cane",
    "1f474",
    "The Whittler",
    "The carpenter offers to carve you a handsome hickory cane.",
    [
      [
        "Buy it",
        {
          money: -100,
          Health: 3,
        },
        "I bought a hickory cane and walked steadier for it.",
      ],
      [
        "Make do",
        {
          Health: -3,
        },
        "I refused the cane and took a tumble on the porch steps.",
      ],
    ],
  ],
  [
    60,
    100,
    "Pension Letter",
    "1f4e8",
    "The Pension Office",
    "A letter arrives from the pension office about your service years ago.",
    [
      [
        "Fill out the papers",
        {
          money: 1200,
          Happiness: 4,
        },
        "I filled out the pension papers and a check came by post.",
      ],
      ["Ignore it", {}, "I tossed the letter in the stove."],
    ],
  ],
  [
    55,
    100,
    "Writing the Will",
    "1f58b-fe0f",
    "The Lawyer",
    "The family lawyer suggests it is time you put your affairs in order.",
    [
      [
        "Write the will",
        {
          money: -300,
          Smarts: 2,
        },
        "I wrote my will and divided my land fairly.",
      ],
      ["Put it off", {}, "I told the lawyer I had plenty of years left."],
    ],
  ],
  [
    70,
    100,
    "Rheumatism",
    "1f9d3",
    "Your Joints",
    "Your joints ache worse with every cold morning.",
    [
      [
        "Soak in a hot tub",
        {
          Health: 4,
        },
        "I soaked my old bones in a hot tub by the stove.",
      ],
      [
        "Rub on liniment",
        {
          money: -25,
          Health: 2,
        },
        "I rubbed horse liniment on my knees and smelled like a stable.",
      ],
    ],
  ],
  [
    60,
    100,
    "Old Portrait",
    "1f4f7",
    "The Photographer",
    "A traveling photographer offers to make a daguerreotype portrait for the family.",
    [
      [
        "Sit for it",
        {
          money: -200,
          Happiness: 5,
        },
        "I sat stiff as a board for the photographer and the portrait came out fine.",
      ],
      ["Decline", {}, "I declined; the family will remember me without it."],
    ],
  ],
  [
    75,
    100,
    "Old Age Birthday",
    "1f382",
    "Your Family",
    "The whole family gathers to mark another birthday, amazed you are still going strong.",
    [
      [
        "Make a speech",
        {
          Happiness: 8,
          Respect: 4,
        },
        "I made a speech at my birthday supper and nobody dared interrupt.",
      ],
      [
        "Eat cake quietly",
        {
          Happiness: 5,
        },
        "I ate my cake in my rocking chair and smiled at everyone.",
      ],
    ],
  ],
  [
    30,
    65,
    "Temperance Ladies",
    "1f6ab",
    "Temperance Society",
    "The temperance ladies are marching down Main Street and ask you to sign the pledge against strong drink.",
    [
      [
        "Sign the pledge",
        {
          Health: 4,
          Respect: 4,
          Happiness: -2,
        },
        "I signed the temperance pledge and poured my jug into the creek.",
      ],
      [
        "Head to the saloon",
        {
          Happiness: 4,
          Respect: -4,
        },
        "I tipped my hat to the ladies and went straight to the saloon.",
      ],
    ],
  ],
  [
    1,
    3,
    "Teething",
    "1f476",
    "Your Mother",
    "Your gums ache with a new tooth, and Mother offers you a rag soaked in cold chamomile tea.",
    [
      [
        "Chew the rag",
        {
          Happiness: 3,
        },
        "I gnawed on a cold chamomile rag and my teeth felt better.",
      ],
      [
        "Fuss all night",
        {
          Happiness: -4,
          Health: -1,
        },
        "I fussed all night with a sore tooth and nobody slept.",
      ],
    ],
  ],
  [
    1,
    3,
    "Cradle Song",
    "1f319",
    "Your Grandmother",
    "Grandmother rocks the wooden cradle by the fire and hums an old ballad.",
    [
      [
        "Fall asleep",
        {
          Happiness: 5,
          Health: 2,
        },
        "I fell asleep to Grandmother humming by the fire.",
      ],
      [
        "Kick off the blanket",
        {
          Happiness: 2,
          Health: -2,
        },
        "I kicked off my blanket and caught a chill.",
      ],
    ],
  ],
  [
    2,
    4,
    "Corn Husk Doll",
    "1f33e",
    "Your Sister",
    "Your big sister folded a little doll out of dried corn husks and gave it to you.",
    [
      [
        "Carry it everywhere",
        {
          Happiness: 7,
        },
        "I carried my corn husk doll everywhere I went.",
      ],
      [
        "Feed it to the goat",
        {
          Happiness: 3,
          Respect: -1,
        },
        "I let the goat eat my corn husk doll.",
      ],
    ],
  ],
  [
    2,
    4,
    "Wooden Spoon",
    "1f37d-fe0f",
    "The Kitchen",
    "You found a wooden spoon and an empty pot on the kitchen floor.",
    [
      [
        "Bang the pot",
        {
          Happiness: 6,
        },
        "I banged on the pot like a drummer until Mother took it away.",
      ],
      [
        "Stir pretend stew",
        {
          Happiness: 4,
          Smarts: 1,
        },
        "I stirred a pretend stew just like Mother.",
      ],
    ],
  ],
  [
    2,
    5,
    "The Goat",
    "1f404",
    "The Barnyard",
    "The nanny goat has her head through the fence and is nibbling at your pinafore.",
    [
      [
        "Pat her nose",
        {
          Happiness: 5,
        },
        "I patted the goat on the nose and she bleated at me.",
      ],
      [
        "Pull away",
        {
          Happiness: -2,
          Looks: -1,
        },
        "I pulled away and the goat tore a hole in my pinafore.",
      ],
    ],
  ],
  [
    2,
    5,
    "Lost in the Corn",
    "1f33e",
    "The Cornfield",
    "You wandered into the tall corn and every row looks the same.",
    [
      [
        "Shout for Father",
        {
          Happiness: 2,
        },
        "I hollered until Father found me in the cornfield.",
      ],
      [
        "Follow the rows",
        {
          Smarts: 2,
        },
        "I followed a row of corn all the way back to the house.",
        0.6,
        {
          Happiness: -6,
        },
        "I wandered in circles until dark and cried myself hoarse.",
      ],
    ],
  ],
  [
    3,
    5,
    "Molasses Spill",
    "1f36c",
    "The Pantry",
    "You climbed onto a stool and tipped the molasses jug onto the pantry floor.",
    [
      [
        "Lick your fingers",
        {
          Happiness: 6,
          Respect: -2,
        },
        "I licked molasses off my fingers before anyone saw.",
      ],
      [
        "Run and tell Mother",
        {
          Respect: 2,
          Happiness: -2,
        },
        "I told Mother about the molasses and helped mop it up.",
      ],
    ],
  ],
  [
    3,
    5,
    "Sunday Clothes",
    "1f454",
    "Your Mother",
    "Mother is buttoning you into your stiff Sunday clothes and they itch something terrible.",
    [
      [
        "Sit still",
        {
          Respect: 2,
          Happiness: -2,
        },
        "I sat still in my itchy Sunday clothes all through the sermon.",
      ],
      [
        "Wriggle out of them",
        {
          Happiness: 3,
          Respect: -3,
        },
        "I wriggled out of my Sunday collar during the hymns.",
      ],
    ],
  ],
  [
    3,
    6,
    "Whooping Cough",
    "1f912",
    "The Doctor",
    "You have a cough that ends in a terrible whoop, and the doctor says it is whooping cough.",
    [
      [
        "Breathe the steam",
        {
          Health: -3,
        },
        "I breathed steam from a kettle until the whooping cough eased.",
      ],
      [
        "Take the onion syrup",
        {
          Health: -4,
          Happiness: -2,
        },
        "Mother dosed me with onion syrup and I coughed for weeks.",
        0.5,
        {
          Health: 1,
        },
        "Mother's onion syrup actually helped my cough.",
      ],
    ],
  ],
  [
    3,
    6,
    "The Baby Arrives",
    "1f476",
    "Your Father",
    "Father says the stork has brought you a new baby brother in the night.",
    [
      [
        "Peek in the cradle",
        {
          Happiness: 5,
        },
        "I peeked at my new baby brother in the cradle.",
      ],
      [
        "Ask where the stork went",
        {
          Smarts: 1,
          Happiness: 3,
        },
        "I asked where the stork went and Father changed the subject.",
      ],
    ],
  ],
  [
    3,
    6,
    "Fireflies",
    "2728",
    "The Meadow",
    "The meadow is full of fireflies blinking in the summer dusk.",
    [
      [
        "Catch them in a jar",
        {
          Happiness: 7,
        },
        "I caught a jar full of fireflies and set it by my bed.",
      ],
      [
        "Chase them barefoot",
        {
          Happiness: 6,
          Health: 1,
        },
        "I chased fireflies barefoot until it was dark.",
      ],
    ],
  ],
  [
    4,
    6,
    "Sassafras Tea",
    "2615",
    "Your Grandmother",
    "Grandmother says a cup of sassafras tea will thin your blood for spring.",
    [
      [
        "Drink it down",
        {
          Health: 2,
        },
        "I drank Grandmother's sassafras tea without complaint.",
      ],
      [
        "Spit it out",
        {
          Happiness: 1,
          Respect: -2,
        },
        "I spat out the sassafras tea and Grandmother tutted.",
      ],
    ],
  ],
  [
    4,
    6,
    "Picture Book",
    "1f4d6",
    "Your Aunt",
    "Your aunt sent a picture book from the city with colored engravings of faraway lands.",
    [
      [
        "Study every page",
        {
          Smarts: 4,
          Happiness: 3,
        },
        "I studied every picture of camels and pyramids in my new book.",
      ],
      [
        "Color in the pictures",
        {
          Happiness: 5,
          Respect: -1,
        },
        "I colored in the engravings with charcoal from the stove.",
      ],
    ],
  ],
  [
    4,
    7,
    "Feeding the Pigs",
    "1f404",
    "Your Father",
    "Father hands you the slop bucket and points at the pigpen.",
    [
      [
        "Pour it in the trough",
        {
          Respect: 2,
        },
        "I fed the pigs without spilling a drop.",
        0.7,
        {
          Looks: -3,
          Happiness: -2,
        },
        "I slipped in the pigpen mud and came out filthy.",
      ],
      [
        "Make the pigs race",
        {
          Happiness: 5,
        },
        "I made the pigs race for the slop and laughed myself silly.",
      ],
    ],
  ],
  [
    4,
    7,
    "Bedtime Prayers",
    "1f64f",
    "Your Mother",
    "Mother kneels beside your bed and waits for you to say your prayers.",
    [
      [
        "Say them properly",
        {
          Respect: 2,
          Happiness: 2,
        },
        "I said my prayers properly and Mother kissed my head.",
      ],
      [
        "Pray for a pony",
        {
          Happiness: 3,
        },
        "I prayed hard for a pony of my own.",
      ],
    ],
  ],
  [
    4,
    7,
    "The Peddler's Cart",
    "1f6d2",
    "A Tin Peddler",
    "The tin peddler's cart rattles up the lane, hung with pots, pans and ribbons.",
    [
      [
        "Beg for a ribbon",
        {
          Happiness: 4,
          Looks: 1,
        },
        "Mother bought me a ribbon from the tin peddler.",
        0.5,
        {
          Happiness: -2,
        },
        "I begged for a ribbon but Mother said we could not spare it.",
      ],
      [
        "Pet his mule",
        {
          Happiness: 4,
        },
        "I fed the peddler's mule a carrot.",
      ],
    ],
  ],
  [
    4,
    8,
    "Snowball Fight",
    "2744-fe0f",
    "peer",
    "{n} hits you square in the back with a snowball on the way home.",
    [
      [
        "Fire back",
        {
          Happiness: 7,
          friend: 1,
        },
        "I had a grand snowball fight with {n} in the lane.",
      ],
      [
        "Run home crying",
        {
          Happiness: -3,
        },
        "I ran home with snow down my collar.",
      ],
    ],
  ],
  [
    4,
    8,
    "Snake in the Woodpile",
    "1f40d",
    "The Woodpile",
    "A snake slithered out of the woodpile right where you were fetching kindling.",
    [
      [
        "Yell for Father",
        {
          Respect: 1,
        },
        "I yelled for Father and he dispatched the snake with a hoe.",
      ],
      [
        "Poke it with a stick",
        {
          Happiness: 3,
        },
        "I poked the snake with a stick and it slid away.",
        0.7,
        {
          Health: -8,
        },
        "I poked the snake and it bit my hand.",
      ],
    ],
  ],
  [
    5,
    7,
    "Making Soap",
    "1f9fc",
    "Your Mother",
    "Mother is boiling lye and fat in the big iron kettle to make soap, and says to stand well back.",
    [
      [
        "Watch from the porch",
        {
          Smarts: 2,
        },
        "I watched Mother make soap from a safe distance.",
      ],
      [
        "Stir the kettle",
        {
          Respect: 2,
        },
        "I helped stir the soap kettle.",
        0.7,
        {
          Health: -6,
        },
        "A splash of lye burned my arm.",
      ],
    ],
  ],
  [
    5,
    7,
    "Primer Lesson",
    "1f4dd",
    "The Schoolmistress",
    "The schoolmistress points to the alphabet chart and asks you to say your letters.",
    [
      [
        "Recite them all",
        {
          Smarts: 3,
          Respect: 2,
        },
        "I recited my letters from A to Izzard.",
      ],
      [
        "Sing them",
        {
          Happiness: 3,
          Smarts: 2,
        },
        "I sang my letters and the little ones joined in.",
      ],
    ],
  ],
  [
    5,
    8,
    "Tin Soldiers",
    "1f482",
    "peer",
    "{n} brought a box of painted tin soldiers to trade.",
    [
      [
        "Trade your marbles",
        {
          Happiness: 5,
          friend: 1,
        },
        "I traded {n} my marbles for two tin soldiers.",
      ],
      [
        "Play war together",
        {
          Happiness: 6,
          friend: 1,
        },
        "I played war with {n} and {his} tin soldiers all afternoon.",
      ],
    ],
  ],
  [
    5,
    8,
    "Chickenpox Season",
    "1f912",
    "Your Mother",
    "Half the children at church have the chickenpox, and Mother wants you to catch it early and be done with it.",
    [
      [
        "Visit the sick cousins",
        {
          Health: -4,
          Happiness: -2,
        },
        "Mother sent me to play with my spotty cousins and I caught it too.",
      ],
      [
        "Hide in the barn",
        {
          Happiness: 3,
        },
        "I hid in the barn until the chickenpox visit was over.",
      ],
    ],
  ],
  [
    5,
    8,
    "Grandfather's Watch",
    "231a",
    "Your Grandfather",
    "Grandfather lets you hold his gold pocket watch and listen to it tick.",
    [
      [
        "Hold it gently",
        {
          Happiness: 4,
          Respect: 2,
        },
        "I held Grandfather's watch like it was made of glass.",
      ],
      [
        "Open the back",
        {
          Smarts: 3,
        },
        "I opened the back of the watch to see the little wheels.",
        0.5,
        {
          Respect: -4,
        },
        "I opened the watch and a tiny spring flew out.",
      ],
    ],
  ],
  [
    5,
    9,
    "Tadpoles",
    "1f438",
    "The Creek",
    "The creek shallows are black with wriggling tadpoles.",
    [
      [
        "Fill a bucket",
        {
          Happiness: 6,
          Smarts: 1,
        },
        "I kept a bucket of tadpoles and watched them grow legs.",
      ],
      [
        "Wade in barefoot",
        {
          Happiness: 5,
          Health: -1,
        },
        "I waded in the creek after tadpoles and cut my foot on a rock.",
      ],
    ],
  ],
  [
    5,
    9,
    "Blackberry Picking",
    "1f9fa",
    "Your Mother",
    "Mother hands you a pail to pick blackberries along the fence rows.",
    [
      [
        "Fill the pail",
        {
          Respect: 2,
          Happiness: 3,
        },
        "I filled the pail with blackberries for Mother's cobbler.",
      ],
      [
        "Eat as you pick",
        {
          Happiness: 6,
          Respect: -1,
        },
        "I ate more blackberries than I picked and came home purple.",
      ],
      [
        "Wander off",
        {
          Happiness: 2,
        },
        "I wandered off and got scratched by brambles.",
        0.6,
        {
          Health: -3,
        },
        "I wandered into a patch of poison ivy.",
      ],
    ],
  ],
  [
    5,
    9,
    "Christmas Orange",
    "1f34e",
    "Christmas Morning",
    "There is a real orange in the toe of your Christmas stocking, the first you have ever had.",
    [
      [
        "Eat it slowly",
        {
          Happiness: 9,
        },
        "I ate my Christmas orange one slice at a time.",
      ],
      [
        "Share it",
        {
          Happiness: 6,
          Respect: 3,
        },
        "I shared my Christmas orange with my little brother.",
      ],
      [
        "Save the peel",
        {
          Happiness: 4,
        },
        "I kept the orange peel to smell for weeks.",
      ],
    ],
  ],
  [
    5,
    10,
    "Magic Lantern",
    "1f3aa",
    "The Church Hall",
    "A traveling showman has a magic lantern that throws colored pictures on a sheet in the church hall.",
    [
      [
        "Sit in front",
        {
          Happiness: 8,
          Smarts: 2,
        },
        "I sat right up front for the magic lantern show.",
      ],
      [
        "Try to touch the picture",
        {
          Happiness: 4,
          Respect: -1,
        },
        "I tried to grab the pictures on the sheet and everyone laughed.",
      ],
    ],
  ],
  [
    6,
    8,
    "Copybook",
    "270d-fe0f",
    "The Schoolmaster",
    "The schoolmaster wants a full page of copperplate handwriting in your copybook by noon.",
    [
      [
        "Write it carefully",
        {
          Smarts: 3,
          Respect: 2,
        },
        "I copied a perfect page of copperplate.",
        0.6,
        {
          Happiness: -3,
        },
        "I blotted ink all over my copybook.",
      ],
      [
        "Draw in the margins",
        {
          Happiness: 4,
          Respect: -2,
        },
        "I drew horses in the margins of my copybook.",
      ],
    ],
  ],
  [
    6,
    9,
    "Muddy Boots",
    "1f97e",
    "Your Mother",
    "You tracked mud across Mother's freshly scrubbed floor.",
    [
      [
        "Scrub it yourself",
        {
          Respect: 3,
        },
        "I scrubbed the floor on my hands and knees.",
      ],
      [
        "Blame the dog",
        {
          Respect: -2,
        },
        "I blamed the dog for the muddy floor.",
        0.5,
        {
          Respect: -4,
          Happiness: -3,
        },
        "Mother saw my boot prints and I got a switching.",
      ],
    ],
  ],
  [
    6,
    9,
    "Ghost Story",
    "1f47b",
    "Your Uncle",
    "Your uncle tells a ghost story about a headless horseman by the light of the fire.",
    [
      [
        "Beg for another",
        {
          Happiness: 6,
        },
        "I begged my uncle for another ghost story.",
      ],
      [
        "Hide under the table",
        {
          Happiness: -2,
        },
        "I hid under the table and could not sleep that night.",
      ],
    ],
  ],
  [
    6,
    9,
    "Mumps",
    "1f912",
    "The Doctor",
    "Your cheeks have swelled up like a chipmunk and the doctor says it is the mumps.",
    [
      [
        "Eat broth",
        {
          Health: -3,
        },
        "I sipped broth through the mumps until the swelling went down.",
      ],
      [
        "Sneak a pickle",
        {
          Health: -5,
          Happiness: 2,
        },
        "I sneaked a sour pickle and my swollen jaw ached terribly.",
      ],
    ],
  ],
  [
    6,
    10,
    "Quilt Fort",
    "1f6cf-fe0f",
    "peer",
    "{n} is over and wants to build a fort out of every quilt in the house.",
    [
      [
        "Build it",
        {
          Happiness: 8,
          friend: 1,
        },
        "I built a quilt fort with {n} in the parlor.",
        0.6,
        {
          Respect: -3,
        },
        "Mother made us fold every quilt back up.",
      ],
      [
        "Play outside instead",
        {
          Happiness: 4,
          friend: 1,
        },
        "I played tag with {n} in the yard instead.",
      ],
    ],
  ],
  [
    6,
    10,
    "Stone Bruise",
    "1f97e",
    "The Lane",
    "You went barefoot all summer and stepped hard on a sharp stone.",
    [
      [
        "Hop home",
        {
          Health: -2,
          Happiness: -2,
        },
        "I hopped home on one foot with a stone bruise.",
      ],
      [
        "Walk it off",
        {
          Health: -3,
          Respect: 2,
        },
        "I walked off my stone bruise without a tear.",
      ],
    ],
  ],
  [
    6,
    10,
    "Writing a Letter",
    "1f4e8",
    "Your Mother",
    "Mother says you are old enough to write your own letter to Grandmother back East.",
    [
      [
        "Write a long letter",
        {
          Smarts: 3,
          Happiness: 3,
        },
        "I wrote Grandmother a whole page about the farm.",
      ],
      [
        "Draw her a picture",
        {
          Happiness: 4,
        },
        "I drew Grandmother a picture of our cow.",
      ],
    ],
  ],
  [
    6,
    10,
    "Tag at Recess",
    "1f3c3",
    "peer",
    "The whole schoolyard is playing tag, and {n} just tagged you.",
    [
      [
        "Chase {him} down",
        {
          Happiness: 6,
          Health: 2,
          friend: 1,
        },
        "I chased {n} all over the schoolyard.",
      ],
      ["Sit on the steps", {}, "I sat on the schoolhouse steps and watched."],
    ],
  ],
  [
    6,
    11,
    "Croup",
    "1f912",
    "Your Mother",
    "You woke barking like a seal, and Mother says it is the croup.",
    [
      [
        "Sit in the steamy kitchen",
        {
          Health: -2,
        },
        "Mother sat me by a steaming kettle until the croup eased.",
      ],
      [
        "Take a spoon of goose grease",
        {
          Health: -2,
          Happiness: -3,
        },
        "Mother rubbed goose grease on my chest and I smelled awful.",
      ],
    ],
  ],
  [
    6,
    11,
    "Flag Day",
    "1f3f3-fe0f",
    "The Schoolmaster",
    "The schoolmaster wants you to carry the flag at the front of the parade.",
    [
      [
        "Carry it proudly",
        {
          Respect: 4,
          Happiness: 5,
        },
        "I carried the flag at the head of the parade.",
      ],
      ["Let someone else", {}, "I let the older boy carry the flag."],
    ],
  ],
  [
    6,
    11,
    "Whittling",
    "1fa93",
    "Your Grandfather",
    "Grandfather hands you his pocketknife and a piece of soft pine to whittle.",
    [
      [
        "Carve a whistle",
        {
          Smarts: 3,
          Happiness: 4,
        },
        "I whittled a willow whistle that actually blew.",
        0.6,
        {
          Health: -4,
        },
        "The knife slipped and I cut my thumb.",
      ],
      [
        "Carve a little dog",
        {
          Happiness: 5,
        },
        "I whittled a lumpy little dog for my shelf.",
      ],
    ],
  ],
  [
    6,
    11,
    "Corn Shucking",
    "1f33e",
    "The Neighbors",
    "The neighbors are holding a corn-shucking bee, and whoever finds a red ear gets a prize.",
    [
      [
        "Shuck fast",
        {
          Happiness: 5,
          Health: 1,
        },
        "I shucked a mountain of corn at the bee.",
        0.3,
        {
          Happiness: 9,
        },
        "I found a red ear of corn and won the prize.",
      ],
      [
        "Eat the doughnuts",
        {
          Happiness: 6,
        },
        "I ate doughnuts and cider while the grown-ups shucked.",
      ],
    ],
  ],
  [
    6,
    12,
    "Lame Lamb",
    "1f404",
    "The Pasture",
    "A lamb in the pasture is limping, and its mother has wandered off.",
    [
      [
        "Carry it to the barn",
        {
          Happiness: 5,
          Respect: 3,
        },
        "I carried the lame lamb to the barn and bottle-fed it.",
      ],
      [
        "Fetch Father",
        {
          Respect: 2,
        },
        "I ran to fetch Father about the lame lamb.",
      ],
    ],
  ],
  [
    6,
    12,
    "Valentine",
    "1f48c",
    "peer",
    "{n} left a lace paper valentine in your desk at school.",
    [
      [
        "Make one back",
        {
          Happiness: 6,
          friend: 1,
        },
        "I made {n} a paper valentine in return.",
      ],
      [
        "Blush and hide it",
        {
          Happiness: 3,
        },
        "I hid {n}'s valentine in my primer.",
      ],
      [
        "Show the class",
        {
          Respect: -3,
        },
        "I showed the valentine around and {n} cried.",
      ],
    ],
  ],
  [
    7,
    9,
    "Lice Comb",
    "1f62c",
    "Your Mother",
    "The whole schoolhouse has lice, and Mother is coming at you with a fine-toothed comb and kerosene.",
    [
      [
        "Sit still",
        {
          Health: 1,
          Happiness: -3,
        },
        "I sat still while Mother combed kerosene through my hair.",
      ],
      [
        "Run for the creek",
        {
          Happiness: 2,
          Respect: -2,
        },
        "I ran to the creek, but Mother caught me anyway.",
      ],
    ],
  ],
  [
    7,
    10,
    "Ciphering Match",
    "1f4dd",
    "The Schoolmaster",
    "The schoolmaster is holding a ciphering match at the blackboard, and you are up against the miller's son.",
    [
      [
        "Work it carefully",
        {
          Smarts: 4,
          Respect: 2,
        },
        "I won the ciphering match at the blackboard.",
        0.5,
        {
          Happiness: -3,
        },
        "The miller's son beat me at ciphering.",
      ],
      [
        "Count on your fingers",
        {
          Smarts: 1,
        },
        "I counted on my fingers and the class snickered.",
      ],
    ],
  ],
  [
    7,
    10,
    "Hen Pecked",
    "1f414",
    "The Henhouse",
    "The broody hen will not let you near her eggs.",
    [
      [
        "Reach under anyway",
        {
          Respect: 2,
          Health: -1,
        },
        "I got the eggs, and a few pecks for my trouble.",
      ],
      [
        "Wait for her to leave",
        {
          Smarts: 2,
        },
        "I waited until the hen got up and then took the eggs.",
      ],
    ],
  ],
  [
    7,
    11,
    "Trading Cards",
    "1f0cf",
    "peer",
    "{n} has a stack of colored trade cards from the general store and wants to swap.",
    [
      [
        "Swap your best one",
        {
          Happiness: 5,
          friend: 1,
        },
        "I swapped trade cards with {n}.",
      ],
      ["Keep your collection", {}, "I kept my trade cards to myself."],
    ],
  ],
  [
    7,
    11,
    "Spring Planting",
    "1f331",
    "Your Father",
    "Father wants you to walk behind him and drop seed corn in every furrow.",
    [
      [
        "Plant every row",
        {
          Health: 2,
          Respect: 3,
        },
        "I planted seed corn behind Father all day.",
      ],
      [
        "Throw a handful at the crows",
        {
          Happiness: 4,
          Respect: -2,
        },
        "I threw seed at the crows and Father was not pleased.",
      ],
    ],
  ],
  [
    7,
    11,
    "Lightning Bugs and Lies",
    "1f4ac",
    "peer",
    "{n} swears that a hair from a horse's tail will turn into a snake if you leave it in a rain barrel.",
    [
      [
        "Try it",
        {
          Happiness: 4,
          Smarts: 1,
          friend: 1,
        },
        "I put a horse hair in the rain barrel with {n} and waited.",
      ],
      [
        "Call {him} a fibber",
        {
          Respect: 1,
        },
        "I told {n} that was the silliest thing I ever heard.",
      ],
    ],
  ],
  [
    7,
    11,
    "Ice House",
    "1f9ca",
    "Your Father",
    "Father is cutting blocks of ice from the frozen pond to pack in sawdust in the ice house.",
    [
      [
        "Help haul ice",
        {
          Health: 2,
          Respect: 3,
        },
        "I helped haul ice blocks to the ice house.",
      ],
      [
        "Slide on the pond",
        {
          Happiness: 6,
        },
        "I slid across the pond while Father worked.",
        0.7,
        {
          Health: -5,
        },
        "I slid onto thin ice and plunged into the freezing water.",
      ],
    ],
  ],
  [
    7,
    12,
    "Diphtheria Scare",
    "1f912",
    "The Doctor",
    "Diphtheria is going round the county, and the doctor has closed the schoolhouse.",
    [
      [
        "Stay home and pray",
        {
          Health: 2,
          Happiness: -3,
        },
        "I stayed home until the diphtheria passed.",
      ],
      [
        "Sneak out to play",
        {
          Happiness: 3,
          Health: -8,
        },
        "I sneaked out to play and came down terribly sick.",
        0.5,
        {
          Happiness: 4,
        },
        "I sneaked out to play and somehow stayed well.",
      ],
    ],
  ],
  [
    7,
    12,
    "Peppermint Stick",
    "1f36d",
    "The General Store",
    "The storekeeper offers you a peppermint stick if you sweep his porch.",
    [
      [
        "Sweep the porch",
        {
          Happiness: 5,
          Respect: 2,
        },
        "I swept the store porch and earned a peppermint stick.",
      ],
      [
        "Ask for a penny instead",
        {
          money: 1,
        },
        "I swept the porch for a penny.",
      ],
    ],
  ],
  [
    7,
    12,
    "Tree House",
    "1f333",
    "peer",
    "{n} wants to nail boards up the big oak and build a lookout.",
    [
      [
        "Build it together",
        {
          Happiness: 7,
          Smarts: 1,
          friend: 1,
        },
        "I built a lookout in the big oak with {n}.",
        0.7,
        {
          Health: -6,
        },
        "A board gave way and I fell out of the oak.",
      ],
      [
        "Keep watch below",
        {
          Happiness: 3,
          friend: 1,
        },
        "I handed boards up to {n} from the ground.",
      ],
    ],
  ],
  [
    7,
    12,
    "Lamp Chimney",
    "1fa94",
    "Your Mother",
    "It is your job to wash the soot off the kerosene lamp chimneys.",
    [
      [
        "Polish them clean",
        {
          Respect: 2,
        },
        "I polished every lamp chimney until it shone.",
      ],
      [
        "Rush it",
        {},
        "I rushed through the lamp chimneys.",
        0.6,
        {
          Health: -3,
          Respect: -2,
        },
        "I dropped a lamp chimney and it shattered.",
      ],
    ],
  ],
  [
    7,
    12,
    "Mud Pies",
    "1f967",
    "peer",
    "{n} has set up a bakery of mud pies along the fence and wants you to buy one with a button.",
    [
      [
        "Buy a pie",
        {
          Happiness: 5,
          friend: 1,
        },
        "I bought a mud pie from {n} with my best button.",
      ],
      [
        "Open a rival bakery",
        {
          Happiness: 6,
          Smarts: 1,
        },
        "I opened a rival mud pie bakery next to {n}.",
      ],
    ],
  ],
  [
    8,
    10,
    "Lost Mitten",
    "1f9e4",
    "Your Mother",
    "You came home from school with only one of the mittens Mother knitted.",
    [
      [
        "Go back and look",
        {
          Respect: 2,
          Health: -1,
        },
        "I trudged back through the snow and found my mitten.",
      ],
      [
        "Confess",
        {
          Happiness: -3,
        },
        "I confessed and Mother sighed and knitted another.",
      ],
    ],
  ],
  [
    8,
    11,
    "Rope Swing",
    "1f333",
    "peer",
    "{n} has tied a rope swing to the sycamore over the creek.",
    [
      [
        "Swing out and let go",
        {
          Happiness: 8,
          friend: 1,
        },
        "I swung out over the creek and dropped in with a splash.",
        0.8,
        {
          Health: -5,
        },
        "I let go too early and landed on the rocks.",
      ],
      ["Just watch", {}, "I watched {n} swing over the creek."],
    ],
  ],
  [
    8,
    12,
    "Scarlet Fever Quarantine",
    "1f6ab",
    "The Health Officer",
    "The health officer nailed a quarantine sign on your neighbor's door for scarlet fever.",
    [
      [
        "Leave food on the step",
        {
          Respect: 4,
        },
        "I left a basket of food on the quarantined neighbor's step.",
      ],
      [
        "Stay far away",
        {
          Health: 1,
        },
        "I crossed the road every time I passed the quarantined house.",
      ],
    ],
  ],
  [
    8,
    12,
    "Geography Bee",
    "1f5fa-fe0f",
    "The Schoolmistress",
    "The schoolmistress asks you to point to Constantinople on the big wall map.",
    [
      [
        "Point boldly",
        {
          Smarts: 3,
          Respect: 2,
        },
        "I found Constantinople on the map without hesitating.",
        0.5,
        {
          Happiness: -3,
        },
        "I pointed to Spain and the class giggled.",
      ],
      [
        "Admit you don't know",
        {
          Smarts: 1,
        },
        "I admitted I didn't know and learned where it was.",
      ],
    ],
  ],
  [
    8,
    12,
    "Plowing Lesson",
    "1f402",
    "Your Father",
    "Father says it is time you learned to handle the plow behind the oxen.",
    [
      [
        "Grip the handles",
        {
          Health: 3,
          Respect: 3,
        },
        "I plowed my first crooked furrow behind the oxen.",
      ],
      [
        "Ask to drive the team",
        {
          Smarts: 2,
        },
        "I drove the oxen while Father held the plow.",
      ],
    ],
  ],
  [
    8,
    12,
    "Wasps' Nest",
    "1f41d",
    "peer",
    "{n} dares you to knock down the wasps' nest under the barn eaves.",
    [
      [
        "Knock it down",
        {
          Respect: 3,
        },
        "I knocked down the wasps' nest and ran like lightning.",
        0.4,
        {
          Health: -6,
          Happiness: -4,
        },
        "The wasps chased me down and stung me a dozen times.",
      ],
      [
        "Refuse",
        {
          Respect: -1,
        },
        "I told {n} to knock it down {him}self.",
      ],
    ],
  ],
  [
    8,
    12,
    "Butchering Day",
    "1f356",
    "Your Father",
    "It is butchering day, and the whole family is making sausage and rendering lard.",
    [
      [
        "Turn the sausage grinder",
        {
          Respect: 3,
          Health: 1,
        },
        "I turned the sausage grinder until my arm ached.",
      ],
      [
        "Hide in the house",
        {
          Happiness: -1,
        },
        "I hid in the house until butchering day was over.",
      ],
    ],
  ],
  [
    8,
    12,
    "Penmanship Prize",
    "1f3c6",
    "The Schoolmaster",
    "The schoolmaster is giving a prize for the neatest penmanship in the school.",
    [
      [
        "Practice every night",
        {
          Smarts: 3,
          Respect: 3,
        },
        "I practiced every night and won the penmanship prize.",
        0.5,
        {
          Happiness: -2,
        },
        "I practiced hard but the minister's daughter won.",
      ],
      ["Don't bother", {}, "I didn't enter the penmanship contest."],
    ],
  ],
  [
    8,
    13,
    "Pony Ride",
    "1f40e",
    "Your Uncle",
    "Your uncle lets you ride his spotted pony around the pasture.",
    [
      [
        "Trot along",
        {
          Happiness: 7,
        },
        "I rode my uncle's pony around the pasture.",
      ],
      [
        "Gallop",
        {
          Happiness: 9,
        },
        "I galloped the pony across the pasture.",
        0.7,
        {
          Health: -6,
        },
        "The pony bucked and I landed in the thistles.",
      ],
    ],
  ],
  [
    8,
    13,
    "Bee Tree",
    "1f41d",
    "Your Grandfather",
    "Grandfather found a bee tree full of wild honey in the woods.",
    [
      [
        "Help smoke the bees",
        {
          Happiness: 6,
          Smarts: 2,
        },
        "I helped Grandfather smoke out the bees and gather wild honey.",
        0.7,
        {
          Health: -4,
        },
        "The bees got me on the nose before we got the honey.",
      ],
      [
        "Wait at a distance",
        {
          Happiness: 4,
        },
        "I waited back while Grandfather got the honey.",
      ],
    ],
  ],
  [
    8,
    13,
    "Arithmetic Slate",
    "1f4dd",
    "peer",
    "{n} wants to copy the sums off your slate before the schoolmaster checks them.",
    [
      [
        "Let {him} copy",
        {
          friend: 1,
          Respect: -2,
        },
        "I let {n} copy my sums.",
        0.6,
        {
          Respect: -5,
        },
        "The schoolmaster caught us and switched us both.",
      ],
      [
        "Cover your slate",
        {
          Respect: 2,
        },
        "I covered my slate and {n} sulked.",
      ],
    ],
  ],
  [
    8,
    13,
    "Thanksgiving Turkey",
    "1f983",
    "Your Father",
    "Father says you may help catch the turkey for Thanksgiving dinner.",
    [
      [
        "Chase it down",
        {
          Happiness: 6,
          Health: 2,
        },
        "I chased the Thanksgiving turkey all over the yard.",
      ],
      [
        "Let it escape",
        {
          Happiness: 4,
          Respect: -3,
        },
        "I let the turkey slip through the fence.",
      ],
    ],
  ],
  [
    8,
    14,
    "Snake Oil Wagon",
    "1f9ea",
    "Medicine Show",
    "The medicine show has a man who claims his liniment will make you grow two inches overnight.",
    [
      [
        "Spend your pennies",
        {
          money: -5,
          Happiness: 3,
        },
        "I spent my pennies on growing liniment and stayed the same height.",
      ],
      [
        "Laugh at him",
        {
          Happiness: 4,
          Smarts: 1,
        },
        "I laughed at the medicine man and walked off.",
      ],
    ],
  ],
  [
    9,
    12,
    "Lyceum Debate",
    "1f5e3-fe0f",
    "The Schoolmaster",
    "The schoolmaster has you debate whether the pen is mightier than the sword in front of the parents.",
    [
      [
        "Argue for the pen",
        {
          Smarts: 4,
          Respect: 3,
        },
        "I argued for the pen and the parents applauded.",
        0.6,
        {
          Happiness: -3,
        },
        "I lost my place and the sword side won.",
      ],
      [
        "Argue for the sword",
        {
          Smarts: 3,
          Happiness: 3,
        },
        "I argued for the sword with great bluster.",
      ],
    ],
  ],
  [
    9,
    12,
    "Breaking the Colt",
    "1f40e",
    "Your Uncle",
    "Your uncle is breaking a wild colt and asks you to hold the halter rope.",
    [
      [
        "Hold on tight",
        {
          Respect: 3,
          Health: 1,
        },
        "I held the colt steady while my uncle saddled it.",
        0.6,
        {
          Health: -6,
        },
        "The colt yanked me off my feet and dragged me in the dust.",
      ],
      ["Climb the fence", {}, "I watched from the top rail of the fence."],
    ],
  ],
  [
    9,
    12,
    "Fever and Ague",
    "1f912",
    "The Doctor",
    "You have the shakes and a fever every other day, and the doctor calls it the ague.",
    [
      [
        "Take the quinine",
        {
          Health: 2,
          money: -10,
          Happiness: -2,
        },
        "I took bitter quinine and the ague finally broke.",
      ],
      [
        "Tough it out",
        {
          Health: -6,
        },
        "I shook with the ague for most of the summer.",
      ],
    ],
  ],
  [
    9,
    13,
    "Corn Dodgers",
    "1f33e",
    "Your Mother",
    "Mother is teaching you to bake corn dodgers in the hearth.",
    [
      [
        "Bake a batch",
        {
          Smarts: 2,
          Respect: 2,
        },
        "I baked a batch of corn dodgers and they came out golden.",
        0.6,
        {
          Happiness: -2,
        },
        "My corn dodgers came out hard as rocks.",
      ],
      [
        "Eat the batter",
        {
          Happiness: 4,
        },
        "I ate half the batter before it reached the pan.",
      ],
    ],
  ],
  [
    9,
    13,
    "Caught Fibbing",
    "1f62e",
    "Your Father",
    "Father found out you said you finished your chores when you hadn't.",
    [
      [
        "Own up",
        {
          Respect: 2,
          Happiness: -3,
        },
        "I owned up to fibbing and did my chores twice over.",
      ],
      [
        "Keep lying",
        {
          Respect: -4,
        },
        "I kept lying and Father took me to the woodshed.",
      ],
    ],
  ],
  [
    9,
    13,
    "Raccoon Kit",
    "1f99d",
    "The Woods",
    "You found a baby raccoon whose mother was killed on the road.",
    [
      [
        "Raise it",
        {
          Happiness: 8,
        },
        "I raised the baby raccoon in a crate behind the barn.",
        0.6,
        {
          Respect: -2,
        },
        "The raccoon got loose and raided the henhouse.",
      ],
      [
        "Leave it be",
        {
          Happiness: -2,
        },
        "I left the baby raccoon in the woods.",
      ],
    ],
  ],
  [
    9,
    13,
    "Prairie Fire",
    "1f525",
    "The Weather",
    "Smoke on the horizon means a prairie fire is racing toward the farm.",
    [
      [
        "Help plow a firebreak",
        {
          Respect: 5,
          Health: -2,
        },
        "I helped Father plow a firebreak and the fire passed us by.",
      ],
      [
        "Wet the roof",
        {
          Respect: 3,
        },
        "I carried buckets to wet down the roof.",
      ],
    ],
  ],
  [
    9,
    14,
    "Fiddle Lessons",
    "1f3bb",
    "Your Grandfather",
    "Grandfather takes his old fiddle down from the wall and offers to teach you a tune.",
    [
      [
        "Learn a reel",
        {
          Smarts: 3,
          Happiness: 5,
        },
        "I learned to saw out a reel on Grandfather's fiddle.",
      ],
      [
        "Just listen",
        {
          Happiness: 4,
        },
        "I listened to Grandfather play until the fire burned low.",
      ],
    ],
  ],
  [
    9,
    14,
    "Camp Meeting",
    "26ea",
    "The Preacher",
    "The whole county has gathered at the camp meeting, with preaching from dawn till dark.",
    [
      [
        "Go to the mourners' bench",
        {
          Respect: 4,
          Happiness: 2,
        },
        "I went up to the mourners' bench and the preacher prayed over me.",
      ],
      [
        "Sneak off with the other kids",
        {
          Happiness: 6,
          Respect: -2,
        },
        "I sneaked off to play by the creek during the preaching.",
      ],
    ],
  ],
  [
    9,
    14,
    "Cornet Band",
    "1f941",
    "The Bandmaster",
    "The town cornet band needs a drummer boy for the summer concerts.",
    [
      [
        "Join the band",
        {
          Happiness: 6,
          Respect: 3,
        },
        "I beat the drum for the town cornet band all summer.",
      ],
      ["Decline", {}, "I turned down the cornet band."],
    ],
  ],
  [
    10,
    13,
    "Slingshot",
    "1f52b",
    "peer",
    "{n} has a forked-stick slingshot and wants to show you how to knock tin cans off the fence.",
    [
      [
        "Take a shot",
        {
          Happiness: 6,
          friend: 1,
        },
        "I knocked three cans off the fence with {n}'s slingshot.",
        0.7,
        {
          Respect: -4,
        },
        "I missed the can and broke the neighbor's window.",
      ],
      [
        "Aim at birds",
        {
          Respect: -2,
          Happiness: 2,
        },
        "I shot pebbles at the sparrows and missed every one.",
      ],
    ],
  ],
  [
    10,
    13,
    "Smokehouse",
    "1f356",
    "Your Father",
    "Father says you must keep the hickory fire low and smoky in the smokehouse all night.",
    [
      [
        "Tend it all night",
        {
          Respect: 4,
          Health: -2,
        },
        "I tended the smokehouse fire all night and the hams came out perfect.",
      ],
      [
        "Doze off",
        {
          Respect: -3,
        },
        "I dozed off and the smokehouse fire went out.",
      ],
    ],
  ],
  [
    10,
    13,
    "Writing to a Pen Pal",
    "1f4e8",
    "The Schoolmistress",
    "The schoolmistress arranged for the class to write letters to children in England.",
    [
      [
        "Write about the farm",
        {
          Smarts: 3,
          Happiness: 3,
        },
        "I wrote a letter to a boy in England about our farm.",
      ],
      [
        "Tell tall tales",
        {
          Happiness: 5,
        },
        "I wrote that I wrestled bears every Sunday.",
      ],
    ],
  ],
  [
    10,
    14,
    "Muster Day",
    "1f396-fe0f",
    "The Militia",
    "It is militia muster day, and the men are drilling on the green with old muskets.",
    [
      [
        "March alongside",
        {
          Happiness: 6,
        },
        "I marched beside the militia with a broom for a musket.",
      ],
      [
        "Sell them lemonade",
        {
          money: 5,
          Smarts: 1,
        },
        "I sold lemonade to the thirsty militia men.",
      ],
    ],
  ],
  [
    10,
    14,
    "Barn Cat Kittens",
    "1f408",
    "Your Father",
    "Father says there are too many barn kittens and some will have to go.",
    [
      [
        "Find them homes",
        {
          Respect: 4,
          Happiness: 3,
        },
        "I found homes for every barn kitten in the county.",
      ],
      [
        "Hide them in the loft",
        {
          Happiness: 4,
          Respect: -2,
        },
        "I hid the kittens in the loft and Father found them anyway.",
      ],
    ],
  ],
  [
    10,
    14,
    "First Rifle",
    "1f52b",
    "Your Father",
    "Father hands you an old squirrel rifle and says it is time you learned to shoot.",
    [
      [
        "Shoot at a target",
        {
          Smarts: 2,
          Respect: 3,
        },
        "I hit the target on my third shot.",
      ],
      [
        "Go after squirrels",
        {
          Happiness: 5,
          Respect: 2,
        },
        "I brought home two squirrels for supper.",
        0.5,
        {
          Happiness: -2,
        },
        "I came home with nothing but a bruised shoulder.",
      ],
    ],
  ],
  [
    10,
    14,
    "Taffy Pull",
    "1f36c",
    "peer",
    "{n} invited you to a taffy pull, where you butter your hands and stretch hot molasses candy.",
    [
      [
        "Pull with {n}",
        {
          Happiness: 7,
          friend: 1,
        },
        "I pulled taffy with {n} until it turned golden.",
      ],
      [
        "Eat it warm",
        {
          Happiness: 5,
          Health: -1,
        },
        "I ate the taffy while it was still warm and burned my tongue.",
      ],
    ],
  ],
  [
    10,
    14,
    "Telegraph Key",
    "2709-fe0f",
    "The Telegraph Office",
    "The telegraph operator lets you tap out your name in Morse code.",
    [
      [
        "Learn the code",
        {
          Smarts: 4,
          Happiness: 4,
        },
        "I learned Morse code from the telegraph operator.",
      ],
      [
        "Tap nonsense",
        {
          Happiness: 3,
        },
        "I tapped out nonsense and the operator chuckled.",
      ],
    ],
  ],
  [
    10,
    15,
    "Walking to School",
    "1f97e",
    "The Weather",
    "The snow is up to your knees and the schoolhouse is three miles away.",
    [
      [
        "Trudge through it",
        {
          Health: 3,
          Respect: 3,
          Smarts: 1,
        },
        "I trudged three miles through the snow to school.",
      ],
      [
        "Stay home",
        {
          Happiness: 3,
        },
        "I stayed home by the fire and missed my lessons.",
      ],
    ],
  ],
  [
    10,
    15,
    "Stolen Watermelon",
    "1f34e",
    "peer",
    "{n} wants to sneak into the deacon's melon patch after dark.",
    [
      [
        "Go along",
        {
          Happiness: 7,
          friend: 1,
        },
        "I ate stolen watermelon by the creek with {n}.",
        0.6,
        {
          Respect: -5,
        },
        "The deacon caught us and told our parents at church.",
      ],
      [
        "Refuse",
        {
          Respect: 2,
        },
        "I said no to stealing the deacon's melons.",
      ],
    ],
  ],
  [
    11,
    14,
    "Corn Shuck Mattress",
    "1f6cf-fe0f",
    "Your Mother",
    "Mother says it is time to restuff the mattresses with fresh corn shucks.",
    [
      [
        "Stuff them full",
        {
          Respect: 2,
          Health: 1,
        },
        "I restuffed the mattresses and slept like a log.",
      ],
      [
        "Jump on the pile",
        {
          Happiness: 6,
        },
        "I jumped in the pile of corn shucks.",
      ],
    ],
  ],
  [
    11,
    14,
    "Cousin from the City",
    "1f3a9",
    "child",
    "Your city cousin {n} is visiting the farm and has never seen a cow up close.",
    [
      [
        "Show {him} the barn",
        {
          Happiness: 5,
          friend: 1,
        },
        "I showed {n} the barn and {he} squealed at the cow.",
      ],
      [
        "Trick {him}",
        {
          Happiness: 6,
          Respect: -2,
        },
        "I told {n} the brown cows give chocolate milk.",
      ],
    ],
  ],
  [
    11,
    14,
    "Spelling Book",
    "1f4d6",
    "The Schoolmaster",
    "The schoolmaster says anyone who can spell every word in the blue-backed speller gets out early.",
    [
      [
        "Spell them all",
        {
          Smarts: 4,
        },
        "I spelled every word and got out early.",
        0.4,
        {
          Happiness: -2,
        },
        'I missed "phthisic" and stayed after.',
      ],
      ["Don't try", {}, "I didn't even try the spelling test."],
    ],
  ],
  [
    11,
    15,
    "Riverboat Whistle",
    "1f6a2",
    "peer",
    "{n} wants to run away and be a cabin boy on a riverboat.",
    [
      [
        "Talk {him} out of it",
        {
          Respect: 3,
          friend: 1,
        },
        "I talked {n} out of running off to the river.",
      ],
      [
        "Dream about it together",
        {
          Happiness: 5,
          friend: 1,
        },
        "I lay in the grass with {n} dreaming about the river.",
      ],
    ],
  ],
  [
    11,
    15,
    "Cattle Drive",
    "1f402",
    "Your Uncle",
    "Your uncle is driving cattle to the railhead and needs a hand to ride drag.",
    [
      [
        "Ride drag",
        {
          Health: 2,
          Respect: 4,
          money: 20,
        },
        "I rode drag on the cattle drive and ate dust for a week.",
      ],
      ["Stay home", {}, "I stayed home from the cattle drive."],
    ],
  ],
  [
    11,
    15,
    "Typhoid",
    "1f912",
    "The Doctor",
    "You have a fever that will not break, and the doctor fears it is typhoid.",
    [
      [
        "Rest and pray",
        {
          Health: -8,
          Happiness: -4,
        },
        "I lay abed for weeks with typhoid fever.",
      ],
      [
        "Drink only boiled water",
        {
          Health: -4,
          Smarts: 1,
        },
        "I drank only boiled water and pulled through the typhoid.",
      ],
    ],
  ],
  [
    11,
    15,
    "Box Social",
    "1f9fa",
    "peer",
    "At the box social, the boys bid on the girls' supper boxes, and {n} is eyeing yours.",
    [
      [
        "Smile at {him}",
        {
          Happiness: 7,
          friend: 1,
        },
        "I shared my supper box with {n} after {he} won the bid.",
      ],
      [
        "Pretend not to notice",
        {
          Happiness: 2,
        },
        "I pretended not to notice {n} at the box social.",
      ],
    ],
  ],
  [
    11,
    15,
    "Haying Season",
    "1f33e",
    "Your Father",
    "The hay is cut and a thunderstorm is coming, and every hand must get it into the barn.",
    [
      [
        "Pitch hay till dark",
        {
          Health: 3,
          Respect: 4,
        },
        "I pitched hay until the last load was in the barn.",
      ],
      [
        "Ride the hay wagon",
        {
          Happiness: 5,
        },
        "I rode on top of the hay wagon to the barn.",
      ],
    ],
  ],
  [
    12,
    15,
    "Confirmation",
    "26ea",
    "The Preacher",
    "The preacher says you are old enough to be confirmed into the church.",
    [
      [
        "Study the catechism",
        {
          Smarts: 2,
          Respect: 4,
        },
        "I studied the catechism and was confirmed in the church.",
      ],
      [
        "Ask hard questions",
        {
          Smarts: 3,
          Respect: -2,
        },
        "I asked the preacher questions he could not answer.",
      ],
    ],
  ],
  [
    12,
    15,
    "Mending Fences",
    "1f6a7",
    "Your Father",
    "The cows broke through the split-rail fence, and Father says you must mend it.",
    [
      [
        "Mend it right",
        {
          Health: 2,
          Respect: 3,
        },
        "I mended the fence and not a cow got out all summer.",
      ],
      [
        "Patch it quickly",
        {},
        "I patched the fence quickly.",
        0.5,
        {
          Respect: -3,
        },
        "The cows got out again and ate the neighbor's corn.",
      ],
    ],
  ],
  [
    12,
    15,
    "Stealing a Smoke",
    "1f6ac",
    "peer",
    "{n} rolled a cigarette from corn silk and dried leaves behind the barn.",
    [
      [
        "Try a puff",
        {
          Health: -2,
          Respect: 1,
        },
        "I smoked corn silk with {n} and coughed my lungs out.",
      ],
      [
        "Tell {him} it's foolish",
        {
          Respect: 1,
        },
        "I told {n} smoking corn silk was foolish.",
      ],
    ],
  ],
  [
    12,
    16,
    "Singing School",
    "1f3b6",
    "The Singing Master",
    "A singing master has come to teach shape-note singing at the schoolhouse in the evenings.",
    [
      [
        "Sing the alto part",
        {
          Happiness: 6,
          Smarts: 2,
        },
        "I learned the alto part at singing school.",
      ],
      [
        "Sit by your sweetheart",
        {
          Happiness: 7,
        },
        "I sat by my sweetheart at singing school.",
      ],
    ],
  ],
  [
    12,
    16,
    "Kerosene Lamp Fire",
    "1f525",
    "The Kitchen",
    "You knocked over a kerosene lamp and flames are licking up the curtain.",
    [
      [
        "Smother it with a rug",
        {
          Respect: 4,
        },
        "I smothered the lamp fire with a rag rug.",
      ],
      [
        "Run for water",
        {},
        "I ran for water and the curtain burned up.",
        0.5,
        {
          Health: -6,
        },
        "I ran back with water and burned my hands on the curtain.",
      ],
    ],
  ],
  [
    12,
    16,
    "Shooting Match",
    "1f52b",
    "The Town",
    "The town is holding a turkey shoot, and the best shot takes home a gobbler.",
    [
      [
        "Enter the match",
        {
          Happiness: 6,
          Respect: 3,
        },
        "I won a turkey at the town shooting match.",
        0.3,
        {
          Happiness: -2,
        },
        "I missed the mark at the turkey shoot.",
      ],
      ["Watch", {}, "I watched the grown men shoot for turkeys."],
    ],
  ],
  [
    12,
    16,
    "Hired Girl",
    "1f9f9",
    "A Neighbor",
    "A wealthy neighbor needs a hired hand for the summer to cook, clean and tend the children.",
    [
      [
        "Take the work",
        {
          money: 40,
          Health: -2,
        },
        "I worked as a hired hand for the summer.",
      ],
      ["Stay home", {}, "I stayed home and helped my own family."],
    ],
  ],
  [
    12,
    16,
    "Mail-Order Catalog",
    "1f4d2",
    "The Post Office",
    "The new mail-order catalog arrived, full of pictures of bicycles, dresses and pocketknives.",
    [
      [
        "Wish over every page",
        {
          Happiness: 5,
        },
        "I spent the evening wishing over the mail-order catalog.",
      ],
      [
        "Save up for a pocketknife",
        {
          money: -10,
          Happiness: 6,
        },
        "I saved my coins and ordered a pocketknife from the catalog.",
      ],
    ],
  ],
  [
    12,
    16,
    "Graduation Recital",
    "1f393",
    "The Schoolmaster",
    "You finished the eighth reader, and the schoolmaster wants you to give the closing speech.",
    [
      [
        "Give the speech",
        {
          Smarts: 3,
          Respect: 5,
        },
        "I gave the closing speech at the end of term.",
        0.6,
        {
          Happiness: -4,
        },
        "I froze halfway through my speech.",
      ],
      ["Let someone else", {}, "I let another pupil give the speech."],
    ],
  ],
  [
    13,
    16,
    "Courting Candle",
    "1f56f-fe0f",
    "peer",
    "{n} has come calling, and your father lit a short candle; the visit lasts only as long as it burns.",
    [
      [
        "Talk fast",
        {
          Happiness: 7,
          friend: 1,
        },
        "I talked with {n} as fast as I could before the candle died.",
      ],
      [
        "Sit in shy silence",
        {
          Happiness: 3,
        },
        "I sat in shy silence with {n} until the candle went out.",
      ],
    ],
  ],
  [
    13,
    16,
    "Barn Raising Lunch",
    "1f35e",
    "Your Mother",
    "The neighbors are raising a barn, and the women need help feeding forty men.",
    [
      [
        "Carry the dinner pails",
        {
          Respect: 4,
          Health: 1,
        },
        "I carried dinner pails to the men at the barn raising.",
      ],
      [
        "Climb the frame",
        {
          Happiness: 6,
        },
        "I climbed the barn frame until someone yelled at me.",
        0.7,
        {
          Health: -7,
        },
        "I fell from the barn frame and hurt my arm.",
      ],
    ],
  ],
  [
    13,
    16,
    "Dance Lessons",
    "1f483",
    "The Dancing Master",
    "A traveling dancing master is giving lessons in the waltz and the quadrille.",
    [
      [
        "Take lessons",
        {
          Happiness: 6,
          Looks: 1,
          money: -5,
        },
        "I learned the waltz from the dancing master.",
      ],
      [
        "Mock the dancers",
        {
          Happiness: 3,
          Respect: -2,
        },
        "I stood in the corner and mocked the dancers.",
      ],
    ],
  ],
  [
    13,
    16,
    "Normal School",
    "1f4da",
    "The Schoolmaster",
    "The schoolmaster thinks you could go to the normal school in the city and become a teacher.",
    [
      [
        "Study hard for it",
        {
          Smarts: 5,
          Happiness: 2,
        },
        "I studied every night hoping for the normal school.",
      ],
      [
        "Say the farm needs you",
        {
          Respect: 2,
        },
        "I told the schoolmaster the farm needed me.",
      ],
    ],
  ],
  [
    13,
    17,
    "Canning Season",
    "1f9fa",
    "Your Mother",
    "The kitchen is steaming with jars of peaches, tomatoes and green beans for winter.",
    [
      [
        "Put up every jar",
        {
          Respect: 3,
          Health: 1,
        },
        "I put up a hundred jars of preserves with Mother.",
      ],
      [
        "Sneak a jar of peaches",
        {
          Happiness: 6,
          Respect: -1,
        },
        "I ate a whole jar of peaches behind the woodshed.",
      ],
    ],
  ],
  [
    13,
    17,
    "Horse Race",
    "1f3c7",
    "peer",
    "{n} challenges you to race horses down the county road to the mill.",
    [
      [
        "Race {him}",
        {
          Happiness: 8,
          friend: 1,
        },
        "I beat {n} to the mill by a length.",
        0.5,
        {
          Happiness: 3,
          friend: 1,
        },
        "{n} beat me to the mill, but it was a grand race.",
      ],
      ["Ride at a walk", {}, "I told {n} my horse was too old to race."],
    ],
  ],
  [
    13,
    17,
    "Lost Calf",
    "1f404",
    "Your Father",
    "A calf wandered off in the night, and Father sends you to find it before the wolves do.",
    [
      [
        "Search the creek bottom",
        {
          Respect: 4,
          Health: -1,
        },
        "I found the lost calf in the creek bottom and led it home.",
      ],
      [
        "Search till dark and give up",
        {
          Happiness: -3,
        },
        "I searched until dark but never found the calf.",
      ],
    ],
  ],
  [
    14,
    17,
    "Factory Town",
    "1f3ed",
    "peer",
    "{n} says there is good money working at the shoe factory in town.",
    [
      [
        "Go with {him}",
        {
          money: 60,
          Health: -3,
          friend: 1,
        },
        "I went with {n} to work at the shoe factory.",
      ],
      ["Stay on the farm", {}, "I stayed on the farm."],
    ],
  ],
  [
    14,
    17,
    "Sparking on the Porch",
    "1f319",
    "peer",
    "{n} is sitting with you on the porch swing while your parents pretend not to watch from the parlor window.",
    [
      [
        "Hold hands",
        {
          Happiness: 8,
          friend: 1,
        },
        "I held hands with {n} on the porch swing.",
      ],
      [
        "Talk about the weather",
        {
          Happiness: 3,
        },
        "I talked about the weather with {n} for an hour.",
      ],
    ],
  ],
  [
    14,
    17,
    "Medical Book",
    "1f4d6",
    "The Doctor",
    "The town doctor lets you read his anatomy books and ride along on house calls.",
    [
      [
        "Ride along",
        {
          Smarts: 5,
          Respect: 2,
        },
        "I rode along with the doctor on his rounds.",
      ],
      [
        "Faint at a bloodletting",
        {
          Smarts: 2,
          Happiness: -3,
        },
        "I fainted dead away watching the doctor bleed a patient.",
      ],
    ],
  ],
  [
    14,
    17,
    "County Spelling Match",
    "1f41d",
    "The County Superintendent",
    "You have been chosen to represent your schoolhouse at the county spelling match.",
    [
      [
        "Go and compete",
        {
          Smarts: 4,
          Respect: 4,
        },
        "I won the county spelling match.",
        0.4,
        {
          Respect: 2,
        },
        "I placed second at the county spelling match.",
      ],
      [
        "Get nervous and stay home",
        {
          Happiness: -3,
        },
        "I got cold feet and stayed home from the spelling match.",
      ],
    ],
  ],
  [
    14,
    17,
    "Logging Camp",
    "1fab5",
    "Your Uncle",
    "Your uncle says the logging camp up north pays good wages for strong young hands.",
    [
      [
        "Go to the camp",
        {
          money: 80,
          Health: -4,
          Respect: 3,
        },
        "I spent the winter at the logging camp.",
      ],
      ["Stay home", {}, "I passed on the logging camp."],
    ],
  ],
  [
    14,
    17,
    "Bustle and Corset",
    "1f457",
    "Your Mother",
    "Mother says you are old enough for your first proper grown-up outfit.",
    [
      [
        "Dress up proudly",
        {
          Looks: 3,
          Happiness: 4,
        },
        "I wore my first grown-up outfit to church.",
      ],
      [
        "Complain it pinches",
        {
          Happiness: -2,
        },
        "I complained my new clothes pinched something awful.",
      ],
    ],
  ],
  [
    15,
    17,
    "Signing On",
    "2693",
    "A Ship's Mate",
    "A ship's mate in the harbor town is looking for young sailors bound for China.",
    [
      [
        "Sign the articles",
        {
          Happiness: 6,
          Health: -3,
          money: 50,
        },
        "I signed on as a ship's boy bound for China.",
        0.5,
        {
          Happiness: -4,
        },
        "Father hauled me off the dock before the ship sailed.",
      ],
      ["Walk away", {}, "I walked away from the harbor."],
    ],
  ],
  [
    15,
    17,
    "Family Bible",
    "1f4d6",
    "Your Grandmother",
    "Grandmother opens the family Bible and shows you the names of every ancestor written inside.",
    [
      [
        "Read the names",
        {
          Smarts: 2,
          Happiness: 4,
        },
        "I read every name in the family Bible with Grandmother.",
      ],
      [
        "Add your own name",
        {
          Respect: 3,
        },
        "Grandmother let me write my name in the family Bible.",
      ],
    ],
  ],
  [
    15,
    17,
    "Coming of Age",
    "1f382",
    "Your Father",
    "Father takes you aside and says you are nearly grown, and asks what you mean to do with your life.",
    [
      [
        "Speak of a trade",
        {
          Respect: 4,
        },
        "I told Father I meant to learn a trade.",
      ],
      [
        "Speak of going West",
        {
          Happiness: 4,
        },
        "I told Father I dreamed of going West.",
      ],
      [
        "Say you don't know",
        {
          Happiness: -1,
        },
        "I told Father I didn't know yet.",
      ],
    ],
  ],
];
// =================================================================================================
// 17. OLD-ERA HANGOUTS AND FILTERS
// =================================================================================================
const OLD_HANG = [
  [
    "Barn Dance",
    "freelife/apple/1f3bb.png",
    [12, 90],
    "wants to go to the barn dance with you on Saturday night",
    "went to the barn dance",
    "Grab your boots",
    "Not this time",
    ["Barn Dance", "Fiddle Night"],
    [
      "The fiddler played until his strings snapped.",
      "{He} swung you so hard in the reel you nearly flew into the hay.",
      "You both stamped your feet until the lanterns shook.",
    ],
    2,
  ],
  [
    "Church Social",
    "freelife/apple/26ea.png",
    [5, 100],
    "wants you to come to the church social",
    "went to the church social",
    "Bring a pie",
    "Stay home",
    ["Church Social", "Pie Supper"],
    [
      "{He} ate three slices of the minister's wife's pie.",
      "You both sang hymns until the candles burned low.",
      "{He} won the cake walk and shared the prize with you.",
    ],
  ],
  [
    "County Fair",
    "freelife/apple/1f404.png",
    [5, 100],
    "wants to go to the county fair to see {x}",
    "went to the county fair and saw {x}",
    "Let's go",
    "Maybe next year",
    ["County Fair", "Blue Ribbon Day"],
    [
      "{He} bought you a paper cone of roasted peanuts.",
      "You both guessed the weight of the prize hog.",
      "{He} tried to win a ribbon for {his} pickled beets.",
    ],
    0,
    [
      "the prize hogs",
      "the plowing contest",
      "the pie judging",
      "the biggest pumpkin in the county",
      "the horse pulling contest",
    ],
  ],
  [
    "Traveling Circus",
    "freelife/apple/1f3aa.png",
    [5, 100],
    "wants to go to the traveling circus with you",
    "went to the traveling circus",
    "Buy a ticket",
    "Pass",
    ["Circus Day", "Under the Big Top"],
    [
      "{He} could not stop staring at the elephant.",
      "The tightrope walker made you both hold your breath.",
      "{He} bought you a bag of roasted peanuts.",
    ],
  ],
  [
    "Medicine Show",
    "freelife/apple/2697-fe0f.png",
    [8, 100],
    "wants to watch the medicine show set up on the town green",
    "watched the medicine show on the town green",
    "Have a look",
    "Sounds like a swindle",
    ["Medicine Show", "Miracle Tonic"],
    [
      "The doctor swore his tonic could cure baldness and heartbreak alike.",
      "{He} nearly bought a bottle before you stopped {him}.",
      "A banjo player and a fire eater warmed up the crowd.",
    ],
  ],
  [
    "Ice Skating",
    "freelife/apple/2744-fe0f.png",
    [6, 70],
    "wants to go ice skating on the frozen pond",
    "went ice skating on the frozen pond",
    "Lace up",
    "Too cold",
    ["Skating on the Pond", "Frozen Pond"],
    [
      "{He} fell flat on {his} back and laughed until {he} cried.",
      "You skated arm in arm as the sun went down.",
      "Someone built a bonfire on the bank to warm your hands.",
    ],
    2,
  ],
  [
    "Sleigh Ride",
    "freelife/apple/1f6f7.png",
    [5, 100],
    "wants to take you on a sleigh ride through the snow",
    "went on a sleigh ride through the snow",
    "Bundle up",
    "Stay by the fire",
    ["Sleigh Ride", "Jingle Bells"],
    [
      "The sleigh bells jingled all the way across the valley.",
      "{He} tucked a buffalo robe over your knees.",
      "You both sang carols as the horses trotted along.",
    ],
  ],
  [
    "Picnic",
    "freelife/apple/1f9fa.png",
    [5, 100],
    "wants to have a picnic by the river",
    "had a picnic by the river",
    "Pack a basket",
    "Not today",
    ["River Picnic", "Lazy Afternoon"],
    [
      "{He} brought cold chicken and a jar of lemonade.",
      "You skipped stones until the shadows grew long.",
      "An ant colony helped itself to your bread.",
    ],
  ],
  [
    "Fishing",
    "freelife/apple/1f3a3.png",
    [6, 90],
    "wants to go fishing for {x} at the creek",
    "went fishing for {x} at the creek",
    "Dig some worms",
    "No thanks",
    ["Gone Fishing", "A Fine Catch"],
    [
      "{He} swore the one that got away was as long as {his} arm.",
      "You caught enough for supper.",
      "You both dozed off on the bank with your lines in the water.",
    ],
    2,
    ["trout", "catfish", "perch", "bass", "sunfish"],
  ],
  [
    "Hunting",
    "freelife/apple/1f98c.png",
    [12, 75],
    "wants to go hunting for {x} in the woods",
    "went hunting for {x} in the woods",
    "Fetch your rifle",
    "Not today",
    ["Hunting Trip", "Into the Woods"],
    [
      "{He} tracked the game for miles through the frost.",
      "You came home with something for the stewpot.",
      "{He} sneezed at the worst possible moment.",
    ],
    2,
    ["deer", "wild turkey", "rabbits", "quail", "ducks"],
  ],
  [
    "Hayride",
    "freelife/apple/1f33e.png",
    [8, 80],
    "wants to go on a hayride after the harvest",
    "went on a hayride after the harvest",
    "Climb aboard",
    "Not this time",
    ["Harvest Hayride", "Hayride"],
    [
      "{He} stuffed a handful of hay down the back of your collar.",
      "You sang songs under the harvest moon.",
      "The wagon bumped over every rut in the road.",
    ],
  ],
  [
    "Quilting Bee",
    "freelife/apple/1f9f5.png",
    [12, 100],
    "wants you to come to the quilting bee at the neighbor's house",
    "went to the quilting bee",
    "Thread a needle",
    "Not my sort of thing",
    ["Quilting Bee", "Patchwork"],
    [
      "{He} knew every bit of gossip in the county.",
      "The finished quilt was a proper work of art.",
      "You pricked your finger but nobody noticed the stain.",
    ],
  ],
  [
    "Horseback Ride",
    "freelife/apple/1f40e.png",
    [10, 70],
    "wants to go horseback riding {x}",
    "went horseback riding {x}",
    "Saddle up",
    "Not today",
    ["Horseback Ride", "Gallop"],
    [
      "{He} raced you to the old oak and won by a nose.",
      "Your horse stopped to eat every patch of clover.",
      "The wind in your face felt wonderful.",
    ],
    2,
    [
      "along the river",
      "through the meadows",
      "up into the hills",
      "down the old turnpike",
      "through the woods",
    ],
  ],
  [
    "Cards at the Tavern",
    "freelife/apple/1f0cf.png",
    [18, 100],
    "wants to play {x} at the tavern",
    "played {x} at the tavern",
    "Deal me in",
    "I'll pass",
    ["Card Night", "Lucky Hand"],
    [
      "{He} bluffed the whole table with nothing in {his} hand.",
      "You won a few coins from a sour old peddler.",
      "The tavern keeper threatened to throw you both out for laughing.",
    ],
    0,
    ["poker", "whist", "euchre", "cribbage", "faro"],
  ],
  [
    "Opera House",
    "freelife/apple/1f3ad.png",
    [12, 100],
    "wants to see {x} at the opera house",
    "saw {x} at the opera house",
    "Put on your best",
    "Not interested",
    ["Night at the Theater", "Curtain Call"],
    [
      "{He} wept openly at the final act.",
      "The gaslights dimmed and the whole house went quiet.",
      "{He} fell asleep and snored through the second act.",
    ],
    0,
    ["Hamlet", "Macbeth", "Rip Van Winkle", "The Pirates of Penzance", "Romeo and Juliet"],
  ],
  [
    "Lyceum Lecture",
    "freelife/apple/1f5e3-fe0f.png",
    [14, 100],
    "wants to hear a lecture on {x} at the lyceum hall",
    "heard a lecture on {x} at the lyceum hall",
    "Sounds fascinating",
    "Sounds dull",
    ["Lyceum Lecture", "An Evening of Learning"],
    [
      "{He} asked the speaker a question nobody understood.",
      "You both argued about it all the way home.",
      "The speaker talked for two hours without a sip of water.",
    ],
    0,
    [
      "the wonders of electricity",
      "phrenology",
      "temperance",
      "travels in the Holy Land",
      "astronomy",
      "the steam engine",
    ],
  ],
  [
    "Baseball",
    "freelife/apple/26be.png",
    [8, 45],
    "wants to play baseball in the meadow",
    "played baseball in the meadow",
    "Grab a bat",
    "Not today",
    ["Ball Game", "Home Run"],
    [
      "{He} hit the ball clear into the neighbor's cornfield.",
      "You caught a fly ball barehanded.",
      "The game ended when a cow wandered onto the field.",
    ],
    2,
  ],
  [
    "Regatta",
    "freelife/apple/1f6f6.png",
    [14, 100],
    "wants to watch the rowing regatta on the river",
    "watched the rowing regatta on the river",
    "Let's go",
    "Not interested",
    ["Regatta Day", "On the Riverbank"],
    [
      "{He} cheered so loud {he} lost {his} voice.",
      "A brass band played on the riverbank.",
      "You both made a friendly wager on the losing boat.",
    ],
  ],
];
const OLD_KEEP_SRC = new Set(["fam", "parent", "friend", "family", "adult"]);
const OLD_KEEP_KIND = new Set([
  "Love",
  "Romance",
  "Family",
  "Mother",
  "Sibling",
  "Parents",
  "Child",
  "Family Tree",
  "Emergency",
]);
const oldEvOk = (evt) =>
  isOldEra() ? !!evt.old || OLD_KEEP_SRC.has(evt.src) || (!evt.src && OLD_KEEP_KIND.has(evt.kind)) : !evt.old;
const OLD_WHO = {
  peer: () => [Math.max(2, state.age - 1), state.age + 2],
  child: () => [3, 10],
  adult: () => [25, 55],
  elder: () => [62, 88],
};
const oldFill = (text, who) =>
  who
    ? text
        .replace(/\{full\}/g, who.full)
        .replace(/\{n\}/g, who.first)
        .replace(/\{He\}/g, who.g === "m" ? "He" : "She")
        .replace(/\{His\}/g, who.g === "m" ? "His" : "Her")
        .replace(/\{he\}/g, who.he)
        .replace(/\{him\}/g, who.him)
        .replace(/\{his\}/g, who.g === "m" ? "his" : "her")
        .replace(/\{kid\}/g, who.kid)
    : text;
const oldFx = (opts, who, msg) => {
  const { Respect: bonus, friend: ext, ...flags } = opts || {};
  if (bonus) {
    state.respect = clamp((state.respect ?? 40) + bonus);
  }
  if (ext && who) {
    addFriend(who, rint(55, 80));
  }
  return fx(flags, msg);
};
OLD_EV_DATA.forEach(([min, max, title, img, kind, build, choices]) =>
  EVENTS.push({
    min: min,
    max: max,
    t: title,
    old: true,
    src: "old",
    kind: "Life",
    again: 8,
    make() {
      const who = OLD_WHO[kind] ? person(...OLD_WHO[kind]()) : null;
      if (who) {
        who.first = pickR(CREW_FIRST[who.g]);
        who.last = pickR(CREW_LAST);
      }
      const fill = (item) => oldFill(item, who);
      const icon = `freelife/apple/${img}.png`;
      return {
        ...(who
          ? personCard(who)
          : {
              who: kind,
              avSrc: icon,
            }),
        iconSrc: icon,
        title: title,
        desc: `${fill(build)}<br><br>What will you do?`,
        feedback: true,
        choices: choices.map(([pass, good, goodAlt, odds, bad, badAlt]) => [
          fill(pass),
          () => {
            const roll = odds == null || chance(odds);
            return oldFx(roll ? good : bad, who, fill(roll ? goodAlt : badAlt));
          },
        ]),
      };
    },
  }),
);
OLD_HANG.forEach(([title, img, [min, max], lead, extra, yes, no, scores, pool, stats = 0, tags]) =>
  EVENTS.push({
    min: min,
    max: max,
    kind: "Friend",
    src: "hangout",
    old: true,
    t: title,
    again: 3,
    ok: () => frLive(25).length > 0,
    make() {
      const pal = any(frLive(25));
      const pr = prOf(pal.g);
      const tagWord = tags ? any(tags) : "";
      const label = pal.best ? "best friend" : "friend";
      const fill = (text) =>
        text
          .replace(/\{x\}/g, tagWord)
          .replace(/\{He\}/g, pr.He)
          .replace(/\{he\}/g, pr.he)
          .replace(/\{him\}/g, pr.him)
          .replace(/\{his\}/g, pr.his);
      return {
        ...frCard(pal),
        table: null,
        bars: null,
        iconSrc: img,
        title: title,
        desc: `Your ${label}, ${pal.first}, ${fill(lead)}.<br><br>What will you do?`,
        choices: [
          [
            yes,
            () => {
              const value = rint(5, 100);
              const step = Math.max(5, Math.min(100, value + rint(-35, 35)));
              frRel(pal, Math.round((value + step) / 20) - 2);
              fx(
                {
                  Happiness: Math.round((value - 30) / 10),
                  ...(stats
                    ? {
                        Health: stats,
                      }
                    : {}),
                },
                "",
              );
              const line = chance(0.7) ? `<br><br>${fill(any(pool))}` : "";
              return {
                msg: `My ${label}, ${pal.first}, and I ${fill(extra)}.`,
                title: any(value >= 35 ? scores : ["Dull", "Could have been better", "Not my cup of tea"]),
                bars: joyBars(value, step, pr),
                text: `You and your ${label}, ${pal.first}, ${fill(extra)}.${line}`,
              };
            },
          ],
          [
            no,
            () => {
              frRel(pal, -rint(2, 5));
              return `I turned down my ${label}, ${pal.first}'s, ${title.toLowerCase()} invitation.`;
            },
          ],
        ],
      };
    },
  }),
);
// =================================================================================================
// 18. PARTY, FAMILY ROLES AND FEATURED EVENTS
// =================================================================================================
const famHead = (who) =>
  who.role
    ? parHead(who)
    : {
        who: `${who.first} ${who.last}`,
        av: "1f46a",
        person: {
          look: who.look,
          g: who.g,
          age: relAge(who),
        },
      };
const famRole = (who) => (who.role ? who.role.toLowerCase() : relLabel(who));
const famPool = () => [
  ...aliveParents(),
  ...(state.family || []).filter(
    (who) =>
      (who.kind === "sibling" || who.kind === "child") && !who.dead && !who.adoptedOut && relAge(who) >= 16,
  ),
];
const myKids = () =>
  (state.family || []).filter(
    (who) => who.kind === "child" && !who.dead && !who.adoptedOut && relAge(who) >= 3 && relAge(who) <= 17,
  );
const petHis = (pet) => (pet.g === "f" ? "her" : "his");
function partyPlanning(big) {
  jCard({
    tag: "Party",
    iconSrc: LEV + "party-planning.png",
    title: "Party Planning",
    lead: "How big and how wild do you want your party to be?",
    choices: [
      ["Small and calm", () => partyNight(big, 0.05, 4)],
      ["Small and wild", () => partyNight(big, 0.25, 7)],
      ["Big and calm", () => partyNight(big, 0.2, 8)],
      ["Big and wild", () => partyNight(big, 0.5, 12)],
    ],
  });
}
function partyNight(big, odds, base) {
  const school = state.school;
  if (!chance(odds + (big ? 0 : 0.15))) {
    if (school) {
      school.popularity = clamp((school.popularity ?? 40) + Math.round(base / 2));
    }
    say("I threw a house party, and everyone had a great time.");
    renderStats();
    return notice("Party animal", "Your house party was a huge hit!", null, true);
  }
  setTimeout(
    () =>
      jCard({
        tag: "Party",
        iconSrc: LEV + "party-disturbance.png",
        title: "Party Disturbance",
        lead: "The neighbors called the cops on your party!<br><br>What will you do?",
        surprise: true,
        choices: [
          [
            "Turn the music down",
            () => {
              if (chance(0.6)) {
                say("I talked the cops out of shutting down my party.");
                return notice("Close call", "The cops let you off with a warning.", null, true);
              }
              aliveParents().forEach((rel) => (rel.rel = clamp(rel.rel - 8)));
              fx(
                {
                  Happiness: -4,
                },
                "",
              );
              say("The cops shut down my party and called my parents.");
              return notice("Busted", "The cops shut down your party and called your parents.", null, true);
            },
          ],
          [
            "Hide and hope they leave",
            () => {
              if (chance(0.4)) {
                say("I hid until the cops left my party.");
                return notice("Phew", "The cops eventually gave up and left.", null, true);
              }
              aliveParents().forEach((rel) => (rel.rel = clamp(rel.rel - 10)));
              fx(
                {
                  Happiness: -5,
                },
                "",
              );
              say("The cops found me hiding during my party and called my parents.");
              return notice("Busted", "The cops found you and called your parents.", null, true);
            },
          ],
          [
            "Sneak out the back",
            () => {
              aliveParents().forEach((rel) => (rel.rel = clamp(rel.rel - (big ? 4 : 12))));
              fx(
                {
                  Happiness: -3,
                },
                "",
              );
              say("I snuck out the back when the cops showed up to my party.");
              notice(
                "Ditched",
                "You snuck out, but your parents found out about the party anyway.",
                null,
                true,
              );
            },
          ],
        ],
      }),
    300,
  );
}
const FEATURED = [
  {
    t: "Favorite Drink",
    i: "1f964",
    a: [2, 5],
    plain: "Childhood",
    make: () => ({
      desc: "After playing all morning, your mother says you need to drink something and asks what sounds good.<br><br>What will you choose?",
      choices: [
        [
          "Water",
          () =>
            fx(
              {
                Health: 3,
              },
              "I asked my mother for a glass of water.",
            ),
        ],
        [
          "A glass of milk",
          () =>
            fx(
              {
                Health: 2,
                Happiness: 1,
              },
              "I asked my mother for a glass of milk.",
            ),
        ],
        [
          "Apple juice",
          () =>
            fx(
              {
                Happiness: 3,
              },
              "I asked my mother for some apple juice.",
            ),
        ],
        [
          "Prune juice",
          () =>
            fx(
              {
                Happiness: -1,
                Health: 1,
              },
              "I asked my mother for prune juice. I spent the afternoon on the toilet.",
            ),
        ],
      ],
    }),
  },
  {
    t: "Vaccination",
    i: "1f489",
    a: [1, 5],
    par: "Mother",
    make: (who) => {
      const role = who.role.toLowerCase();
      const him = who.role === "Mother" ? "her" : "him";
      return {
        iconSrc: "health/vaccination.png",
        desc: `Your ${role} is taking you to the doctor's office to get vaccinated.<br><br>How will you behave?`,
        choices: [
          [
            "Try to stay calm",
            () => {
              who.rel = clamp(who.rel + 4);
              return fx(
                {
                  Health: 5,
                },
                "I stayed calm while I got vaccinated.",
              );
            },
          ],
          [
            "Throw a tantrum",
            () => {
              who.rel = clamp(who.rel - 4);
              return fx(
                {
                  Health: 5,
                  Happiness: -2,
                },
                "I threw a tantrum while I got vaccinated.",
              );
            },
          ],
          [
            `Bite ${him}`,
            () => {
              who.rel = clamp(who.rel - 10);
              return fx(
                {
                  Health: 5,
                },
                `I bit my ${role} while I got vaccinated!`,
              );
            },
          ],
        ],
      };
    },
  },
  {
    t: "Integrity",
    i: "1f633",
    a: [13, 17],
    plain: "Childhood",
    ok: () => aliveParents().length > 0,
    make: () => ({
      desc: "You took your parents' car for a joyride and dented the fender.<br><br>What will you do?",
      choices: [
        [
          "Admit that I broke it",
          () => {
            aliveParents().forEach((rel) => (rel.rel = clamp(rel.rel - 3)));
            return fx(
              {
                Happiness: -3,
              },
              "I admitted to my parents that I dented the car's fender.",
            );
          },
        ],
        [
          "It wasn't me",
          () => {
            if (chance(0.5)) {
              return fx(
                {
                  Happiness: 2,
                },
                "I broke my parents' car and then lied about it.",
              );
            }
            aliveParents().forEach((rel) => (rel.rel = clamp(rel.rel - 12)));
            return fx(
              {
                Happiness: -6,
              },
              "I lied about denting my parents' car, but they found out and grounded me.",
            );
          },
        ],
      ],
    }),
  },
  {
    t: "Cheater",
    i: "1f62e",
    a: [5, 12],
    ok: () => aliveParents("Mother").length && aliveParents("Father").length,
    par: "cheater",
    make: (who) => {
      const other = aliveParents().find((partner) => partner !== who);
      const isFather = who.role === "Father";
      const cheatRole = who.role.toLowerCase();
      const otherRole = other.role.toLowerCase();
      return {
        desc: `You're hiding in your parents' closet during a game of hide-and-seek when suddenly your ${cheatRole} enters the bedroom with a mysterious ${isFather ? "woman" : "man"}, and they begin kissing passionately.<br><br>What will you do?`,
        choices: [
          [
            "Think nothing of it",
            () =>
              fx(
                {
                  Happiness: -2,
                },
                `I saw my ${cheatRole} kissing a stranger, but I didn't think anything of it.`,
              ),
          ],
          [
            `Tell my ${otherRole}`,
            () => {
              other.rel = clamp(other.rel + 6);
              who.rel = clamp(who.rel - 15);
              const msg = `I reported my ${cheatRole}'s cheating to my ${otherRole}.`;
              const concern = rint(55, 100);
              window.FAMILY_DIV?.affair(who, concern);
              return {
                msg: msg,
                title: "Bearer of bad news",
                text: `You reported your ${cheatRole}'s cheating to your ${otherRole}.`,
                bar: [isFather ? "Her Concern" : "His Concern", concern],
              };
            },
          ],
        ],
      };
    },
  },
  {
    t: "Mischief Maker",
    i: "1f608",
    a: [8, 17],
    plain: "Crime",
    make: () => ({
      desc: "You're wondering how much trouble you'll get into if you do something a little bit naughty.<br><br>What will you do?",
      choices: [
        [
          "Ignore the thought",
          () =>
            fx(
              {
                Smarts: 1,
              },
              "I ignored the urge to cause trouble.",
            ),
        ],
        [
          "Cause some trouble",
          () => {
            if (chance(0.7)) {
              return fx(
                {
                  Happiness: 4,
                },
                pickR(MISCHIEF_WINS),
              );
            }
            aliveParents().forEach((rel) => (rel.rel = clamp(rel.rel - 5)));
            return fx(
              {
                Happiness: -4,
              },
              "I got caught causing trouble and my parents grounded me.",
            );
          },
        ],
      ],
    }),
  },
  {
    t: "Skipping School",
    i: "1f92b",
    a: [6, 17],
    kidAge: true,
    ok: () => !!state.school,
    who: "Classmate",
    make: (who) => ({
      desc: `Your classmate, ${who.first}, wants you to skip class with ${who.him} and go to dinner instead.<br><br>What will you do?`,
      choices: [
        [
          `Refuse to go with ${who.him}`,
          () =>
            fx(
              {
                Smarts: 1,
              },
              `I refused to skip class with my classmate, ${who.first}.`,
            ),
        ],
        [
          `Go with ${who.him}`,
          () => {
            if (chance(0.65)) {
              addFriend(who, rint(45, 70), "school");
              return fx(
                {
                  Happiness: 5,
                  Smarts: -2,
                },
                `I skipped class with my classmate, ${who.first}, and went to dinner.`,
              );
            }
            setTimeout(() => schoolTrouble(1, true, "skipping class", true), 0);
            return fx(
              {
                Happiness: -4,
              },
              `I tried to skip class with my classmate, ${who.first}, but I got caught and was sent to the principal's office.`,
            );
          },
        ],
        [
          `Report ${who.him} to the headmaster`,
          () =>
            fx(
              {
                Smarts: 1,
                Happiness: -1,
              },
              `I reported my classmate, ${who.first}, to the headmaster for trying to skip class.`,
            ),
        ],
      ],
    }),
  },
  {
    t: "Family Vacation",
    i: "2708-fe0f",
    a: [4, 16],
    plain: "Parents",
    ok: () => aliveParents().length > 0,
    make: () => {
      const spot = pickR(VACATION_SPOTS);
      const sibText = sibPhrase();
      const text = `Your parents took ${sibText} on a family vacation to ${spot}.`;
      const bump = (happy, delta, pair) => {
        aliveParents().forEach((rel) => (rel.rel = clamp(rel.rel + delta)));
        fx(
          {
            Happiness: happy,
          },
          "",
        );
        return {
          msg: `My parents took ${sibText.replace(/^you\b/, "me").replace(/\byour\b/g, "my")} on a family vacation to ${spot}.`,
          title: "Vacay",
          text: text,
          bar: ["Enjoyment", pair],
        };
      };
      return {
        desc: `Your parents want to take ${sibText} on a family vacation to ${spot}.<br><br>How will you behave?`,
        choices: [
          ["Be appreciative", () => bump(8, 5, rint(65, 100))],
          ["Complain but go", () => bump(3, -3, rint(30, 70))],
          [
            "Refuse to go",
            () => {
              aliveParents().forEach((rel) => (rel.rel = clamp(rel.rel - 8)));
              return fx(
                {
                  Happiness: -3,
                },
                `I refused to go on a family vacation to ${spot}.`,
              );
            },
          ],
        ],
      };
    },
  },
  {
    t: "Sleepover Invitation",
    i: "1f4a4",
    a: [6, 13],
    kidAge: true,
    who: "Friend",
    make: (who) => ({
      desc: `Your classmate, ${who.full}, has invited you to a sleepover at ${who.he === "he" ? "his" : "her"} house.<br><br>What will you do?`,
      choices: [
        [
          "Go",
          () => {
            addFriend(who, rint(55, 85), "school");
            fx(
              {
                Happiness: 7,
              },
              "",
            );
            const pr = prOf(who.g);
            const dare = any(SLEEP_DARES);
            return {
              msg: `I went to a sleepover at ${who.first}'s house.`,
              title: "Good times",
              bars: joyBars(rint(25, 100), rint(25, 100), pr, true),
              text: `You and your classmate, ${who.full}, ${any(SLEEP_DID)} at ${pr.his} house.${dare ? `<br><br>${dare.replace(/\{him\}/g, pr.him)}` : ""}`,
            };
          },
        ],
        [
          "Make up an excuse",
          () =>
            fx(
              {
                Happiness: -1,
              },
              `I made up an excuse to get out of ${who.first}'s sleepover.`,
            ),
        ],
        [
          "Say I'm not interested",
          () =>
            fx(
              {
                Happiness: -1,
              },
              `I told ${who.first} I wasn't interested in ${who.he === "he" ? "his" : "her"} sleepover.`,
            ),
        ],
      ],
    }),
  },
];
function featuredEvent(cfg) {
  return {
    kind: cfg.plain || cfg.who || "Family",
    make() {
      let item;
      let extra = {
        plain: true,
      };
      if (cfg.par) {
        const par =
          cfg.par === "cheater" ? pickR(aliveParents()) : aliveParents(cfg.par)[0] || pickR(aliveParents());
        item = par;
        this.kind = par.role;
        extra = {
          who: `${par.first} ${SURNAME}`,
          av: PICON[par.role],
          person: {
            look: par.look,
            g: par.gender,
            age: par.ageAtBirth + state.age,
          },
        };
      } else if (cfg.kidAge) {
        const kid = person(Math.max(5, state.age - 1), state.age + 1);
        item = kid;
        extra = {
          who: kid.full,
          av: kid.av,
          person: kid,
        };
      }
      return {
        ...extra,
        icon: cfg.i,
        title: cfg.t,
        feedback: true,
        ...cfg.make(item),
      };
    },
  };
}
function featuredRoll() {
  const list = FEATURED.filter(
    (item) =>
      item.t !== "Vaccination" &&
      !state.featSeen.has(item.t) &&
      state.age >= item.a[0] &&
      state.age <= item.a[1] &&
      (!item.ok || item.ok()) &&
      (!item.par || item.par === "cheater" || aliveParents(item.par).length || aliveParents().length) &&
      (item.t !== "Cheater" || chance(0.12)),
  );
  if (!list.length || !chance(0.45) || !flEventOk("extra")) {
    return false;
  }
  const pick = pickR(list);
  flEventTake("extra");
  state.featSeen.add(pick.t);
  queueRoll(() => openEvent(featuredEvent(pick)));
  return true;
}
// =================================================================================================
// 19. PARENT MOMENTS
// =================================================================================================
function parentMoment(opts, who) {
  const parentWord = who.role === "Mother" ? "mom" : "dad";
  const pronoun = who.gender === "m" ? "he" : "she";
  const fill = (text) =>
    text
      .replace(/\{mom\}/g, parentWord)
      .replace(/\{Mom\}/g, parentWord[0].toUpperCase() + parentWord.slice(1))
      .replace(/\{first\}/g, who.first)
      .replace(/\{him\}/g, pronoun === "he" ? "him" : "her")
      .replace(/\{his\}/g, pronoun === "he" ? "his" : "her")
      .replace(/\{He\}/g, pronoun === "he" ? "He" : "She")
      .replace(/\{he\}/g, pronoun);
  const age = who.ageAtBirth + state.age;
  const choose = (cfg, arg) => {
    if (cfg && cfg.r) {
      who.rel = clamp(who.rel + cfg.r);
    }
    return runFx(cfg, fill(arg));
  };
  return {
    who: `${who.first} ${SURNAME}`,
    av: PICON[who.role],
    icon: opts.i || PICON[who.role],
    title: opts.t,
    desc: fill(opts.d),
    person: {
      look: who.look,
      g: who.gender,
      age: age,
    },
    table: [
      ["Name", `${who.first} ${SURNAME}`],
      ["Relation", who.role],
      ["Age", age],
    ],
    bars: [["Relationship", who.rel]],
    choices: opts.c.map(([label, cost, pick, odds, alt, onPick]) => [
      fill(label),
      () =>
        afford(cost.m < 0 ? cost : alt, () =>
          odds == null || chance(odds) ? choose(cost, pick) : choose(alt, onPick),
        ),
    ]),
  };
}
state.vaxAge = rnd(4, 5);
document.getElementById("ageBtn").addEventListener("click", () => {
  if (
    !state.dead &&
    !state.featSeen.has("Vaccination") &&
    !(state.age < state.vaxAge) &&
    !!aliveParents().length
  ) {
    state.featSeen.add("Vaccination");
    queuePopup(() => openEvent(featuredEvent(FEATURED.find((item) => item.t === "Vaccination"))));
  }
});
// =================================================================================================
// 20. EVENT SCREEN AND THE OPEN EVENT
// =================================================================================================
const evWrap = document.getElementById("evWrap");
const ev = document.getElementById("ev");
new MutationObserver(() => {
  ev.classList.toggle("ill", !!ev.querySelector("[data-green]"));
  ev.classList.toggle("ghostly", !!ev.querySelector("[data-ghost]"));
}).observe(ev, {
  childList: true,
});
// Remembers the age each event last fired, so it does not repeat too soon.
const evSeen = () => (state.evSeen ||= {});
const evKeyOf = (item) =>
  item.key || (item.t ? `t:${item.src || item.kind}:${item.t}` : item._title ? `title:${item._title}` : null);
// Minimum years between two firings of the same event.
const evGap = (item) => item.again ?? (item.t === "New Friend Request" ? 2 : 0);
const seenEv = (item) => {
  const key = item && evKeyOf(item);
  if (!key) {
    return false;
  }
  const last = evSeen()[key];
  const gap = evGap(item);
  return last != null && (!gap || state.age - last < gap);
};
// Maximum times each event kind may fire.
const FL_EVENT_CAPS = {
  normal: 3,
  work: 5,
  extra: 1,
};
const flEventCounts = () => {
  if (!state.flEventCounts || state.flEventCounts.year !== state.age) {
    state.flEventCounts = {
      year: state.age,
      normal: 0,
      work: 0,
      extra: 0,
    };
  }
  return state.flEventCounts;
};
const flEventOk = (kind) => flEventCounts()[kind] < (FL_EVENT_CAPS[kind] || 0);
const flEventTake = (kind) => {
  flEventCounts()[kind]++;
};
/** Shows one event on the phone: the text, the bars and the choice buttons. */
function openEvent(item) {
  if (state.dead) {
    return;
  }
  const info = item.make();
  if (state.prison && !item.jail && (!info || info.title !== "Death")) {
    return;
  }
  if (
    info &&
    info.title !== "Death" &&
    isModernText([info.title, info.desc, info.who, ...(info.choices || []).map((pair) => pair[0])].join(" "))
  ) {
    return;
  }
  if (!item.t && !item.key && info && info.title) {
    item._title = info.title;
  }
  const key = evKeyOf(item);
  if (key) {
    evSeen()[key] = state.age;
  }
  const tableHtml = info.table
    ? `<table><tbody>${info.table.map(([label, val]) => `<tr><td><b>${label}:</b> ${val}</td></tr>`).join("")}</tbody></table>`
    : "";
  const barsHtml = info.bars
    ? `<div class="ev-bars">${info.bars.map(([label, pct, cls, color]) => `<b>${label}</b><i><u class="${cls || ""}" style="width:${Math.max(pct, 3)}%;${cls ? "" : `background:${color || barCol(pct)}`}"></u></i>`).join("")}</div>`
    : "";
  ev.classList.toggle("death18", info.title === "Death");
  if (!openEvent.watch) {
    openEvent.watch = true;
    new MutationObserver(() => {
      if (!evWrap.classList.contains("open")) {
        ev.classList.remove("death18");
      }
    }).observe(evWrap, {
      attributes: true,
      attributeFilter: ["class"],
    });
  }
  ev.innerHTML = `\n      ${info.plain ? `<div class="jm-tag" style="margin-top:12px">${item.kind}</div>` : `<div class="ev-tag ${info.tagClass || ""}"><img class="ev-av" src="${info.avSrc || `emoji/${info.av}.png`}"><span class="who">${info.who}</span><span class="kind">${info.title === "Death" && is2018() ? "Death" : (info.kindText ?? item.kind)}</span></div>`}\n      <h4><img src="${info.iconSrc || `emoji/${info.icon}.png`}"><span>${info.title}</span></h4>\n      <div class="lead">${info.desc}</div>${tableHtml}${barsHtml}\n      ${info.choices.map((opt, slot) => `<button class="jm-apply ev-btn${opt[2] && opt[2].hi ? " ev-hi" : ""}" data-c="${slot}">${opt[0]}</button>`).join("")}\n      <div class="ev-surprise"><img src="emoji/1f3b2.png"><span>Surprise me!</span></div>`;
  const choose = (index) => {
    evWrap.classList.remove("open");
    if (item.kind === "Crime") {
      screen.classList.remove("open");
      mischief();
    }
    let result = info.choices[index][1]();
    let res = null;
    if (result && typeof result == "object") {
      res = result;
      result = res.msg;
    }
    log.lastElementChild.insertAdjacentHTML("beforeend", `<p>${result}</p>`);
    log.scrollTop = log.scrollHeight;
    if (
      !state.dead &&
      !item.school &&
      !!/\bdetention\b/i.test(result || "") &&
      !/\bin detention\b/i.test(result || "")
    ) {
      setTimeout(gotDetention, 0);
    }
    if (pendingHit) {
      const pending = pendingHit;
      pendingHit = null;
      return showHit(pending, info.then);
    }
    const bars = res && (res.bars || (res.bar ? [res.bar] : null));
    if (!state.dead && res && res.title) {
      notice(
        res.title,
        res.text || toYou(result),
        info.then,
        false,
        bars
          ? `<div class="ev-bars nb">${bars.map(([label, pct, cls]) => `<b>${label}</b><i><u style="width:${pct}%;background:${cls || barCol(pct)}"></u></i>`).join("")}</div>`
          : "",
      );
    } else if (!state.dead && result && (info.feedback || /Friend/.test(item.kind))) {
      notice(info.title, toYou(result), info.then);
    } else if (info.then) {
      info.then();
    }
  };
  if (info.person) {
    ev.querySelector(".ev-av").replaceWith(
      npcFace(
        info.person.look,
        info.person.g,
        info.person.age,
        item.kind === "Bully" || item.kind === "Street" || info.angry ? "angry" : "happy",
        "ev-av",
      ),
    );
  }
  ev.querySelectorAll("[data-c]").forEach(
    (btn) =>
      (btn.onclick = () => {
        const index = +btn.dataset.c;
        const meta = info.choices[index][2];
        if (meta && meta.confirm) {
          return iosConfirm("Confirm", meta.confirm, () => choose(index));
        }
        choose(index);
      }),
  );
  ev.querySelector(".ev-surprise").onclick = () => choose(rnd(0, info.choices.length - 1));
  evWrap.classList.add("open");
}
// =================================================================================================
// 21. TEXT HELPERS AND EVENT PICKING
// =================================================================================================
const overlayOpen = () =>
  evWrap.classList.contains("open") ||
  jmWrap.classList.contains("open") ||
  toast.classList.contains("show") ||
  screen.classList.contains("open") ||
  !!document.querySelector(".notice-wrap") ||
  deathWrap.classList.contains("open") ||
  state.dead;
const toYou = (text) =>
  text
    .replace(/\bI'm\b/g, "You're")
    .replace(/\bI've\b/g, "You've")
    .replace(/\bI'd\b/g, "You'd")
    .replace(/\bI'll\b/g, "You'll")
    .replace(/\bmyself\b/g, "yourself")
    .replace(/\bMy\b/g, "Your")
    .replace(/\bmy\b/g, "your")
    .replace(/\bmine\b/g, "yours")
    .replace(/\bme\b/g, "you")
    .replace(/(^|[.!?]\s+)I\b/g, "$1You")
    .replace(/\bI\b/g, "you")
    .replace(/\b(You|you) was\b/g, "$1 were")
    .replace(/\b(You|you) am\b/g, "$1 are");
document.getElementById("ageBtn").addEventListener(
  "click",
  (item) => {
    if (
      evWrap.classList.contains("open") ||
      jmWrap.classList.contains("open") ||
      toast.classList.contains("show") ||
      document.querySelector(".notice-wrap") ||
      popupQueue.length
    ) {
      item.stopImmediatePropagation();
    }
  },
  true,
);
document.getElementById("ageBtn").addEventListener("click", () => {
  if (state.prison) {
    return;
  }
  if (state.nextDanger == null) {
    state.nextDanger = Math.max(state.age, 18) + rnd(8, 20);
  }
  if (state.age >= 18 && state.age >= state.nextDanger && chance(0.3)) {
    const rules = window.EVENT_RULES || {};
    const danger = (window.DANGER_EVENTS || []).filter(
      (item) =>
        !evSeen()["danger:" + item.t] &&
        (!rules["danger:" + item.t] || !rules["danger:" + item.t].when || rules["danger:" + item.t].when()),
    );
    state.nextDanger = state.age + rnd(10, 25);
    if (danger.length && flEventOk("extra")) {
      const chosen = any(danger);
      flEventTake("extra");
      queueRoll(() => openEvent(dangerEvent(chosen)), true);
      return;
    }
  }
  if (featuredRoll()) {
    return;
  }
  if (jobReferralRoll()) {
    return;
  }
  if (badGradesSkip()) {
    return;
  }
  if (state.school && chance(0.3)) {
    const schoolEv = EVENTS.filter(
      (item) =>
        item.school &&
        oldEvOk(item) &&
        state.age >= item.min &&
        state.age <= item.max &&
        !seenEv(item) &&
        (!item.ok || item.ok()),
    );
    if (schoolEv.length && flEventOk("normal")) {
      const chosen = any(schoolEv);
      flEventTake("normal");
      queueRoll(() => {
        if (state.school) {
          openEvent(chosen);
        }
      }, true);
      return;
    }
  }
  if (!chance(state.age < 18 ? 0.85 : 0.7)) {
    return;
  }
  const job = state.job;
  const workEv = (job && job.group && window.WORK_EVENTS && WORK_EVENTS[job.group]) || [];
  const roleEv = (job && job.group === "walmart" && window.WORK_ROLE_EVENTS && WORK_ROLE_EVENTS[job.t]) || [];
  const keep = (item) => {
    const key = item.key || ((window.COWORKER_EVENTS || []).includes(item) ? "cw:" : "work:") + item.t;
    const rule = (window.EVENT_RULES || {})[key];
    return !evSeen()[key] && (!rule || !rule.when || rule.when());
  };
  const pool = job && !isMil() ? careerEvents(job).filter(keep) : [];
  const all = [...workEv, ...roleEv, ...roleEv, ...pool].filter(keep);
  if (all.length && chance(pool.length ? 0.45 : 0.35) && flEventOk("work")) {
    flEventTake("work");
    queueRoll(() => {
      if (state.job) {
        openEvent(workEvent(any(all)));
      }
    });
    return;
  }
  const cow = (window.COWORKER_EVENTS || []).filter(keep);
  if (
    job &&
    job.coworkers &&
    job.coworkers.length &&
    cow.length &&
    !isMil() &&
    chance(0.25) &&
    flEventOk("work")
  ) {
    flEventTake("work");
    queueRoll(() => {
      if (state.job) {
        openEvent(workEvent(any(cow)));
      }
    });
    return;
  }
  const old = EVENTS.filter(
    (item) =>
      oldEvOk(item) &&
      state.age >= item.min &&
      state.age <= item.max &&
      (!item.ext || mods.extFamily) &&
      !seenEv(item) &&
      (!item.ok || item.ok()) &&
      (item.home ? state.age < 18 || ownsHome() : homeOk(item.txt)),
  );
  const oldPool = isOldEra() ? old.filter((item) => item.old) : [];
  const pick = oldPool.length && chance(0.7) ? any(oldPool) : pickEvent(old);
  if (pick && flEventOk("normal")) {
    flEventTake("normal");
    queueRoll(() => {
      if (!pick.ok || !!pick.ok()) {
        openEvent(pick);
      }
    }, true);
  }
});
// =================================================================================================
// 22. EVENT PACKS AND BUCKETS
// =================================================================================================
const EV_PACKS = ["kid", "social", "parent", "fam", "spend", "fight", "hangout"];
const REQUESTED = new Set([
  "Mouth Noises",
  "Lunchtime",
  "Toy Time",
  "Gross Dinner",
  "Picking Teams",
  "Sibling Argument",
  "10th Birthday",
  "Talent Show",
  "Sleepover",
  "First Kiss",
  "School Dance",
  "School Fight",
  "Class Clown",
  "Bully",
  "House Party",
  "Parents Disapprove",
  "Prom Royalty",
  "Daredevil",
  "Name Calling",
  "Premarital Relations",
  "Best Friends",
  "Friend Needs Advice",
  "Concert",
  "New Friend Request",
  "Pet Kidnapping",
  "Emergency Rescue",
  "Witnessed Crime",
  "Quality Time",
  "Spat",
  "Child Behavior",
  "Proposal",
  "Pregnancy",
  "Squabble",
  "Virginity",
  "Canine Courtesy",
  "Behavior",
  "Date Night",
]);
const REQUESTED_INLINE = ["Friend", "Playtime", "Bully", "Animal", "Crush", "Romance"];
const evBucket = (item) =>
  REQUESTED.has(item.t) || (!item.src && REQUESTED_INLINE.includes(item.kind))
    ? "requested"
    : item.school || item.src === "school"
      ? "school"
      : EV_PACKS.includes(item.src)
        ? item.src
        : "story";
// Relative weight of each event bucket when one is picked.
const BUCKET_W = {
  requested: 12,
  story: 3,
  school: 1,
  kid: 1,
  social: 1,
  parent: 1,
  fam: 1,
  spend: 1,
  fight: 1,
  hangout: 4,
};
