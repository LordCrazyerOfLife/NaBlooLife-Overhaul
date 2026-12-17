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
      who: match[1] ? capFirst(match[1]) : FL_I18N.L("LIFE_AND_ASSAILANT"),
      reason: "assault",
      strength: /\b(caught me|after I|when I)\b/.test(text) ? 0.25 : 0.45,
      scale: localPrice(rint(10, 60) * 1000),
    });
  }
}
const hitTitle = (text) =>
  /\bbit\b|bites/i.test(text)
    ? FL_I18N.L("LIFE_AND_CHOMP")
    : /burn|fryer|fire/i.test(text)
      ? L("LIFE_AND_HOT_HOT_HOT")
      : /crash|forklift|rear-ended/i.test(text)
        ? FL_I18N.L("CRIME_AND_CRASH")
        : /push|shove|slam|trampl/i.test(text)
          ? any([FL_I18N.L("SCHOOL_EVENTS_SHOVED"), L("LIFE_AND_WATCH_IT"), L("22B_NIGHTLIFE_OUCH")])
          : any([L("22B_NIGHTLIFE_OUCH"), L("LIFE_AND_THAT_HURT"), FL_I18N.L("LIFE_AND_OWIE")]);
const dmgBar = (dmg) =>
  `<div class="ev-bars nb"><b>${FL_I18N.L("ERA_ACTIVITIES_DAMAGE")}</b><i><u style="width:${dmg}%;background:#b3261e"></u></i></div>`;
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
    say(L("LIFE_AND_MY_HAIR_DYE_WASHED_OUT"));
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
    [FL_I18N.L("WAR_AND_NAME"), `${friend.first} ${friend.last}`],
    [FL_I18N.L("WAR_AND_RELATIONSHIP"), friend.best ? L("RELATIONSHIPS_AND_BEST_FRIEND") : FL_I18N.L("KID_EVENTS_FRIEND")],
    [FL_I18N.L("GAME_HTML_AGE"), friendAge(friend)],
  ],
  bars: [[FL_I18N.L("WAR_AND_RELATIONSHIP"), friend.rel ?? 50]],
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
        He: FL_I18N.L("LIFE_EVENTS_SHE"),
      };
const FEV = (min, max, file, title, okText, action) =>
  EVENTS.push({
    min: min,
    max: max,
    kind: FL_I18N.L("KID_EVENTS_FRIEND"),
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
    kind: FL_I18N.L("KID_EVENTS_FRIEND"),
    make: () => ({
      ...frCard(friend),
      table: null,
      bars: null,
      icon: "1f62c",
      title: FL_I18N.L("RELATIONSHIPS_AND_UNFRIENDED"),
      feedback: true,
      desc: `${FL_I18N.L("LIFE_AND_YOUR_FRIEND_HAS_UNFRIENDED_YOU", { FIRST: friend.first })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      choices: [
        [
          L("LIFE_AND_INSULT_ONE_LAST_TIME", { HIM: pronouns.him }),
          () => {
            frEnd(friend);
            fx(
              {
                Happiness: -Math.round(hit("unfriended") * 0.5),
              },
              "",
            );
            return L("LIFE_AND_I_INSULTED_ONE_LAST_TIME", { FIRST: friend.first, HE: pronouns.he });
          },
        ],
        [
          L("LIFE_AND_LET_GO", { HIM: pronouns.him }),
          () => {
            frEnd(friend);
            fx(
              {
                Happiness: -Math.round(hit("unfriended") * 0.8),
              },
              "",
            );
            return L("LIFE_AND_UNFRIENDED_ME_AND_I_LET", { FIRST: friend.first, HIM: pronouns.him });
          },
        ],
        [
          L("LIFE_AND_TRY_TO_SALVAGE_OUR_FRIENDSHIP"),
          () => {
            if (chance(0.25 + (friend.rel ?? 0) / 200)) {
              friend.rel = rint(25, 40);
              friend.lowYears = 0;
              return L("LIFE_AND_I_SALVAGED_MY_FRIENDSHIP_WITH", { FIRST: friend.first });
            }
            frEnd(friend);
            fx(
              {
                Happiness: -hit("unfriended"),
              },
              "",
            );
            return L("LIFE_AND_I_TRIED_TO_SALVAGE_MY", { FIRST: friend.first, HE: pronouns.he });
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
    return notice(L("JOBS_AND_TOO_YOUNG"), L("LIFE_AND_YOU_MUST_BE_AT_LEAST"), null, true);
  }
  if (state.vacationAt === state.age) {
    return notice(FL_I18N.L("TIMBER_METALS_VACATION"), L("LIFE_AND_YOU_ALREADY_WENT_ON_VACATION"), null, true);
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
    tag: FL_I18N.L("TIMBER_METALS_VACATION"),
    iconSrc: LEV + "vacation.png",
    title: FL_I18N.L("TIMBER_METALS_VACATION"),
    lead: L("LIFE_AND_WHERE_WOULD_YOU_LIKE_TO"),
    close: true,
    choices: [
      ...countries.map((going) => [`${going.name} (${usd(going.cost)})`, () => takeTrip(going)]),
      [L("LIFE_AND_TAKE_A_CRUISE", { USD: usd(trip.cost) }), () => takeTrip(trip)],
    ],
  });
}
function takeTrip(trip) {
  if (state.money < trip.cost) {
    return notice(
      L("JOBS_AND_NOT_ENOUGH"),
      L("LIFE_AND_YOU_NEED_ANOTHER_FOR_THAT", { USD: usd(trip.cost - state.money) }),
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
  say(trip.cruise ? L("LIFE_AND_I_WENT_ON_A_CRUISE") : L("LIFE_AND_I_WENT_ON_VACATION_TO", { NAME: trip.name }));
  const kinds = trip.cruise
    ? ["contest", "scavenger", "transport", "disconnected"]
    : ["accent", "disconnected"];
  const seen = (state.tripSeen ||= {});
  const fresh = kinds.filter((kind) => !seen[kind] || state.age - seen[kind] >= 8);
  if (!fresh.length || !chance(0.65)) {
    return notice(
      trip.cruise ? L("LIFE_AND_BON_VOYAGE") : L("LIFE_AND_WISH_YOU_WERE_HERE"),
      trip.cruise ? L("LIFE_AND_YOU_HAD_A_RELAXING_TIME") : L("LIFE_AND_YOU_HAD_A_GREAT_TIME", { NAME: trip.name }),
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
      tag: FL_I18N.L("TIMBER_METALS_VACATION"),
      iconSrc: LEV + icon,
      title: title,
      lead: `${text}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      surprise: true,
      choices: choices,
    });
  const choose = (label, result, line, effect = {}) => {
    fx(effect, "");
    say(line);
    renderStats();
    notice(label, result, null, true);
  };
  const place = trip.cruise ? L("LIFE_AND_THE_CRUISE_SHIP") : trip.name;
  if (kind === "accent") {
    return card("accent.png", L("LIFE_AND_WHAT_ACCENT"), L("LIFE_AND_A_LOCAL_IN_KEEPS_MAKING", { NAME: trip.name }), [
      [
        L("LIFE_AND_MOCK_THEIR_ACCENT_BACK"),
        () =>
          chance(0.5)
            ? choose(
                "Touché",
                L("LIFE_AND_THEY_LAUGHED_AND_BOUGHT_YOU"),
                L("LIFE_AND_I_MOCKED_A_LOCAL_S", { NAME: trip.name }),
                {
                  Happiness: 3,
                },
              )
            : choose(
                L("LIFE_AND_BAD_MOVE"),
                L("LIFE_AND_THEY_GOT_REALLY_OFFENDED"),
                L("LIFE_AND_I_MOCKED_A_LOCAL_S_2", { NAME: trip.name }),
                {
                  Happiness: -3,
                },
              ),
      ],
      [
        L("MILEV_GENERAL_IGNORE_IT"),
        () =>
          choose(
            L("LIFE_AND_MOVING_ON"),
            L("LIFE_AND_YOU_IGNORED_THEM_AND_KEPT"),
            L("LIFE_AND_I_IGNORED_SOMEONE_MAKING_FUN", { NAME: trip.name }),
          ),
      ],
      [
        L("SOCIAL_ACCOUNTS_INSULT_THEM"),
        () =>
          choose(
            FL_I18N.L("22B_NIGHTLIFE_HEATED"),
            L("LIFE_AND_IT_TURNED_INTO_A_SHOUTING"),
            L("LIFE_AND_I_GOT_INTO_A_SHOUTING", { NAME: trip.name }),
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
      FL_I18N.L("LIFE_AND_DISCONNECTED"),
      L("LIFE_AND_YOUR_ROOM_ON_HAS_NO", { PLACE: place }),
      [
        [
          L("CRIME_AND_READ_A_BOOK"),
          () =>
            choose(
              FL_I18N.L("LIFE_AND_BOOKWORM"),
              L("LIFE_AND_YOU_FINALLY_FINISHED_THAT_BOOK"),
              L("LIFE_AND_I_READ_A_BOOK_ON"),
              {
                Smarts: 2,
              },
            ),
        ],
        [
          L("LIFE_AND_COMPLAIN_TO_THE_FRONT_DESK"),
          () => {
            if (chance(0.4)) {
              const cash = localPrice(rint(1, 5) * 100);
              state.money += cash;
              return choose(
                FL_I18N.L("LIFE_AND_REFUND"),
                L("LIFE_AND_THEY_REFUNDED_YOU", { USD: usd(cash) }),
                L("LIFE_AND_I_COMPLAINED_ABOUT_MY_ROOM", { USD: usd(cash) }),
              );
            }
            choose(
              L("RELATIONSHIPS_AND_NO_LUCK"),
              L("LIFE_AND_THE_FRONT_DESK_SHRUGGED"),
              L("LIFE_AND_I_COMPLAINED_ABOUT_MY_ROOM_2"),
              {
                Happiness: -1,
              },
            );
          },
        ],
        [
          L("LIFE_AND_GO_EXPLORE_INSTEAD"),
          () =>
            choose(
              FL_I18N.L("LIFE_AND_ADVENTURE"),
              L("LIFE_AND_YOU_SPENT_THE_DAY_EXPLORING"),
              L("LIFE_AND_I_WENT_EXPLORING_ON_VACATION"),
              {
                Happiness: 4,
              },
            ),
        ],
      ],
    );
  }
  if (kind === "contest") {
    return card("contest.png", L("LIFE_AND_CONTEST_TIME"), L("LIFE_AND_THE_CRUISE_IS_HOLDING_CONTESTS"), [
      [
        FL_I18N.L("LIFE_AND_LIMBO"),
        () =>
          chance(0.3 + state.stats.Health / 300)
            ? choose(
                L("LIFE_AND_LIMBO_CHAMPION"),
                L("LIFE_AND_YOU_WON_THE_LIMBO_CONTEST"),
                L("LIFE_AND_I_WON_THE_LIMBO_CONTEST"),
                {
                  Happiness: 6,
                },
              )
            : choose(FL_I18N.L("RELATIONSHIPS_AND_OUCH"), L("LIFE_AND_YOU_FELL_FLAT_ON_YOUR"), L("LIFE_AND_I_LOST_THE_LIMBO_CONTEST"), {
                Happiness: -1,
              }),
      ],
      [
        FL_I18N.L("LIFE_AND_SINGING"),
        () =>
          chance(0.35)
            ? choose(FL_I18N.L("LIFE_AND_STAR"), L("LIFE_AND_YOU_WON_THE_SINGING_CONTEST"), L("LIFE_AND_I_WON_THE_SINGING_CONTEST"), {
                Happiness: 6,
              })
            : choose(L("LIFE_AND_OFF_KEY"), L("LIFE_AND_THE_CROWD_WAS_NOT_IMPRESSED"), L("LIFE_AND_I_LOST_THE_SINGING_CONTEST")),
      ],
      [
        FL_I18N.L("LIFE_AND_TRIVIA"),
        () =>
          chance(0.2 + state.stats.Smarts / 200)
            ? choose(FL_I18N.L("LIFE_AND_GENIUS"), L("LIFE_AND_YOU_WON_THE_TRIVIA_CONTEST"), L("LIFE_AND_I_WON_THE_TRIVIA_CONTEST"), {
                Happiness: 6,
              })
            : choose(L("LIFE_AND_SO_CLOSE"), L("LIFE_AND_YOU_CAME_IN_SECOND"), L("LIFE_AND_I_LOST_THE_TRIVIA_CONTEST")),
      ],
      [
        L("LIFE_AND_NONE_OF_THEM"),
        () => choose(FL_I18N.L("LIFE_AND_SPECTATOR"), L("LIFE_AND_YOU_WATCHED_FROM_A_DECK"), L("LIFE_AND_I_SKIPPED_THE_CONTESTS_ON")),
      ],
    ]);
  }
  if (kind === "scavenger") {
    const duck = any([
      L("LIFE_AND_A_RUBBER_DUCK"),
      L("LIFE_AND_A_CAPTAIN_S_HAT"),
      "a seashell",
      L("LIFE_AND_A_SOUVENIR_KEYCHAIN"),
      L("LIFE_AND_A_FLAMINGO_FLOAT"),
    ]);
    return card(
      "scavenger.png",
      L("LIFE_AND_SCAVENGER_HUNT"),
      L("LIFE_AND_THE_CRUISE_SCAVENGER_HUNT_SAYS", { DUCK: duck }),
      [
        [
          L("LIFE_AND_ASK_OTHER_PASSENGERS"),
          () =>
            chance(0.5)
              ? choose(
                  L("LIFE_AND_FOUND_IT"),
                  L("LIFE_AND_ANOTHER_PASSENGER_GAVE_YOU_YOU", { DUCK: duck }),
                  L("LIFE_AND_I_WON_THE_SCAVENGER_HUNT"),
                  {
                    Happiness: 5,
                  },
                )
              : choose(
                  L("RELATIONSHIPS_AND_NO_LUCK"),
                  L("LIFE_AND_NOBODY_HAD_ONE"),
                  L("LIFE_AND_I_COULDN_T_FIND_FOR", { DUCK: duck }),
                ),
        ],
        [
          L("LIFE_AND_BUY_ONE_AT_THE_GIFT"),
          () => {
            const cost = localPrice(rint(20, 80));
            state.money = Math.max(0, state.money - cost);
            choose(
              FL_I18N.L("LIFE_AND_WINNER"),
              L("LIFE_AND_YOU_BOUGHT_FOR_AND_WON", { DUCK: duck, USD: usd(cost) }),
              L("LIFE_AND_I_BOUGHT_MY_WAY_TO"),
              {
                Happiness: 4,
              },
            );
          },
        ],
        [
          L("LIFE_AND_STEAL_ONE"),
          () =>
            chance(0.6)
              ? choose(
                  FL_I18N.L("LIFE_AND_SNEAKY"),
                  L("LIFE_AND_YOU_SWIPED_AND_WON_THE", { DUCK: duck }),
                  L("LIFE_AND_I_STOLE_AN_ITEM_TO"),
                  {
                    Happiness: 4,
                  },
                )
              : choose(
                  FL_I18N.L("MY_JOB_CAUGHT"),
                  L("LIFE_AND_SECURITY_CAUGHT_YOU_AND_DISQUALIFIED"),
                  L("LIFE_AND_I_GOT_CAUGHT_STEALING_DURING"),
                  {
                    Happiness: -4,
                  },
                ),
        ],
      ],
    );
  }
  if (kind === "transport") {
    const port = any([FL_I18N.L("LIFE_AND_COZUMEL"), FL_I18N.L("LIFE_AND_NASSAU"), L("LIFE_AND_ST_THOMAS"), FL_I18N.L("LIFE_AND_BARCELONA"), FL_I18N.L("LIFE_AND_SANTORINI"), FL_I18N.L("LIFE_AND_JUNEAU")]);
    return card(
      "transport.png",
      FL_I18N.L("LIFE_AND_TRANSPORTATION"),
      L("LIFE_AND_YOUR_CRUISE_HAS_DOCKED_IN", { PORT: port }),
      [
        [
          FL_I18N.L("LIFE_AND_SCOOTER"),
          () =>
            chance(0.8)
              ? choose(
                  FL_I18N.L("EMAIL_POOL_ZOOM"),
                  L("LIFE_AND_YOU_ZIPPED_AROUND_ON_A", { PORT: port }),
                  L("LIFE_AND_I_RODE_A_SCOOTER_AROUND", { PORT: port }),
                  {
                    Happiness: 4,
                  },
                )
              : choose(
                  FL_I18N.L("LIFE_AND_WIPEOUT"),
                  L("LIFE_AND_YOU_CRASHED_THE_SCOOTER_INTO"),
                  L("LIFE_AND_I_CRASHED_A_SCOOTER_IN", { PORT: port }),
                  {
                    Health: -rint(2, 6),
                  },
                ),
        ],
        [
          FL_I18N.L("KID_EVENTS_BICYCLE"),
          () =>
            choose(FL_I18N.L("LIFE_AND_SCENIC"), L("LIFE_AND_YOU_BIKED_ALONG_THE_COAST", { PORT: port }), L("LIFE_AND_I_BIKED_AROUND", { PORT: port }), {
              Happiness: 3,
              Health: 2,
            }),
        ],
        [
          L("LIFE_AND_RENT_A_CAR"),
          () => {
            const cost = localPrice(rint(60, 150));
            state.money = Math.max(0, state.money - cost);
            choose(
              L("LIFE_AND_ROAD_TRIP"),
              L("LIFE_AND_YOU_RENTED_A_CAR_FOR", { USD: usd(cost) }),
              L("LIFE_AND_I_RENTED_A_CAR_IN", { PORT: port }),
              {
                Happiness: 4,
              },
            );
          },
        ],
        [
          FL_I18N.L("22B_NIGHTLIFE_WALK"),
          () =>
            choose(L("CRIME_AND_ON_FOOT"), L("LIFE_AND_YOU_EXPLORED_ON_FOOT", { PORT: port }), L("LIFE_AND_I_WALKED_AROUND", { PORT: port }), {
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
FEV(6, 90, "f-hug", L("LIFE_AND_NEW_FRIEND_REQUEST"), null, () => {
  const someone = person(Math.max(6, state.age - 2), state.age + 2);
  const when =
    state.school && state.age < 18
      ? L("LIFE_AND_AT_SCHOOL")
      : state.job && chance(0.4)
        ? L("RELATIONSHIPS_AND_AT_WORK")
        : any([L("RELATIONSHIPS_AND_AT_THE_GYM"), L("RELATIONSHIPS_AND_AT_A_COFFEE_SHOP"), L("LIFE_AND_IN_YOUR_NEIGHBORHOOD"), L("RELATIONSHIPS_AND_AT_THE_PARK")]);
  return {
    ...personCard(someone),
    desc: L("LIFE_AND_SOMEONE_YOU_MET_WANTS_TO", { FIRST: someone.first, WHEN: when }),
    choices: [
      [
        FL_I18N.L("LIFE_AND_ACCEPT", { HIM: someone.him }),
        () => {
          addFriend(someone, rint(50, 75));
          return fx(
            {
              Happiness: 4,
            },
            L("SALON_SURGERY_I_BECAME_FRIENDS_WITH", { FULL: someone.full }),
          );
        },
      ],
      [FL_I18N.L("SALON_SURGERY_REJECT", { HIM: someone.him }), () => L("LIFE_AND_I_TURNED_DOWN_S_FRIENDSHIP", { FIRST: someone.first })],
    ],
  };
});
FEV(
  5,
  90,
  "f-bff",
  L("COWORKER_EVENTS_BEST_FRIENDS"),
  () => frLive(65).some((friend) => !friend.best),
  () => {
    const friend = any(frLive(65).filter((other) => !other.best));
    const pronouns = frPr(friend);
    return {
      ...frCard(friend),
      desc: L("LIFE_AND_SAYS_YOU_RE_THE_BEST", { FIRST: friend.first, HE: pronouns.he }),
      choices: [
        [
          L("LIFE_AND_BE_BEST_FRIENDS"),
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
            return L("LIFE_AND_I_BECAME_BEST_FRIENDS_WITH", { FIRST: friend.first });
          },
        ],
        [
          L("LIFE_AND_JUST_STAY_FRIENDS"),
          () => {
            frRel(friend, -8);
            return L("LIFE_AND_I_TOLD_I_D_RATHER", { FIRST: friend.first });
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
  L("LIFE_AND_FRIEND_NEEDS_ADVICE"),
  () => frLive().length,
  () => {
    const friend = any(frLive());
    const pronouns = frPr(friend);
    const bully = any(
      state.age < 13
        ? [L("LIFE_AND_A_BULLY_AT_SCHOOL"), L("LIFE_AND_A_FIGHT_WITH_THEIR_SIBLING"), L("LIFE_AND_A_BAD_GRADE"), "a crush"]
        : state.age < 18
          ? ["a crush", L("LIFE_AND_THEIR_PARENTS"), L("LIFE_AND_A_FAILING_CLASS"), L("LIFE_AND_A_FRIEND_WHO_BETRAYED_THEM")]
          : [L("LIFE_AND_THEIR_RELATIONSHIP"), L("LIFE_AND_THEIR_BOSS"), L("LIFE_AND_MONEY_PROBLEMS"), L("LIFE_AND_WHETHER_TO_MOVE_CITIES")],
    );
    return {
      ...frCard(friend),
      desc: L("LIFE_AND_IS_HAVING_TROUBLE_WITH_AND", { FIRST: friend.first, REPLACE: bully.replace("their", pronouns.his) }),
      choices: [
        [
          L("FAMILY_EVENTS_GIVE_GOOD_ADVICE"),
          () => {
            frRel(friend, 7);
            fx(
              {
                Smarts: 1,
              },
              "",
            );
            return L("LIFE_AND_I_GAVE_SOME_GREAT_ADVICE", { FIRST: friend.first });
          },
        ],
        [
          L("LIFE_AND_GIVE_BAD_ADVICE"),
          () => {
            if (chance(0.4)) {
              frRel(friend, 2);
              return L("LIFE_AND_I_GAVE_TERRIBLE_ADVICE_AND", { FIRST: friend.first });
            }
            frRel(friend, -8);
            return L("LIFE_AND_I_GAVE_BAD_ADVICE_AND", { FIRST: friend.first, HIM: pronouns.him });
          },
        ],
        [
          L("LIFE_AND_REFUSE_TO_HELP"),
          () => {
            frRel(friend, -5);
            return L("LIFE_AND_I_REFUSED_TO_HELP", { FIRST: friend.first });
          },
        ],
        [
          FL_I18N.L("LIFE_AND_IGNORE") + pronouns.him,
          () => {
            frRel(friend, -8);
            return L("LIFE_AND_I_IGNORED_WHEN_NEEDED_ADVICE", { FIRST: friend.first, HE: pronouns.he });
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
  FL_I18N.L("SPEND_EVENTS_CONCERT"),
  () => frLive(30).length,
  () => {
    const friend = any(frLive(30));
    const pronouns = prOf(friend.g);
    const concert = any([
      L("LIFE_AND_BRITNEY_SPEARS"),
      L("LIFE_AND_TAYLOR_SWIFT"),
      FL_I18N.L("LIFE_AND_COLDPLAY"),
      L("LIFE_AND_BAD_BUNNY"),
      "BTS",
      L("LIFE_AND_ED_SHEERAN"),
      "Beyoncé",
      FL_I18N.L("LIFE_AND_DRAKE"),
      L("LIFE_AND_BILLIE_EILISH"),
      L("LIFE_AND_THE_WEEKND"),
      L("LIFE_AND_IMAGINE_DRAGONS"),
      FL_I18N.L("LIFE_AND_METALLICA"),
      L("LIFE_AND_LADY_GAGA"),
    ]);
    return {
      ...frCard(friend),
      table: [[FL_I18N.L("SPEND_EVENTS_CONCERT"), concert]],
      bars: null,
      iconSrc: "emoji/1f3a4.png",
      desc: `${FL_I18N.L("LIFE_AND_YOUR_FRIEND_HAS_TICKETS_TO", { FIRST: friend.first, CONCERT: concert, HIM: pronouns.him })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      choices: [
        [
          L("LIFE_AND_LET_S_GO"),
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
              msg: L("LIFE_AND_I_WENT_TO_THE_CONCERT", { CONCERT: concert, FIRST: friend.first }),
              title: ticket >= 35 ? L("LIFE_AND_HANDS_IN_THE_AIR") : L("LIFE_AND_OFF_KEY"),
              bars: joyBars(ticket, num, pronouns),
              text: L("LIFE_AND_YOU_AND_YOUR_FRIEND_WENT", { FIRST: friend.first, CONCERT: concert }),
            };
          },
        ],
        [
          L("LIFE_AND_I_DON_T_FEEL_LIKE"),
          () => {
            frRel(friend, -3);
            return L("LIFE_AND_I_TURNED_DOWN_MY_FRIEND", { FIRST: friend.first, CONCERT: concert });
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
  L("LIFE_AND_FRIEND_INSULTS_YOU"),
  () => frLive().length,
  () => {
    const friend = any(frLive());
    const pronouns = frPr(friend);
    const jab = any([
      L("LIFE_AND_YOUR_HAIRCUT"),
      L("LIFE_AND_YOUR_CLOTHES"),
      L("LIFE_AND_YOUR_LAUGH"),
      L("LIFE_AND_HOW_YOU_TALK"),
      L("LIFE_AND_YOUR_TASTE_IN_MUSIC"),
      L("LIFE_AND_YOUR_COOKING"),
    ]);
    return {
      ...frCard(friend),
      angry: true,
      desc: L("LIFE_AND_MADE_FUN_OF_IN_FRONT", { FIRST: friend.first, JAB: jab }),
      choices: [
        [
          FL_I18N.L("LIFE_AND_CONFRONT") + pronouns.him,
          () => {
            if (chance(0.55)) {
              frRel(friend, 3);
              return L("LIFE_AND_I_CONFRONTED_AND_APOLOGIZED", { FIRST: friend.first, HE: pronouns.he });
            }
            frRel(friend, -6);
            return L("LIFE_AND_I_CONFRONTED_AND_DOUBLED_DOWN", { FIRST: friend.first, HE: pronouns.he });
          },
        ],
        [
          FL_I18N.L("LIFE_AND_INSULT") + pronouns.him + " back",
          () => {
            frRel(friend, -8);
            fx(
              {
                Happiness: 2,
              },
              "",
            );
            return L("LIFE_AND_I_INSULTED_RIGHT_BACK", { FIRST: friend.first });
          },
        ],
        [
          FL_I18N.L("LIFE_AND_FORGIVE") + pronouns.him,
          () => {
            frRel(friend, 3);
            fx(
              {
                Happiness: -2,
              },
              "",
            );
            return L("LIFE_AND_I_FORGAVE_FOR_MAKING_FUN", { FIRST: friend.first });
          },
        ],
        [
          L("LIFE_AND_END_THE_FRIENDSHIP"),
          () => {
            frEnd(friend);
            return L("RELATIONSHIPS_AND_I_ENDED_MY_FRIENDSHIP_WITH", { FIRST: friend.first });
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
  say(L("LIFE_AND_MY_FRIEND_PASSED_AWAY_AT", { FIRST: friend.first, LAST: friend.last, YEARS: years }));
  deathQueue.push({
    name: `${friend.first} ${friend.last}`,
    title: friend.best ? L("RELATIONSHIPS_AND_BEST_FRIEND") : FL_I18N.L("KID_EVENTS_FRIEND"),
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
      setTimeout(() => showAchievement(FL_I18N.L("LIFE_AND_CENTENARIAN"), L("LIFE_AND_LIVE_TO_BE_100_YEARS")), 700);
    }
  }
});
FEV(
  13,
  60,
  "f-party",
  L("LIFE_AND_PARTY_INVITATION"),
  () => frLive(25).length,
  () => {
    const friend = any(frLive(25));
    frPr(friend);
    return {
      ...frCard(friend),
      desc: L("LIFE_AND_IS_THROWING_A_PARTY_THIS", { FIRST: friend.first }),
      choices: [
        [
          L("SALON_SURGERY_GO_TO_THE_PARTY"),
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
              return L("LIFE_AND_I_WENT_TO_S_PARTY", { FIRST: friend.first });
            } else {
              fx(
                {
                  Happiness: 6,
                },
                "",
              );
              return L("LIFE_AND_I_HAD_A_BLAST_AT", { FIRST: friend.first });
            }
          },
        ],
        [
          L("KID_EVENTS_STAY_HOME"),
          () => {
            frRel(friend, -3);
            return L("LIFE_AND_I_SKIPPED_S_PARTY", { FIRST: friend.first });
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
  L("LIFE_AND_FRIEND_NEEDS_MONEY"),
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
      desc: L("LIFE_AND_IS_SHORT_ON_CASH_AND", { FIRST: friend.first, USD: usd(debt) }),
      choices: [
        [
          L("FAMILY_EVENTS_LEND_IT"),
          () => {
            state.money -= debt;
            friend.debt = (friend.debt || 0) + debt;
            frRel(friend, 6);
            renderStats();
            return FL_I18N.L("LIFE_AND_I_LENT", { FIRST: friend.first, USD: usd(debt) });
          },
        ],
        [
          L("LIFE_AND_GIVE_IT_AS_A_GIFT"),
          () => {
            state.money -= debt;
            frRel(friend, 12);
            renderStats();
            return FL_I18N.L("LIFE_AND_I_GAVE", { FIRST: friend.first, USD: usd(debt) });
          },
        ],
        [
          FL_I18N.L("MILEV_GENERAL_REFUSE"),
          () => {
            frRel(friend, -6);
            return L("LIFE_AND_I_REFUSED_TO_GIVE_MONEY", { FIRST: friend.first });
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
  L("LIFE_AND_FRIEND_SPREADS_RUMOR"),
  () => frLive().length,
  () => {
    const friend = any(frLive());
    const pronouns = frPr(friend);
    const gossip = any(
      state.age < 18
        ? [
            L("LIFE_AND_YOU_STILL_SLEEP_WITH_A"),
            L("LIFE_AND_YOU_CHEATED_ON_A_TEST"),
            L("LIFE_AND_YOU_HAVE_A_SECRET_CRUSH"),
            L("LIFE_AND_YOU_GOT_REJECTED_BY_YOUR"),
            L("LIFE_AND_YOU_CAN_T_SWIM"),
            L("LIFE_AND_YOU_STILL_WET_THE_BED"),
          ]
        : [
            L("LIFE_AND_YOU_GOT_FIRED"),
            L("LIFE_AND_YOU_CHEATED_ON_YOUR_PARTNER"),
            L("LIFE_AND_YOU_RE_BROKE"),
            L("LIFE_AND_YOU_LIED_ON_YOUR_RESUME"),
            L("LIFE_AND_YOU_STILL_LIVE_WITH_YOUR"),
            L("LIFE_AND_YOU_CAN_T_SWIM"),
          ],
    );
    return {
      ...frCard(friend),
      angry: true,
      desc: L("LIFE_AND_YOU_FOUND_OUT_HAS_BEEN", { FIRST: friend.first, GOSSIP: gossip }),
      choices: [
        [
          FL_I18N.L("LIFE_AND_CONFRONT") + pronouns.him,
          () => {
            if (chance(0.5)) {
              frRel(friend, -2);
              return L("LIFE_AND_I_CONFRONTED_ABOUT_THE_RUMOR", { FIRST: friend.first, HE: pronouns.he });
            }
            frRel(friend, -10);
            fx(
              {
                Happiness: -2,
              },
              "",
            );
            return L("LIFE_AND_I_CONFRONTED_ABOUT_THE_RUMOR_2", { FIRST: friend.first });
          },
        ],
        [
          FL_I18N.L("LIFE_AND_FORGIVE") + pronouns.him,
          () => {
            frRel(friend, -2);
            fx(
              {
                Happiness: -3,
              },
              "",
            );
            return L("LIFE_AND_I_FORGAVE_FOR_SPREADING_A", { FIRST: friend.first });
          },
        ],
        [
          L("LIFE_AND_CUT_TIES"),
          () => {
            frEnd(friend);
            return L("LIFE_AND_I_CUT_TIES_WITH_FOR", { FIRST: friend.first });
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
  L("LIFE_AND_FRIEND_CONFESSES_FEELINGS"),
  () => frCrushes().length,
  () => {
    const crush = any(frCrushes());
    const pronouns = frPr(crush);
    return {
      ...frCard(crush),
      desc: L("LIFE_AND_ADMITS_S_HAD_FEELINGS_FOR", { FIRST: crush.first, HE: pronouns.he }),
      choices: [
        [
          FL_I18N.L("LIFE_AND_START_DATING") + pronouns.him,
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
              msg: L("LIFE_AND_I_STARTED_DATING_MY_FRIEND", { FIRST: crush.first }),
              title: L("RELATIONSHIPS_AND_LOVE_IS_IN_THE_AIR"),
              text: L("LIFE_AND_YOU_ARE_NOW_DATING", { FIRST: crush.first, LAST: crush.last, NEW_LOVER: newLover }),
            };
          },
        ],
        [
          FL_I18N.L("LIFE_AND_LET") + pronouns.him + FL_I18N.L("LIFE_AND_DOWN_GENTLY"),
          () => {
            frRel(crush, -5);
            return L("LIFE_AND_I_LET_DOWN_GENTLY", { FIRST: crush.first });
          },
        ],
        [
          FL_I18N.L("LIFE_AND_AVOID") + pronouns.him,
          () => {
            frRel(crush, -12);
            return L("LIFE_AND_I_AVOIDED_AFTER_CONFESSED_FEELINGS", { FIRST: crush.first, HE: pronouns.he, HIS: pronouns.his });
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
  L("LIFE_AND_FRIEND_IN_CRISIS"),
  () => frLive().length,
  () => {
    const friend = any(frLive());
    const pronouns = frPr(friend);
    const why = any(
      state.age < 18
        ? [
            L("LIFE_AND_PARENTS_ARE_GETTING_DIVORCED", { HIS: pronouns.his }),
            L("LIFE_AND_DOG_DIED", { HIS: pronouns.his }),
            L("LIFE_AND_IS_BEING_BULLIED", { HE: pronouns.he }),
            L("LIFE_AND_GRANDMA_PASSED_AWAY", { HIS: pronouns.his }),
          ]
        : [
            L("LIFE_AND_JUST_LOST_JOB", { HE: pronouns.he, HIS: pronouns.his }),
            L("LIFE_AND_WENT_THROUGH_A_BAD_BREAKUP", { HE: pronouns.he }),
            L("LIFE_AND_MOM_IS_VERY_SICK", { HIS: pronouns.his }),
            L("LIFE_AND_IS_BEING_EVICTED", { HE: pronouns.he }),
          ],
    );
    return {
      ...frCard(friend),
      desc: L("LIFE_AND_IS_DEVASTATED_BECAUSE", { FIRST: friend.first, WHY: why }),
      choices: [
        [
          FL_I18N.L("LIFE_AND_COMFORT") + pronouns.him,
          () => {
            frRel(friend, 8);
            return L("LIFE_AND_I_COMFORTED_THROUGH_A_HARD", { FIRST: friend.first });
          },
        ],
        [
          L("LIFE_AND_OFFER_TO_HELP"),
          () => {
            frRel(friend, 11);
            fx(
              {
                Happiness: 2,
              },
              "",
            );
            return L("LIFE_AND_I_HELPED_GET_THROUGH_A", { FIRST: friend.first });
          },
        ],
        [
          FL_I18N.L("LIFE_AND_IGNORE") + pronouns.him,
          () => {
            frRel(friend, -12);
            return L("LIFE_AND_I_IGNORED_WHEN_NEEDED_ME", { FIRST: friend.first, HE: pronouns.he });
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
  L("LIFE_AND_FRIEND_MOVING_AWAY"),
  () => frLive().length,
  () => {
    const friend = any(frLive());
    const pronouns = frPr(friend);
    const here = state.city || city;
    const cities = ((window.CITIES || {})[state.country] || []).filter((other) => other !== here);
    const destination =
      cities.length && chance(0.7) ? any(cities) : any([L("LIFE_AND_ANOTHER_COUNTRY"), L("LIFE_AND_ACROSS_THE_COUNTRY"), "overseas"]);
    const place = /^(another|across|overseas)/.test(destination) ? destination : `to ${destination}`;
    return {
      ...frCard(friend),
      desc: FL_I18N.L("LIFE_AND_MOVING", { VALUE: friendAge(friend) >= 18 ? `${friend.first} is` : L("LIFE_AND_S_FAMILY_IS", { FIRST: friend.first }), REPLACE: place.replace(/^another/, "to another") }),
      choices: [
        [
          L("LIFE_AND_PROMISE_TO_KEEP_IN_TOUCH"),
          () => {
            friend.away = destination;
            frRel(friend, -4);
            return L("LIFE_AND_MOVED_WE_PROMISED_TO_KEEP", { FIRST: friend.first, REPLACE: place.replace(/^another/, "to another") });
          },
        ],
        [
          L("KID_EVENTS_THROW_A_GOODBYE_PARTY"),
          () => {
            friend.away = destination;
            frRel(friend, 6);
            fx(
              {
                Happiness: 2,
              },
              "",
            );
            return L("LIFE_AND_I_THREW_A_GOODBYE_PARTY", { FIRST: friend.first, HE: pronouns.he });
          },
        ],
        [
          L("LIFE_AND_JUST_SAY_GOODBYE"),
          () => {
            friend.away = destination;
            frRel(friend, -12);
            return L("LIFE_AND_MOVED_AWAY", { FIRST: friend.first });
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
      say(L("LIFE_AND_PAID_ME_BACK_THE_I", { FIRST: friend.first, USD: usd(friend.debt), HIM: frPr(friend).him }));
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
      L("LIFE_AND_I_COULDN_T_AFFORD_TO", { USD: usd(need) }),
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
              .replace(/\{He\}/g, who.he === "he" ? "He" : FL_I18N.L("LIFE_EVENTS_SHE"))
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
  L("LIFE_AND_I_WAS_THE_RESULT_OF"),
  L("LIFE_AND_I_WAS_CONCEIVED_ON_A"),
  L("LIFE_AND_MY_PARENTS_HAD_BEEN_TRYING"),
  L("LIFE_AND_I_WAS_AN_UNPLANNED_PREGNANCY"),
  L("LIFE_AND_I_WAS_CONCEIVED_ON_MY"),
  L("LIFE_AND_I_WAS_A_HAPPY_ACCIDENT"),
  L("LIFE_AND_MY_PARENTS_MET_AT_A"),
  L("LIFE_AND_I_WAS_BORN_AFTER_A"),
  L("LIFE_AND_I_WAS_BORN_IN_THE"),
  L("LIFE_AND_I_WAS_BORN_TWO_WEEKS"),
];
setTimeout(() => {
  if (state.age !== 0 || state.birthInfo || log.children.length !== 1) {
    return;
  }
  state.birthInfo = true;
  const lines = log.firstElementChild.querySelectorAll("p");
  const intro = [
    L("LIFE_AND_MY_NAME_IS", { FIRST: state.first, SURNAME: SURNAME }),
    ...[FL_I18N.L("KID_SOCIAL_MOTHER"), FL_I18N.L("KID_SOCIAL_FATHER")].map((role) => {
      wanted = role;
      const found = state.parents.find((p) => p.role === wanted);
      var wanted;
      if (found) {
        return L("LIFE_AND_MY_IS_AGE", { TO_LOWER_CASE: role.toLowerCase(), FIRST: found.first, SURNAME: SURNAME, VALUE: ((p) => {
          const job = (profileOf(p, p.ageAtBirth).job || FL_I18N.L("FAMILY_EVENTS_UNEMPLOYED")).split(" at ")[0];
          if (/^(Unemployed|None|Retired|Student)$/.test(job)) {
            return L("LIFE_AND_WHO_IS", { VALUE: job === "None" ? "unemployed" : job.toLowerCase() });
          } else {
            return `${/^[aeiou]/i.test(job) ? "an" : "a"} ${job.toLowerCase()}`;
          }
        })(found), AGE_AT_BIRTH: found.ageAtBirth });
      } else {
        return L("LIFE_AND_MY_IS_UNKNOWN", { TO_LOWER_CASE: role.toLowerCase() });
      }
    }),
    ...state.family
      .filter((kind) => kind.kind === "sibling" && kind.ageOffset > 0)
      .map(
        (p) => L("LIFE_AND_I_HAVE_AN_OLDER_NAMED", { VALUE: p.g === "m" ? "brother" : "sister", FIRST: p.first, AGE_OFFSET: p.ageOffset }),
      ),
  ];
  if (lines[0]) {
    lines[0].insertAdjacentHTML("beforeend", ` ${any(BIRTH_STORIES)}`);
  }
  if (lines[1]) {
    lines[1].insertAdjacentHTML("beforeend", FL_I18N.L("LIFE_AND_I_AM_A_TAURUS"));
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
    ? `${kind.ageOffset > 0 ? FL_I18N.L("LIFE_AND_OLDER") : FL_I18N.L("LIFE_AND_YOUNGER")} ${kind.g === "m" ? FL_I18N.L("LIFE_AND_BROTHER") : FL_I18N.L("LIFE_AND_SISTER")}`
    : kind.kind === "cousinkid"
      ? "Cousin's " + (kind.g === "m" ? FL_I18N.L("HOUSING_CARS_SON") : FL_I18N.L("HOUSING_CARS_DAUGHTER"))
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
  L("DANGER_EVENTS_A_HEART_ATTACK"),
  "a stroke",
  "cancer",
  "pneumonia",
  L("LIFE_AND_HEART_DISEASE"),
  L("LIFE_AND_KIDNEY_FAILURE"),
  L("LIFE_AND_LIVER_FAILURE"),
  L("LIFE_AND_A_CAR_ACCIDENT"),
  L("LIFE_AND_A_FALL_DOWN_THE_STAIRS"),
  L("LIFE_AND_DIABETES_COMPLICATIONS"),
  L("LIFE_AND_AN_ANEURYSM"),
  L("LIFE_AND_THE_FLU"),
  L("LIFE_AND_LUNG_DISEASE"),
  "sepsis",
  L("LIFE_AND_A_DRUG_OVERDOSE"),
  L("LIFE_AND_A_MOTORCYCLE_CRASH"),
  "drowning",
  L("DANGER_EVENTS_A_HOUSE_FIRE"),
  "leukemia",
  L("LIFE_AND_COMPLICATIONS_FROM_SURGERY"),
];
function funeralCard(relative) {
  const title = relative.title.toLowerCase();
  const him = relative.g === "f" ? "her" : "him";
  const his = relative.g === "f" ? "her" : "his";
  relative.fun ||= [
    [FL_I18N.L("LIFE_AND_BURIAL"), ep(rint(70, 110) * 100), FL_I18N.L("LIFE_AND_BURY", { HIM: him }), `buried ${him}`, "bury"],
    [FL_I18N.L("LIFE_AND_CREMATION"), ep(rint(8, 16) * 100), FL_I18N.L("LIFE_AND_CREMATE", { HIM: him }), L("LIFE_AND_HAD_CREMATED", { HIM: him }), "cremate"],
    [FL_I18N.L("LIFE_AND_TAXIDERMY"), ep(rint(40, 60) * 1000), L("LIFE_AND_HAVE_TAXIDERMIED", { HIM: him }), L("LIFE_AND_HAD_TAXIDERMIED", { HIM: him }), "taxidermy"],
    [L("LIFE_AND_DONATE_TO_SCIENCE"), 0, L("LIFE_AND_DONATE_BODY_TO_SCIENCE", { HIS: his }), L("LIFE_AND_DONATED_BODY_TO_SCIENCE", { HIS: his }), "donate"],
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
    title: L("LIFE_AND_FUNERAL_PLANNING"),
    lead: `${FL_I18N.L("LIFE_AND_IT_S_TIME_TO_DECIDE", { TITLE: title })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
    rows: relative.fun.map(([label, cost]) => [label, usd(cost)]),
    choices: relative.fun.map(([, cost, act, planned, broke]) => [
      act,
      () => {
        if (state.money < cost) {
          return notice(
            L("HOUSING_CARS_FLAT_BROKE"),
            `${FL_I18N.L("LIFE_AND_YOU_DON_T_HAVE_ENOUGH", { BROKE: broke, TITLE: title })}<br><br>${state.money ? L("LIFE_AND_YOU_CAN_T_AFFORD_IT") : L("CRIME_AND_YOU_ARE_BROKE")}`,
            () => funeralCard(relative),
            false,
            brokeRows(cost),
          );
        }
        if (cost) {
          state.money -= cost;
          renderStats();
        }
        say(L("LIFE_AND_I_PLANNED_FUNERAL_AND", { HIS: his, PLANNED: planned }));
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
      say(L("LIFE_AND_I_WAS_LEFT_OUT_OF", { TO_LOWER_CASE: death.title.toLowerCase() }));
      queuePopup(() =>
        notice(L("LIFE_AND_LEFT_OUT"), L("LIFE_AND_YOU_WEREN_T_MENTIONED_IN", { TO_LOWER_CASE: death.title.toLowerCase() })),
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
      L("LIFE_AND_I_INHERITED_FROM_MY", { USD: usd(gift), TO_LOWER_CASE: death.title.toLowerCase(), VALUE: heirs > 1 ? FL_I18N.L("LIFE_AND_SPLIT_WITH") + (kind === "parent" ? L("LIFE_AND_MY_SIBLING") + (siblings > 1 ? "s" : "") : L("LIFE_AND_THE_REST_OF_THE_FAMILY")) : "" }),
    );
    queuePopup(() => {
      chaChing();
      notice(
        L("LIFE_AND_TO_HELP_THE_HEALING"),
        L("LIFE_AND_YOU_INHERITED", { USD: usd(gift) }),
        null,
        false,
        heirs > 1 || hasOther
          ? `<table class="nt"><tr><td><b>${FL_I18N.L("LIFE_AND_ESTATE")}</b> ${usd(money)}</td></tr>${hasOther ? `<tr><td><b>${FL_I18N.L("LIFE_AND_TO_SPOUSE", { HIS: his })}</b> ${usd(Math.round(money - share))}</td></tr>` : ""}<tr><td><b>${FL_I18N.L("LIFE_AND_SPLIT_BETWEEN")}</b> ${FL_I18N.L("LIFE_AND_HEIR", { HEIRS: heirs, VALUE: heirs > 1 ? "s" : "" })}</td></tr></table>`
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
  const subject = death.g === "f" ? FL_I18N.L("LIFE_EVENTS_SHE") : "He";
  const possessive = death.g === "f" ? "her" : "his";
  const cause = death.age >= 75 && chance(0.7) ? L("LIFE_AND_COMPLICATIONS_FROM_OLD_AGE") : any(DEATH_CAUSES);
  const penalty = (attended) => {
    state.stats.Happiness = clamp(state.stats.Happiness - (attended ? Math.max(2, age - 3) : age));
    renderStats();
    setTimeout(() => {
      inheritance(death);
      showDeaths();
    }, 300);
    if (attended) {
      return L("LIFE_AND_I_ATTENDED_THE_FUNERAL_OF", { TO_LOWER_CASE: death.title.toLowerCase(), NAME: death.name });
    } else {
      return L("LIFE_AND_I_SKIPPED_THE_FUNERAL_OF", { TO_LOWER_CASE: death.title.toLowerCase(), NAME: death.name });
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
        title: FL_I18N.L("CRIME_AND_DEATH"),
        feedback: true,
        desc: `${FL_I18N.L("LIFE_AND_YOUR_PASSED_AWAY_AT_THE", { TITLE: title, AGE: death.age })}<br><br>${FL_I18N.L("LIFE_AND_WAS_MURDERED", { SUBJECT: subject, VALUE: duty ? `<br><br>${FL_I18N.L("LIFE_AND_IT_IS_YOUR_RESPONSIBILITY_TO", { POSSESSIVE: possessive })}` : "" })}`,
        person: {
          look: death.look,
          g: death.g,
          age: death.age,
        },
        choices: [
          ...(duty
            ? [
                [
                  L("LIFE_AND_PLAN_FUNERAL", { POSSESSIVE: possessive }),
                  () => {
                    state.funeralPending = true;
                    const retry = () => (overlayOpen() ? setTimeout(retry, 400) : funeralCard(death));
                    setTimeout(retry, 300);
                    return L("LIFE_AND_MY_WAS_MURDERED", { TITLE: title });
                  },
                ],
              ]
            : []),
          [
            duty ? L("LIFE_AND_GO_BUT_LET_SOMEONE_ELSE") : L("LIFE_AND_ATTEND_FUNERAL", { POSSESSIVE: possessive }),
            () => note(L("LIFE_AND_I_ATTENDED_THE_FUNERAL_OF_2", { TITLE: title, NAME: death.name })),
          ],
          [
            duty ? L("LIFE_AND_SKIP_IT_ALTOGETHER") : L("MILEV_GENERAL_SKIP_IT"),
            () => note(L("LIFE_AND_I_SKIPPED_THE_FUNERAL_OF_2", { TITLE: title, NAME: death.name })),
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
      title: FL_I18N.L("CRIME_AND_DEATH"),
      desc: `${FL_I18N.L("LIFE_AND_YOUR_PASSED_AWAY_AT_THE_2", { TO_LOWER_CASE: death.title.toLowerCase(), AGE: death.age })}<br><br>${FL_I18N.L("LIFE_AND_DIED_OF", { SUBJECT: subject, CAUSE: cause })}`,
      person: {
        look: death.look,
        g: death.g,
        age: death.age,
      },
      table: [
        [FL_I18N.L("WAR_AND_NAME"), death.name],
        [FL_I18N.L("LIFE_AND_RELATION"), death.title],
        [FL_I18N.L("GAME_HTML_AGE"), death.age],
      ],
      bars: [[FL_I18N.L("WAR_AND_RELATIONSHIP"), death.rel]],
      choices: [
        ...(death.parent && state.age >= 18
          ? [
              [
                L("LIFE_AND_PLAN_FUNERAL", { POSSESSIVE: possessive }),
                () => {
                  state.funeralPending = true;
                  state.stats.Happiness = clamp(state.stats.Happiness - Math.max(2, age - 3));
                  renderStats();
                  const again = () => (overlayOpen() ? setTimeout(again, 400) : funeralCard(death));
                  setTimeout(again, 300);
                  return L("LIFE_AND_I_PLANNED_THE_FUNERAL_OF", { TO_LOWER_CASE: death.title.toLowerCase(), NAME: death.name });
                },
              ],
            ]
          : []),
        [L("LIFE_AND_ATTEND_FUNERAL", { POSSESSIVE: possessive }), () => penalty(true)],
        [L("MILEV_GENERAL_SKIP_IT"), () => penalty(false)],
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
      addLine(L("LIFE_AND_MY_MOM_GAVE_BIRTH_TO", { REL_LABEL: relLabel(who), FIRST: who.first }));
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
      addLine(L("LIFE_AND_MY_MOM_GAVE_BIRTH_TO_2", { REL_LABEL: relLabel(sib), FIRST: sib.first }));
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
          L("LIFE_AND_MY_OLDER_SISTER_HAD_A", { FIRST: rel.first, BABY_KIND: birth.babyKind, BABY: birth.baby, VALUE: birth.babyKind === "boy" ? "nephew" : "niece" }),
        );
      } else if (rel.kind === "auntuncle" && age >= 22 && age <= 45 && chance(0.05)) {
        const birth = FAMILY_FACTS.birth(rel);
        addLine(
          L("LIFE_AND_MY_HAD_A_BABY_MY", { REL_LABEL: relLabel(rel), FIRST: rel.first, BABY_KIND: birth.babyKind, BABY: birth.baby }),
        );
      } else if (rel.kind === "cousin" && age >= 20 && age <= 42 && chance(0.05)) {
        const birth = FAMILY_FACTS.birth(rel);
        addLine(L("LIFE_AND_MY_COUSIN_HAD_A_BABY", { FIRST: rel.first, BABY_KIND: birth.babyKind, BABY: birth.baby }));
      } else if (rel.kind === "grandparent" && rel.g === "f" && age <= 52 && mods.extFamily && chance(0.01)) {
        const aunt = newBaby("auntuncle", rel.last);
        addLine(
          L("LIFE_AND_SURPRISE_MY_GRANDMA_HAD_A", { FIRST: rel.first, VALUE: aunt.g === "m" ? "boy" : "girl", REL_LABEL: relLabel(aunt), FIRST_2: aunt.first }),
        );
      }
    }
  }
  const markDead = (who, name, title, age, look, g, parent) => {
    who.dead = true;
    who.diedAt = state.age;
    who.diedAge = age;
    addLine(L("LIFE_AND_MY_PASSED_AWAY_AT_THE", { TO_LOWER_CASE: title.toLowerCase(), NAME: name, AGE: age }));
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
    kind: FL_I18N.L("KID_EVENTS_FAMILY"),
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
          .replace(/\{He\}/g, pronoun === "he" ? "He" : FL_I18N.L("LIFE_EVENTS_SHE"))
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
        bars: [[FL_I18N.L("WAR_AND_RELATIONSHIP"), rel.rel]],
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
    kind: L("WAR_AND_NEW_FRIEND"),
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
          .replace(/\{He\}/g, kidPronoun === "he" ? "He" : FL_I18N.L("LIFE_EVENTS_SHE"))
          .replace(/\{he\}/g, kidPronoun)
          .replace(/\{his_kid\}/g, "their")
          .replace(/\{his_parent\}/g, parentPronoun === "he" ? "his" : "her")
          .replace(/\{him_parent\}/g, parentPronoun === "he" ? "him" : "her")
          .replace(/\{he_parent\}/g, parentPronoun)
          .replace(/\{mom\}/g, parentName)
          .replace(/\{Mom\}/g, parentName[0].toUpperCase() + parentName.slice(1));
      this.kind = kid ? L("WAR_AND_NEW_FRIEND") : parent ? parent.role : FL_I18N.L("KID_EVENTS_FAMILY");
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
                bars: [[FL_I18N.L("WAR_AND_RELATIONSHIP"), parent.rel]],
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
    kind: FL_I18N.L("KID_EVENTS_FAMILY"),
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
      return L("LIFE_AND_YOU_AND_YOUR_SIBLINGS");
    } else {
      return L("LIFE_AND_YOU_AND_YOUR", { VALUE: sibs[0].ageOffset > 0 ? "big" : "little", REL_LABEL: relLabel(sibs[0]) });
    }
  } else {
    return "you";
  }
};
const VACATION_SPOTS = [
  FL_I18N.L("LIFE_AND_MADRID"),
  FL_I18N.L("LIFE_AND_PARIS"),
  FL_I18N.L("LIFE_AND_ROME"),
  FL_I18N.L("MARKET_HORSES_LONDON"),
  FL_I18N.L("LIFE_AND_TOKYO"),
  "Cancún",
  FL_I18N.L("LIFE_AND_ORLANDO"),
  FL_I18N.L("LIFE_AND_HONOLULU"),
  FL_I18N.L("LIFE_AND_BARCELONA"),
  FL_I18N.L("LIFE_AND_LISBON"),
  FL_I18N.L("LIFE_AND_AMSTERDAM"),
  L("LIFE_AND_LAS_VEGAS"),
  FL_I18N.L("LIFE_AND_SYDNEY"),
  FL_I18N.L("LIFE_AND_BALI"),
  FL_I18N.L("LIFE_AND_DUBAI"),
  L("MARKET_HORSES_NEW_YORK"),
];
const MISCHIEF_WINS = [
  L("LIFE_AND_I_EGGED_MY_NEIGHBOR_S"),
  L("LIFE_AND_I_TOILET_PAPERED_THE_TREE"),
  L("LIFE_AND_I_RANG_MY_NEIGHBOR_S"),
  L("LIFE_AND_I_PUT_SALT_IN_THE"),
  L("LIFE_AND_I_DREW_A_MUSTACHE_ON"),
  L("LIFE_AND_I_LET_THE_AIR_OUT"),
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
    kind: FL_I18N.L("KID_SOCIAL_MOTHER"),
    key: "once:mouth-noises",
    ok: () => aliveParents(FL_I18N.L("KID_SOCIAL_MOTHER")).length > 0,
    make() {
      const mom = aliveParents(FL_I18N.L("KID_SOCIAL_MOTHER"))[0];
      return {
        ...parHead(mom),
        iconSrc: LEV + "mouth-noises.png",
        title: L("LIFE_AND_MOUTH_NOISES"),
        desc: `${FL_I18N.L("LIFE_AND_YOUR_MOTHER_SPEAKS_GENTLY_TO")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        choices: [
          [
            L("LIFE_AND_SAY_MAMA"),
            () => {
              mom.rel = clamp(mom.rel + 8);
              return fx(
                {
                  Happiness: 3,
                },
                L("LIFE_AND_I_SAID_MAMA_FOR_THE"),
              );
            },
          ],
          [
            L("LIFE_AND_MAKE_ANOTHER_SOUND"),
            () => {
              mom.rel = clamp(mom.rel + 2);
              return fx(
                {
                  Happiness: 1,
                },
                L("LIFE_AND_I_BLEW_A_RASPBERRY_AT"),
              );
            },
          ],
          [L("LIFE_AND_REMAIN_SILENT"), () => L("LIFE_AND_I_STARED_AT_MY_MOM")],
        ],
      };
    },
  },
  {
    min: 2,
    max: 4,
    kind: FL_I18N.L("KID_SOCIAL_MOTHER"),
    key: "once:lunchtime",
    ok: () => aliveParents().length > 0,
    make() {
      const mom = aliveParents(FL_I18N.L("KID_SOCIAL_MOTHER"))[0] || aliveParents()[0];
      const parentWord = mom.role === "Mother" ? "mother" : "father";
      return {
        ...parHead(mom),
        iconSrc: LEV + "lunchtime.png",
        title: FL_I18N.L("LIFE_AND_LUNCHTIME"),
        desc: `${FL_I18N.L("LIFE_AND_YOU_RE_WATCHING_CARTOONS_WHEN", { PARENT_WORD: parentWord })}<br><br>${FL_I18N.L("LIFE_AND_WHAT_WILL_YOU_EAT")}`,
        choices: [
          [
            L("LIFE_AND_MAC_AND_CHEESE"),
            () =>
              fx(
                {
                  Happiness: 4,
                  Health: -1,
                },
                L("LIFE_AND_I_ATE_A_BIG_BOWL"),
              ),
          ],
          [
            L("LIFE_AND_A_SANDWICH"),
            () =>
              fx(
                {
                  Happiness: 2,
                  Health: 1,
                },
                L("LIFE_AND_I_ATE_A_SANDWICH_WHILE"),
              ),
          ],
          [
            L("LIFE_AND_YOGURT_AND_FRUIT"),
            () =>
              fx(
                {
                  Health: 3,
                },
                L("LIFE_AND_I_ATE_YOGURT_AND_FRUIT"),
              ),
          ],
          [
            L("LIFE_AND_BANANA_AND_TURKEY"),
            () =>
              fx(
                {
                  Health: 2,
                  Happiness: 1,
                },
                L("LIFE_AND_I_ATE_A_BANANA_AND"),
              ),
          ],
        ],
      };
    },
  },
  {
    min: 5,
    max: 12,
    kind: FL_I18N.L("KID_EVENTS_FRIEND"),
    t: L("LIFE_AND_GROSS_DINNER"),
    make() {
      const date = person(state.age, state.age + 1);
      return {
        ...personCard(date),
        table: null,
        bars: null,
        iconSrc: LEV + "gross-dinner.png",
        title: L("LIFE_AND_GROSS_DINNER"),
        desc: `${FL_I18N.L("LIFE_AND_YOU_RE_HAVING_DINNER_AT", { FIRST: date.first, HIS: date.his || (date.g === "m" ? "his" : "her") })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        choices: [
          [
            L("LIFE_AND_REFUSE_TO_EAT_IT"),
            () =>
              fx(
                {
                  Happiness: -1,
                },
                L("LIFE_AND_I_REFUSED_TO_EAT_DINNER", { FIRST: date.first, VALUE: date.he === "he" ? FL_I18N.L("WAR_AND_HIS") : FL_I18N.L("WAR_AND_HER") }),
              ),
          ],
          [
            L("KID_SOCIAL_EAT_IT_ANYWAY"),
            () =>
              fx(
                {
                  Health: 1,
                  Happiness: -2,
                },
                L("LIFE_AND_I_CHOKED_DOWN_A_GROSS", { FIRST: date.first }),
              ),
          ],
          [
            L("LIFE_AND_SNEAK_IT_TO_THE_DOG"),
            () =>
              chance(0.6)
                ? fx(
                    {
                      Happiness: 3,
                    },
                    L("LIFE_AND_I_FED_MY_DINNER_TO", { FIRST: date.first }),
                  )
                : fx(
                    {
                      Happiness: -3,
                    },
                    L("LIFE_AND_I_GOT_CAUGHT_FEEDING_MY", { FIRST: date.first }),
                  ),
          ],
        ],
      };
    },
  },
  {
    min: 6,
    max: 12,
    kind: FL_I18N.L("JOBS_SCHOOL"),
    t: L("LIFE_AND_PICKING_TEAMS"),
    ok: () => !!state.school && !!state.school.classmates && !!(state.school.classmates.length >= 2),
    make() {
      const [pal, rival] = [...state.school.classmates].sort(() => Math.random() - 0.5);
      return {
        who: L("KID_EVENTS_GYM_CLASS"),
        av: "1f3c0",
        iconSrc: LEV + "picking-teams.png",
        title: L("LIFE_AND_PICKING_TEAMS"),
        plain: true,
        desc: `${FL_I18N.L("LIFE_AND_YOU_RE_A_TEAM_CAPTAIN", { FIRST: pal.first, FIRST_2: rival.first })}<br><br>${FL_I18N.L("LIFE_AND_WHO_WILL_YOU_PICK")}`,
        choices: [
          [
            FL_I18N.L("LIFE_AND_PICK", { FIRST: pal.first }),
            () => {
              pal.rel = clamp(pal.rel + 4);
              rival.rel = clamp(rival.rel - 4);
              return fx(
                {
                  Happiness: 2,
                },
                L("LIFE_AND_I_PICKED_FOR_MY_TEAM", { FIRST: pal.first }),
              );
            },
          ],
          [
            FL_I18N.L("LIFE_AND_PICK", { FIRST: rival.first }),
            () => {
              rival.rel = clamp(rival.rel + 12);
              return fx(
                {
                  Happiness: 3,
                },
                L("LIFE_AND_I_PICKED_FOR_MY_TEAM_2", { FIRST: rival.first, VALUE: rival.g === "m" ? "He" : FL_I18N.L("LIFE_EVENTS_SHE") }),
              );
            },
          ],
          [
            L("LIFE_AND_PICK_NOBODY"),
            () => {
              pal.rel = clamp(pal.rel - 2);
              rival.rel = clamp(rival.rel - 2);
              return L("LIFE_AND_I_REFUSED_TO_PICK_ANYONE");
            },
          ],
        ],
      };
    },
  },
  {
    min: 5,
    max: 17,
    kind: FL_I18N.L("LIFE_AND_SIBLING"),
    t: L("LIFE_AND_SIBLING_ARGUMENT"),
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
        title: L("LIFE_AND_FAMILY_ARGUMENT"),
        desc: `${FL_I18N.L("LIFE_AND_YOU_AND_YOUR_ARE_ARGUING", { REL: rel, FIRST: sib.first })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        choices: [
          [
            FL_I18N.L("FIGHT_EVENTS_APOLOGIZE"),
            () => {
              sib.rel = clamp(sib.rel + 6);
              return L("LIFE_AND_I_APOLOGIZED_TO_MY_AND", { REL: rel, FIRST: sib.first, HIM: him });
            },
          ],
          [
            L("FAMILY_EVENTS_KEEP_ARGUING"),
            () => {
              sib.rel = clamp(sib.rel - 6);
              return fx(
                {
                  Happiness: -1,
                },
                L("LIFE_AND_MY_AND_I_ARGUED_UNTIL", { REL: rel, FIRST: sib.first }),
              );
            },
          ],
          [
            FL_I18N.L("LIFE_AND_INSULT_2", { HIM: him }),
            () => {
              sib.rel = clamp(sib.rel - 12);
              return L("LIFE_AND_I_INSULTED_MY_DURING_AN", { REL: rel, FIRST: sib.first });
            },
          ],
          [
            L("LIFE_AND_COMPLAIN_TO_MY_PARENTS"),
            () => {
              if (chance(0.5)) {
                sib.rel = clamp(sib.rel - 8);
                return L("LIFE_AND_I_TOLD_ON_MY_WHO", { REL: rel, FIRST: sib.first });
              }
              return fx(
                {
                  Happiness: -3,
                },
                L("LIFE_AND_I_COMPLAINED_TO_MY_PARENTS", { REL: rel, FIRST: sib.first }),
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
    kind: FL_I18N.L("KID_EVENTS_CRUSH"),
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
            FL_I18N.L("LIFE_AND_ATTRACTIVENESS"),
            date.looks,
            "",
            date.looks >= 65 ? "#2fa03b" : date.looks >= 35 ? "#f5a01f" : "#d32f2f",
          ],
        ],
        iconSrc: LEV + "first-kiss.png",
        title: L("LIFE_AND_FIRST_KISS"),
        desc: `${FL_I18N.L("LIFE_AND_YOUR_CLASSMATE_LEANS_IN_FOR", { FIRST: date.first })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        choices: [
          [
            L("LIFE_AND_KISS_WITH_TONGUE"),
            () =>
              chance(0.65)
                ? fx(
                    {
                      Happiness: 8,
                    },
                    L("LIFE_AND_I_HAD_MY_FIRST_KISS", { FIRST: date.first }),
                  )
                : fx(
                    {
                      Happiness: -4,
                    },
                    L("LIFE_AND_I_TRIED_TO_KISS_WITH", { FIRST: date.first }),
                  ),
          ],
          [
            L("LIFE_AND_KISS_WITHOUT_TONGUE"),
            () =>
              fx(
                {
                  Happiness: 6,
                },
                L("LIFE_AND_I_HAD_MY_FIRST_KISS_2", { FIRST: date.first }),
              ),
          ],
          [
            L("KID_EVENTS_RUN_AWAY"),
            () =>
              fx(
                {
                  Happiness: -1,
                },
                L("LIFE_AND_I_RAN_AWAY_WHEN_TRIED", { FIRST: date.first }),
              ),
          ],
        ],
      };
    },
  },
  {
    min: 10,
    max: 15,
    kind: L("KID_EVENTS_GROWING_UP"),
    key: "once:first-period",
    ok: () => PG() === "f" && !state.firstPeriod,
    make() {
      state.firstPeriod = state.age;
      const mom = aliveParents(FL_I18N.L("KID_SOCIAL_MOTHER"))[0];
      const sib = state.family.find(
        (member) =>
          member.kind === "sibling" && member.g === "f" && !member.dead && relAge(member) > state.age,
      );
      return {
        plain: true,
        iconSrc: LEV + "first-period.png",
        title: FL_I18N.L("LIFE_AND_PERIOD"),
        desc: `${FL_I18N.L("LIFE_AND_YOU_JUST_GOT_YOUR_FIRST")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        choices: [
          ...(mom
            ? [
                [
                  L("LIFE_AND_TELL_MY_MOTHER"),
                  () => {
                    mom.rel = clamp(mom.rel + 6);
                    return L("LIFE_AND_I_TOLD_MY_MOM_I");
                  },
                ],
              ]
            : []),
          ...(sib
            ? [
                [
                  L("LIFE_AND_TELL_MY_SISTER"),
                  () => {
                    sib.rel = clamp(sib.rel + 6);
                    return L("LIFE_AND_I_TOLD_MY_SISTER_ABOUT", { FIRST: sib.first });
                  },
                ],
              ]
            : []),
          [
            L("LIFE_AND_TELL_A_FRIEND"),
            () =>
              fx(
                {
                  Happiness: 2,
                },
                L("LIFE_AND_I_TOLD_A_FRIEND_ABOUT"),
              ),
          ],
          [
            L("LIFE_AND_KEEP_IT_A_SECRET"),
            () =>
              fx(
                {
                  Happiness: -2,
                },
                L("LIFE_AND_I_GOT_MY_FIRST_PERIOD"),
              ),
          ],
        ],
      };
    },
  },
  {
    min: 17,
    max: 17,
    kind: FL_I18N.L("JOBS_SCHOOL"),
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
            L("LIFE_AND_I_WAS_CROWNED_PROM", { CROWN: crown }),
          );
        } else {
          return fx(
            {
              Happiness: -5,
            },
            L("LIFE_AND_I_WAS_NOMINATED_FOR_PROM", { CROWN: crown }),
          );
        }
      };
      return {
        plain: true,
        iconSrc: LEV + "prom-royalty.png",
        title: L("LIFE_AND_PROM_ROYALTY"),
        desc: `${FL_I18N.L("LIFE_AND_YOU_VE_BEEN_NOMINATED_FOR", { CROWN: crown })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        choices: [
          [L("WORK_EVENTS_CAMPAIGN_HARD"), () => roll(0.25)],
          [L("LIFE_AND_LET_THE_VOTES_DECIDE"), () => roll(0.1)],
          [L("LIFE_AND_DROP_OUT_OF_THE_RACE"), () => L("LIFE_AND_I_DROPPED_OUT_OF_THE", { CROWN: crown })],
        ],
      };
    },
  },
  {
    min: 12,
    max: 17,
    kind: FL_I18N.L("SALON_SURGERY_CLASSMATE"),
    t: L("LIFE_AND_SCHOOL_FIGHT"),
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
        title: L("LIFE_AND_SCHOOL_FIGHT"),
        desc: `${FL_I18N.L("LIFE_AND_SHOVES_YOU_IN_THE_HALLWAY", { FIRST: classmate.first })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        choices: [
          [
            L("KID_EVENTS_FIGHT_BACK"),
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
                  L("LIFE_AND_I_GOT_INTO_A_FIGHT", { FIRST: classmate.first }),
                );
              } else {
                return fx(
                  {
                    Health: -rint(5, 12),
                    Happiness: -4,
                  },
                  L("LIFE_AND_I_GOT_INTO_A_FIGHT_2", { FIRST: classmate.first }),
                );
              }
            },
          ],
          [
            L("MILEV_GREENBERETS_WALK_AWAY"),
            () =>
              fx(
                {
                  Happiness: -2,
                },
                L("LIFE_AND_I_WALKED_AWAY_WHEN_TRIED", { FIRST: classmate.first }),
              ),
          ],
          [
            L("LIFE_EVENTS_REPORT_IT_TO_A_TEACHER"),
            () => {
              classmate.rel = clamp(classmate.rel - 8);
              return L("LIFE_AND_I_REPORTED_TO_A_TEACHER", { FIRST: classmate.first });
            },
          ],
        ],
      };
    },
  },
  {
    min: 15,
    max: 17,
    kind: FL_I18N.L("KID_EVENTS_PARTY"),
    t: L("FAMILY_EVENTS_HOUSE_PARTY"),
    again: 2,
    ok: () => aliveParents().length > 0,
    make: () => ({
      plain: true,
      iconSrc: LEV + "house-party.png",
      title: L("FAMILY_EVENTS_HOUSE_PARTY"),
      desc: `${FL_I18N.L("LIFE_AND_YOUR_PARENTS_ARE_GOING_OUT")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      choices: [
        [
          L("LIFE_AND_ASK_FOR_PERMISSION"),
          () => {
            if (chance(0.4)) {
              setTimeout(() => partyPlanning(true), 300);
              return L("LIFE_AND_MY_PARENTS_SAID_I_COULD");
            }
            return fx(
              {
                Happiness: -2,
              },
              L("LIFE_AND_I_ASKED_MY_PARENTS_IF"),
            );
          },
        ],
        [
          L("LIFE_AND_THROW_IT_WITHOUT_ASKING"),
          () => {
            setTimeout(() => partyPlanning(false), 300);
            return L("LIFE_AND_I_DECIDED_TO_THROW_A");
          },
        ],
        [L("LIFE_AND_DON_T_THROW_A_PARTY"), () => L("LIFE_AND_I_DECIDED_NOT_TO_THROW")],
      ],
    }),
  },
  {
    min: 13,
    max: 17,
    kind: FL_I18N.L("RELATIONSHIPS_AND_PARENTS"),
    t: L("LIFE_AND_PARENTS_DISAPPROVE"),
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
        title: L("LIFE_AND_PARENTS_DISAPPROVE"),
        desc: `${FL_I18N.L("LIFE_AND_YOUR_PARENTS_FOUND_OUT_YOUR", { TITLE: title, FIRST: lover.first })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        choices: [
          [
            L("LIFE_AND_PROMISE_IT_WON_T_HAPPEN"),
            () => {
              parents.forEach((rel) => (rel.rel = clamp(rel.rel + 3)));
              return L("LIFE_AND_I_PROMISED_MY_PARENTS_WOULDN", { FIRST: lover.first });
            },
          ],
          [
            L("WORK_EVENTS_ARGUE_WITH_THEM"),
            () => {
              parents.forEach((rel) => (rel.rel = clamp(rel.rel - 8)));
              return fx(
                {
                  Happiness: -2,
                },
                L("LIFE_AND_I_ARGUED_WITH_MY_PARENTS", { TITLE: title, FIRST: lover.first }),
              );
            },
          ],
          [
            L("LIFE_AND_SNEAK_AROUND_ANYWAY"),
            () => {
              if (chance(0.5)) {
                return fx(
                  {
                    Happiness: 3,
                  },
                  L("LIFE_AND_I_KEPT_SNEAKING_MY_OVER", { TITLE: title, FIRST: lover.first }),
                );
              }
              parents.forEach((rel) => (rel.rel = clamp(rel.rel - 10)));
              return fx(
                {
                  Happiness: -4,
                },
                L("LIFE_AND_MY_PARENTS_CAUGHT_ME_SNEAKING", { FIRST: lover.first }),
              );
            },
          ],
          [
            L("RELATIONSHIPS_AND_BREAK_UP_WITH_2", { HIM: him }),
            () => {
              toEx(lover);
              return fx(
                {
                  Happiness: -6,
                },
                L("LIFE_AND_MY_PARENTS_MADE_ME_BREAK", { TITLE: title, FIRST: lover.first }),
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
    kind: FL_I18N.L("RELATIONSHIPS_AND_LOVE"),
    t: L("LIFE_AND_PREMARITAL_RELATIONS"),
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
        title: L("LIFE_AND_PREMARITAL_RELATIONS"),
        desc: `${FL_I18N.L("LIFE_AND_YOUR_WANTS_TO_TAKE_YOUR", { TITLE: title, FIRST: lover.first })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        choices: [
          [
            FL_I18N.L("MILEV_DELTA_AGREE"),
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
                L("LIFE_AND_MY_AND_I_TOOK_OUR", { TITLE: title, FIRST: lover.first }),
              );
            },
          ],
          [
            L("LIFE_AND_WAIT_UNTIL_MARRIAGE"),
            () => {
              lover.rel = clamp(lover.rel - rint(2, 8));
              return L("LIFE_AND_I_TOLD_MY_I_WANT", { TITLE: title, FIRST: lover.first });
            },
          ],
          [
            L("ACCOUNT_MARKET_NOT_YET"),
            () => {
              lover.rel = clamp(lover.rel - 2);
              return L("LIFE_AND_I_TOLD_MY_I_M", { TITLE: title, FIRST: lover.first });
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
    kind: FL_I18N.L("RELATIONSHIPS_AND_PETS"),
    t: L("LIFE_AND_PET_KIDNAPPING"),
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
        who: L("LIFE_AND_PET_KIDNAPPERS"),
        av: "1f6a8",
        iconSrc: LEV + "pet-kidnapping.png",
        title: L("LIFE_AND_PET_KIDNAPPING"),
        plain: true,
        desc: `${FL_I18N.L("LIFE_AND_CRIMINALS_KIDNAPPED_YOUR_AND_ARE", { SPECIES: species, NAME: pet.name, USD: usd(ransom), PET_HIS: petHis(pet) })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        choices: [
          [
            L("LIFE_AND_PAY_THE_RANSOM", { USD: usd(ransom) }),
            () => {
              if (state.money < ransom) {
                return pay(
                  L("LIFE_AND_I_COULDN_T_AFFORD_THE", { SPECIES: species, NAME: pet.name, HIM: him }),
                );
              }
              state.money -= ransom;
              renderStats();
              return chance(0.85)
                ? fx(
                    {
                      Happiness: 3,
                    },
                    L("LIFE_AND_I_PAID_TO_GET_MY", { USD: usd(ransom), SPECIES: species, NAME: pet.name }),
                  )
                : pay(L("LIFE_AND_I_PAID_THE_KIDNAPPERS_BUT", { SPECIES: species, NAME: pet.name }));
            },
          ],
          [
            L("WORK_EVENTS_CALL_THE_POLICE"),
            () =>
              chance(0.5)
                ? fx(
                    {
                      Happiness: 5,
                    },
                    L("LIFE_AND_THE_POLICE_RESCUED_MY_FROM", { SPECIES: species, NAME: pet.name }),
                  )
                : pay(L("LIFE_AND_THE_POLICE_COULDN_T_FIND", { SPECIES: species, NAME: pet.name })),
          ],
          [
            L("LIFE_AND_REFUSE_TO_PAY"),
            () =>
              chance(0.3)
                ? fx(
                    {
                      Happiness: 4,
                    },
                    L("LIFE_AND_I_REFUSED_TO_PAY_THE", { SPECIES: species, NAME: pet.name, PET_HIS: petHis(pet) }),
                  )
                : pay(L("LIFE_AND_I_REFUSED_TO_PAY_THE_2", { SPECIES: species, NAME: pet.name })),
          ],
        ],
      };
    },
  },
  {
    min: 16,
    max: 80,
    kind: FL_I18N.L("LIFE_AND_EMERGENCY"),
    t: L("LIFE_AND_EMERGENCY_RESCUE"),
    again: 8,
    make() {
      const scene = any([
        L("LIFE_AND_A_CHILD_DROWNING_IN_A"),
        L("LIFE_AND_A_MAN_TRAPPED_IN_A"),
        L("LIFE_AND_A_WOMAN_WHO_FELL_ONTO"),
        L("LIFE_AND_A_KID_STUCK_ON_THIN"),
      ]);
      return {
        who: FL_I18N.L("LIFE_AND_EMERGENCY"),
        av: "1f6a8",
        iconSrc: LEV + "emergency-rescue.png",
        title: L("LIFE_AND_EMERGENCY_RESCUE"),
        plain: true,
        desc: `${FL_I18N.L("LIFE_AND_YOU_SEE", { SCENE: scene })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        choices: [
          [
            L("LIFE_AND_JUMP_IN_AND_HELP"),
            () =>
              chance(0.75)
                ? fx(
                    {
                      Happiness: 10,
                    },
                    L("LIFE_AND_I_RESCUED_PEOPLE_ARE_CALLING", { REPLACE: scene.replace(/^a /, "a ") }),
                  )
                : fx(
                    {
                      Health: -rint(5, 15),
                      Happiness: -3,
                    },
                    L("LIFE_AND_I_TRIED_TO_RESCUE_BUT", { SCENE: scene }),
                  ),
          ],
          [
            L("LIFE_AND_CALL_911"),
            () =>
              fx(
                {
                  Happiness: 2,
                },
                L("LIFE_AND_I_CALLED_911_WHEN_I", { SCENE: scene }),
              ),
          ],
          [
            L("MILEV_GENERAL_IGNORE_IT"),
            () =>
              fx(
                {
                  Happiness: -4,
                },
                L("LIFE_AND_I_IGNORED_I_CAN_T", { SCENE: scene }),
              ),
          ],
        ],
      };
    },
  },
  {
    min: 14,
    max: 90,
    kind: FL_I18N.L("SETUP_AND_CRIME"),
    t: L("LIFE_AND_WITNESSED_CRIME"),
    again: 8,
    make() {
      const scene = any([
        L("LIFE_AND_MUGGING_AN_OLD_WOMAN"),
        L("LIFE_AND_BREAKING_INTO_A_CAR"),
        L("LIFE_AND_SHOPLIFTING_FROM_A_STORE"),
        L("LIFE_AND_SPRAY_PAINTING_A_WALL"),
      ]);
      return {
        who: FL_I18N.L("LIFE_AND_WITNESS"),
        av: "1f694",
        iconSrc: LEV + "witnessed-crime.png",
        title: L("LIFE_AND_WITNESSED_CRIME"),
        plain: true,
        desc: `${FL_I18N.L("LIFE_AND_YOU_SEE_SOMEONE", { SCENE: scene })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        choices: [
          [
            L("MILEV_GENERAL_REPORT_IT"),
            () =>
              fx(
                {
                  Happiness: 2,
                },
                L("LIFE_AND_I_REPORTED_SOMEONE_I_SAW", { SCENE: scene }),
              ),
          ],
          [
            FL_I18N.L("LIFE_AND_INTERVENE"),
            () =>
              chance(0.6)
                ? fx(
                    {
                      Happiness: 6,
                    },
                    L("LIFE_AND_I_STOPPED_SOMEONE_FROM", { SCENE: scene }),
                  )
                : fx(
                    {
                      Health: -rint(5, 12),
                      Happiness: -3,
                    },
                    L("LIFE_AND_I_TRIED_TO_STOP_SOMEONE", { SCENE: scene }),
                  ),
          ],
          [L("LIFE_AND_AVOID_IT"), () => L("LIFE_AND_I_SAW_SOMEONE_AND_WALKED", { SCENE: scene })],
        ],
      };
    },
  },
  {
    min: 3,
    max: 90,
    kind: FL_I18N.L("KID_EVENTS_FAMILY"),
    src: "family",
    t: L("LIFE_AND_QUALITY_TIME"),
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
        title: L("LIFE_AND_QUALITY_TIME"),
        desc: `${FL_I18N.L("LIFE_AND_YOUR_WANTS_TO", { ROLE: role, FIRST: pal.first, VERB: verb })}<br><br>${FL_I18N.L("LIFE_AND_WILL_YOU_GO_WITH", { HIM: pr.him })}`,
        choices: [
          [
            L("LIFE_AND_OF_COURSE_I_WILL"),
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
                msg: L("LIFE_AND_MY_AND_I", { ROLE: role, FIRST: pal.first, PHRASE: phrase }),
                title: base >= 35 ? any([FL_I18N.L("LIFE_AND_BONDING"), L("RELATIONSHIPS_AND_QUALITY_TIME"), L("LIFE_AND_FAMILY_FUN")]) : FL_I18N.L("WAR_AND_AWKWARD"),
                bars: joyBars(base, score, pr),
                text: L("LIFE_AND_YOU_AND_YOUR_2", { ROLE: role, FIRST: pal.first, PHRASE: phrase }),
              };
            },
          ],
          [
            L("LIFE_AND_I_M_TOO_BUSY_RIGHT"),
            () => {
              pal.rel = clamp(pal.rel - rint(3, 7));
              return L("LIFE_AND_I_TOLD_MY_I_WAS", { ROLE: role, FIRST: pal.first, HIM: pr.him });
            },
          ],
          [
            L("LIFE_AND_ARGUE_WITH", { HIM: pr.him }),
            () => {
              pal.rel = clamp(pal.rel - rint(6, 12));
              return fx(
                {
                  Happiness: -2,
                },
                L("LIFE_AND_MY_WANTED_TO_SPEND_TIME", { ROLE: role, FIRST: pal.first }),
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
    kind: FL_I18N.L("KID_EVENTS_FAMILY"),
    src: "adult",
    t: FL_I18N.L("LIFE_AND_SPAT"),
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
        L("LIFE_AND_THE_HOLIDAYS"),
        L("LIFE_AND_YOUR_LOVE_LIFE"),
        L("LIFE_AND_YOUR_CAREER_CHOICES"),
        L("LIFE_AND_AN_OLD_FAMILY_GRUDGE"),
        L("LIFE_AND_HOW_YOU_LIVE_YOUR_LIFE"),
      ]);
      return {
        ...famHead(pal),
        angry: true,
        iconSrc: LEV + "spat.png",
        title: FL_I18N.L("LIFE_AND_SPAT"),
        desc: `${FL_I18N.L("LIFE_AND_YOU_AND_YOUR_ARE_HAVING", { ROLE: role, FIRST: pal.first, TOPIC: topic })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        choices: [
          [
            FL_I18N.L("FIGHT_EVENTS_APOLOGIZE"),
            () => {
              pal.rel = clamp(pal.rel + rint(3, 8));
              return L("LIFE_AND_I_APOLOGIZED_TO_MY_AFTER", { ROLE: role, FIRST: pal.first, TOPIC: topic });
            },
          ],
          [
            FL_I18N.L("LIFE_AND_DISAGREE"),
            () => {
              pal.rel = clamp(pal.rel - rint(3, 8));
              return L("LIFE_AND_MY_AND_I_AGREED_TO", { ROLE: role, FIRST: pal.first, TOPIC: topic });
            },
          ],
          [
            FL_I18N.L("LIFE_AND_INSULT_3", { MALE: male }),
            () => {
              pal.rel = clamp(pal.rel - rint(10, 18));
              return fx(
                {
                  Happiness: -2,
                },
                L("LIFE_AND_I_INSULTED_MY_DURING_AN_2", { ROLE: role, FIRST: pal.first, TOPIC: topic }),
              );
            },
          ],
          [
            FL_I18N.L("LIFE_AND_FIGHT", { MALE: male }),
            () => {
              pal.rel = clamp(pal.rel - rint(15, 25));
              if (chance(0.5)) {
                return fx(
                  {
                    Happiness: 1,
                  },
                  L("LIFE_AND_I_GOT_INTO_A_FISTFIGHT", { ROLE: role, FIRST: pal.first }),
                );
              } else {
                return runFx(
                  {
                    he: -rint(4, 10),
                    hit: 1,
                  },
                  L("LIFE_AND_MY_BEAT_ME_UP_DURING", { ROLE: role, FIRST: pal.first }),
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
    kind: FL_I18N.L("AVATAR_AND_CHILD"),
    src: "adult",
    t: L("LIFE_AND_CHILD_BEHAVIOR"),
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
              L("LIFE_AND_THREW_A_TANTRUM_IN_THE"),
              L("LIFE_AND_DREW_ON_THE_WALLS_WITH"),
              L("LIFE_AND_BIT_ANOTHER_KID_AT_DAYCARE"),
              L("LIFE_AND_FLUSHED_YOUR_KEYS_DOWN_THE"),
            ]
          : age < 13
            ? [
                L("LIFE_AND_GOT_SENT_TO_THE_PRINCIPAL"),
                L("LIFE_AND_LIED_ABOUT_FINISHING_HOMEWORK"),
                L("LIFE_AND_BROKE_A_NEIGHBOR_S_WINDOW"),
                L("LIFE_AND_STOLE_CANDY_FROM_THE_STORE"),
              ]
            : [
                L("LIFE_AND_SNUCK_OUT_OF_THE_HOUSE"),
                L("LIFE_AND_GOT_CAUGHT_SKIPPING_SCHOOL"),
                L("LIFE_AND_CAME_HOME_DRUNK"),
                L("LIFE_AND_CRASHED_YOUR_CAR"),
                L("LIFE_AND_GOT_CAUGHT_VAPING"),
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
        title: L("LIFE_AND_CHILD_BEHAVIOR"),
        desc: `${FL_I18N.L("LIFE_AND_YOUR", { ROLE: role, FIRST: kid.first, TRAIT: trait })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        choices: [
          [
            L("MILEV_GENERAL_IGNORE_IT"),
            () => {
              kid.rel = clamp(kid.rel + 1);
              kid.brat = (kid.brat || 0) + 1;
              return L("LIFE_AND_MY_I_IGNORED_IT", { ROLE: role, FIRST: kid.first, TRAIT: trait });
            },
          ],
          [
            FL_I18N.L("LIFE_AND_DISCIPLINE", { HIM: him }),
            () => {
              kid.rel = clamp(kid.rel - rint(2, 6));
              kid.brat = Math.max(0, (kid.brat || 0) - 1);
              return L("LIFE_AND_I_DISCIPLINED_MY_AFTER", { ROLE: role, FIRST: kid.first, HE: he, TRAIT: trait });
            },
          ],
          [
            L("LIFE_AND_DISCUSS_IT"),
            () => {
              if (chance(0.6)) {
                kid.rel = clamp(kid.rel + rint(3, 7));
                kid.brat = 0;
                return L("LIFE_AND_I_HAD_A_TALK_WITH", { ROLE: role, FIRST: kid.first, HE: he, TRAIT: trait, VALUE: he === "he" ? "He" : FL_I18N.L("LIFE_EVENTS_SHE") });
              }
              return L("LIFE_AND_I_TRIED_TO_TALK_TO", { ROLE: role, FIRST: kid.first, HE: he, TRAIT: trait, HE_2: he });
            },
          ],
          [
            L("LIFE_AND_YELL_AT", { HIM: him }),
            () => {
              kid.rel = clamp(kid.rel - rint(8, 14));
              return fx(
                {
                  Happiness: -1,
                },
                L("LIFE_AND_I_YELLED_AT_MY_AFTER", { ROLE: role, FIRST: kid.first, HE: he, TRAIT: trait }),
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
    kind: FL_I18N.L("RELATIONSHIPS_AND_LOVE"),
    src: "adult",
    t: FL_I18N.L("RELATIONSHIPS_AND_PROPOSAL"),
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
        title: FL_I18N.L("RELATIONSHIPS_AND_PROPOSAL"),
        desc: `${FL_I18N.L("LIFE_AND_YOUR_GOT_DOWN_ON_ONE", { TITLE: title, FIRST: lover.first, HIM: him })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        choices: [
          [
            FL_I18N.L("MILEV_RANGERS_ACCEPT"),
            () => {
              lover.bride = true;
              lover.rel = clamp(lover.rel + rint(8, 15));
              return fx(
                {
                  Happiness: +rint(8, 14),
                },
                L("LIFE_AND_MY_PROPOSED_TO_ME_AND", { TITLE: title, FIRST: lover.first }),
              );
            },
          ],
          [
            FL_I18N.L("LIFE_AND_REJECT"),
            () => {
              lover.rel = clamp(lover.rel - rint(20, 35));
              if (lover.rel < 25 || chance(0.35)) {
                toEx(lover);
                return fx(
                  {
                    Happiness: -rint(5, 10),
                  },
                  L("LIFE_AND_I_TURNED_DOWN_S_MARRIAGE", { FIRST: lover.first, HE: he }),
                );
              } else {
                return fx(
                  {
                    Happiness: -2,
                  },
                  L("LIFE_AND_I_TURNED_DOWN_MY_S", { TITLE: title, FIRST: lover.first }),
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
    kind: FL_I18N.L("RELATIONSHIPS_AND_LOVE"),
    src: "adult",
    t: FL_I18N.L("RELATIONSHIPS_AND_PREGNANCY"),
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
        title: FL_I18N.L("RELATIONSHIPS_AND_PREGNANCY"),
        desc: female
          ? `${FL_I18N.L("LIFE_AND_YOU_FOUND_OUT_YOU_RE", { ROLE: role, FIRST: lover.first })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`
          : `${FL_I18N.L("LIFE_AND_YOUR_JUST_TOLD_YOU_S", { ROLE: role, FIRST: lover.first, VALUE: lover.g === "f" ? "she" : "he" })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        choices: [
          [
            L("RELATIONSHIPS_AND_KEEP_THE_BABY"),
            () => {
              save(true);
              lover.rel = clamp(lover.rel + rint(4, 10));
              return fx(
                {
                  Happiness: +rint(5, 10),
                },
                female
                  ? L("LIFE_AND_I_FOUND_OUT_I_M", { FIRST: lover.first })
                  : L("LIFE_AND_MY_IS_PREGNANT_WITH_MY", { ROLE: role, FIRST: lover.first }),
              );
            },
          ],
          [
            L("RELATIONSHIPS_AND_PUT_IT_UP_FOR_ADOPTION"),
            () => {
              save(false);
              lover.rel = clamp(lover.rel - rint(3, 10));
              if (female) {
                return L("LIFE_AND_I_FOUND_OUT_I_M_2", { FIRST: lover.first });
              } else {
                return L("LIFE_AND_MY_IS_PREGNANT_AND_WE", { ROLE: role, FIRST: lover.first });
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
        His: FL_I18N.L("WAR_AND_HIS"),
      }
    : {
        he: "she",
        him: "her",
        his: "her",
        He: FL_I18N.L("LIFE_EVENTS_SHE"),
        His: FL_I18N.L("WAR_AND_HER"),
      };
const joyBars = (value, title, pr, mine) => [
  [mine ? L("LIFE_AND_YOUR_ENJOYMENT") : L("RELATIONSHIPS_AND_YOUR_ENJOYMENT"), value],
  [`${pr.His} ${mine ? "enjoyment" : FL_I18N.L("22B_NIGHTLIFE_ENJOYMENT")}`, title],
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
  [L("LIFE_AND_TAKE_YOU_TO_ATTEND_A"), L("LIFE_AND_ATTENDED_A_GOAT_YOGA_CLASS")],
  [L("LIFE_AND_TAKE_YOU_TO_THE_ZOO"), L("LIFE_AND_WENT_TO_THE_ZOO")],
  [L("LIFE_AND_TAKE_YOU_OUT_FOR_ICE"), L("LIFE_AND_WENT_OUT_FOR_ICE_CREAM")],
  [L("LIFE_AND_TAKE_YOU_MINI_GOLFING"), L("LIFE_AND_WENT_MINI_GOLFING")],
  [L("LIFE_AND_TAKE_YOU_TO_THE_AQUARIUM"), L("LIFE_AND_WENT_TO_THE_AQUARIUM")],
  [L("LIFE_AND_TAKE_YOU_TO_A_MAGIC"), L("LIFE_AND_WENT_TO_A_MAGIC_SHOW")],
  [L("LIFE_AND_TAKE_YOU_TO_A_MONSTER"), L("LIFE_AND_WENT_TO_A_MONSTER_TRUCK")],
  [L("LIFE_AND_TAKE_YOU_TO_THE_SCIENCE"), L("LIFE_AND_WENT_TO_THE_SCIENCE_MUSEUM")],
  [L("LIFE_AND_TAKE_YOU_TO_A_WATER"), L("LIFE_AND_WENT_TO_A_WATER_PARK")],
  [L("LIFE_AND_TAKE_YOU_TO_A_POTTERY"), L("LIFE_AND_TOOK_A_POTTERY_CLASS")],
  [L("LIFE_AND_TAKE_YOU_FISHING"), L("RELATIONSHIPS_AND_WENT_FISHING")],
  [L("LIFE_AND_TAKE_YOU_TO_A_PETTING"), L("LIFE_AND_WENT_TO_A_PETTING_ZOO")],
  [L("LIFE_AND_TAKE_YOU_ROLLER_SKATING"), L("LIFE_AND_WENT_ROLLER_SKATING")],
];
const QT_ADULT = [
  [L("LIFE_AND_GO_OUT_FOR_LUNCH"), L("LIFE_AND_WENT_OUT_FOR_LUNCH")],
  [L("LIFE_AND_WATCH_A_MOVIE_TOGETHER"), L("LIFE_AND_WATCHED_A_MOVIE_TOGETHER")],
  [L("LIFE_AND_GO_FOR_A_WALK_IN"), L("LIFE_AND_WENT_FOR_A_WALK_IN")],
  [L("LIFE_AND_COME_OVER_FOR_DINNER"), L("LIFE_AND_HAD_DINNER_TOGETHER")],
  [L("LIFE_AND_GO_SHOPPING_TOGETHER"), L("LIFE_AND_WENT_SHOPPING_TOGETHER")],
  [L("LIFE_AND_PLAY_SOME_BOARD_GAMES"), L("LIFE_AND_PLAYED_BOARD_GAMES")],
  [L("LIFE_AND_TAKE_A_COOKING_CLASS_TOGETHER"), L("LIFE_AND_TOOK_A_COOKING_CLASS")],
  [L("LIFE_AND_GO_TO_A_BASEBALL_GAME"), L("LIFE_AND_WENT_TO_A_BASEBALL_GAME")],
  [L("LIFE_AND_GO_TO_A_WINE_TASTING"), L("LIFE_AND_WENT_TO_A_WINE_TASTING")],
  [L("LIFE_AND_ATTEND_A_GOAT_YOGA_CLASS"), L("LIFE_AND_ATTENDED_A_GOAT_YOGA_CLASS")],
];
const SLEEP_DID = [
  L("LIFE_AND_GOT_BUSY_BAKING"),
  L("LIFE_AND_BUILT_A_GIANT_PILLOW_FORT"),
  L("LIFE_AND_STAYED_UP_ALL_NIGHT_WATCHING"),
  L("LIFE_AND_PLAYED_VIDEO_GAMES_UNTIL_SUNRISE"),
  L("LIFE_AND_TOLD_GHOST_STORIES_BY_FLASHLIGHT"),
  L("LIFE_AND_MADE_PRANK_CALLS"),
];
const SLEEP_DARES = [
  "You played truth or dare with {him} and had to eat a spoonful of mustard on a dare.",
  "You played truth or dare with {him} and had to lick the bottom of a shoe.",
  L("LIFE_AND_YOU_HAD_A_PILLOW_FIGHT"),
  "You played truth or dare with {him} and had to call your crush.",
  "",
  "",
];
const SQ_KID = [
  "{him} not sharing {his} candy with you",
  L("LIFE_AND_WHO_GETS_TO_SIT_IN"),
  L("LIFE_AND_WHOSE_TURN_IT_IS_ON"),
  "{him} breaking your favorite toy",
  L("LIFE_AND_WHO_GETS_THE_LAST_COOKIE"),
  "{him} hogging the TV remote",
];
const SQ_TEEN = [
  "whether or not {he} has been snooping in your room",
  "{him} borrowing your clothes without asking",
  L("LIFE_AND_WHO_HAS_TO_DO_THE"),
  "{him} reading your diary",
  L("LIFE_AND_WHO_GETS_THE_BATHROOM_FIRST"),
  "{him} eating your leftovers",
];
const SQ_MOVES = [
  [FL_I18N.L("LIFE_AND_BITE"), "bit"],
  [FL_I18N.L("22B_NIGHTLIFE_PUNCH"), "punched"],
  [FL_I18N.L("MONEY_AND_KICK"), "kicked"],
  [FL_I18N.L("22B_NIGHTLIFE_SLAP"), "slapped"],
  [FL_I18N.L("LIFE_AND_SCRATCH"), "scratched"],
  [FL_I18N.L("LIFE_AND_PINCH"), "pinched"],
  [FL_I18N.L("22B_NIGHTLIFE_HEADBUTT"), "headbutted"],
  [FL_I18N.L("LIFE_AND_SHOVE"), "shoved"],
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
  ev.innerHTML = `<div class="jcw"><div class="jm-tag" style="margin-top:12px">${FL_I18N.L("WAR_AND_CONFLICT")}</div><h4><img src="kid/fist.png" alt=""><span>${FL_I18N.L("CRIME_AND_ATTACK_2")}</span></h4>
      <div class="lead">${FL_I18N.L("LIFE_AND_HOW_WILL_YOU_ATTACK_YOUR", { REL: rel, FIRST: target.first })}</div>
      <label class="hr-lab">${FL_I18N.L("CRIME_AND_PICK_YOUR_MOVE")}</label><div class="hr-sel"><select id="sqMove">${SQ_MOVES.map(([label], key) => `<option value="${key}">${label}</option>`).join("")}</select></div>
      <label class="hr-lab">${FL_I18N.L("CRIME_AND_PICK_YOUR_TARGET")}</label><div class="hr-sel"><select id="sqTarget">${SQ_TARGETS.map((sub) => `<option value="${sub}">${pr.His} ${sub}</option>`).join("")}</select></div>
      <button class="jm-apply ev-btn" id="sqGo">${FL_I18N.L("LIFE_AND_ATTACK", { HIM: pr.him })}</button></div>`;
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
          say(L("LIFE_AND_MY_FOUGHT_BACK", { REL: rel, FIRST: target.first }));
          hurt();
          notice(
            FL_I18N.L("LIFE_AND_PAYBACK"),
            L("LIFE_AND_YOUR_FOUGHT_BACK_AND_YOU", { REL: rel, FIRST: target.first, ANY: any(KID_HITS) }),
            null,
            false,
            dmgBar(drop * 8),
          );
        }
      : null;
    notice(
      any([L("LIFE_AND_TRY_ME_AGAIN"), L("CRIME_AND_TAKE_THAT"), L("LIFE_AND_NOT_TODAY")]),
      L("LIFE_AND_YOU_YOUR_S", { MOVE: move, REL: rel, FIRST: target.first, AIM: aim }),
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
    kind: FL_I18N.L("RELATIONSHIPS_AND_LOVE"),
    t: FL_I18N.L("LIFE_AND_VIRGINITY"),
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
        title: FL_I18N.L("LIFE_AND_VIRGINITY"),
        desc: `${FL_I18N.L("LIFE_AND_EVEN_THOUGH_YOU_RE_A", { TITLE: title, FIRST: lover.first })}<br><br>${FL_I18N.L("MY_JOB_HOW_WILL_YOU_REACT")}`,
        choices: [
          [
            L("LIFE_AND_NEEDS_TO_WAIT_UNTIL_MARRIAGE", { HE: pr.He }),
            () => {
              lover.rel = clamp(lover.rel + (mood >= 40 ? 2 : -rint(5, 12)));
              return {
                msg: L("LIFE_AND_I_TOLD_MY_THAT_I", { TITLE: title, FIRST: lover.first }),
                title: L("LIFE_AND_THE_WAIT_WILL_BE_WORTH"),
                bar: [FL_I18N.L("LIFE_AND_UNDERSTANDING", { HIS: pr.His }), mood],
                text: `${FL_I18N.L("LIFE_AND_YOU_TOLD_YOUR_THAT_IT", { TITLE: title, FIRST: lover.first })}<br><br>${mood >= 40 ? L("LIFE_AND_SAID_UNDERSTANDS_AND_RESPECTS_YOUR", { HE: pr.He, HE_2: pr.he }) : L("LIFE_AND_SAID_ISN_T_SURE_CAN", { HE: pr.He, HE_2: pr.he, HE_3: pr.he })}`,
              };
            },
          ],
          [
            L("22B_NIGHTLIFE_LET_S_DO_IT"),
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
                msg: L("RELATIONSHIPS_AND_I_LOST_MY_VIRGINITY_TO", { TITLE: title, FIRST: lover.first }),
                title: L("RELATIONSHIPS_AND_RITE_OF_PASSAGE"),
                bars: joyBars(rint(20, 100), rint(20, 100), pr),
                text: L("RELATIONSHIPS_AND_YOU_LOST_YOUR_VIRGINITY_TO", { TITLE: title, FIRST: lover.first }),
              };
            },
          ],
          [
            L("LIFE_AND_HMMM_NOT_YET"),
            () => {
              lover.rel = clamp(lover.rel - (mood >= 50 ? 0 : rint(2, 6)));
              return {
                msg: L("LIFE_AND_I_TOLD_MY_THAT_I_2", { TITLE: title, FIRST: lover.first }),
                title: L("RELATIONSHIPS_AND_NOT_READY"),
                bar: [FL_I18N.L("LIFE_AND_UNDERSTANDING", { HIS: pr.His }), mood],
                text: `${FL_I18N.L("LIFE_AND_YOU_TOLD_YOUR_THAT_YOU", { TITLE: title, FIRST: lover.first })}<br><br>${mood >= 50 ? L("LIFE_AND_SAID_LL_WAIT_UNTIL_YOU", { HE: pr.He, HE_2: pr.he }) : L("LIFE_AND_SEEMED_DISAPPOINTED", { HE: pr.He })}`,
              };
            },
          ],
          [
            L("RELATIONSHIPS_AND_BREAK_UP_WITH_2", { HIM: pr.him }),
            () => {
              toEx(lover);
              fx(
                {
                  Happiness: -rint(3, 7),
                },
                "",
              );
              return {
                msg: L("LIFE_AND_I_BROKE_UP_WITH_MY", { TITLE: title, FIRST: lover.first, HE: pr.he }),
                title: L("LIFE_AND_MOVING_ON"),
                text: L("RELATIONSHIPS_AND_YOU_BROKE_UP_WITH_YOUR", { TITLE: title, FIRST: lover.first }),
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
    kind: FL_I18N.L("LIFE_AND_SIBLING"),
    t: FL_I18N.L("LIFE_AND_SQUABBLE"),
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
      const mom = aliveParents(FL_I18N.L("KID_SOCIAL_MOTHER"))[0] || aliveParents()[0];
      const role = mom && mom.role.toLowerCase();
      const momPr = mom && prOf(mom.gender);
      const options = [
        ...(mom
          ? [
              [
                L("LIFE_AND_COMPLAIN_TO", { ROLE: role }),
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
                    msg: L("LIFE_AND_I_COMPLAINED_TO_MY_ABOUT", { ROLE: role, REL: rel, FIRST: sib.first }),
                    title: FL_I18N.L("COWORKER_EVENTS_SNITCH"),
                    text: `${FL_I18N.L("LIFE_AND_YOU_COMPLAINED_ABOUT_TO_YOUR", { HIM: pr.him, ROLE: role })}<br><br>${momPr.He} ${punish ? L("LIFE_AND_GROUNDED_YOUR_FOR_A_WEEK", { REL: rel }) : L("LIFE_AND_REAMED_YOU_FOR_BICKERING_WITH", { REL: rel })}`,
                  };
                },
              ],
            ]
          : []),
        [
          L("LIFE_AND_APOLOGIZE_TO", { HIM: pr.him }),
          () => {
            const peace = chance(0.7);
            sib.rel = clamp(sib.rel + (peace ? rint(5, 10) : 1));
            return {
              msg: L("LIFE_AND_I_APOLOGIZED_TO_MY_FOR", { REL: rel, FIRST: sib.first }),
              title: peace ? FL_I18N.L("LIFE_AND_PEACEMAKER") : L("LIFE_AND_COLD_SHOULDER"),
              text: `${FL_I18N.L("LIFE_AND_YOU_APOLOGIZED_TO_YOUR", { REL: rel, FIRST: sib.first })}<br><br>${peace ? L("LIFE_AND_ACCEPTED_YOUR_APOLOGY", { HE: pr.He }) : L("LIFE_AND_REFUSED_TO_ACCEPT_YOUR_APOLOGY", { HE: pr.He })}`,
            };
          },
        ],
        [
          FL_I18N.L("LIFE_AND_INSULT_2", { HIM: pr.him }),
          () => {
            const insult = pickR(INSULTS);
            sib.rel = clamp(sib.rel - rint(8, 15));
            return {
              msg: L("LIFE_AND_I_CALLED_MY", { REL: rel, FIRST: sib.first, INSULT: insult }),
              title: any([FL_I18N.L("LIFE_AND_BURN"), FL_I18N.L("LIFE_AND_ZING"), FL_I18N.L("LIFE_AND_OOF")]),
              text: L("LIFE_AND_YOU_CALLED_YOUR", { REL: rel, FIRST: sib.first, INSULT: insult }),
            };
          },
        ],
        [
          FL_I18N.L("LIFE_AND_ATTACK", { HIM: pr.him }),
          () => {
            setTimeout(() => sqAttack(sib, rel), 80);
            return L("LIFE_AND_MY_AND_I_GOT_INTO", { REL: rel, FIRST: sib.first });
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
        title: FL_I18N.L("LIFE_AND_SQUABBLE"),
        desc: `${FL_I18N.L("LIFE_AND_YOU_AND_YOUR_ARE_ABOUT", { REL: rel, FIRST: sib.first, ANY: any(["bickering", "feuding", "arguing"]), FIGHT: fight })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        choices: options.sort(() => Math.random() - 0.5),
      };
    },
  },
  {
    min: 2,
    max: 7,
    kind: FL_I18N.L("KID_EVENTS_CHILDHOOD"),
    t: L("LIFE_AND_CANINE_COURTESY"),
    again: 99,
    ok: () => aliveParents().length > 0,
    make() {
      const thing = any([
        L("LIFE_AND_A_DATING_COACH"),
        "a dentist",
        L("LIFE_AND_A_MAIL_CARRIER"),
        "a lawyer",
        "a plumber",
        "a magician",
        L("LIFE_AND_A_PASTRY_CHEF"),
        "a firefighter",
        L("LIFE_AND_A_YOGA_INSTRUCTOR"),
        L("LIFE_AND_A_TAX_ACCOUNTANT"),
      ]);
      const mom = aliveParents(FL_I18N.L("KID_SOCIAL_MOTHER"))[0] || aliveParents()[0];
      const role = mom.role.toLowerCase();
      return {
        plain: true,
        iconSrc: "hang/newspaper.png",
        title: L("LIFE_AND_CANINE_COURTESY"),
        desc: `${FL_I18N.L("LIFE_AND_YOU_RE_BEING_TAKEN_ON", { THING: thing })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        choices: [
          [
            L("LIFE_AND_PET_THE_DOG_ANYWAY"),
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
                  msg: L("LIFE_AND_I_TRIED_TO_PET_S", { THING: thing }),
                  title: L("22B_NIGHTLIFE_OUCH"),
                  text: L("LIFE_AND_YOU_TRIED_TO_PET_THE"),
                  bar: [FL_I18N.L("ERA_ACTIVITIES_DAMAGE"), amt * 9, "#b3261e"],
                };
              }
              fx(
                {
                  Happiness: 3,
                },
                "",
              );
              return {
                msg: L("LIFE_AND_I_PET_S_DOG_ANYWAY", { THING: thing }),
                title: L("LIFE_AND_GOOD_DOGGY"),
                text: `${FL_I18N.L("LIFE_AND_YOU_PET_THE_DOG_ANYWAY")}<br><br>${FL_I18N.L("LIFE_AND_ITS_OWNER_WAS_NOT_AMUSED")}`,
              };
            },
          ],
          [
            L("LIFE_AND_SCREAM_AT_HIM"),
            () => {
              mom.rel = clamp(mom.rel - 3);
              return {
                msg: L("LIFE_AND_I_SCREAMED_AT_FOR_NOT", { THING: thing }),
                title: FL_I18N.L("SCHOOL_EVENTS_TANTRUM"),
                text: `${FL_I18N.L("LIFE_AND_YOU_SCREAMED_AT_FOR_NOT", { THING: thing })}<br><br>${FL_I18N.L("LIFE_AND_YOUR_WAS_MORTIFIED", { ROLE: role })}`,
              };
            },
          ],
          [
            L("LIFE_AND_WAVE_TO_THE_DOG"),
            () => {
              fx(
                {
                  Happiness: 2,
                },
                "",
              );
              return {
                msg: L("LIFE_AND_I_WAVED_TO_S_DOG", { THING: thing }),
                title: L("LIFE_AND_HI_DOGGY"),
                text: L("LIFE_AND_YOU_WAVED_TO_THE_DOG"),
              };
            },
          ],
          [
            L("LIFE_AND_SHRINK_BACK"),
            () => ({
              msg: L("LIFE_AND_I_SHRANK_BACK_FROM_S", { THING: thing }),
              title: "Scaredy-cat",
              text: L("LIFE_AND_YOU_SHRANK_BACK_AND_HID", { ROLE: role }),
            }),
          ],
        ],
      };
    },
  },
  {
    min: 3,
    max: 90,
    kind: FL_I18N.L("KID_EVENTS_PET"),
    t: FL_I18N.L("CRIME_AND_BEHAVIOR"),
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
          L("LIFE_AND_WHILE_YOU_ARE_RELAXING_ON"),
          L("LIFE_AND_IS_TRYING_TO_CLIMB_ON"),
          L("LIFE_AND_CLIMB_ON_YOU"),
        ],
        [L("LIFE_AND_WHILE_YOU_ARE_EATING_DINNER"), L("LIFE_AND_IS_BEGGING_FOR_SCRAPS_AT"), L("LIFE_AND_BEG_AT_THE_TABLE")],
        [L("LIFE_AND_WHEN_YOU_GET_HOME"), L("LIFE_AND_HAS_CHEWED_UP_ONE_OF"), L("LIFE_AND_CHEW_YOUR_SHOES")],
        [L("LIFE_AND_IN_THE_MIDDLE_OF_THE"), L("LIFE_AND_KEEPS_WAKING_YOU_UP_FOR"), L("LIFE_AND_WAKE_YOU_UP_AT_NIGHT")],
        [L("LIFE_AND_WHILE_YOU_ARE_WATCHING_TV"), L("LIFE_AND_KNOCKED_A_GLASS_OFF_THE"), L("LIFE_AND_KNOCK_THINGS_OVER")],
        [L("LIFE_AND_WHEN_YOU_HAVE_GUESTS_OVER"), L("LIFE_AND_KEEPS_JUMPING_ALL_OVER_THEM"), L("LIFE_AND_JUMP_ON_YOUR_GUESTS")],
      ]);
      const temptation = any([
        L("LIFE_AND_A_COUPLE_OF_LARGE_MEATY"),
        L("LIFE_AND_A_JUICY_BONE"),
        L("LIFE_AND_A_HANDFUL_OF_TREATS"),
        L("LIFE_AND_A_SQUEAKY_TOY"),
        L("LIFE_AND_A_LONG_BELLY_RUB"),
        L("LIFE_AND_A_PIECE_OF_CHEESE"),
      ]);
      const addRel = (delta) => {
        pet.rel = clamp((pet.rel ?? 50) + delta);
      };
      return {
        who: pet.name,
        avSrc: petSprite(pet),
        kindText: FL_I18N.L("KID_EVENTS_PET"),
        iconSrc: "hang/grimace.png",
        title: FL_I18N.L("CRIME_AND_BEHAVIOR"),
        desc: `${FL_I18N.L("LIFE_AND_YOUR_2", { TRAINED: trained, TYPE: type, NAME: pet.name, VERB: verb })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        choices: [
          [
            L("LIFE_AND_TRAIN_NOT_TO_DO_THAT", { HIM: pr.him }),
            () => {
              const works = chance(0.55);
              addRel(works ? rint(2, 6) : -1);
              return {
                msg: L("LIFE_AND_I_MY_NOT_TO", { VALUE: works ? "trained" : L("LIFE_AND_TRIED_TO_TRAIN"), TYPE: type, NAME: pet.name, LESSON: lesson }),
                title: works ? FL_I18N.L("LIFE_AND_GOOD", { SEX: sex }) : FL_I18N.L("LIFE_AND_STUBBORN"),
                bar: [FL_I18N.L("LIFE_AND_OBEDIENCE", { HIS: pr.His }), works ? rint(60, 100) : rint(5, 40)],
                text: works
                  ? L("LIFE_AND_YOU_TRAINED_YOUR_NOT_TO", { TYPE: type, NAME: pet.name, LESSON: lesson })
                  : L("LIFE_AND_YOU_TRIED_TO_TRAIN_YOUR", { TYPE: type, NAME: pet.name, LESSON: lesson, HE: pr.he }),
              };
            },
          ],
          [
            L("KID_EVENTS_DO_NOTHING"),
            () => ({
              msg: L("LIFE_AND_MY_I_LET_IT_SLIDE", { TYPE: type, NAME: pet.name, VERB: verb }),
              title: FL_I18N.L("LIFE_AND_WHATEVER"),
              text: L("LIFE_AND_YOU_LET_YOUR", { TYPE: type, NAME: pet.name, LESSON: lesson }),
            }),
          ],
          [
            L("LIFE_AND_YELL_AT", { HIM: pr.him }),
            () => {
              addRel(-rint(5, 12));
              return {
                msg: L("LIFE_AND_I_YELLED_AT_MY", { TYPE: type, NAME: pet.name }),
                title: FL_I18N.L("LIFE_AND_BAD", { SEX: sex }),
                text: `${FL_I18N.L("LIFE_AND_YOU_YELLED_AT_YOUR", { TYPE: type, NAME: pet.name })}<br><br>${FL_I18N.L("LIFE_AND_SLUNK_AWAY_AND_HID", { HE: pr.He })}`,
              };
            },
          ],
          [
            FL_I18N.L("LIFE_AND_REWARD", { HIM: pr.him }),
            () => {
              addRel(rint(5, 10));
              return {
                msg: L("LIFE_AND_MY_TRIED_TO_AND_I", { TYPE: type, NAME: pet.name, LESSON: lesson, HIM: pr.him, TEMPTATION: temptation }),
                title: L("LIFE_AND_ISN_T_CUTE", { HE: pr.he }),
                bar: [FL_I18N.L("LIFE_AND_APPRECIATION", { HIS: pr.His }), rint(70, 100)],
                text: L("LIFE_AND_YOU_REWARDED_YOUR_WITH", { TYPE: type, NAME: pet.name, TEMPTATION: temptation }),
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
    kind: FL_I18N.L("SPEND_EVENTS_EDUCATION"),
    key: "once:extracurricular",
    ok: () => isHS() && !state.school.club,
    make: () => ({
      plain: true,
      iconSrc: "hang/soccer.png",
      title: L("LIFE_AND_EXTRACURRICULAR_ACTIVITY"),
      bars: [[L("LIFE_AND_YOUR_ATHLETICISM"), athleticism()]],
      desc: `${FL_I18N.L("LIFE_AND_NOW_THAT_YOU_RE_IN")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      choices: [
        [
          L("LIFE_AND_SEE_WHAT_MY_SCHOOL_OFFERS"),
          () => {
            setTimeout(() => {
              screen.classList.add("open");
              openClubs();
            }, 60);
            return L("LIFE_AND_I_LOOKED_INTO_THE_EXTRACURRICULAR");
          },
          {
            hi: true,
          },
        ],
        [L("LIFE_AND_I_M_NOT_INTERESTED_IN"), () => L("LIFE_AND_I_DECIDED_I_M_NOT")],
      ],
    }),
  },
  {
    min: 16,
    max: 90,
    kind: FL_I18N.L("RELATIONSHIPS_AND_LOVE"),
    t: L("LIFE_AND_DATE_NIGHT"),
    w: 2,
    again: 2,
    ok: () => !!mainLover() || (!!state.spouse && !state.spouse.dead),
    make() {
      const lover = mainLover() || state.spouse;
      const title =
        state.spouse === lover ? (lover.g === "f" ? "wife" : "husband") : loverTitle(lover).toLowerCase();
      const pr = prOf(lover.g);
      const [verb, phrase] = any([
        [L("LIFE_AND_GO_OUT_FOR_A_ROMANTIC"), L("LIFE_AND_WENT_OUT_FOR_A_ROMANTIC")],
        [L("LIFE_AND_GO_DANCING"), L("LIFE_AND_WENT_DANCING")],
        [L("LIFE_AND_SEE_A_MOVIE"), L("LIFE_AND_SAW_A_MOVIE_TOGETHER")],
        [L("LIFE_AND_TAKE_A_WALK_ON_THE"), L("LIFE_AND_TOOK_A_WALK_ON_THE")],
        [L("LIFE_AND_HAVE_A_PICNIC_IN_THE"), L("LIFE_AND_HAD_A_PICNIC_IN_THE")],
        [L("LIFE_AND_GO_ICE_SKATING"), L("LIFE_AND_WENT_ICE_SKATING")],
        [L("LIFE_AND_TAKE_A_COOKING_CLASS_TOGETHER"), L("LIFE_AND_TOOK_A_COOKING_CLASS_TOGETHER")],
        [L("LIFE_AND_GO_STARGAZING"), L("LIFE_AND_WENT_STARGAZING")],
        [L("LIFE_AND_TRY_A_NEW_RESTAURANT"), L("LIFE_AND_TRIED_A_NEW_RESTAURANT")],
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
        title: L("LIFE_AND_DATE_NIGHT"),
        desc: `${FL_I18N.L("LIFE_AND_YOUR_WANTS_TO_2", { TITLE: title, FIRST: lover.first, VERB: verb })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        choices: [
          [
            L("LIFE_AND_SOUNDS_ROMANTIC"),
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
                msg: L("LIFE_AND_MY_AND_I_2", { TITLE: title, FIRST: lover.first, PHRASE: phrase }),
                title: base >= 35 ? any([L("RELATIONSHIPS_AND_LOVE_IS_IN_THE_AIR"), L("RELATIONSHIPS_AND_DATE_NIGHT"), FL_I18N.L("LIFE_AND_SWOON")]) : FL_I18N.L("WAR_AND_AWKWARD"),
                bars: joyBars(base, score, pr),
                text: L("LIFE_AND_YOU_AND_YOUR_3", { TITLE: title, FIRST: lover.first, PHRASE: phrase }),
              };
            },
          ],
          [
            L("22B_NIGHTLIFE_NOT_TONIGHT"),
            () => {
              lover.rel = clamp(lover.rel - rint(3, 8));
              return L("LIFE_AND_I_TOLD_MY_I_WASN", { TITLE: title, FIRST: lover.first });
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
    L("MILEV_RAIDERS_MOVIE_NIGHT"),
    "hang/movie.png",
    [8, 90],
    "wants to see {x} at the movies with you",
    "went to see {x}",
    L("LIFE_AND_LET_S_GO"),
    L("22B_NIGHTLIFE_NOT_TONIGHT"),
    [L("LIFE_AND_TWO_THUMBS_UP"), L("LIFE_AND_POPCORN_PARTY")],
    [
      "{He} spilled popcorn all over you.",
      L("LIFE_AND_YOU_BOTH_CRIED_AT_THE"),
      L("LIFE_AND_SOMEONE_BEHIND_YOU_KICKED_YOUR"),
    ],
    0,
    [
      L("LIFE_AND_THE_NEW_SUPERHERO_MOVIE"),
      L("LIFE_AND_A_HORROR_MOVIE"),
      L("LIFE_AND_A_ROMANTIC_COMEDY"),
      L("LIFE_AND_AN_ANIMATED_MOVIE"),
      L("LIFE_AND_A_SCI_FI_BLOCKBUSTER"),
    ],
  ],
  [
    L("LIFE_AND_MALL_TRIP"),
    "hang/mall.png",
    [10, 40],
    L("LIFE_AND_WANTS_TO_GO_SHOPPING_AT"),
    L("LIFE_AND_WENT_SHOPPING_AT_THE_MALL"),
    FL_I18N.L("LIFE_AND_SURE"),
    L("LIFE_AND_I_M_BROKE"),
    [L("LIFE_AND_SHOP_TILL_YOU_DROP"), L("LIFE_AND_RETAIL_THERAPY")],
    [L("LIFE_AND_YOU_TRIED_ON_RIDICULOUS_HATS"), "{He} talked you into buying sunglasses you will never wear."],
  ],
  [
    FL_I18N.L("JOBS_ARCADE"),
    "hang/arcade.png",
    [7, 30],
    L("LIFE_AND_WANTS_TO_GO_TO_THE"),
    L("LIFE_AND_PLAYED_GAMES_AT_THE_ARCADE"),
    L("LIFE_AND_LET_S_PLAY"),
    L("WAR_AND_MAYBE_NEXT_TIME"),
    [L("LIFE_AND_HIGH_SCORE"), L("SOCIAL_ACCOUNTS_GAME_ON")],
    [L("LIFE_AND_YOU_WON_ENOUGH_TICKETS_FOR"), "{He} beat you at air hockey five times in a row."],
  ],
  [
    FL_I18N.L("LIFE_AND_BOWLING"),
    "hang/bowling.png",
    [8, 85],
    L("LIFE_AND_WANTS_TO_GO_BOWLING_WITH"),
    L("RELATIONSHIPS_AND_WENT_BOWLING"),
    L("LIFE_AND_I_M_IN"),
    L("KID_EVENTS_NO_THANKS"),
    [FL_I18N.L("BUSINESSES_AND_STRIKE"), L("LIFE_AND_RIGHT_DOWN_THE_MIDDLE")],
    [L("LIFE_AND_YOU_BOWLED_A_47"), "{He} rolled three strikes in a row.", L("LIFE_AND_YOUR_BALL_ENDED_UP_IN")],
  ],
  [
    L("COWORKER_EVENTS_KARAOKE_NIGHT"),
    "emoji/1f3a4.png",
    [16, 70],
    L("LIFE_AND_WANTS_TO_GO_TO_A"),
    L("LIFE_AND_SANG_KARAOKE"),
    L("LIFE_AND_HAND_ME_THE_MIC"),
    L("LIFE_AND_I_CAN_T_SING"),
    [FL_I18N.L("LIFE_AND_ENCORE"), L("LIFE_AND_ROCK_STAR")],
    [L("LIFE_AND_YOU_BELTED_OUT_A_POWER"), "{He} sang a duet with a total stranger."],
  ],
  [
    L("KID_EVENTS_BEACH_DAY"),
    "hang/beach.png",
    [6, 80],
    L("LIFE_AND_WANTS_TO_SPEND_THE_DAY"),
    L("LIFE_AND_SPENT_THE_DAY_AT_THE"),
    L("LIFE_AND_SOUNDS_FUN"),
    L("LIFE_AND_TOO_MUCH_SUN"),
    [L("LIFE_AND_SUN_AND_SAND"), L("LIFE_AND_LIFE_IS_A_BEACH")],
    [L("LIFE_AND_YOU_BUILT_A_HUGE_SANDCASTLE"), L("LIFE_AND_YOU_GOT_A_TERRIBLE_SUNBURN"), L("LIFE_AND_A_SEAGULL_STOLE_YOUR_SANDWICH")],
  ],
  [
    L("KID_EVENTS_ROAD_TRIP"),
    "hang/roadtrip.png",
    [17, 60],
    "wants to go on a road trip to {x} with you",
    "went on a road trip to {x}",
    L("LIFE_AND_ROAD_TRIP_2"),
    L("LIFE_AND_I_CAN_T_GET_AWAY"),
    [L("LIFE_AND_ON_THE_ROAD_AGAIN"), L("LIFE_AND_MILES_OF_SMILES")],
    [L("LIFE_AND_THE_CAR_BROKE_DOWN_HALFWAY"), L("LIFE_AND_YOU_SANG_ALONG_TO_THE")],
    0,
    [L("LIFE_AND_THE_GRAND_CANYON"), L("LIFE_AND_LAS_VEGAS"), L("LIFE_AND_THE_COAST"), L("LIFE_AND_THE_MOUNTAINS"), L("LIFE_AND_A_NATIONAL_PARK")],
  ],
  [
    L("KID_EVENTS_CAMPING_TRIP"),
    "hang/camping.png",
    [8, 70],
    L("LIFE_AND_WANTS_TO_GO_CAMPING_WITH"),
    L("LIFE_AND_WENT_CAMPING"),
    L("LIFE_AND_I_LL_PACK_THE_TENT"),
    L("LIFE_AND_I_HATE_BUGS"),
    [L("LIFE_AND_HAPPY_CAMPER"), L("LIFE_AND_S_MORE_FUN")],
    [L("LIFE_AND_A_RACCOON_GOT_INTO_YOUR"), L("LIFE_AND_YOU_TOLD_GHOST_STORIES_AROUND")],
  ],
  [
    L("KID_EVENTS_THEME_PARK"),
    "emoji/1f3a2.png",
    [8, 60],
    "has passes to {x} and invites you along",
    "went to {x}",
    L("LIFE_AND_LET_S_RIDE"),
    L("LIFE_AND_RIDES_MAKE_ME_SICK"),
    [L("LIFE_AND_WHAT_A_RUSH"), L("LIFE_AND_AGAIN_AGAIN")],
    [L("LIFE_AND_YOU_THREW_UP_AFTER_THE"), L("LIFE_AND_YOU_WAITED_TWO_HOURS_FOR")],
    0,
    [L("LIFE_AND_A_THEME_PARK"), L("LIFE_AND_A_WATER_PARK"), L("LIFE_AND_THE_COUNTY_FAIR")],
  ],
  [
    L("FAMILY_EVENTS_GAME_NIGHT"),
    "emoji/1f3ae.png",
    [7, 50],
    "wants you to come over and play {x}",
    "played {x} together",
    L("LIFE_AND_I_LL_BE_RIGHT_OVER"),
    L("22B_NIGHTLIFE_I_M_BUSY"),
    [L("LIFE_AND_GAME_OVER"), L("LIFE_AND_PLAYER_TWO")],
    [L("LIFE_AND_YOU_STAYED_UP_WAY_TOO"), "{He} accused you of cheating."],
    0,
    [L("LIFE_AND_VIDEO_GAMES"), L("LIFE_AND_BOARD_GAMES"), L("LIFE_AND_CARD_GAMES"), L("LIFE_AND_A_NEW_VIDEO_GAME")],
  ],
  [
    FL_I18N.L("LIFE_AND_HIKE"),
    "hang/hiking.png",
    [12, 75],
    L("LIFE_AND_WANTS_TO_GO_ON_A"),
    L("LIFE_AND_WENT_ON_A_HIKE"),
    L("LIFE_AND_LET_S_GO"),
    L("LIFE_AND_I_D_RATHER_NOT"),
    [L("LIFE_AND_SUMMIT_REACHED"), L("LIFE_AND_BREATH_OF_FRESH_AIR")],
    [L("LIFE_AND_YOU_SAW_A_DEER_ON"), L("LIFE_AND_YOU_BOTH_GOT_LOST_FOR")],
    2,
  ],
  [
    L("LIFE_AND_BIG_GAME"),
    "hang/stadium.png",
    [10, 85],
    "has tickets to a {x} game and wants you to come",
    "went to a {x} game",
    L("LIFE_AND_GO_TEAM"),
    L("LIFE_AND_I_DON_T_LIKE_SPORTS"),
    [L("LIFE_AND_HOME_TEAM_WINS"), L("LIFE_AND_WHAT_A_GAME")],
    [L("LIFE_AND_YOU_CAUGHT_A_FOUL_BALL"), L("LIFE_AND_YOU_ENDED_UP_ON_THE")],
    0,
    ["baseball", "basketball", "football", "hockey", "soccer"],
  ],
  [
    L("LIFE_AND_COFFEE_CATCH_UP"),
    "hang/coffee.png",
    [16, 95],
    L("LIFE_AND_WANTS_TO_GRAB_COFFEE_AND"),
    L("LIFE_AND_GRABBED_COFFEE_AND_CAUGHT_UP"),
    L("LIFE_AND_SOUNDS_GOOD"),
    L("LIFE_AND_I_DON_T_HAVE_TIME"),
    [L("FAMILY_EVENTS_SPILL_THE_TEA"), L("LIFE_AND_GOOD_CHAT")],
    [L("LIFE_AND_YOU_TALKED_FOR_THREE_HOURS"), "{He} told you some juicy gossip."],
  ],
  [
    L("LIFE_AND_LASER_TAG"),
    "hang/lasertag.png",
    [7, 30],
    L("LIFE_AND_WANTS_TO_PLAY_LASER_TAG"),
    L("LIFE_AND_PLAYED_LASER_TAG"),
    L("LIFE_AND_PEW_PEW"),
    L("KID_EVENTS_NO_THANKS"),
    [L("LIFE_AND_TARGET_ACQUIRED"), L("LIFE_AND_DIRECT_HIT")],
    [L("LIFE_AND_YOU_CAME_IN_FIRST_PLACE"), L("LIFE_AND_A_TEN_YEAR_OLD_DESTROYED")],
  ],
  [
    L("FAMILY_EVENTS_FISHING_TRIP"),
    "hang/fishing.png",
    [6, 90],
    L("LIFE_AND_WANTS_TO_GO_FISHING_WITH"),
    L("RELATIONSHIPS_AND_WENT_FISHING"),
    L("LIFE_AND_GRAB_THE_POLES"),
    L("LIFE_AND_TOO_BORING"),
    [L("LIFE_AND_BIG_CATCH"), L("LIFE_AND_REEL_GOOD_TIME")],
    [L("LIFE_AND_YOU_CAUGHT_A_HUGE_BASS"), L("LIFE_AND_YOU_CAUGHT_NOTHING_BUT_AN")],
  ],
  [
    L("LIFE_AND_PIZZA_PARTY"),
    "hang/pizza.png",
    [6, 40],
    L("LIFE_AND_IS_THROWING_A_PIZZA_PARTY"),
    L("LIFE_AND_WENT_TO_A_PIZZA_PARTY"),
    L("LIFE_AND_I_M_THERE"),
    FL_I18N.L("MILEV_GREENBERETS_PASS"),
    [L("LIFE_AND_SLICE_OF_LIFE"), L("LIFE_AND_EXTRA_CHEESE")],
    [L("LIFE_AND_YOU_ATE_EIGHT_SLICES"), L("LIFE_AND_SOMEONE_ORDERED_PINEAPPLE_PIZZA_AND")],
  ],
  [
    L("KID_EVENTS_ZOO_TRIP"),
    "hang/zoo.png",
    [5, 80],
    L("LIFE_AND_WANTS_TO_GO_TO_THE_2"),
    L("LIFE_AND_WENT_TO_THE_ZOO"),
    FL_I18N.L("LIFE_AND_WILD"),
    L("LIFE_AND_NOT_TODAY"),
    [L("LIFE_AND_ANIMAL_KINGDOM"), L("LIFE_AND_WILD_TIME")],
    [L("LIFE_AND_A_MONKEY_THREW_SOMETHING_AT"), L("LIFE_AND_YOU_WATCHED_THE_PENGUINS_FOR")],
  ],
  [
    L("LIFE_AND_GOLF_OUTING"),
    "hang/golf.png",
    [25, 90],
    L("LIFE_AND_WANTS_TO_PLAY_A_ROUND"),
    L("LIFE_AND_PLAYED_A_ROUND_OF_GOLF"),
    FL_I18N.L("LIFE_AND_FORE"),
    L("LIFE_AND_NOT_MY_SPORT"),
    [L("LIFE_AND_HOLE_IN_ONE"), L("LIFE_AND_ON_THE_GREEN")],
    [L("LIFE_AND_YOU_LOST_SIX_BALLS_IN"), "{He} hit a hole in one!"],
  ],
  [
    L("LIFE_AND_SURF_LESSON"),
    "hang/surf.png",
    [14, 50],
    L("LIFE_AND_WANTS_TO_TAKE_A_SURFING"),
    L("LIFE_AND_TOOK_A_SURFING_LESSON"),
    FL_I18N.L("LIFE_AND_COWABUNGA"),
    L("LIFE_AND_I_CAN_BARELY_SWIM"),
    [L("LIFE_AND_HANG_TEN"), L("LIFE_AND_TOTALLY_TUBULAR")],
    [L("LIFE_AND_YOU_STOOD_UP_ON_YOUR"), L("LIFE_AND_YOU_SWALLOWED_HALF_THE_OCEAN")],
    2,
  ],
];
HANGOUTS.forEach(([title, img, [min, max], lead, extra, yes, no, scores, pool, stats = 0, tags]) =>
  EVENTS.push({
    min: min,
    max: max,
    kind: FL_I18N.L("KID_EVENTS_FRIEND"),
    src: "hangout",
    t: title,
    again: 3,
    ok: () => frLive(25).length > 0,
    make() {
      const pal = any(frLive(25));
      const pr = prOf(pal.g);
      const tagWord = tags ? any(tags) : "";
      const label = pal.best ? L("LIFE_AND_BEST_FRIEND") : "friend";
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
        desc: `${FL_I18N.L("LIFE_AND_YOUR_3", { LABEL: label, FIRST: pal.first, FILL: fill(lead) })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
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
                msg: L("LIFE_AND_MY_AND_I_3", { LABEL: label, FIRST: pal.first, FILL: fill(extra) }),
                title: any(value >= 35 ? scores : [FL_I18N.L("LIFE_AND_MEH"), L("LIFE_AND_COULD_HAVE_BEEN_BETTER"), L("LIFE_AND_NOT_MY_THING")]),
                bars: joyBars(value, step, pr),
                text: L("LIFE_AND_YOU_AND_YOUR_4", { LABEL: label, FIRST: pal.first, FILL: fill(extra), LINE: line }),
              };
            },
          ],
          [
            no,
            () => {
              frRel(pal, -rint(2, 5));
              return L("LIFE_AND_I_TURNED_DOWN_MY_S_2", { LABEL: label, FIRST: pal.first, TO_LOWER_CASE: title.toLowerCase() });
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
    L("LIFE_AND_RAG_DOLL"),
    "1f9f8",
    L("LIFE_AND_YOUR_MOTHER"),
    L("LIFE_AND_YOUR_MOTHER_STITCHED_YOU_A"),
    [
      [
        L("LIFE_AND_HUG_IT_TIGHT"),
        {
          Happiness: 8,
        },
        L("LIFE_AND_I_HUGGED_MY_NEW_RAG"),
      ],
      [
        L("LIFE_AND_CHEW_ON_ITS_BUTTON_EYE"),
        {
          Happiness: 3,
          Health: -3,
        },
        L("LIFE_AND_I_CHEWED_OFF_THE_DOLL"),
        0.5,
        {
          Happiness: 4,
        },
        L("LIFE_AND_I_GNAWED_ON_THE_DOLL"),
      ],
    ],
  ],
  [
    2,
    4,
    L("LIFE_AND_MUDDY_PUDDLE"),
    "1f438",
    L("LIFE_AND_THE_WEATHER"),
    L("LIFE_AND_A_SPRING_RAIN_LEFT_A"),
    [
      [
        L("LIFE_AND_STOMP_IN_IT"),
        {
          Happiness: 10,
          Looks: -3,
        },
        L("LIFE_AND_I_STOMPED_IN_THE_PUDDLE"),
        0.6,
        {
          Happiness: 4,
          Health: -4,
        },
        L("LIFE_AND_I_SPLASHED_IN_THE_PUDDLE"),
      ],
      [L("LIFE_AND_STAY_ON_THE_PORCH"), {}, L("LIFE_AND_I_WATCHED_THE_PUDDLE_FROM")],
    ],
  ],
  [
    2,
    5,
    L("LIFE_AND_THE_ROOSTER"),
    "1f414",
    L("LIFE_AND_THE_BARNYARD"),
    L("LIFE_AND_THE_BIG_RED_ROOSTER_IS"),
    [
      [
        L("LIFE_AND_CHASE_HIM"),
        {
          Happiness: 6,
        },
        L("LIFE_AND_I_CHASED_THE_ROOSTER_AROUND"),
        0.6,
        {
          Health: -4,
          Happiness: -5,
        },
        L("LIFE_AND_THE_ROOSTER_CHASED_ME_BACK"),
      ],
      [
        L("LIFE_AND_RUN_TO_MOTHER"),
        {
          Happiness: -2,
        },
        L("LIFE_AND_I_RAN_CRYING_TO_MOTHER"),
      ],
      [
        L("LIFE_AND_OFFER_HIM_CORN"),
        {
          Happiness: 4,
        },
        L("LIFE_AND_I_TOSSED_THE_ROOSTER_SOME"),
      ],
    ],
  ],
  [
    2,
    5,
    L("LIFE_AND_NEW_PUPPY"),
    "1f415",
    L("LIFE_AND_THE_BARN"),
    L("LIFE_AND_THE_FARM_DOG_HAD_PUPPIES"),
    [
      [
        L("LIFE_AND_NAME_THE_PUPPY"),
        {
          Happiness: 10,
        },
        L("LIFE_AND_I_NAMED_THE_PUPPY_AND"),
      ],
      [
        L("KID_EVENTS_PULL_ITS_TAIL"),
        {
          Happiness: -3,
          Health: -2,
        },
        L("LIFE_AND_I_PULLED_THE_PUPPY_S"),
      ],
    ],
  ],
  [
    3,
    5,
    L("LIFE_AND_LITTLE_COUSIN"),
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
        L("LIFE_AND_SNATCH_THEM_BACK"),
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
    FL_I18N.L("KID_EVENTS_THUNDERSTORM"),
    "1f47b",
    L("LIFE_AND_THE_WEATHER"),
    L("LIFE_AND_A_LOUD_THUNDERSTORM_IS_SHAKING"),
    [
      [
        L("LIFE_AND_HIDE_UNDER_THE_QUILT"),
        {
          Happiness: -2,
        },
        L("LIFE_AND_I_HID_UNDER_THE_QUILT"),
      ],
      [
        L("LIFE_AND_CLIMB_INTO_MOTHER_S_BED"),
        {
          Happiness: 4,
        },
        L("LIFE_AND_I_CRAWLED_INTO_MOTHER_S"),
      ],
      [
        L("KID_EVENTS_WATCH_THE_LIGHTNING"),
        {
          Happiness: 3,
          Smarts: 2,
        },
        L("LIFE_AND_I_WATCHED_THE_LIGHTNING_FLASH"),
      ],
    ],
  ],
  [
    4,
    6,
    L("LIFE_AND_LOOSE_TOOTH"),
    "1f9b7",
    L("LIFE_AND_YOUR_FATHER"),
    L("LIFE_AND_YOUR_FRONT_TOOTH_IS_WOBBLY"),
    [
      [
        L("LIFE_AND_LET_HIM_YANK_IT"),
        {
          Health: -2,
          Happiness: 3,
        },
        L("LIFE_AND_FATHER_YANKED_MY_TOOTH_OUT"),
      ],
      [
        L("LIFE_AND_WIGGLE_IT_YOURSELF"),
        {
          Happiness: 1,
        },
        L("LIFE_AND_I_WIGGLED_MY_TOOTH_LOOSE"),
      ],
    ],
  ],
  [
    4,
    7,
    L("LIFE_AND_BARN_KITTENS"),
    "1f408",
    L("LIFE_AND_THE_HAYLOFT"),
    L("LIFE_AND_YOU_FOUND_A_LITTER_OF"),
    [
      [
        L("FAMILY_EVENTS_PLAY_WITH_THEM"),
        {
          Happiness: 8,
        },
        L("LIFE_AND_I_SPENT_THE_AFTERNOON_PLAYING"),
      ],
      [
        L("LIFE_AND_BRING_ONE_INSIDE"),
        {
          Happiness: 5,
        },
        L("LIFE_AND_I_SNUCK_A_KITTEN_INTO"),
        0.4,
        {
          Happiness: -4,
        },
        L("LIFE_AND_I_SNUCK_A_KITTEN_INSIDE"),
      ],
    ],
  ],
  [
    5,
    7,
    L("LIFE_AND_FIRST_SCHOOL_DAY"),
    "1f3eb",
    L("LIFE_AND_THE_SCHOOLMISTRESS"),
    L("LIFE_AND_TODAY_IS_YOUR_FIRST_DAY"),
    [
      [
        L("LIFE_AND_SIT_UP_STRAIGHT"),
        {
          Smarts: 3,
          Respect: 2,
        },
        L("LIFE_AND_I_SAT_ON_THE_FRONT"),
      ],
      [
        L("LIFE_AND_CRY_FOR_MOTHER"),
        {
          Happiness: -5,
        },
        L("LIFE_AND_I_CRIED_FOR_MOTHER_ON"),
      ],
      [
        L("LIFE_AND_WAVE_AT_THE_BIG_KIDS"),
        {
          Happiness: 3,
        },
        L("LIFE_AND_I_WAVED_AT_THE_BIG"),
      ],
    ],
  ],
  [
    5,
    8,
    L("LIFE_AND_GATHERING_EGGS"),
    "1f95a",
    L("LIFE_AND_YOUR_MOTHER"),
    L("LIFE_AND_MOTHER_HANDED_YOU_A_BASKET"),
    [
      [
        L("LIFE_AND_GATHER_THEM_GENTLY"),
        {
          Respect: 2,
        },
        L("LIFE_AND_I_GATHERED_EVERY_EGG_WITHOUT"),
        0.7,
        {
          Happiness: -3,
        },
        L("LIFE_AND_I_TRIPPED_AND_BROKE_HALF"),
      ],
      [
        L("LIFE_AND_JUGGLE_A_FEW"),
        {
          Happiness: 4,
          Respect: -2,
        },
        L("LIFE_AND_I_TRIED_JUGGLING_EGGS_AND"),
      ],
    ],
  ],
  [
    5,
    9,
    L("LIFE_AND_HOOP_ROLLING"),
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
      [L("KID_EVENTS_JUST_WATCH"), {}, "I watched {n} roll {his} hoop by."],
    ],
  ],
  [
    6,
    9,
    L("LIFE_AND_MARBLES_MATCH"),
    "1f3b2",
    "peer",
    "{n} wants to play marbles for keeps in the schoolyard dirt.",
    [
      [
        L("LIFE_AND_PLAY_FOR_KEEPS"),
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
        L("LIFE_AND_PLAY_FOR_FUN"),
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
    L("LIFE_AND_SLATE_MISHAP"),
    "1f4dd",
    L("LIFE_AND_THE_SCHOOLMASTER"),
    L("LIFE_AND_YOU_DROPPED_YOUR_WRITING_SLATE"),
    [
      [
        L("LIFE_AND_TELL_THE_SCHOOLMASTER"),
        {
          Respect: 2,
          Happiness: -2,
        },
        L("LIFE_AND_I_OWNED_UP_TO_CRACKING"),
      ],
      [
        L("LIFE_AND_HIDE_IT_IN_YOUR_DESK"),
        {
          Happiness: -1,
        },
        L("LIFE_AND_I_HID_MY_CRACKED_SLATE"),
        0.5,
        {
          Respect: -3,
        },
        L("LIFE_AND_THE_SCHOOLMASTER_FOUND_MY_CRACKED"),
      ],
    ],
  ],
  [
    6,
    10,
    L("LIFE_AND_PENNY_CANDY"),
    "1f36c",
    L("LIFE_AND_THE_GENERAL_STORE"),
    L("LIFE_AND_YOU_HAVE_A_PENNY_BURNING"),
    [
      [
        L("LIFE_AND_BUY_HOREHOUND_DROPS"),
        {
          Happiness: 5,
          money: -1,
        },
        L("LIFE_AND_I_BOUGHT_HOREHOUND_DROPS_WITH"),
      ],
      [
        L("LIFE_AND_BUY_A_LICORICE_WHIP"),
        {
          Happiness: 6,
          money: -1,
        },
        L("LIFE_AND_I_BOUGHT_A_LICORICE_WHIP"),
      ],
      [
        L("LIFE_AND_SAVE_THE_PENNY"),
        {
          money: 1,
        },
        L("LIFE_AND_I_KEPT_MY_PENNY_IN"),
      ],
    ],
  ],
  [
    6,
    11,
    L("LIFE_AND_SPINNING_TOPS"),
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
        L("LIFE_AND_ASK_TO_BORROW_IT"),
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
    FL_I18N.L("LIFE_AND_MEASLES"),
    "1f912",
    L("LIFE_AND_THE_DOCTOR"),
    L("LIFE_AND_YOU_BROKE_OUT_IN_RED"),
    [
      [
        L("LIFE_AND_REST_IN_A_DARK_ROOM"),
        {
          Health: -5,
          Happiness: -4,
        },
        L("LIFE_AND_I_LAY_IN_A_DARK"),
      ],
      [
        L("LIFE_AND_TRY_THE_PEDDLER_S_TONIC"),
        {
          Health: -8,
          Happiness: -3,
        },
        L("LIFE_AND_I_DRANK_A_FOUL_TONIC"),
        0.3,
        {
          Health: -2,
        },
        L("LIFE_AND_I_DRANK_A_TONIC_AND"),
      ],
    ],
  ],
  [
    6,
    12,
    L("LIFE_AND_MCGUFFEY_READER"),
    "1f4da",
    L("LIFE_AND_THE_SCHOOLMISTRESS"),
    L("LIFE_AND_THE_SCHOOLMISTRESS_WANTS_YOU_TO"),
    [
      [
        L("LIFE_AND_READ_IT_PROUDLY"),
        {
          Smarts: 4,
          Respect: 2,
        },
        L("LIFE_AND_I_READ_MY_MCGUFFEY_LESSON"),
        0.6,
        {
          Happiness: -3,
        },
        L("LIFE_AND_I_STUMBLED_OVER_THE_BIG"),
      ],
      [
        L("LIFE_AND_MUMBLE_THROUGH_IT"),
        {
          Smarts: 1,
          Respect: -1,
        },
        L("LIFE_AND_I_MUMBLED_THROUGH_MY_READING"),
      ],
    ],
  ],
  [
    6,
    12,
    L("LIFE_AND_HAULING_WATER"),
    "1fa99",
    L("LIFE_AND_YOUR_FATHER"),
    L("LIFE_AND_FATHER_SAYS_YOU_MUST_HAUL"),
    [
      [
        L("LIFE_AND_HAUL_THEM"),
        {
          Health: 3,
          Respect: 2,
        },
        L("LIFE_AND_I_HAULED_WATER_FROM_THE"),
      ],
      [
        L("LIFE_AND_GRUMBLE_AND_SPILL"),
        {
          Happiness: -3,
          Respect: -2,
        },
        L("LIFE_AND_I_GRUMBLED_AND_SPILLED_HALF"),
      ],
    ],
  ],
  [
    6,
    12,
    L("LIFE_AND_SWIMMING_HOLE"),
    "1f3ca",
    "peer",
    "{n} is heading to the swimming hole at the creek and asks if you want to come.",
    [
      [
        L("LIFE_AND_JUMP_RIGHT_IN"),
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
        L("LIFE_AND_I_SWALLOWED_CREEK_WATER_AND"),
      ],
      [
        L("LIFE_AND_STAY_HOME_AND_DO_CHORES"),
        {
          Respect: 2,
        },
        L("LIFE_AND_I_STAYED_HOME_AND_FINISHED"),
      ],
    ],
  ],
  [
    6,
    12,
    L("LIFE_AND_KITE_FLYING"),
    "1fa81",
    L("LIFE_AND_THE_WEATHER"),
    L("LIFE_AND_A_GOOD_STIFF_WIND_IS"),
    [
      [
        L("LIFE_AND_FLY_IT_HIGH"),
        {
          Happiness: 7,
        },
        L("LIFE_AND_I_FLEW_MY_KITE_HIGH"),
        0.7,
        {
          Happiness: -4,
        },
        L("LIFE_AND_MY_KITE_SNAGGED_IN_AN"),
      ],
      [
        L("LIFE_AND_MAKE_A_LONGER_TAIL"),
        {
          Smarts: 2,
          Happiness: 4,
        },
        L("LIFE_AND_I_TIED_A_LONGER_RAG"),
      ],
    ],
  ],
  [
    7,
    10,
    L("LIFE_AND_DUNCE_CAP"),
    "1f3a9",
    L("LIFE_AND_THE_SCHOOLMASTER"),
    L("LIFE_AND_YOU_FORGOT_YOUR_TIMES_TABLES"),
    [
      [
        L("LIFE_AND_WEAR_IT_QUIETLY"),
        {
          Happiness: -5,
          Respect: -2,
        },
        L("LIFE_AND_I_SAT_IN_THE_CORNER"),
      ],
      [
        L("LIFE_AND_BEG_FOR_ANOTHER_TRY"),
        {
          Smarts: 2,
        },
        L("LIFE_AND_I_BEGGED_FOR_ANOTHER_TRY"),
        0.5,
        {
          Happiness: -6,
        },
        L("LIFE_AND_I_BEGGED_FOR_ANOTHER_TRY_2"),
      ],
    ],
  ],
  [
    7,
    11,
    L("LIFE_AND_JACKS_CONTEST"),
    "2b50",
    "peer",
    "{n} challenges you to a game of jacks on the schoolhouse steps.",
    [
      [
        L("LIFE_AND_PLAY_YOUR_BEST"),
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
        L("LIFE_AND_SAY_JACKS_ARE_SILLY"),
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
    L("LIFE_AND_SUNDAY_SCHOOL"),
    "26ea",
    L("LIFE_AND_THE_PREACHER"),
    L("LIFE_AND_THE_PREACHER_ASKS_YOU_TO"),
    [
      [
        L("LIFE_AND_RECITE_IT"),
        {
          Respect: 3,
          Smarts: 2,
        },
        L("LIFE_AND_I_RECITED_MY_VERSE_IN"),
        0.7,
        {
          Happiness: -3,
        },
        L("LIFE_AND_I_FORGOT_MY_VERSE_HALFWAY"),
      ],
      [
        L("LIFE_AND_PRETEND_TO_HAVE_A_COUGH"),
        {
          Respect: -2,
        },
        L("LIFE_AND_I_FAKED_A_COUGH_TO"),
      ],
    ],
  ],
  [
    7,
    12,
    L("LIFE_AND_CHURNING_BUTTER"),
    "1f9c8",
    L("LIFE_AND_YOUR_MOTHER"),
    L("LIFE_AND_MOTHER_SETS_THE_BUTTER_CHURN"),
    [
      [
        L("LIFE_AND_CHURN_STEADILY"),
        {
          Health: 2,
          Respect: 2,
        },
        L("LIFE_AND_I_CHURNED_UNTIL_THE_BUTTER"),
      ],
      [
        L("LIFE_AND_SNEAK_OFF_TO_PLAY"),
        {
          Happiness: 4,
          Respect: -3,
        },
        L("LIFE_AND_I_SNEAKED_OFF_FROM_THE"),
        0.4,
        {
          Happiness: -5,
        },
        L("LIFE_AND_MOTHER_CAUGHT_ME_SNEAKING_OFF"),
      ],
    ],
  ],
  [
    7,
    12,
    L("LIFE_AND_SICK_SISTER"),
    "1f630",
    L("LIFE_AND_YOUR_MOTHER"),
    L("LIFE_AND_YOUR_LITTLE_SISTER_HAS_SCARLET"),
    [
      [
        L("LIFE_AND_PRAY_FOR_HER"),
        {
          Happiness: -3,
          Respect: 2,
        },
        L("LIFE_AND_I_SAID_MY_PRAYERS_EVERY"),
      ],
      [
        L("LIFE_AND_LEAVE_HER_A_DRAWING"),
        {
          Happiness: -1,
        },
        L("LIFE_AND_I_LEFT_A_DRAWING_OUTSIDE"),
      ],
      [
        L("LIFE_AND_SNEAK_IN_TO_SEE_HER"),
        {
          Happiness: 2,
          Health: -6,
        },
        L("LIFE_AND_I_SNEAKED_IN_TO_SEE"),
        0.5,
        {
          Happiness: 3,
        },
        L("LIFE_AND_I_SNEAKED_IN_TO_SEE_2"),
      ],
    ],
  ],
  [
    7,
    12,
    L("LIFE_AND_SCHOOLYARD_BULLY"),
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
        L("LIFE_AND_TELL_THE_SCHOOLMISTRESS"),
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
    L("LIFE_AND_TRAVELING_PEDDLER"),
    "1f48a",
    L("LIFE_AND_TRAVELING_PEDDLER"),
    L("LIFE_AND_A_PEDDLER_WITH_A_PAINTED"),
    [
      [
        L("LIFE_AND_BUY_A_BOTTLE"),
        {
          money: -10,
          Health: -3,
        },
        L("LIFE_AND_I_BOUGHT_THE_PEDDLER_S"),
      ],
      [
        L("LIFE_AND_BUY_A_TIN_WHISTLE_INSTEAD"),
        {
          money: -5,
          Happiness: 5,
        },
        L("LIFE_AND_I_BOUGHT_A_TIN_WHISTLE"),
      ],
      [L("LIFE_AND_WALK_ON_BY"), {}, L("LIFE_AND_I_WALKED_PAST_THE_PEDDLER")],
    ],
  ],
  [
    7,
    13,
    L("LIFE_AND_SLEDDING_HILL"),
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
        L("LIFE_AND_WE_CRASHED_INTO_A_FENCE"),
      ],
      [
        L("LIFE_AND_BUILD_A_SNOW_FORT_INSTEAD"),
        {
          Happiness: 5,
        },
        L("LIFE_AND_I_BUILT_A_SNOW_FORT"),
      ],
    ],
  ],
  [
    7,
    13,
    L("FAMILY_EVENTS_FISHING_TRIP"),
    "1f3a3",
    L("LIFE_AND_YOUR_GRANDFATHER"),
    L("LIFE_AND_GRANDFATHER_IS_GOING_DOWN_TO"),
    [
      [
        L("FAMILY_EVENTS_GO_FISHING"),
        {
          Happiness: 6,
          Smarts: 1,
        },
        L("LIFE_AND_I_CAUGHT_A_FAT_CATFISH"),
        0.5,
        {
          Happiness: 3,
        },
        L("LIFE_AND_I_CAUGHT_NOTHING_BUT_ENJOYED"),
      ],
      [L("LIFE_AND_STAY_AND_PLAY"), {}, L("LIFE_AND_I_STAYED_HOME_INSTEAD_OF")],
    ],
  ],
  [
    8,
    11,
    L("SALON_SURGERY_HAUNTED_HOUSE"),
    "1f383",
    "peer",
    "{n} dares you to touch the door of the old abandoned house on the hill at dusk.",
    [
      [
        L("LIFE_AND_TAKE_THE_DARE"),
        {
          Happiness: 5,
          Respect: 3,
        },
        L("LIFE_AND_I_TOUCHED_THE_OLD_HOUSE"),
        0.7,
        {
          Happiness: -5,
        },
        L("LIFE_AND_SOMETHING_MOANED_INSIDE_AND_I"),
      ],
      [
        FL_I18N.L("MILEV_GENERAL_REFUSE"),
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
    L("SCHOOL_EVENTS_SPELLING_BEE"),
    "1f41d",
    L("LIFE_AND_THE_SCHOOLMASTER"),
    L("LIFE_AND_THE_SCHOOLHOUSE_SPELLING_BEE_IS"),
    [
      [
        L("LIFE_AND_SPELL_IT_SLOWLY"),
        {
          Smarts: 4,
          Happiness: 6,
          Respect: 3,
        },
        L("LIFE_AND_I_SPELLED_RHINOCEROS_AND_WON"),
        0.5,
        {
          Happiness: -3,
        },
        L("LIFE_AND_I_MISSED_ONE_LETTER_AND"),
      ],
      [
        L("LIFE_AND_GUESS_QUICKLY"),
        {
          Smarts: 1,
        },
        L("LIFE_AND_I_RATTLED_IT_OFF_AND"),
        0.3,
        {
          Happiness: -4,
        },
        L("LIFE_AND_I_GUESSED_WRONG_AND_SAT"),
      ],
    ],
  ],
  [
    8,
    12,
    L("LIFE_AND_CHOPPING_KINDLING"),
    "1fa93",
    L("LIFE_AND_YOUR_FATHER"),
    L("LIFE_AND_FATHER_HANDS_YOU_THE_HATCHET"),
    [
      [
        L("LIFE_AND_CHOP_WITH_CARE"),
        {
          Health: 2,
          Respect: 2,
        },
        L("LIFE_AND_I_CHOPPED_A_FINE_PILE"),
      ],
      [
        L("MILEV_SEALS_HURRY_THROUGH_IT"),
        {
          Respect: 1,
        },
        L("LIFE_AND_I_HURRIED_THROUGH_THE_WOODPILE"),
        0.6,
        {
          Health: -6,
        },
        L("LIFE_AND_I_HURRIED_AND_NICKED_MY"),
      ],
    ],
  ],
  [
    8,
    12,
    L("LIFE_AND_COUNTY_FAIR"),
    "1f3aa",
    L("LIFE_AND_THE_COUNTY_FAIR_2"),
    L("LIFE_AND_THE_COUNTY_FAIR_IS_IN"),
    [
      [
        L("LIFE_AND_SEE_THE_FIRE_SWALLOWER"),
        {
          Happiness: 7,
          money: -5,
        },
        L("LIFE_AND_I_PAID_FIVE_CENTS_TO"),
      ],
      [
        L("LIFE_AND_ENTER_THE_SACK_RACE"),
        {
          Happiness: 5,
          Health: 2,
        },
        L("LIFE_AND_I_WON_A_RIBBON_IN"),
        0.4,
        {
          Happiness: 2,
          Looks: -2,
        },
        L("LIFE_AND_I_TUMBLED_IN_THE_SACK"),
      ],
      [
        L("LIFE_AND_LOOK_AT_THE_LIVESTOCK"),
        {
          Smarts: 2,
        },
        L("LIFE_AND_I_STUDIED_THE_PRIZE_HOGS"),
      ],
    ],
  ],
  [
    8,
    12,
    L("LIFE_AND_FOURTH_OF_JULY"),
    "1f386",
    L("LIFE_AND_THE_TOWN_SQUARE"),
    L("LIFE_AND_THE_TOWN_IS_CELEBRATING_THE"),
    [
      [
        L("LIFE_AND_LIGHT_A_FIRECRACKER"),
        {
          Happiness: 7,
        },
        L("LIFE_AND_I_LIT_A_FIRECRACKER_AND"),
        0.75,
        {
          Health: -5,
        },
        L("LIFE_AND_A_FIRECRACKER_WENT_OFF_TOO"),
      ],
      [
        L("LIFE_AND_LISTEN_TO_THE_SPEECHES"),
        {
          Smarts: 2,
          Respect: 1,
        },
        L("LIFE_AND_I_LISTENED_TO_THE_LONG"),
      ],
      [
        L("LIFE_AND_EAT_AT_THE_PICNIC"),
        {
          Happiness: 5,
          Health: 1,
        },
        L("LIFE_AND_I_ATE_FRIED_CHICKEN_AND"),
      ],
    ],
  ],
  [
    8,
    13,
    L("LIFE_AND_MILKING_TIME"),
    "1f404",
    L("LIFE_AND_THE_BARN"),
    L("LIFE_AND_OLD_BESSIE_THE_COW_IS"),
    [
      [
        L("LIFE_AND_MILK_HER"),
        {
          Respect: 2,
        },
        L("LIFE_AND_I_MILKED_BESSIE_AND_FILLED"),
        0.7,
        {
          Happiness: -3,
        },
        L("LIFE_AND_BESSIE_KICKED_OVER_THE_PAIL"),
      ],
      [
        L("LIFE_AND_SQUIRT_MILK_AT_THE_CAT"),
        {
          Happiness: 5,
        },
        L("LIFE_AND_I_SQUIRTED_MILK_AT_THE"),
      ],
    ],
  ],
  [
    8,
    13,
    L("LIFE_AND_RAILROAD_ARRIVES"),
    "1f682",
    L("LIFE_AND_THE_TOWN"),
    L("LIFE_AND_THE_NEW_RAILROAD_LINE_HAS"),
    [
      [
        L("LIFE_AND_RUN_TO_SEE_IT"),
        {
          Happiness: 8,
          Smarts: 2,
        },
        L("LIFE_AND_I_RAN_TO_THE_DEPOT"),
      ],
      [
        L("LIFE_AND_PUT_A_PENNY_ON_THE"),
        {
          Happiness: 5,
          money: -1,
        },
        L("LIFE_AND_I_PUT_A_PENNY_ON"),
      ],
      [L("LIFE_AND_STAY_AWAY_FROM_THE_NOISE"), {}, L("LIFE_AND_I_STAYED_HOME_WHILE_THE")],
    ],
  ],
  [
    8,
    13,
    L("LIFE_AND_THE_SWITCH"),
    "1f4cf",
    L("LIFE_AND_THE_SCHOOLMASTER"),
    L("LIFE_AND_THE_SCHOOLMASTER_CAUGHT_YOU_DIPPING"),
    [
      [
        L("LIFE_AND_TAKE_YOUR_PUNISHMENT"),
        {
          Health: -3,
          Respect: 1,
        },
        L("LIFE_AND_I_TOOK_MY_LICKS_FROM"),
      ],
      [
        L("LIFE_AND_BLAME_THE_BOY_BEHIND_YOU"),
        {
          Respect: -3,
        },
        L("LIFE_AND_I_BLAMED_THE_BOY_BEHIND"),
        0.4,
        {
          Health: -4,
          Respect: -4,
        },
        L("LIFE_AND_NOBODY_BELIEVED_ME_AND_I"),
      ],
      [
        L("LIFE_AND_APOLOGIZE_TO_HER"),
        {
          Respect: 2,
          Health: -2,
        },
        L("LIFE_AND_I_APOLOGIZED_AND_STILL_GOT"),
      ],
    ],
  ],
  [
    9,
    13,
    L("LIFE_AND_HARVEST_TIME"),
    "1f33e",
    L("LIFE_AND_YOUR_FATHER"),
    L("LIFE_AND_IT_IS_HARVEST_TIME_AND"),
    [
      [
        L("LIFE_AND_WORK_THE_WHOLE_DAY"),
        {
          Health: 2,
          Respect: 3,
          Happiness: -2,
        },
        L("LIFE_AND_I_WORKED_THE_HARVEST_FROM"),
      ],
      [
        L("LIFE_AND_SNEAK_A_NAP_IN_THE"),
        {
          Happiness: 4,
          Respect: -3,
        },
        L("LIFE_AND_I_NAPPED_UNDER_A_HAYSTACK"),
      ],
    ],
  ],
  [
    9,
    13,
    L("LIFE_AND_HARD_WINTER"),
    "1f525",
    L("LIFE_AND_THE_WEATHER"),
    L("LIFE_AND_A_BRUTAL_WINTER_HAS_BURIED"),
    [
      [
        L("LIFE_AND_HELP_CHOP_MORE_WOOD"),
        {
          Health: 2,
          Respect: 3,
        },
        L("LIFE_AND_I_HELPED_CHOP_WOOD_THROUGH"),
      ],
      [
        L("LIFE_AND_HUDDLE_BY_THE_STOVE"),
        {
          Happiness: -3,
          Health: -2,
        },
        L("LIFE_AND_I_HUDDLED_BY_THE_STOVE"),
      ],
    ],
  ],
  [
    9,
    13,
    L("LIFE_AND_TELEGRAM_BOY"),
    "1f4dc",
    L("LIFE_AND_THE_TELEGRAPH_OFFICE"),
    L("LIFE_AND_THE_TELEGRAPH_CLERK_NEEDS_A"),
    [
      [
        L("LIFE_AND_RUN_IT"),
        {
          money: 2,
          Health: 1,
        },
        L("LIFE_AND_I_RAN_A_TELEGRAM_ACROSS"),
      ],
      [
        L("LIFE_AND_READ_IT_ON_THE_WAY"),
        {
          money: 2,
          Smarts: 1,
          Respect: -2,
        },
        L("LIFE_AND_I_PEEKED_AT_THE_TELEGRAM"),
      ],
    ],
  ],
  [
    9,
    14,
    FL_I18N.L("BUSINESSES_AND_STEAMBOAT"),
    "1f6a2",
    L("LIFE_AND_THE_RIVER_LANDING"),
    L("LIFE_AND_A_BIG_PADDLEWHEEL_STEAMBOAT_HAS"),
    [
      [
        L("LIFE_AND_SNEAK_ABOARD"),
        {
          Happiness: 7,
        },
        L("LIFE_AND_I_SNUCK_ABOARD_THE_STEAMBOAT"),
        0.5,
        {
          Respect: -3,
          Happiness: -3,
        },
        L("LIFE_AND_A_DECKHAND_CAUGHT_ME_AND"),
      ],
      [
        L("LIFE_AND_WAVE_FROM_THE_DOCK"),
        {
          Happiness: 4,
        },
        L("LIFE_AND_I_WAVED_AT_THE_STEAMBOAT"),
      ],
    ],
  ],
  [
    9,
    14,
    L("LIFE_AND_RECITATION_DAY"),
    "1f3ad",
    L("LIFE_AND_THE_SCHOOLMISTRESS"),
    L("LIFE_AND_PARENTS_ARE_COMING_TO_THE"),
    [
      [
        L("LIFE_AND_RECITE_WITH_FEELING"),
        {
          Respect: 4,
          Smarts: 2,
        },
        L("LIFE_AND_I_RECITED_MY_POEM_AND"),
        0.6,
        {
          Happiness: -4,
        },
        L("LIFE_AND_MY_VOICE_CRACKED_AND_I"),
      ],
      [
        L("LIFE_AND_RECITE_IT_FAST"),
        {
          Smarts: 1,
        },
        L("LIFE_AND_I_RATTLED_OFF_MY_POEM"),
      ],
    ],
  ],
  [
    9,
    14,
    L("LIFE_AND_ORCHARD_RAID"),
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
        L("LIFE_AND_FARMER_BROWN_CHASED_US_OFF"),
      ],
      [
        L("KID_EVENTS_SAY_NO_2"),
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
    L("LIFE_AND_NEWSBOY_WORK"),
    "1f4f0",
    L("LIFE_AND_THE_NEWSPAPER_OFFICE"),
    L("LIFE_AND_THE_NEWSPAPER_OFFICE_IS_HIRING"),
    [
      [
        L("LIFE_AND_SELL_PAPERS"),
        {
          money: 15,
          Health: -1,
        },
        L("LIFE_AND_I_HOLLERED_EXTRA_AND_SOLD"),
      ],
      [L("MILEV_RAIDERS_TURN_IT_DOWN"), {}, L("LIFE_AND_I_PASSED_ON_SELLING_NEWSPAPERS")],
    ],
  ],
  [
    10,
    15,
    L("LIFE_AND_BARN_DANCE"),
    "1f3bb",
    L("LIFE_AND_THE_NEIGHBORS"),
    L("LIFE_AND_THE_NEIGHBORS_ARE_THROWING_A"),
    [
      [
        L("LIFE_AND_DANCE_A_REEL"),
        {
          Happiness: 8,
          Looks: 1,
        },
        L("LIFE_AND_I_DANCED_A_REEL_AT"),
      ],
      [
        L("LIFE_AND_STAND_BY_THE_CIDER"),
        {
          Happiness: 3,
        },
        L("LIFE_AND_I_STOOD_BY_THE_CIDER"),
      ],
      [
        L("LIFE_AND_ASK_THE_FIDDLER_TO_TEACH"),
        {
          Smarts: 2,
          Happiness: 4,
        },
        L("LIFE_AND_THE_FIDDLER_SHOWED_ME_A"),
      ],
    ],
  ],
  [
    11,
    15,
    L("LIFE_AND_MILL_WORK"),
    "1f9f5",
    L("LIFE_AND_THE_MILL_FOREMAN"),
    L("LIFE_AND_THE_COTTON_MILL_FOREMAN_SAYS"),
    [
      [
        L("FAMILY_EVENTS_TAKE_THE_JOB"),
        {
          money: 100,
          Health: -5,
          Happiness: -3,
        },
        L("LIFE_AND_I_WORKED_LONG_HOURS_AT"),
      ],
      [
        L("LIFE_AND_STAY_IN_SCHOOL"),
        {
          Smarts: 3,
        },
        L("LIFE_AND_I_TURNED_DOWN_THE_MILL"),
      ],
    ],
  ],
  [
    12,
    15,
    L("LIFE_AND_LOVE_LETTER"),
    "1f48c",
    "peer",
    '{n} slipped a folded letter into your McGuffey Reader that says "Will you walk with me after church?"',
    [
      [
        L("LIFE_AND_WRITE_BACK_YES"),
        {
          Happiness: 8,
          friend: 1,
        },
        "I wrote {n} back and said yes.",
      ],
      [
        L("LIFE_AND_SHOW_IT_TO_YOUR_FRIENDS"),
        {
          Respect: -3,
          Happiness: 3,
        },
        "I showed {n}'s letter around and {he} was mortified.",
      ],
      [L("LIFE_AND_PRETEND_YOU_NEVER_SAW_IT"), {}, "I tucked {n}'s letter away and said nothing."],
    ],
  ],
  [
    12,
    16,
    L("LIFE_AND_APPRENTICESHIP_OFFER"),
    "1f528",
    L("LIFE_AND_THE_BLACKSMITH"),
    L("LIFE_AND_THE_VILLAGE_BLACKSMITH_SAYS_HE"),
    [
      [
        L("MILEV_GREENBERETS_TAKE_IT"),
        {
          Health: 3,
          Smarts: 2,
          Respect: 3,
        },
        L("LIFE_AND_I_BECAME_THE_BLACKSMITH_S"),
      ],
      [
        L("LIFE_AND_ASK_FOR_PAY"),
        {
          money: 25,
          Respect: 1,
        },
        L("LIFE_AND_I_ASKED_FOR_WAGES_AND"),
        0.5,
        {
          Respect: -2,
        },
        L("LIFE_AND_THE_BLACKSMITH_LAUGHED_AT_MY"),
      ],
      [FL_I18N.L("MILEV_GREENBERETS_DECLINE"), {}, L("LIFE_AND_I_TURNED_DOWN_THE_BLACKSMITH")],
    ],
  ],
  [
    12,
    16,
    L("LIFE_AND_SEWING_CIRCLE"),
    "1f457",
    L("LIFE_AND_YOUR_AUNT"),
    L("LIFE_AND_YOUR_AUNT_INVITES_YOU_TO"),
    [
      [
        L("LIFE_AND_JOIN_THE_CIRCLE"),
        {
          Smarts: 2,
          Respect: 2,
        },
        L("LIFE_AND_I_STITCHED_QUILT_SQUARES_WITH"),
      ],
      [
        L("LIFE_AND_LISTEN_FOR_GOSSIP"),
        {
          Happiness: 4,
        },
        L("LIFE_AND_I_HEARD_ALL_THE_TOWN"),
      ],
      [
        L("FAMILY_EVENTS_MAKE_AN_EXCUSE"),
        {
          Respect: -1,
        },
        L("LIFE_AND_I_MADE_AN_EXCUSE_TO"),
      ],
    ],
  ],
  [
    12,
    16,
    L("LIFE_AND_TOBACCO_DARE"),
    "1f480",
    "peer",
    "{n} has a plug of chewing tobacco and dares you to take a bite behind the woodshed.",
    [
      [
        L("LIFE_AND_TAKE_A_CHAW"),
        {
          Health: -4,
          Respect: 2,
        },
        L("LIFE_AND_I_CHEWED_TOBACCO_AND_TURNED"),
        0.4,
        {
          Respect: 4,
        },
        "I chewed tobacco without flinching and {n} was impressed.",
      ],
      [
        FL_I18N.L("MILEV_GENERAL_REFUSE"),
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
    L("LIFE_AND_CHURCH_SOCIAL"),
    "1f967",
    L("LIFE_AND_THE_CHURCH"),
    L("LIFE_AND_THE_CHURCH_IS_HOLDING_A"),
    [
      [
        L("LIFE_AND_BID_ON_A_PIE"),
        {
          money: -20,
          Happiness: 7,
        },
        L("LIFE_AND_I_WON_A_PIE_AT"),
      ],
      [
        L("LIFE_AND_BAKE_A_PIE_YOURSELF"),
        {
          Smarts: 1,
          Respect: 3,
        },
        L("LIFE_AND_I_BAKED_A_PIE_FOR"),
        0.6,
        {
          Happiness: -3,
        },
        L("LIFE_AND_MY_PIE_CAME_OUT_BURNT"),
      ],
      [
        L("LIFE_AND_JUST_ENJOY_THE_SINGING"),
        {
          Happiness: 3,
        },
        L("LIFE_AND_I_LISTENED_TO_THE_HYMN"),
      ],
    ],
  ],
  [
    13,
    17,
    FL_I18N.L("LIFE_AND_SWEETHEART"),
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
        L("LIFE_AND_BRING_YOUR_BROTHER_ALONG"),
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
    L("LIFE_AND_RUN_AWAY_WEST"),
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
        L("LIFE_AND_PACK_YOUR_BAG"),
        {
          Happiness: 5,
          Respect: -4,
        },
        "I packed a bag to run away with {n}.",
        0.3,
        {
          Happiness: -6,
        },
        L("LIFE_AND_FATHER_CAUGHT_ME_AT_THE"),
      ],
    ],
  ],
  [
    14,
    17,
    L("LIFE_AND_STORE_CLERK"),
    "1f3ea",
    L("LIFE_AND_THE_STOREKEEPER"),
    L("LIFE_AND_THE_GENERAL_STORE_OWNER_NEEDS"),
    [
      [
        L("LIFE_AND_WORK_THE_COUNTER"),
        {
          money: 50,
          Smarts: 2,
        },
        L("LIFE_AND_I_CLERKED_AT_THE_GENERAL"),
      ],
      [
        L("LIFE_AND_ASK_FOR_A_DISCOUNT_INSTEAD"),
        {
          Happiness: 3,
        },
        L("LIFE_AND_I_TRADED_MY_WORK_FOR"),
      ],
      [FL_I18N.L("MILEV_GREENBERETS_DECLINE"), {}, L("LIFE_AND_I_TURNED_DOWN_THE_STOREKEEPER")],
    ],
  ],
  [
    15,
    17,
    L("LIFE_AND_TEACHING_SCHOOL"),
    "1f514",
    L("LIFE_AND_THE_SCHOOL_BOARD"),
    L("LIFE_AND_THE_SCHOOL_BOARD_NEEDS_SOMEONE"),
    [
      [
        L("LIFE_AND_TAKE_THE_POST"),
        {
          Smarts: 4,
          Respect: 4,
          money: 300,
        },
        L("LIFE_AND_I_TAUGHT_THE_SUMMER_TERM"),
        0.7,
        {
          Happiness: -5,
          Respect: -2,
        },
        L("LIFE_AND_THE_BIG_BOYS_RAN_WILD"),
      ],
      [FL_I18N.L("MILEV_GREENBERETS_DECLINE"), {}, L("LIFE_AND_I_TURNED_DOWN_THE_TEACHING")],
    ],
  ],
  [
    18,
    30,
    L("LIFE_AND_BARN_RAISING"),
    "1f528",
    "peer",
    "{full} is swinging a hammer beside you at the neighbor's barn raising and keeps cracking jokes between beams.",
    [
      [
        L("LIFE_AND_SHARE_YOUR_LUNCH_PAIL"),
        {
          Happiness: 5,
          friend: 1,
        },
        "I shared my cornbread with {n} and we laughed until the foreman hollered.",
      ],
      [
        L("LIFE_AND_KEEP_TO_YOUR_WORK"),
        {
          Respect: 3,
        },
        L("LIFE_AND_I_KEPT_MY_HEAD_DOWN"),
      ],
    ],
  ],
  [
    18,
    35,
    L("LIFE_AND_CHURCH_SUPPER"),
    "26ea",
    "peer",
    "At the church social, {full} sits beside you on the bench and asks if you made the peach pie.",
    [
      [
        L("LIFE_AND_STRIKE_UP_A_TALK"),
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
      [L("LIFE_AND_NOD_POLITELY"), {}, L("LIFE_AND_I_NODDED_POLITELY_AND_WENT")],
    ],
  ],
  [
    20,
    45,
    L("LIFE_AND_SALOON_STRANGER"),
    "1f37a",
    "adult",
    "A traveling man named {full} buys you a whiskey at the saloon and asks where a fellow can find honest work.",
    [
      [
        L("LIFE_AND_POINT_THE_WAY"),
        {
          Happiness: 4,
          friend: 1,
          Respect: 2,
        },
        "I told {n} about the mill hiring hands and we drank to {his} luck.",
      ],
      [
        L("LIFE_AND_DRINK_AND_LEAVE"),
        {
          Health: -2,
        },
        L("LIFE_AND_I_DRANK_THE_WHISKEY_AND"),
      ],
      [
        L("LIFE_AND_REFUSE_THE_DRINK"),
        {
          Respect: 1,
        },
        L("LIFE_AND_I_REFUSED_THE_WHISKEY_AND"),
      ],
    ],
  ],
  [
    25,
    60,
    L("LIFE_AND_QUILTING_BEE"),
    "1f9f5",
    "peer",
    "{full} pulls up a chair at the quilting bee and admires your stitching.",
    [
      [
        L("LIFE_AND_SWAP_PATTERNS"),
        {
          Happiness: 5,
          Smarts: 2,
          friend: 1,
        },
        "I swapped quilt patterns with {n} and promised to visit {him} come spring.",
      ],
      [
        L("LIFE_AND_GOSSIP_INSTEAD"),
        {
          Happiness: 3,
          Respect: -2,
        },
        L("LIFE_AND_I_SPENT_THE_BEE_GOSSIPING"),
      ],
    ],
  ],
  [
    18,
    40,
    L("LIFE_AND_STAGECOACH_SEAT"),
    "1f40e",
    "peer",
    "{full} shares a cramped stagecoach seat with you on the long road east.",
    [
      [
        L("LIFE_AND_PASS_THE_MILES_TALKING"),
        {
          Happiness: 6,
          friend: 1,
        },
        "I talked with {n} for three hundred bumpy miles and made a true friend.",
      ],
      [
        L("LIFE_AND_PRETEND_TO_SLEEP"),
        {
          Health: 2,
        },
        L("LIFE_AND_I_PRETENDED_TO_SLEEP_THE"),
      ],
    ],
  ],
  [
    40,
    80,
    L("LIFE_AND_OLD_VETERAN"),
    "1f396-fe0f",
    "elder",
    "{full}, an old soldier with a wooden leg, sits on the porch of the general store telling war stories.",
    [
      [
        L("LIFE_AND_LISTEN_A_WHILE"),
        {
          Smarts: 4,
          friend: 1,
        },
        "I listened to {n} tell of old battles and came back the next day for more.",
      ],
      [
        L("LIFE_AND_BUY_HIM_TOBACCO"),
        {
          money: -25,
          Happiness: 4,
          friend: 1,
          Respect: 3,
        },
        "I bought {n} a plug of tobacco and earned a friend for life.",
      ],
      [L("LIFE_AND_WALK_ON_BY"), {}, L("LIFE_AND_I_TIPPED_MY_HAT_AND")],
    ],
  ],
  [
    30,
    70,
    L("LIFE_AND_HORSE_TRADER"),
    "1f40e",
    "adult",
    "{full}, a horse trader with a silver tooth, offers to sell you a fine mare cheap.",
    [
      [
        L("LIFE_AND_BUY_THE_MARE"),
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
        L("LIFE_AND_HAGGLE_ALL_DAY"),
        {
          Smarts: 2,
          friend: 1,
        },
        "I haggled with {n} until dark, bought nothing, and we parted friends.",
      ],
      [L("LIFE_AND_SEND_HIM_OFF"), {}, L("LIFE_AND_I_SENT_THE_HORSE_TRADER")],
    ],
  ],
  [
    18,
    50,
    L("LIFE_AND_BOARDING_HOUSE"),
    "1f3e8",
    "peer",
    "A new boarder, {full}, moves into the room across the hall and knocks to borrow a candle.",
    [
      [
        L("LIFE_AND_LEND_THE_CANDLE"),
        {
          Happiness: 4,
          friend: 1,
        },
        "I lent {n} a candle and we talked by its light until midnight.",
      ],
      [L("LIFE_AND_KEEP_THE_DOOR_SHUT"), {}, L("LIFE_AND_I_PRETENDED_NOT_TO_HEAR")],
    ],
  ],
  [
    50,
    95,
    L("LIFE_AND_ROCKING_CHAIRS"),
    "1fa91",
    "elder",
    "{full} rocks in the chair beside yours on the porch of the general store.",
    [
      [
        L("LIFE_AND_TALK_ABOUT_OLD_TIMES"),
        {
          Happiness: 6,
          friend: 1,
        },
        "I rocked with {n} all afternoon talking about the old days.",
      ],
      [
        L("LIFE_AND_DOZE_OFF"),
        {
          Health: 2,
        },
        L("LIFE_AND_I_DOZED_OFF_IN_MY"),
      ],
    ],
  ],
  [
    20,
    55,
    L("LIFE_AND_RAILROAD_CREW"),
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
      [L("LIFE_AND_GRUNT_YOUR_THANKS"), {}, L("LIFE_AND_I_GRUNTED_MY_THANKS_AND")],
    ],
  ],
  [
    25,
    70,
    L("LIFE_AND_REVIVAL_TENT"),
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
        L("LIFE_AND_SLIP_OUT_THE_BACK"),
        {
          Respect: -2,
        },
        L("LIFE_AND_I_SLIPPED_OUT_OF_THE"),
      ],
    ],
  ],
  [
    30,
    75,
    L("LIFE_AND_FISHING_HOLE"),
    "1f3a3",
    "peer",
    "{full} is already sitting at your favorite fishing hole when you arrive.",
    [
      [
        L("LIFE_AND_SHARE_THE_BANK"),
        {
          Happiness: 5,
          friend: 1,
        },
        "I fished beside {n} all morning and we split a fine string of catfish.",
      ],
      [L("FIGHT_EVENTS_FIND_ANOTHER_SPOT"), {}, L("LIFE_AND_I_GRUMBLED_AND_FOUND_ANOTHER")],
    ],
  ],
  [
    18,
    28,
    L("LIFE_AND_COURTING_CALL"),
    "1f490",
    L("LIFE_AND_LOCAL_SUITOR"),
    L("LIFE_AND_A_NERVOUS_YOUNG_SUITOR_ARRIVES"),
    [
      [
        L("LIFE_AND_ALLOW_THE_VISIT"),
        {
          Happiness: 8,
        },
        L("LIFE_AND_I_ALLOWED_THE_SUITOR_TO"),
      ],
      [
        L("LIFE_AND_SEND_THEM_OFF"),
        {
          Respect: 2,
        },
        L("LIFE_AND_I_SENT_THE_SUITOR_AWAY"),
      ],
    ],
  ],
  [
    18,
    30,
    L("LIFE_AND_HARVEST_DANCE"),
    "1f3bb",
    L("LIFE_AND_THE_FIDDLER"),
    L("LIFE_AND_THE_FIDDLER_STRIKES_UP_A"),
    [
      [
        L("LIFE_AND_DANCE_THE_REEL"),
        {
          Happiness: 8,
          Health: 2,
        },
        L("LIFE_AND_I_DANCED_THE_VIRGINIA_REEL"),
      ],
      [
        L("LIFE_AND_STAND_BY_THE_WALL"),
        {
          Happiness: -2,
        },
        L("LIFE_AND_I_STOOD_BY_THE_WALL"),
      ],
    ],
  ],
  [
    20,
    35,
    L("LIFE_AND_WEDDING_BANNS"),
    "1f492",
    L("LIFE_AND_THE_PARSON"),
    L("LIFE_AND_THE_PARSON_READS_THE_WEDDING"),
    [
      [
        L("LIFE_AND_OBJECT_LOUDLY"),
        {
          Respect: -6,
          Happiness: -3,
        },
        L("LIFE_AND_I_STOOD_UP_AND_OBJECTED"),
      ],
      [
        L("LIFE_AND_HOLD_YOUR_TONGUE"),
        {
          Happiness: -5,
        },
        L("LIFE_AND_I_HELD_MY_TONGUE_AND"),
      ],
    ],
  ],
  [
    18,
    40,
    L("LIFE_AND_FACTORY_SHIFT"),
    "1f3ed",
    L("LIFE_AND_THE_FOREMAN"),
    L("LIFE_AND_THE_MILL_FOREMAN_DEMANDS_YOU"),
    [
      [
        L("LIFE_AND_WORK_THE_SHIFT"),
        {
          money: 150,
          Health: -6,
        },
        L("LIFE_AND_I_WORKED_THE_LONG_SHIFT"),
      ],
      [
        FL_I18N.L("MILEV_GENERAL_REFUSE"),
        {
          Respect: 3,
        },
        L("LIFE_AND_I_REFUSED_THE_EXTRA_SHIFT"),
        0.5,
        {
          money: -200,
          Respect: 3,
        },
        L("LIFE_AND_I_REFUSED_THE_EXTRA_SHIFT_2"),
      ],
    ],
  ],
  [
    20,
    50,
    L("LIFE_AND_MILL_STRIKE"),
    "270a",
    L("LIFE_AND_UNION_MEN"),
    L("LIFE_AND_THE_MILL_HANDS_ARE_WALKING"),
    [
      [
        L("LIFE_AND_JOIN_THE_STRIKE"),
        {
          Respect: 5,
          money: -400,
        },
        L("LIFE_AND_I_WALKED_OUT_WITH_THE"),
        0.6,
        {
          Respect: 3,
          money: -1200,
        },
        L("LIFE_AND_I_JOINED_THE_STRIKE_AND"),
      ],
      [
        L("LIFE_AND_CROSS_THE_LINE"),
        {
          money: 300,
          Respect: -8,
        },
        L("LIFE_AND_I_CROSSED_THE_PICKET_LINE"),
      ],
    ],
  ],
  [
    18,
    45,
    L("LIFE_AND_GOLD_FEVER"),
    "26cf-fe0f",
    L("LIFE_AND_GOLD_SEEKER"),
    L("LIFE_AND_WORD_COMES_OF_GOLD_IN"),
    [
      [
        L("LIFE_AND_JOIN_THE_RUSH"),
        {
          money: 5000,
          Happiness: 10,
        },
        L("LIFE_AND_I_STRUCK_A_FINE_VEIN"),
        0.2,
        {
          money: -2000,
          Health: -10,
        },
        L("LIFE_AND_I_WENT_WEST_FOR_GOLD"),
      ],
      [L("KID_EVENTS_STAY_HOME"), {}, L("LIFE_AND_I_STAYED_HOME_AND_MINDED")],
    ],
  ],
  [
    20,
    50,
    L("LIFE_AND_WAGON_WEST"),
    "1f6de",
    L("LIFE_AND_WAGON_MASTER"),
    L("LIFE_AND_A_WAGON_MASTER_IS_GATHERING"),
    [
      [
        L("LIFE_AND_SIGN_ON"),
        {
          Happiness: 8,
          Health: -5,
        },
        L("LIFE_AND_I_SIGNED_ON_FOR_THE"),
      ],
      [FL_I18N.L("MILEV_GREENBERETS_DECLINE"), {}, L("LIFE_AND_I_DECLINED_AND_STAYED_IN")],
    ],
  ],
  [
    25,
    60,
    L("LIFE_AND_SNAKE_OIL"),
    "1f9ea",
    L("LIFE_AND_MEDICINE_SHOW"),
    L("LIFE_AND_A_MEDICINE_SHOW_MAN_SWEARS"),
    [
      [
        L("LIFE_AND_BUY_A_BOTTLE"),
        {
          money: -100,
          Health: -3,
        },
        L("LIFE_AND_I_BOUGHT_A_BOTTLE_OF"),
        0.3,
        {
          money: -100,
          Happiness: 5,
        },
        L("LIFE_AND_I_BOUGHT_THE_ELIXIR_AND"),
      ],
      [
        L("LIFE_AND_HECKLE_HIM"),
        {
          Respect: 3,
          Happiness: 3,
        },
        L("LIFE_AND_I_HECKLED_THE_SNAKE_OIL"),
      ],
    ],
  ],
  [
    18,
    70,
    L("LIFE_AND_CIRCUS_COMES"),
    "1f3aa",
    L("MINING_AND_TRAVELING_CIRCUS"),
    L("LIFE_AND_A_TRAVELING_CIRCUS_HAS_PITCHED"),
    [
      [
        L("LIFE_AND_BUY_A_TICKET"),
        {
          money: -50,
          Happiness: 8,
        },
        L("LIFE_AND_I_SAW_THE_ELEPHANT_AND"),
      ],
      [
        L("LIFE_AND_PEEK_UNDER_THE_TENT"),
        {
          Happiness: 4,
          Respect: -2,
        },
        L("LIFE_AND_I_PEEKED_UNDER_THE_TENT"),
      ],
    ],
  ],
  [
    20,
    80,
    L("LIFE_AND_CHOLERA_OUTBREAK"),
    "1f912",
    L("LIFE_AND_TOWN_DOCTOR"),
    L("LIFE_AND_CHOLERA_HAS_BROKEN_OUT_IN"),
    [
      [
        L("LIFE_AND_BOIL_EVERY_DROP"),
        {
          Health: 3,
          Smarts: 2,
        },
        L("LIFE_AND_I_BOILED_EVERY_DROP_OF"),
      ],
      [
        L("LIFE_AND_DRINK_FROM_THE_WELL"),
        {
          Health: -12,
        },
        L("LIFE_AND_I_DRANK_FROM_THE_TOWN"),
        0.5,
        {},
        L("LIFE_AND_I_DRANK_FROM_THE_WELL"),
      ],
    ],
  ],
  [
    30,
    90,
    FL_I18N.L("LIFE_AND_LEECHES"),
    "1f48a",
    L("LIFE_AND_TOWN_DOCTOR"),
    L("LIFE_AND_THE_DOCTOR_SAYS_YOUR_FEVER"),
    [
      [
        L("LIFE_AND_ALLOW_THE_LEECHES"),
        {
          Health: -4,
          money: -100,
        },
        L("LIFE_AND_I_LET_THE_DOCTOR_APPLY"),
      ],
      [
        L("LIFE_AND_REFUSE_AND_REST"),
        {
          Health: 3,
        },
        L("LIFE_AND_I_REFUSED_THE_LEECHES_AND"),
      ],
    ],
  ],
  [
    25,
    70,
    L("LIFE_AND_YELLOW_FEVER"),
    "1f912",
    L("LIFE_AND_THE_WEATHER"),
    L("LIFE_AND_A_HOT_WET_SUMMER_BRINGS"),
    [
      [
        L("LIFE_AND_FLEE_TO_THE_HILLS"),
        {
          money: -500,
          Health: 4,
        },
        L("LIFE_AND_I_FLED_TO_THE_HILLS"),
      ],
      [
        L("LIFE_AND_STAY_AND_NURSE_THE_SICK"),
        {
          Respect: 8,
          Health: -8,
        },
        L("LIFE_AND_I_STAYED_AND_NURSED_THE"),
      ],
    ],
  ],
  [
    20,
    75,
    L("LIFE_AND_A_TELEGRAM"),
    "2709-fe0f",
    L("AVATAR_AND_TELEGRAPH_OFFICE"),
    L("LIFE_AND_A_BOY_RUNS_UP_FROM"),
    [
      [
        L("LIFE_AND_OPEN_IT_AT_ONCE"),
        {
          Happiness: 6,
        },
        L("LIFE_AND_I_OPENED_THE_TELEGRAM_AND"),
        0.6,
        {
          Happiness: -8,
        },
        L("LIFE_AND_I_OPENED_THE_TELEGRAM_AND_2"),
      ],
      [
        L("LIFE_AND_TIP_THE_BOY"),
        {
          money: -10,
          Respect: 2,
        },
        L("LIFE_AND_I_TIPPED_THE_TELEGRAPH_BOY"),
      ],
    ],
  ],
  [
    18,
    90,
    L("LIFE_AND_LETTER_BY_POST"),
    "1f48c",
    L("LIFE_AND_THE_POSTMASTER"),
    L("LIFE_AND_THE_POSTMASTER_HANDS_YOU_A"),
    [
      [
        L("LIFE_AND_PAY_THE_POSTAGE"),
        {
          money: -25,
          Happiness: 5,
        },
        L("LIFE_AND_I_PAID_THE_POSTAGE_AND"),
      ],
      [
        L("LIFE_AND_REFUSE_IT"),
        {
          Happiness: -3,
        },
        L("LIFE_AND_I_REFUSED_TO_PAY_THE_3"),
      ],
    ],
  ],
  [
    25,
    65,
    L("LIFE_AND_STAGECOACH_ROBBERY"),
    "1f52b",
    L("LIFE_AND_ROAD_AGENTS"),
    L("LIFE_AND_MASKED_ROAD_AGENTS_STOP_YOUR"),
    [
      [
        L("LIFE_AND_HAND_OVER_YOUR_PURSE"),
        {
          money: -1500,
          Health: 0,
        },
        L("LIFE_AND_I_HANDED_OVER_MY_PURSE"),
      ],
      [
        L("LIFE_AND_HIDE_YOUR_MONEY_IN_YOUR"),
        {
          money: -200,
          Smarts: 3,
        },
        L("LIFE_AND_I_HID_MY_MONEY_IN"),
        0.6,
        {
          money: -2000,
          Health: -8,
        },
        L("LIFE_AND_THE_ROBBERS_FOUND_MY_BOOT"),
      ],
    ],
  ],
  [
    30,
    70,
    L("BANKING_AND_BANK_PANIC"),
    "1f3e6",
    L("LIFE_AND_THE_BANK"),
    L("LIFE_AND_RUMORS_OF_A_PANIC_SEND"),
    [
      [
        L("LIFE_AND_JOIN_THE_RUN"),
        {
          money: 500,
        },
        L("LIFE_AND_I_PUSHED_THROUGH_THE_CROWD"),
        0.5,
        {
          money: -3000,
          Happiness: -10,
        },
        L("LIFE_AND_I_REACHED_THE_WINDOW_JUST"),
      ],
      [
        L("BANKING_AND_TRUST_THE_BANK"),
        {
          money: -2000,
          Happiness: -6,
        },
        L("LIFE_AND_I_TRUSTED_THE_BANK_AND"),
        0.5,
        {
          Respect: 3,
        },
        L("LIFE_AND_I_TRUSTED_THE_BANK_AND_2"),
      ],
    ],
  ],
  [
    25,
    65,
    L("LIFE_AND_LAND_DEED"),
    "1f4dc",
    L("LIFE_AND_LAND_OFFICE"),
    L("LIFE_AND_THE_LAND_OFFICE_HAS_A"),
    [
      [
        L("LIFE_AND_BUY_THE_LAND"),
        {
          money: -4000,
          Happiness: 8,
          Respect: 4,
        },
        L("LIFE_AND_I_BOUGHT_A_QUARTER_SECTION"),
      ],
      [L("LIFE_AND_KEEP_YOUR_MONEY"), {}, L("LIFE_AND_I_KEPT_MY_MONEY_IN")],
    ],
  ],
  [
    18,
    60,
    L("LIFE_AND_FARO_TABLE"),
    "2660-fe0f",
    L("LIFE_AND_RIVERBOAT_GAMBLER"),
    L("LIFE_AND_A_GAMBLER_ON_THE_RIVERBOAT"),
    [
      [
        L("LIFE_AND_PLAY_A_FEW_HANDS"),
        {
          money: 800,
          Happiness: 6,
        },
        L("LIFE_AND_I_WON_BIG_AT_FARO"),
        0.35,
        {
          money: -800,
          Happiness: -6,
        },
        L("LIFE_AND_I_LOST_A_MONTH_S"),
      ],
      [
        FL_I18N.L("MILEV_GREENBERETS_DECLINE"),
        {
          Respect: 2,
        },
        L("LIFE_AND_I_DECLINED_THE_GAMBLER_S"),
      ],
    ],
  ],
  [
    30,
    70,
    L("LIFE_AND_STUMP_SPEECH"),
    "1f5e3-fe0f",
    L("LIFE_AND_THE_CANDIDATE"),
    L("LIFE_AND_A_CANDIDATE_FOR_CONGRESS_CLIMBS"),
    [
      [
        L("LIFE_AND_CHEER_HIM_ON"),
        {
          Happiness: 3,
        },
        L("LIFE_AND_I_CHEERED_THE_CANDIDATE_AND"),
      ],
      [
        L("LIFE_AND_HECKLE_HIM"),
        {
          Respect: 4,
        },
        L("LIFE_AND_I_HECKLED_THE_CANDIDATE_ABOUT"),
        0.6,
        {
          Health: -5,
        },
        L("LIFE_AND_I_HECKLED_THE_CANDIDATE_AND"),
      ],
    ],
  ],
  [
    21,
    90,
    L("LIFE_AND_ELECTION_DAY"),
    "1f5f3-fe0f",
    L("LIFE_AND_ELECTION_JUDGES"),
    L("LIFE_AND_IT_IS_ELECTION_DAY_AND"),
    [
      [
        L("LIFE_AND_CAST_YOUR_VOTE"),
        {
          Respect: 3,
        },
        L("LIFE_AND_I_PUSHED_THROUGH_THE_CROWD_2"),
      ],
      [L("KID_EVENTS_STAY_HOME"), {}, L("LIFE_AND_I_STAYED_HOME_AND_LET")],
    ],
  ],
  [
    25,
    85,
    L("LIFE_AND_TOWN_GOSSIP"),
    "1f5e3-fe0f",
    L("LIFE_AND_THE_TOWN_GOSSIP"),
    L("LIFE_AND_THE_TOWN_GOSSIP_HAS_BEEN"),
    [
      [
        L("LIFE_AND_CONFRONT_HER"),
        {
          Respect: 4,
        },
        L("LIFE_AND_I_CONFRONTED_THE_GOSSIP_IN"),
        0.5,
        {
          Respect: -4,
        },
        L("LIFE_AND_I_CONFRONTED_THE_GOSSIP_AND"),
      ],
      [
        L("MILEV_GENERAL_IGNORE_IT"),
        {
          Happiness: -3,
        },
        L("LIFE_AND_I_IGNORED_THE_GOSSIP_AND"),
      ],
    ],
  ],
  [
    18,
    70,
    L("LIFE_AND_RENT_DAY"),
    "1f3e0",
    L("LIFE_AND_YOUR_LANDLORD"),
    L("LIFE_AND_YOUR_LANDLORD_KNOCKS_TO_SAY"),
    [
      [
        L("SCHOOL_EVENTS_PAY_UP"),
        {
          money: -100,
        },
        L("LIFE_AND_I_PAID_THE_HIGHER_RENT"),
      ],
      [
        FL_I18N.L("PARENT_EVENTS_ARGUE"),
        {
          Respect: 2,
        },
        L("LIFE_AND_I_ARGUED_WITH_THE_LANDLORD"),
        0.4,
        {
          money: -300,
          Happiness: -5,
        },
        L("LIFE_AND_I_ARGUED_WITH_THE_LANDLORD_2"),
      ],
    ],
  ],
  [
    18,
    80,
    FL_I18N.L("CRIME_AND_PICKPOCKET"),
    "1f45b",
    L("LIFE_AND_THE_MARKET"),
    L("LIFE_AND_IN_THE_CROWDED_MARKET_SQUARE"),
    [
      [
        L("LIFE_AND_GRAB_THE_THIEF"),
        {
          Respect: 5,
        },
        L("LIFE_AND_I_CAUGHT_THE_PICKPOCKET_BY"),
        0.5,
        {
          money: -300,
        },
        L("LIFE_AND_I_GRABBED_FOR_THE_THIEF"),
      ],
      [
        L("LIFE_AND_CHECK_YOUR_PURSE"),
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
    L("LIFE_AND_DUEL_CHALLENGE"),
    "2694-fe0f",
    L("LIFE_AND_AN_OFFENDED_GENTLEMAN"),
    L("LIFE_AND_AN_OFFENDED_GENTLEMAN_SLAPS_YOUR"),
    [
      [
        L("LIFE_AND_ACCEPT_THE_DUEL"),
        {
          Respect: 8,
        },
        L("LIFE_AND_I_FIRED_INTO_THE_AIR"),
        0.6,
        {
          Health: -15,
          Respect: 5,
        },
        L("LIFE_AND_I_MET_HIM_AT_DAWN"),
      ],
      [
        FL_I18N.L("FIGHT_EVENTS_APOLOGIZE"),
        {
          Respect: -6,
        },
        L("LIFE_AND_I_APOLOGIZED_AND_WAS_CALLED"),
      ],
    ],
  ],
  [
    18,
    90,
    L("LIFE_AND_TOWN_FIRE"),
    "1f525",
    L("LIFE_AND_FIRE_BRIGADE"),
    "The fire bell rings; a blaze has broken out on Main Street.",
    [
      [
        L("LIFE_AND_JOIN_THE_BUCKET_LINE"),
        {
          Respect: 6,
          Health: -3,
        },
        L("LIFE_AND_I_PASSED_BUCKETS_IN_THE"),
      ],
      [
        L("LIFE_AND_SAVE_YOUR_OWN_GOODS"),
        {
          Respect: -3,
        },
        L("LIFE_AND_I_RAN_HOME_TO_DRAG"),
      ],
    ],
  ],
  [
    20,
    90,
    L("LIFE_AND_SPRING_FLOOD"),
    "1f30a",
    L("LIFE_AND_THE_WEATHER"),
    L("LIFE_AND_THE_RIVER_HAS_BURST_ITS"),
    [
      [
        L("LIFE_AND_MOVE_TO_THE_LOFT"),
        {
          Health: -2,
        },
        L("LIFE_AND_I_HAULED_WHAT_I_COULD"),
      ],
      [
        L("LIFE_AND_SAVE_THE_LIVESTOCK"),
        {
          Respect: 4,
          Health: -6,
        },
        L("LIFE_AND_I_WADED_OUT_TO_SAVE"),
      ],
    ],
  ],
  [
    20,
    90,
    FL_I18N.L("LIFE_AND_BLIZZARD"),
    "2744-fe0f",
    L("LIFE_AND_THE_WEATHER"),
    L("LIFE_AND_A_HOWLING_BLIZZARD_HAS_BURIED"),
    [
      [
        L("LIFE_AND_BURN_THE_FURNITURE"),
        {
          Health: 2,
          Happiness: -4,
        },
        L("LIFE_AND_I_BURNED_TWO_CHAIRS_TO"),
      ],
      [
        L("LIFE_AND_TREK_TO_THE_WOODPILE"),
        {
          Health: -6,
        },
        L("LIFE_AND_I_TIED_A_ROPE_TO"),
      ],
    ],
  ],
  [
    20,
    75,
    L("LIFE_AND_WOLVES_AT_NIGHT"),
    "1f415",
    L("LIFE_AND_THE_WEATHER"),
    L("LIFE_AND_WOLVES_HAVE_BEEN_HOWLING_NEAR"),
    [
      [
        L("LIFE_AND_SIT_UP_WITH_THE_RIFLE"),
        {
          Health: -2,
          Respect: 3,
        },
        L("LIFE_AND_I_SAT_UP_ALL_NIGHT"),
      ],
      [L("LIFE_AND_BAR_THE_BARN_DOOR"), {}, L("LIFE_AND_I_BARRED_THE_BARN_DOOR")],
    ],
  ],
  [
    20,
    75,
    L("LIFE_AND_THROWN_SHOE"),
    "1f40e",
    L("LIFE_AND_YOUR_HORSE"),
    L("LIFE_AND_YOUR_HORSE_HAS_THROWN_A"),
    [
      [
        L("LIFE_AND_WALK_TO_THE_SMITHY"),
        {
          money: -50,
          Health: -2,
        },
        L("LIFE_AND_I_LED_MY_HORSE_THREE"),
      ],
      [
        L("LIFE_AND_RIDE_ON_ANYWAY"),
        {
          money: -500,
        },
        L("LIFE_AND_I_RODE_ON_AND_MY"),
      ],
    ],
  ],
  [
    25,
    60,
    L("LIFE_AND_GOOD_HARVEST"),
    "1f33e",
    L("LIFE_AND_THE_HARVEST"),
    "The wheat stands tall and golden; this year's harvest looks to be the best in memory.",
    [
      [
        L("LIFE_AND_SELL_IT_ALL"),
        {
          money: 2500,
          Happiness: 6,
        },
        L("LIFE_AND_I_SOLD_THE_WHOLE_HARVEST"),
      ],
      [
        L("LIFE_AND_STORE_SOME_FOR_WINTER"),
        {
          money: 1200,
          Smarts: 2,
        },
        L("LIFE_AND_I_SOLD_HALF_THE_HARVEST"),
      ],
    ],
  ],
  [
    25,
    70,
    L("LIFE_AND_LOCUST_YEAR"),
    "1f41b",
    L("LIFE_AND_THE_WEATHER"),
    L("LIFE_AND_CLOUDS_OF_GRASSHOPPERS_DESCEND_ON"),
    [
      [
        L("LIFE_AND_FIGHT_THEM_WITH_FIRE"),
        {
          Health: -4,
          money: -500,
        },
        L("LIFE_AND_I_BURNED_SMUDGE_FIRES_ALL"),
      ],
      [
        L("LIFE_AND_PRAY_FOR_RAIN"),
        {
          money: -1500,
          Happiness: -6,
        },
        L("LIFE_AND_I_PRAYED_WHILE_THE_LOCUSTS"),
      ],
    ],
  ],
  [
    30,
    75,
    L("LIFE_AND_DEBTOR_S_NOTICE"),
    "1f4dd",
    L("LIFE_AND_THE_SHERIFF"),
    L("LIFE_AND_THE_SHERIFF_SERVES_YOU_NOTICE"),
    [
      [
        L("LIFE_AND_PAY_IT_OFF"),
        {
          money: -1000,
        },
        L("LIFE_AND_I_PAID_MY_DEBT_IN"),
      ],
      [
        L("LIFE_AND_SKIP_TOWN"),
        {
          Respect: -6,
          Happiness: -4,
        },
        L("LIFE_AND_I_SKIPPED_TOWN_BY_NIGHT"),
      ],
    ],
  ],
  [
    40,
    80,
    L("LIFE_AND_INHERITANCE_SQUABBLE"),
    "2696-fe0f",
    L("LIFE_AND_THE_LAWYER"),
    L("LIFE_AND_YOUR_LATE_UNCLE_S_WILL"),
    [
      [
        L("LIFE_AND_TAKE_YOUR_SHARE"),
        {
          money: 3000,
          Respect: -3,
        },
        L("LIFE_AND_I_TOOK_MY_SHARE_OF"),
      ],
      [
        L("PRISON_EVENTS_GIVE_IT_UP"),
        {
          Respect: 6,
          Happiness: 3,
        },
        L("LIFE_AND_I_SIGNED_AWAY_MY_SHARE"),
      ],
    ],
  ],
  [
    40,
    95,
    L("LIFE_AND_MOURNING_CLOTHES"),
    "26b0-fe0f",
    L("LIFE_AND_THE_UNDERTAKER"),
    L("LIFE_AND_A_DEAR_NEIGHBOR_HAS_DIED"),
    [
      [
        L("LIFE_AND_SIT_THE_WAKE"),
        {
          Respect: 5,
          Happiness: -3,
        },
        L("LIFE_AND_I_SAT_UP_ALL_NIGHT_2"),
      ],
      [
        L("LIFE_AND_SEND_FLOWERS_ONLY"),
        {
          money: -50,
        },
        L("LIFE_AND_I_SENT_A_WREATH_AND"),
      ],
    ],
  ],
  [
    50,
    95,
    L("LIFE_AND_GRANDCHILDREN_VISIT"),
    "1f476",
    L("LIFE_AND_YOUR_GRANDCHILDREN"),
    L("LIFE_AND_YOUR_GRANDCHILDREN_ARRIVE_BY_WAGON"),
    [
      [
        L("LIFE_AND_TELL_A_TALL_TALE"),
        {
          Happiness: 8,
        },
        L("LIFE_AND_I_TOLD_THE_GRANDCHILDREN_ABOUT"),
      ],
      [
        L("LIFE_AND_GIVE_THEM_PENNIES"),
        {
          money: -20,
          Happiness: 5,
        },
        L("LIFE_AND_I_GAVE_EACH_GRANDCHILD_A"),
      ],
    ],
  ],
  [
    65,
    100,
    L("LIFE_AND_EAR_TRUMPET"),
    "1f442",
    L("LIFE_AND_THE_DOCTOR"),
    L("LIFE_AND_THE_DOCTOR_SAYS_YOU_HAVE"),
    [
      [
        L("LIFE_AND_BUY_THE_TRUMPET"),
        {
          money: -200,
          Happiness: 3,
        },
        L("LIFE_AND_I_BOUGHT_A_BRASS_EAR"),
      ],
      [
        L("LIFE_AND_REFUSE_IT"),
        {
          Happiness: -3,
        },
        L("LIFE_AND_I_REFUSED_THE_EAR_TRUMPET"),
      ],
    ],
  ],
  [
    60,
    100,
    L("LIFE_AND_A_CANE"),
    "1f474",
    L("LIFE_AND_THE_WHITTLER"),
    L("LIFE_AND_THE_CARPENTER_OFFERS_TO_CARVE"),
    [
      [
        L("MILEV_GREENBERETS_BUY_IT"),
        {
          money: -100,
          Health: 3,
        },
        L("LIFE_AND_I_BOUGHT_A_HICKORY_CANE"),
      ],
      [
        L("LIFE_AND_MAKE_DO"),
        {
          Health: -3,
        },
        L("LIFE_AND_I_REFUSED_THE_CANE_AND"),
      ],
    ],
  ],
  [
    60,
    100,
    L("LIFE_AND_PENSION_LETTER"),
    "1f4e8",
    L("LIFE_AND_THE_PENSION_OFFICE"),
    L("LIFE_AND_A_LETTER_ARRIVES_FROM_THE"),
    [
      [
        L("LIFE_AND_FILL_OUT_THE_PAPERS"),
        {
          money: 1200,
          Happiness: 4,
        },
        L("LIFE_AND_I_FILLED_OUT_THE_PENSION"),
      ],
      [L("MILEV_GENERAL_IGNORE_IT"), {}, L("LIFE_AND_I_TOSSED_THE_LETTER_IN")],
    ],
  ],
  [
    55,
    100,
    L("LIFE_AND_WRITING_THE_WILL"),
    "1f58b-fe0f",
    L("LIFE_AND_THE_LAWYER"),
    L("LIFE_AND_THE_FAMILY_LAWYER_SUGGESTS_IT"),
    [
      [
        L("LIFE_AND_WRITE_THE_WILL"),
        {
          money: -300,
          Smarts: 2,
        },
        L("LIFE_AND_I_WROTE_MY_WILL_AND"),
      ],
      [L("LIFE_AND_PUT_IT_OFF"), {}, L("LIFE_AND_I_TOLD_THE_LAWYER_I")],
    ],
  ],
  [
    70,
    100,
    FL_I18N.L("LIFE_AND_RHEUMATISM"),
    "1f9d3",
    L("LIFE_AND_YOUR_JOINTS"),
    L("LIFE_AND_YOUR_JOINTS_ACHE_WORSE_WITH"),
    [
      [
        L("LIFE_AND_SOAK_IN_A_HOT_TUB"),
        {
          Health: 4,
        },
        L("LIFE_AND_I_SOAKED_MY_OLD_BONES"),
      ],
      [
        L("LIFE_AND_RUB_ON_LINIMENT"),
        {
          money: -25,
          Health: 2,
        },
        L("LIFE_AND_I_RUBBED_HORSE_LINIMENT_ON"),
      ],
    ],
  ],
  [
    60,
    100,
    L("LIFE_AND_OLD_PORTRAIT"),
    "1f4f7",
    L("LIFE_AND_THE_PHOTOGRAPHER"),
    L("LIFE_AND_A_TRAVELING_PHOTOGRAPHER_OFFERS_TO"),
    [
      [
        L("LIFE_AND_SIT_FOR_IT"),
        {
          money: -200,
          Happiness: 5,
        },
        L("LIFE_AND_I_SAT_STIFF_AS_A"),
      ],
      [FL_I18N.L("MILEV_GREENBERETS_DECLINE"), {}, "I declined; the family will remember me without it."],
    ],
  ],
  [
    75,
    100,
    L("LIFE_AND_OLD_AGE_BIRTHDAY"),
    "1f382",
    L("LIFE_AND_YOUR_FAMILY"),
    L("LIFE_AND_THE_WHOLE_FAMILY_GATHERS_TO"),
    [
      [
        L("LIFE_AND_MAKE_A_SPEECH"),
        {
          Happiness: 8,
          Respect: 4,
        },
        L("LIFE_AND_I_MADE_A_SPEECH_AT"),
      ],
      [
        L("LIFE_AND_EAT_CAKE_QUIETLY"),
        {
          Happiness: 5,
        },
        L("LIFE_AND_I_ATE_MY_CAKE_IN"),
      ],
    ],
  ],
  [
    30,
    65,
    L("LIFE_AND_TEMPERANCE_LADIES"),
    "1f6ab",
    L("ERA_ACTIVITIES_TEMPERANCE_SOCIETY_2"),
    L("LIFE_AND_THE_TEMPERANCE_LADIES_ARE_MARCHING"),
    [
      [
        L("LIFE_AND_SIGN_THE_PLEDGE"),
        {
          Health: 4,
          Respect: 4,
          Happiness: -2,
        },
        L("LIFE_AND_I_SIGNED_THE_TEMPERANCE_PLEDGE"),
      ],
      [
        L("LIFE_AND_HEAD_TO_THE_SALOON"),
        {
          Happiness: 4,
          Respect: -4,
        },
        L("LIFE_AND_I_TIPPED_MY_HAT_TO"),
      ],
    ],
  ],
  [
    1,
    3,
    FL_I18N.L("KID_EVENTS_TEETHING"),
    "1f476",
    L("LIFE_AND_YOUR_MOTHER"),
    L("LIFE_AND_YOUR_GUMS_ACHE_WITH_A"),
    [
      [
        L("LIFE_AND_CHEW_THE_RAG"),
        {
          Happiness: 3,
        },
        L("LIFE_AND_I_GNAWED_ON_A_COLD"),
      ],
      [
        L("LIFE_AND_FUSS_ALL_NIGHT"),
        {
          Happiness: -4,
          Health: -1,
        },
        L("LIFE_AND_I_FUSSED_ALL_NIGHT_WITH"),
      ],
    ],
  ],
  [
    1,
    3,
    L("LIFE_AND_CRADLE_SONG"),
    "1f319",
    L("LIFE_AND_YOUR_GRANDMOTHER"),
    L("LIFE_AND_GRANDMOTHER_ROCKS_THE_WOODEN_CRADLE"),
    [
      [
        L("FAMILY_EVENTS_FALL_ASLEEP"),
        {
          Happiness: 5,
          Health: 2,
        },
        L("LIFE_AND_I_FELL_ASLEEP_TO_GRANDMOTHER"),
      ],
      [
        L("LIFE_AND_KICK_OFF_THE_BLANKET"),
        {
          Happiness: 2,
          Health: -2,
        },
        L("LIFE_AND_I_KICKED_OFF_MY_BLANKET"),
      ],
    ],
  ],
  [
    2,
    4,
    L("LIFE_AND_CORN_HUSK_DOLL"),
    "1f33e",
    L("LIFE_AND_YOUR_SISTER"),
    L("LIFE_AND_YOUR_BIG_SISTER_FOLDED_A"),
    [
      [
        L("LIFE_AND_CARRY_IT_EVERYWHERE"),
        {
          Happiness: 7,
        },
        L("LIFE_AND_I_CARRIED_MY_CORN_HUSK"),
      ],
      [
        L("LIFE_AND_FEED_IT_TO_THE_GOAT"),
        {
          Happiness: 3,
          Respect: -1,
        },
        L("LIFE_AND_I_LET_THE_GOAT_EAT"),
      ],
    ],
  ],
  [
    2,
    4,
    L("LIFE_AND_WOODEN_SPOON"),
    "1f37d-fe0f",
    L("LIFE_AND_THE_KITCHEN"),
    L("LIFE_AND_YOU_FOUND_A_WOODEN_SPOON"),
    [
      [
        L("LIFE_AND_BANG_THE_POT"),
        {
          Happiness: 6,
        },
        L("LIFE_AND_I_BANGED_ON_THE_POT"),
      ],
      [
        L("LIFE_AND_STIR_PRETEND_STEW"),
        {
          Happiness: 4,
          Smarts: 1,
        },
        L("LIFE_AND_I_STIRRED_A_PRETEND_STEW"),
      ],
    ],
  ],
  [
    2,
    5,
    L("LIFE_AND_THE_GOAT"),
    "1f404",
    L("LIFE_AND_THE_BARNYARD"),
    L("LIFE_AND_THE_NANNY_GOAT_HAS_HER"),
    [
      [
        L("LIFE_AND_PAT_HER_NOSE"),
        {
          Happiness: 5,
        },
        L("LIFE_AND_I_PATTED_THE_GOAT_ON"),
      ],
      [
        L("LIFE_AND_PULL_AWAY"),
        {
          Happiness: -2,
          Looks: -1,
        },
        L("LIFE_AND_I_PULLED_AWAY_AND_THE"),
      ],
    ],
  ],
  [
    2,
    5,
    L("LIFE_AND_LOST_IN_THE_CORN"),
    "1f33e",
    L("LIFE_AND_THE_CORNFIELD"),
    L("LIFE_AND_YOU_WANDERED_INTO_THE_TALL"),
    [
      [
        L("LIFE_AND_SHOUT_FOR_FATHER"),
        {
          Happiness: 2,
        },
        L("LIFE_AND_I_HOLLERED_UNTIL_FATHER_FOUND"),
      ],
      [
        L("LIFE_AND_FOLLOW_THE_ROWS"),
        {
          Smarts: 2,
        },
        L("LIFE_AND_I_FOLLOWED_A_ROW_OF"),
        0.6,
        {
          Happiness: -6,
        },
        L("LIFE_AND_I_WANDERED_IN_CIRCLES_UNTIL"),
      ],
    ],
  ],
  [
    3,
    5,
    L("LIFE_AND_MOLASSES_SPILL"),
    "1f36c",
    L("LIFE_AND_THE_PANTRY"),
    L("LIFE_AND_YOU_CLIMBED_ONTO_A_STOOL"),
    [
      [
        L("LIFE_AND_LICK_YOUR_FINGERS"),
        {
          Happiness: 6,
          Respect: -2,
        },
        L("LIFE_AND_I_LICKED_MOLASSES_OFF_MY"),
      ],
      [
        L("LIFE_AND_RUN_AND_TELL_MOTHER"),
        {
          Respect: 2,
          Happiness: -2,
        },
        L("LIFE_AND_I_TOLD_MOTHER_ABOUT_THE"),
      ],
    ],
  ],
  [
    3,
    5,
    L("LIFE_AND_SUNDAY_CLOTHES"),
    "1f454",
    L("LIFE_AND_YOUR_MOTHER"),
    L("LIFE_AND_MOTHER_IS_BUTTONING_YOU_INTO"),
    [
      [
        L("LIFE_AND_SIT_STILL"),
        {
          Respect: 2,
          Happiness: -2,
        },
        L("LIFE_AND_I_SAT_STILL_IN_MY"),
      ],
      [
        L("LIFE_AND_WRIGGLE_OUT_OF_THEM"),
        {
          Happiness: 3,
          Respect: -3,
        },
        L("LIFE_AND_I_WRIGGLED_OUT_OF_MY"),
      ],
    ],
  ],
  [
    3,
    6,
    L("LIFE_AND_WHOOPING_COUGH"),
    "1f912",
    L("LIFE_AND_THE_DOCTOR"),
    L("LIFE_AND_YOU_HAVE_A_COUGH_THAT"),
    [
      [
        L("LIFE_AND_BREATHE_THE_STEAM"),
        {
          Health: -3,
        },
        L("LIFE_AND_I_BREATHED_STEAM_FROM_A"),
      ],
      [
        L("LIFE_AND_TAKE_THE_ONION_SYRUP"),
        {
          Health: -4,
          Happiness: -2,
        },
        L("LIFE_AND_MOTHER_DOSED_ME_WITH_ONION"),
        0.5,
        {
          Health: 1,
        },
        L("LIFE_AND_MOTHER_S_ONION_SYRUP_ACTUALLY"),
      ],
    ],
  ],
  [
    3,
    6,
    L("LIFE_AND_THE_BABY_ARRIVES"),
    "1f476",
    L("LIFE_AND_YOUR_FATHER"),
    L("LIFE_AND_FATHER_SAYS_THE_STORK_HAS"),
    [
      [
        L("LIFE_AND_PEEK_IN_THE_CRADLE"),
        {
          Happiness: 5,
        },
        L("LIFE_AND_I_PEEKED_AT_MY_NEW"),
      ],
      [
        L("LIFE_AND_ASK_WHERE_THE_STORK_WENT"),
        {
          Smarts: 1,
          Happiness: 3,
        },
        L("LIFE_AND_I_ASKED_WHERE_THE_STORK"),
      ],
    ],
  ],
  [
    3,
    6,
    FL_I18N.L("LIFE_AND_FIREFLIES"),
    "2728",
    L("LIFE_AND_THE_MEADOW"),
    L("LIFE_AND_THE_MEADOW_IS_FULL_OF"),
    [
      [
        L("LIFE_AND_CATCH_THEM_IN_A_JAR"),
        {
          Happiness: 7,
        },
        L("LIFE_AND_I_CAUGHT_A_JAR_FULL"),
      ],
      [
        L("LIFE_AND_CHASE_THEM_BAREFOOT"),
        {
          Happiness: 6,
          Health: 1,
        },
        L("LIFE_AND_I_CHASED_FIREFLIES_BAREFOOT_UNTIL"),
      ],
    ],
  ],
  [
    4,
    6,
    L("LIFE_AND_SASSAFRAS_TEA"),
    "2615",
    L("LIFE_AND_YOUR_GRANDMOTHER"),
    L("LIFE_AND_GRANDMOTHER_SAYS_A_CUP_OF"),
    [
      [
        L("LIFE_AND_DRINK_IT_DOWN"),
        {
          Health: 2,
        },
        L("LIFE_AND_I_DRANK_GRANDMOTHER_S_SASSAFRAS"),
      ],
      [
        L("KID_SOCIAL_SPIT_IT_OUT"),
        {
          Happiness: 1,
          Respect: -2,
        },
        L("LIFE_AND_I_SPAT_OUT_THE_SASSAFRAS"),
      ],
    ],
  ],
  [
    4,
    6,
    L("LIFE_AND_PICTURE_BOOK"),
    "1f4d6",
    L("LIFE_AND_YOUR_AUNT"),
    L("LIFE_AND_YOUR_AUNT_SENT_A_PICTURE"),
    [
      [
        L("LIFE_AND_STUDY_EVERY_PAGE"),
        {
          Smarts: 4,
          Happiness: 3,
        },
        L("LIFE_AND_I_STUDIED_EVERY_PICTURE_OF"),
      ],
      [
        L("LIFE_AND_COLOR_IN_THE_PICTURES"),
        {
          Happiness: 5,
          Respect: -1,
        },
        L("LIFE_AND_I_COLORED_IN_THE_ENGRAVINGS"),
      ],
    ],
  ],
  [
    4,
    7,
    L("LIFE_AND_FEEDING_THE_PIGS"),
    "1f404",
    L("LIFE_AND_YOUR_FATHER"),
    L("LIFE_AND_FATHER_HANDS_YOU_THE_SLOP"),
    [
      [
        L("LIFE_AND_POUR_IT_IN_THE_TROUGH"),
        {
          Respect: 2,
        },
        L("LIFE_AND_I_FED_THE_PIGS_WITHOUT"),
        0.7,
        {
          Looks: -3,
          Happiness: -2,
        },
        L("LIFE_AND_I_SLIPPED_IN_THE_PIGPEN"),
      ],
      [
        L("LIFE_AND_MAKE_THE_PIGS_RACE"),
        {
          Happiness: 5,
        },
        L("LIFE_AND_I_MADE_THE_PIGS_RACE"),
      ],
    ],
  ],
  [
    4,
    7,
    L("LIFE_AND_BEDTIME_PRAYERS"),
    "1f64f",
    L("LIFE_AND_YOUR_MOTHER"),
    L("LIFE_AND_MOTHER_KNEELS_BESIDE_YOUR_BED"),
    [
      [
        L("LIFE_AND_SAY_THEM_PROPERLY"),
        {
          Respect: 2,
          Happiness: 2,
        },
        L("LIFE_AND_I_SAID_MY_PRAYERS_PROPERLY"),
      ],
      [
        L("LIFE_AND_PRAY_FOR_A_PONY"),
        {
          Happiness: 3,
        },
        L("LIFE_AND_I_PRAYED_HARD_FOR_A"),
      ],
    ],
  ],
  [
    4,
    7,
    L("LIFE_AND_THE_PEDDLER_S_CART"),
    "1f6d2",
    L("LIFE_AND_A_TIN_PEDDLER"),
    L("LIFE_AND_THE_TIN_PEDDLER_S_CART"),
    [
      [
        L("LIFE_AND_BEG_FOR_A_RIBBON"),
        {
          Happiness: 4,
          Looks: 1,
        },
        L("LIFE_AND_MOTHER_BOUGHT_ME_A_RIBBON"),
        0.5,
        {
          Happiness: -2,
        },
        L("LIFE_AND_I_BEGGED_FOR_A_RIBBON"),
      ],
      [
        L("LIFE_AND_PET_HIS_MULE"),
        {
          Happiness: 4,
        },
        L("LIFE_AND_I_FED_THE_PEDDLER_S"),
      ],
    ],
  ],
  [
    4,
    8,
    L("LIFE_AND_SNOWBALL_FIGHT"),
    "2744-fe0f",
    "peer",
    "{n} hits you square in the back with a snowball on the way home.",
    [
      [
        L("MILEV_SEALS_FIRE_BACK"),
        {
          Happiness: 7,
          friend: 1,
        },
        "I had a grand snowball fight with {n} in the lane.",
      ],
      [
        L("LIFE_AND_RUN_HOME_CRYING"),
        {
          Happiness: -3,
        },
        L("LIFE_AND_I_RAN_HOME_WITH_SNOW"),
      ],
    ],
  ],
  [
    4,
    8,
    L("LIFE_AND_SNAKE_IN_THE_WOODPILE"),
    "1f40d",
    L("LIFE_AND_THE_WOODPILE"),
    L("LIFE_AND_A_SNAKE_SLITHERED_OUT_OF"),
    [
      [
        L("LIFE_AND_YELL_FOR_FATHER"),
        {
          Respect: 1,
        },
        L("LIFE_AND_I_YELLED_FOR_FATHER_AND"),
      ],
      [
        L("LIFE_AND_POKE_IT_WITH_A_STICK"),
        {
          Happiness: 3,
        },
        L("LIFE_AND_I_POKED_THE_SNAKE_WITH"),
        0.7,
        {
          Health: -8,
        },
        L("LIFE_AND_I_POKED_THE_SNAKE_AND"),
      ],
    ],
  ],
  [
    5,
    7,
    L("LIFE_AND_MAKING_SOAP"),
    "1f9fc",
    L("LIFE_AND_YOUR_MOTHER"),
    L("LIFE_AND_MOTHER_IS_BOILING_LYE_AND"),
    [
      [
        L("LIFE_AND_WATCH_FROM_THE_PORCH"),
        {
          Smarts: 2,
        },
        L("LIFE_AND_I_WATCHED_MOTHER_MAKE_SOAP"),
      ],
      [
        L("LIFE_AND_STIR_THE_KETTLE"),
        {
          Respect: 2,
        },
        L("LIFE_AND_I_HELPED_STIR_THE_SOAP"),
        0.7,
        {
          Health: -6,
        },
        L("LIFE_AND_A_SPLASH_OF_LYE_BURNED"),
      ],
    ],
  ],
  [
    5,
    7,
    L("LIFE_AND_PRIMER_LESSON"),
    "1f4dd",
    L("LIFE_AND_THE_SCHOOLMISTRESS"),
    L("LIFE_AND_THE_SCHOOLMISTRESS_POINTS_TO_THE"),
    [
      [
        L("LIFE_AND_RECITE_THEM_ALL"),
        {
          Smarts: 3,
          Respect: 2,
        },
        L("LIFE_AND_I_RECITED_MY_LETTERS_FROM"),
      ],
      [
        L("LIFE_AND_SING_THEM"),
        {
          Happiness: 3,
          Smarts: 2,
        },
        L("LIFE_AND_I_SANG_MY_LETTERS_AND"),
      ],
    ],
  ],
  [
    5,
    8,
    L("LIFE_AND_TIN_SOLDIERS"),
    "1f482",
    "peer",
    "{n} brought a box of painted tin soldiers to trade.",
    [
      [
        L("LIFE_AND_TRADE_YOUR_MARBLES"),
        {
          Happiness: 5,
          friend: 1,
        },
        "I traded {n} my marbles for two tin soldiers.",
      ],
      [
        L("LIFE_AND_PLAY_WAR_TOGETHER"),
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
    L("LIFE_AND_CHICKENPOX_SEASON"),
    "1f912",
    L("LIFE_AND_YOUR_MOTHER"),
    L("LIFE_AND_HALF_THE_CHILDREN_AT_CHURCH"),
    [
      [
        L("LIFE_AND_VISIT_THE_SICK_COUSINS"),
        {
          Health: -4,
          Happiness: -2,
        },
        L("LIFE_AND_MOTHER_SENT_ME_TO_PLAY"),
      ],
      [
        L("LIFE_AND_HIDE_IN_THE_BARN"),
        {
          Happiness: 3,
        },
        L("LIFE_AND_I_HID_IN_THE_BARN"),
      ],
    ],
  ],
  [
    5,
    8,
    L("LIFE_AND_GRANDFATHER_S_WATCH"),
    "231a",
    L("LIFE_AND_YOUR_GRANDFATHER"),
    L("LIFE_AND_GRANDFATHER_LETS_YOU_HOLD_HIS"),
    [
      [
        L("LIFE_AND_HOLD_IT_GENTLY"),
        {
          Happiness: 4,
          Respect: 2,
        },
        L("LIFE_AND_I_HELD_GRANDFATHER_S_WATCH"),
      ],
      [
        L("LIFE_AND_OPEN_THE_BACK"),
        {
          Smarts: 3,
        },
        L("LIFE_AND_I_OPENED_THE_BACK_OF"),
        0.5,
        {
          Respect: -4,
        },
        L("LIFE_AND_I_OPENED_THE_WATCH_AND"),
      ],
    ],
  ],
  [
    5,
    9,
    FL_I18N.L("LIFE_AND_TADPOLES"),
    "1f438",
    L("LIFE_AND_THE_CREEK"),
    L("LIFE_AND_THE_CREEK_SHALLOWS_ARE_BLACK"),
    [
      [
        L("LIFE_AND_FILL_A_BUCKET"),
        {
          Happiness: 6,
          Smarts: 1,
        },
        L("LIFE_AND_I_KEPT_A_BUCKET_OF"),
      ],
      [
        L("LIFE_AND_WADE_IN_BAREFOOT"),
        {
          Happiness: 5,
          Health: -1,
        },
        L("LIFE_AND_I_WADED_IN_THE_CREEK"),
      ],
    ],
  ],
  [
    5,
    9,
    L("LIFE_AND_BLACKBERRY_PICKING"),
    "1f9fa",
    L("LIFE_AND_YOUR_MOTHER"),
    L("LIFE_AND_MOTHER_HANDS_YOU_A_PAIL"),
    [
      [
        L("LIFE_AND_FILL_THE_PAIL"),
        {
          Respect: 2,
          Happiness: 3,
        },
        L("LIFE_AND_I_FILLED_THE_PAIL_WITH"),
      ],
      [
        L("LIFE_AND_EAT_AS_YOU_PICK"),
        {
          Happiness: 6,
          Respect: -1,
        },
        L("LIFE_AND_I_ATE_MORE_BLACKBERRIES_THAN"),
      ],
      [
        L("KID_SOCIAL_WANDER_OFF"),
        {
          Happiness: 2,
        },
        L("LIFE_AND_I_WANDERED_OFF_AND_GOT"),
        0.6,
        {
          Health: -3,
        },
        L("LIFE_AND_I_WANDERED_INTO_A_PATCH"),
      ],
    ],
  ],
  [
    5,
    9,
    L("LIFE_AND_CHRISTMAS_ORANGE"),
    "1f34e",
    L("LIFE_AND_CHRISTMAS_MORNING"),
    L("LIFE_AND_THERE_IS_A_REAL_ORANGE"),
    [
      [
        L("LIFE_AND_EAT_IT_SLOWLY"),
        {
          Happiness: 9,
        },
        L("LIFE_AND_I_ATE_MY_CHRISTMAS_ORANGE"),
      ],
      [
        L("KID_EVENTS_SHARE_IT"),
        {
          Happiness: 6,
          Respect: 3,
        },
        L("LIFE_AND_I_SHARED_MY_CHRISTMAS_ORANGE"),
      ],
      [
        L("LIFE_AND_SAVE_THE_PEEL"),
        {
          Happiness: 4,
        },
        L("LIFE_AND_I_KEPT_THE_ORANGE_PEEL"),
      ],
    ],
  ],
  [
    5,
    10,
    L("LIFE_AND_MAGIC_LANTERN"),
    "1f3aa",
    L("LIFE_AND_THE_CHURCH_HALL"),
    L("LIFE_AND_A_TRAVELING_SHOWMAN_HAS_A"),
    [
      [
        L("LIFE_AND_SIT_IN_FRONT"),
        {
          Happiness: 8,
          Smarts: 2,
        },
        L("LIFE_AND_I_SAT_RIGHT_UP_FRONT"),
      ],
      [
        L("LIFE_AND_TRY_TO_TOUCH_THE_PICTURE"),
        {
          Happiness: 4,
          Respect: -1,
        },
        L("LIFE_AND_I_TRIED_TO_GRAB_THE"),
      ],
    ],
  ],
  [
    6,
    8,
    FL_I18N.L("LIFE_AND_COPYBOOK"),
    "270d-fe0f",
    L("LIFE_AND_THE_SCHOOLMASTER"),
    L("LIFE_AND_THE_SCHOOLMASTER_WANTS_A_FULL"),
    [
      [
        L("LIFE_AND_WRITE_IT_CAREFULLY"),
        {
          Smarts: 3,
          Respect: 2,
        },
        L("LIFE_AND_I_COPIED_A_PERFECT_PAGE"),
        0.6,
        {
          Happiness: -3,
        },
        L("LIFE_AND_I_BLOTTED_INK_ALL_OVER"),
      ],
      [
        L("LIFE_AND_DRAW_IN_THE_MARGINS"),
        {
          Happiness: 4,
          Respect: -2,
        },
        L("LIFE_AND_I_DREW_HORSES_IN_THE"),
      ],
    ],
  ],
  [
    6,
    9,
    L("LIFE_AND_MUDDY_BOOTS"),
    "1f97e",
    L("LIFE_AND_YOUR_MOTHER"),
    L("LIFE_AND_YOU_TRACKED_MUD_ACROSS_MOTHER"),
    [
      [
        L("LIFE_AND_SCRUB_IT_YOURSELF"),
        {
          Respect: 3,
        },
        L("LIFE_AND_I_SCRUBBED_THE_FLOOR_ON"),
      ],
      [
        L("KID_SOCIAL_BLAME_THE_DOG"),
        {
          Respect: -2,
        },
        L("LIFE_AND_I_BLAMED_THE_DOG_FOR"),
        0.5,
        {
          Respect: -4,
          Happiness: -3,
        },
        L("LIFE_AND_MOTHER_SAW_MY_BOOT_PRINTS"),
      ],
    ],
  ],
  [
    6,
    9,
    L("MILEV_GENERAL_GHOST_STORY"),
    "1f47b",
    L("LIFE_AND_YOUR_UNCLE"),
    L("LIFE_AND_YOUR_UNCLE_TELLS_A_GHOST"),
    [
      [
        L("LIFE_AND_BEG_FOR_ANOTHER"),
        {
          Happiness: 6,
        },
        L("LIFE_AND_I_BEGGED_MY_UNCLE_FOR"),
      ],
      [
        L("KID_EVENTS_HIDE_UNDER_THE_TABLE"),
        {
          Happiness: -2,
        },
        L("LIFE_AND_I_HID_UNDER_THE_TABLE"),
      ],
    ],
  ],
  [
    6,
    9,
    FL_I18N.L("LIFE_AND_MUMPS"),
    "1f912",
    L("LIFE_AND_THE_DOCTOR"),
    L("LIFE_AND_YOUR_CHEEKS_HAVE_SWELLED_UP"),
    [
      [
        L("LIFE_AND_EAT_BROTH"),
        {
          Health: -3,
        },
        L("LIFE_AND_I_SIPPED_BROTH_THROUGH_THE"),
      ],
      [
        L("LIFE_AND_SNEAK_A_PICKLE"),
        {
          Health: -5,
          Happiness: 2,
        },
        L("LIFE_AND_I_SNEAKED_A_SOUR_PICKLE"),
      ],
    ],
  ],
  [
    6,
    10,
    L("LIFE_AND_QUILT_FORT"),
    "1f6cf-fe0f",
    "peer",
    "{n} is over and wants to build a fort out of every quilt in the house.",
    [
      [
        L("FAMILY_EVENTS_BUILD_IT"),
        {
          Happiness: 8,
          friend: 1,
        },
        "I built a quilt fort with {n} in the parlor.",
        0.6,
        {
          Respect: -3,
        },
        L("LIFE_AND_MOTHER_MADE_US_FOLD_EVERY"),
      ],
      [
        L("LIFE_AND_PLAY_OUTSIDE_INSTEAD"),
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
    L("LIFE_AND_STONE_BRUISE"),
    "1f97e",
    L("LIFE_AND_THE_LANE"),
    L("LIFE_AND_YOU_WENT_BAREFOOT_ALL_SUMMER"),
    [
      [
        L("LIFE_AND_HOP_HOME"),
        {
          Health: -2,
          Happiness: -2,
        },
        L("LIFE_AND_I_HOPPED_HOME_ON_ONE"),
      ],
      [
        L("LIFE_AND_WALK_IT_OFF"),
        {
          Health: -3,
          Respect: 2,
        },
        L("LIFE_AND_I_WALKED_OFF_MY_STONE"),
      ],
    ],
  ],
  [
    6,
    10,
    L("LIFE_AND_WRITING_A_LETTER"),
    "1f4e8",
    L("LIFE_AND_YOUR_MOTHER"),
    L("LIFE_AND_MOTHER_SAYS_YOU_ARE_OLD"),
    [
      [
        L("LIFE_AND_WRITE_A_LONG_LETTER"),
        {
          Smarts: 3,
          Happiness: 3,
        },
        L("LIFE_AND_I_WROTE_GRANDMOTHER_A_WHOLE"),
      ],
      [
        L("LIFE_AND_DRAW_HER_A_PICTURE"),
        {
          Happiness: 4,
        },
        L("LIFE_AND_I_DREW_GRANDMOTHER_A_PICTURE"),
      ],
    ],
  ],
  [
    6,
    10,
    L("LIFE_AND_TAG_AT_RECESS"),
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
      [L("LIFE_AND_SIT_ON_THE_STEPS"), {}, L("LIFE_AND_I_SAT_ON_THE_SCHOOLHOUSE")],
    ],
  ],
  [
    6,
    11,
    FL_I18N.L("LIFE_AND_CROUP"),
    "1f912",
    L("LIFE_AND_YOUR_MOTHER"),
    L("LIFE_AND_YOU_WOKE_BARKING_LIKE_A"),
    [
      [
        L("LIFE_AND_SIT_IN_THE_STEAMY_KITCHEN"),
        {
          Health: -2,
        },
        L("LIFE_AND_MOTHER_SAT_ME_BY_A"),
      ],
      [
        L("LIFE_AND_TAKE_A_SPOON_OF_GOOSE"),
        {
          Health: -2,
          Happiness: -3,
        },
        L("LIFE_AND_MOTHER_RUBBED_GOOSE_GREASE_ON"),
      ],
    ],
  ],
  [
    6,
    11,
    L("LIFE_AND_FLAG_DAY"),
    "1f3f3-fe0f",
    L("LIFE_AND_THE_SCHOOLMASTER"),
    L("LIFE_AND_THE_SCHOOLMASTER_WANTS_YOU_TO"),
    [
      [
        L("LIFE_AND_CARRY_IT_PROUDLY"),
        {
          Respect: 4,
          Happiness: 5,
        },
        L("LIFE_AND_I_CARRIED_THE_FLAG_AT"),
      ],
      [L("LIFE_AND_LET_SOMEONE_ELSE"), {}, L("LIFE_AND_I_LET_THE_OLDER_BOY")],
    ],
  ],
  [
    6,
    11,
    FL_I18N.L("LIFE_AND_WHITTLING"),
    "1fa93",
    L("LIFE_AND_YOUR_GRANDFATHER"),
    L("LIFE_AND_GRANDFATHER_HANDS_YOU_HIS_POCKETKNIFE"),
    [
      [
        L("LIFE_AND_CARVE_A_WHISTLE"),
        {
          Smarts: 3,
          Happiness: 4,
        },
        L("LIFE_AND_I_WHITTLED_A_WILLOW_WHISTLE"),
        0.6,
        {
          Health: -4,
        },
        L("LIFE_AND_THE_KNIFE_SLIPPED_AND_I"),
      ],
      [
        L("LIFE_AND_CARVE_A_LITTLE_DOG"),
        {
          Happiness: 5,
        },
        L("LIFE_AND_I_WHITTLED_A_LUMPY_LITTLE"),
      ],
    ],
  ],
  [
    6,
    11,
    L("LIFE_AND_CORN_SHUCKING"),
    "1f33e",
    L("LIFE_AND_THE_NEIGHBORS"),
    L("LIFE_AND_THE_NEIGHBORS_ARE_HOLDING_A"),
    [
      [
        L("LIFE_AND_SHUCK_FAST"),
        {
          Happiness: 5,
          Health: 1,
        },
        L("LIFE_AND_I_SHUCKED_A_MOUNTAIN_OF"),
        0.3,
        {
          Happiness: 9,
        },
        L("LIFE_AND_I_FOUND_A_RED_EAR"),
      ],
      [
        L("LIFE_AND_EAT_THE_DOUGHNUTS"),
        {
          Happiness: 6,
        },
        L("LIFE_AND_I_ATE_DOUGHNUTS_AND_CIDER"),
      ],
    ],
  ],
  [
    6,
    12,
    L("LIFE_AND_LAME_LAMB"),
    "1f404",
    L("LIFE_AND_THE_PASTURE"),
    L("LIFE_AND_A_LAMB_IN_THE_PASTURE"),
    [
      [
        L("LIFE_AND_CARRY_IT_TO_THE_BARN"),
        {
          Happiness: 5,
          Respect: 3,
        },
        L("LIFE_AND_I_CARRIED_THE_LAME_LAMB"),
      ],
      [
        L("LIFE_AND_FETCH_FATHER"),
        {
          Respect: 2,
        },
        L("LIFE_AND_I_RAN_TO_FETCH_FATHER"),
      ],
    ],
  ],
  [
    6,
    12,
    FL_I18N.L("KID_EVENTS_VALENTINE"),
    "1f48c",
    "peer",
    "{n} left a lace paper valentine in your desk at school.",
    [
      [
        L("LIFE_AND_MAKE_ONE_BACK"),
        {
          Happiness: 6,
          friend: 1,
        },
        "I made {n} a paper valentine in return.",
      ],
      [
        L("LIFE_AND_BLUSH_AND_HIDE_IT"),
        {
          Happiness: 3,
        },
        "I hid {n}'s valentine in my primer.",
      ],
      [
        L("LIFE_AND_SHOW_THE_CLASS"),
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
    L("LIFE_AND_LICE_COMB"),
    "1f62c",
    L("LIFE_AND_YOUR_MOTHER"),
    L("LIFE_AND_THE_WHOLE_SCHOOLHOUSE_HAS_LICE"),
    [
      [
        L("LIFE_AND_SIT_STILL"),
        {
          Health: 1,
          Happiness: -3,
        },
        L("LIFE_AND_I_SAT_STILL_WHILE_MOTHER"),
      ],
      [
        L("LIFE_AND_RUN_FOR_THE_CREEK"),
        {
          Happiness: 2,
          Respect: -2,
        },
        L("LIFE_AND_I_RAN_TO_THE_CREEK"),
      ],
    ],
  ],
  [
    7,
    10,
    L("LIFE_AND_CIPHERING_MATCH"),
    "1f4dd",
    L("LIFE_AND_THE_SCHOOLMASTER"),
    L("LIFE_AND_THE_SCHOOLMASTER_IS_HOLDING_A"),
    [
      [
        L("LIFE_AND_WORK_IT_CAREFULLY"),
        {
          Smarts: 4,
          Respect: 2,
        },
        L("LIFE_AND_I_WON_THE_CIPHERING_MATCH"),
        0.5,
        {
          Happiness: -3,
        },
        L("LIFE_AND_THE_MILLER_S_SON_BEAT"),
      ],
      [
        L("LIFE_AND_COUNT_ON_YOUR_FINGERS"),
        {
          Smarts: 1,
        },
        L("LIFE_AND_I_COUNTED_ON_MY_FINGERS"),
      ],
    ],
  ],
  [
    7,
    10,
    L("LIFE_AND_HEN_PECKED"),
    "1f414",
    L("LIFE_AND_THE_HENHOUSE"),
    L("LIFE_AND_THE_BROODY_HEN_WILL_NOT"),
    [
      [
        L("LIFE_AND_REACH_UNDER_ANYWAY"),
        {
          Respect: 2,
          Health: -1,
        },
        L("LIFE_AND_I_GOT_THE_EGGS_AND"),
      ],
      [
        L("LIFE_AND_WAIT_FOR_HER_TO_LEAVE"),
        {
          Smarts: 2,
        },
        L("LIFE_AND_I_WAITED_UNTIL_THE_HEN"),
      ],
    ],
  ],
  [
    7,
    11,
    L("LIFE_AND_TRADING_CARDS"),
    "1f0cf",
    "peer",
    "{n} has a stack of colored trade cards from the general store and wants to swap.",
    [
      [
        L("LIFE_AND_SWAP_YOUR_BEST_ONE"),
        {
          Happiness: 5,
          friend: 1,
        },
        "I swapped trade cards with {n}.",
      ],
      [L("LIFE_AND_KEEP_YOUR_COLLECTION"), {}, L("LIFE_AND_I_KEPT_MY_TRADE_CARDS")],
    ],
  ],
  [
    7,
    11,
    L("LIFE_AND_SPRING_PLANTING"),
    "1f331",
    L("LIFE_AND_YOUR_FATHER"),
    L("LIFE_AND_FATHER_WANTS_YOU_TO_WALK"),
    [
      [
        L("LIFE_AND_PLANT_EVERY_ROW"),
        {
          Health: 2,
          Respect: 3,
        },
        L("LIFE_AND_I_PLANTED_SEED_CORN_BEHIND"),
      ],
      [
        L("LIFE_AND_THROW_A_HANDFUL_AT_THE"),
        {
          Happiness: 4,
          Respect: -2,
        },
        L("LIFE_AND_I_THREW_SEED_AT_THE"),
      ],
    ],
  ],
  [
    7,
    11,
    L("LIFE_AND_LIGHTNING_BUGS_AND_LIES"),
    "1f4ac",
    "peer",
    "{n} swears that a hair from a horse's tail will turn into a snake if you leave it in a rain barrel.",
    [
      [
        L("MILEV_GENERAL_TRY_IT"),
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
    L("AVATAR_AND_ICE_HOUSE"),
    "1f9ca",
    L("LIFE_AND_YOUR_FATHER"),
    L("LIFE_AND_FATHER_IS_CUTTING_BLOCKS_OF"),
    [
      [
        L("LIFE_AND_HELP_HAUL_ICE"),
        {
          Health: 2,
          Respect: 3,
        },
        L("LIFE_AND_I_HELPED_HAUL_ICE_BLOCKS"),
      ],
      [
        L("LIFE_AND_SLIDE_ON_THE_POND"),
        {
          Happiness: 6,
        },
        L("LIFE_AND_I_SLID_ACROSS_THE_POND"),
        0.7,
        {
          Health: -5,
        },
        L("LIFE_AND_I_SLID_ONTO_THIN_ICE"),
      ],
    ],
  ],
  [
    7,
    12,
    L("LIFE_AND_DIPHTHERIA_SCARE"),
    "1f912",
    L("LIFE_AND_THE_DOCTOR"),
    L("LIFE_AND_DIPHTHERIA_IS_GOING_ROUND_THE"),
    [
      [
        L("LIFE_AND_STAY_HOME_AND_PRAY"),
        {
          Health: 2,
          Happiness: -3,
        },
        L("LIFE_AND_I_STAYED_HOME_UNTIL_THE"),
      ],
      [
        L("LIFE_AND_SNEAK_OUT_TO_PLAY"),
        {
          Happiness: 3,
          Health: -8,
        },
        L("LIFE_AND_I_SNEAKED_OUT_TO_PLAY"),
        0.5,
        {
          Happiness: 4,
        },
        L("LIFE_AND_I_SNEAKED_OUT_TO_PLAY_2"),
      ],
    ],
  ],
  [
    7,
    12,
    L("LIFE_AND_PEPPERMINT_STICK"),
    "1f36d",
    L("LIFE_AND_THE_GENERAL_STORE"),
    L("LIFE_AND_THE_STOREKEEPER_OFFERS_YOU_A"),
    [
      [
        L("LIFE_AND_SWEEP_THE_PORCH"),
        {
          Happiness: 5,
          Respect: 2,
        },
        L("LIFE_AND_I_SWEPT_THE_STORE_PORCH"),
      ],
      [
        L("LIFE_AND_ASK_FOR_A_PENNY_INSTEAD"),
        {
          money: 1,
        },
        L("LIFE_AND_I_SWEPT_THE_PORCH_FOR"),
      ],
    ],
  ],
  [
    7,
    12,
    L("LIFE_AND_TREE_HOUSE"),
    "1f333",
    "peer",
    "{n} wants to nail boards up the big oak and build a lookout.",
    [
      [
        L("PARENT_EVENTS_BUILD_IT_TOGETHER"),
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
        L("LIFE_AND_A_BOARD_GAVE_WAY_AND"),
      ],
      [
        L("LIFE_AND_KEEP_WATCH_BELOW"),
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
    L("LIFE_AND_LAMP_CHIMNEY"),
    "1fa94",
    L("LIFE_AND_YOUR_MOTHER"),
    L("LIFE_AND_IT_IS_YOUR_JOB_TO"),
    [
      [
        L("LIFE_AND_POLISH_THEM_CLEAN"),
        {
          Respect: 2,
        },
        L("LIFE_AND_I_POLISHED_EVERY_LAMP_CHIMNEY"),
      ],
      [
        L("LIFE_AND_RUSH_IT"),
        {},
        L("LIFE_AND_I_RUSHED_THROUGH_THE_LAMP"),
        0.6,
        {
          Health: -3,
          Respect: -2,
        },
        L("LIFE_AND_I_DROPPED_A_LAMP_CHIMNEY"),
      ],
    ],
  ],
  [
    7,
    12,
    L("LIFE_AND_MUD_PIES"),
    "1f967",
    "peer",
    "{n} has set up a bakery of mud pies along the fence and wants you to buy one with a button.",
    [
      [
        L("LIFE_AND_BUY_A_PIE"),
        {
          Happiness: 5,
          friend: 1,
        },
        "I bought a mud pie from {n} with my best button.",
      ],
      [
        L("LIFE_AND_OPEN_A_RIVAL_BAKERY"),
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
    L("LIFE_AND_LOST_MITTEN"),
    "1f9e4",
    L("LIFE_AND_YOUR_MOTHER"),
    L("LIFE_AND_YOU_CAME_HOME_FROM_SCHOOL"),
    [
      [
        L("LIFE_AND_GO_BACK_AND_LOOK"),
        {
          Respect: 2,
          Health: -1,
        },
        L("LIFE_AND_I_TRUDGED_BACK_THROUGH_THE"),
      ],
      [
        FL_I18N.L("KID_EVENTS_CONFESS"),
        {
          Happiness: -3,
        },
        L("LIFE_AND_I_CONFESSED_AND_MOTHER_SIGHED"),
      ],
    ],
  ],
  [
    8,
    11,
    L("LIFE_AND_ROPE_SWING"),
    "1f333",
    "peer",
    "{n} has tied a rope swing to the sycamore over the creek.",
    [
      [
        L("LIFE_AND_SWING_OUT_AND_LET_GO"),
        {
          Happiness: 8,
          friend: 1,
        },
        L("LIFE_AND_I_SWUNG_OUT_OVER_THE"),
        0.8,
        {
          Health: -5,
        },
        L("LIFE_AND_I_LET_GO_TOO_EARLY"),
      ],
      [L("KID_EVENTS_JUST_WATCH"), {}, "I watched {n} swing over the creek."],
    ],
  ],
  [
    8,
    12,
    L("LIFE_AND_SCARLET_FEVER_QUARANTINE"),
    "1f6ab",
    L("LIFE_AND_THE_HEALTH_OFFICER"),
    L("LIFE_AND_THE_HEALTH_OFFICER_NAILED_A"),
    [
      [
        L("LIFE_AND_LEAVE_FOOD_ON_THE_STEP"),
        {
          Respect: 4,
        },
        L("LIFE_AND_I_LEFT_A_BASKET_OF"),
      ],
      [
        L("LIFE_AND_STAY_FAR_AWAY"),
        {
          Health: 1,
        },
        L("LIFE_AND_I_CROSSED_THE_ROAD_EVERY"),
      ],
    ],
  ],
  [
    8,
    12,
    L("LIFE_AND_GEOGRAPHY_BEE"),
    "1f5fa-fe0f",
    L("LIFE_AND_THE_SCHOOLMISTRESS"),
    L("LIFE_AND_THE_SCHOOLMISTRESS_ASKS_YOU_TO"),
    [
      [
        L("LIFE_AND_POINT_BOLDLY"),
        {
          Smarts: 3,
          Respect: 2,
        },
        L("LIFE_AND_I_FOUND_CONSTANTINOPLE_ON_THE"),
        0.5,
        {
          Happiness: -3,
        },
        L("LIFE_AND_I_POINTED_TO_SPAIN_AND"),
      ],
      [
        L("MILEV_GREENBERETS_ADMIT_YOU_DON_T_KNOW"),
        {
          Smarts: 1,
        },
        L("LIFE_AND_I_ADMITTED_I_DIDN_T"),
      ],
    ],
  ],
  [
    8,
    12,
    L("LIFE_AND_PLOWING_LESSON"),
    "1f402",
    L("LIFE_AND_YOUR_FATHER"),
    L("LIFE_AND_FATHER_SAYS_IT_IS_TIME"),
    [
      [
        L("LIFE_AND_GRIP_THE_HANDLES"),
        {
          Health: 3,
          Respect: 3,
        },
        L("LIFE_AND_I_PLOWED_MY_FIRST_CROOKED"),
      ],
      [
        L("LIFE_AND_ASK_TO_DRIVE_THE_TEAM"),
        {
          Smarts: 2,
        },
        L("LIFE_AND_I_DROVE_THE_OXEN_WHILE"),
      ],
    ],
  ],
  [
    8,
    12,
    L("LIFE_AND_WASPS_NEST"),
    "1f41d",
    "peer",
    "{n} dares you to knock down the wasps' nest under the barn eaves.",
    [
      [
        L("KID_SOCIAL_KNOCK_IT_DOWN"),
        {
          Respect: 3,
        },
        L("LIFE_AND_I_KNOCKED_DOWN_THE_WASPS"),
        0.4,
        {
          Health: -6,
          Happiness: -4,
        },
        L("LIFE_AND_THE_WASPS_CHASED_ME_DOWN"),
      ],
      [
        FL_I18N.L("MILEV_GENERAL_REFUSE"),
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
    L("LIFE_AND_BUTCHERING_DAY"),
    "1f356",
    L("LIFE_AND_YOUR_FATHER"),
    L("LIFE_AND_IT_IS_BUTCHERING_DAY_AND"),
    [
      [
        L("LIFE_AND_TURN_THE_SAUSAGE_GRINDER"),
        {
          Respect: 3,
          Health: 1,
        },
        L("LIFE_AND_I_TURNED_THE_SAUSAGE_GRINDER"),
      ],
      [
        L("LIFE_AND_HIDE_IN_THE_HOUSE"),
        {
          Happiness: -1,
        },
        L("LIFE_AND_I_HID_IN_THE_HOUSE"),
      ],
    ],
  ],
  [
    8,
    12,
    L("LIFE_AND_PENMANSHIP_PRIZE"),
    "1f3c6",
    L("LIFE_AND_THE_SCHOOLMASTER"),
    L("LIFE_AND_THE_SCHOOLMASTER_IS_GIVING_A"),
    [
      [
        L("MILEV_GREENBERETS_PRACTICE_EVERY_NIGHT"),
        {
          Smarts: 3,
          Respect: 3,
        },
        L("LIFE_AND_I_PRACTICED_EVERY_NIGHT_AND"),
        0.5,
        {
          Happiness: -2,
        },
        L("LIFE_AND_I_PRACTICED_HARD_BUT_THE"),
      ],
      [L("MILEV_GENERAL_DON_T_BOTHER"), {}, L("LIFE_AND_I_DIDN_T_ENTER_THE")],
    ],
  ],
  [
    8,
    13,
    L("LIFE_AND_PONY_RIDE"),
    "1f40e",
    L("LIFE_AND_YOUR_UNCLE"),
    L("LIFE_AND_YOUR_UNCLE_LETS_YOU_RIDE"),
    [
      [
        L("LIFE_AND_TROT_ALONG"),
        {
          Happiness: 7,
        },
        L("LIFE_AND_I_RODE_MY_UNCLE_S"),
      ],
      [
        FL_I18N.L("LIFE_AND_GALLOP"),
        {
          Happiness: 9,
        },
        L("LIFE_AND_I_GALLOPED_THE_PONY_ACROSS"),
        0.7,
        {
          Health: -6,
        },
        L("LIFE_AND_THE_PONY_BUCKED_AND_I"),
      ],
    ],
  ],
  [
    8,
    13,
    L("LIFE_AND_BEE_TREE"),
    "1f41d",
    L("LIFE_AND_YOUR_GRANDFATHER"),
    L("LIFE_AND_GRANDFATHER_FOUND_A_BEE_TREE"),
    [
      [
        L("LIFE_AND_HELP_SMOKE_THE_BEES"),
        {
          Happiness: 6,
          Smarts: 2,
        },
        L("LIFE_AND_I_HELPED_GRANDFATHER_SMOKE_OUT"),
        0.7,
        {
          Health: -4,
        },
        L("LIFE_AND_THE_BEES_GOT_ME_ON"),
      ],
      [
        L("LIFE_AND_WAIT_AT_A_DISTANCE"),
        {
          Happiness: 4,
        },
        L("LIFE_AND_I_WAITED_BACK_WHILE_GRANDFATHER"),
      ],
    ],
  ],
  [
    8,
    13,
    L("LIFE_AND_ARITHMETIC_SLATE"),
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
        L("LIFE_AND_THE_SCHOOLMASTER_CAUGHT_US_AND"),
      ],
      [
        L("LIFE_AND_COVER_YOUR_SLATE"),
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
    L("LIFE_AND_THANKSGIVING_TURKEY"),
    "1f983",
    L("LIFE_AND_YOUR_FATHER"),
    L("LIFE_AND_FATHER_SAYS_YOU_MAY_HELP"),
    [
      [
        L("LIFE_AND_CHASE_IT_DOWN"),
        {
          Happiness: 6,
          Health: 2,
        },
        L("LIFE_AND_I_CHASED_THE_THANKSGIVING_TURKEY"),
      ],
      [
        L("FAMILY_EVENTS_LET_IT_ESCAPE"),
        {
          Happiness: 4,
          Respect: -3,
        },
        L("LIFE_AND_I_LET_THE_TURKEY_SLIP"),
      ],
    ],
  ],
  [
    8,
    14,
    L("LIFE_AND_SNAKE_OIL_WAGON"),
    "1f9ea",
    L("LIFE_AND_MEDICINE_SHOW"),
    L("LIFE_AND_THE_MEDICINE_SHOW_HAS_A"),
    [
      [
        L("LIFE_AND_SPEND_YOUR_PENNIES"),
        {
          money: -5,
          Happiness: 3,
        },
        L("LIFE_AND_I_SPENT_MY_PENNIES_ON"),
      ],
      [
        L("LIFE_AND_LAUGH_AT_HIM"),
        {
          Happiness: 4,
          Smarts: 1,
        },
        L("LIFE_AND_I_LAUGHED_AT_THE_MEDICINE"),
      ],
    ],
  ],
  [
    9,
    12,
    L("LIFE_AND_LYCEUM_DEBATE"),
    "1f5e3-fe0f",
    L("LIFE_AND_THE_SCHOOLMASTER"),
    L("LIFE_AND_THE_SCHOOLMASTER_HAS_YOU_DEBATE"),
    [
      [
        L("LIFE_AND_ARGUE_FOR_THE_PEN"),
        {
          Smarts: 4,
          Respect: 3,
        },
        L("LIFE_AND_I_ARGUED_FOR_THE_PEN"),
        0.6,
        {
          Happiness: -3,
        },
        L("LIFE_AND_I_LOST_MY_PLACE_AND"),
      ],
      [
        L("LIFE_AND_ARGUE_FOR_THE_SWORD"),
        {
          Smarts: 3,
          Happiness: 3,
        },
        L("LIFE_AND_I_ARGUED_FOR_THE_SWORD"),
      ],
    ],
  ],
  [
    9,
    12,
    L("LIFE_AND_BREAKING_THE_COLT"),
    "1f40e",
    L("LIFE_AND_YOUR_UNCLE"),
    L("LIFE_AND_YOUR_UNCLE_IS_BREAKING_A"),
    [
      [
        L("LIFE_AND_HOLD_ON_TIGHT"),
        {
          Respect: 3,
          Health: 1,
        },
        L("LIFE_AND_I_HELD_THE_COLT_STEADY"),
        0.6,
        {
          Health: -6,
        },
        L("LIFE_AND_THE_COLT_YANKED_ME_OFF"),
      ],
      [L("LIFE_AND_CLIMB_THE_FENCE"), {}, L("LIFE_AND_I_WATCHED_FROM_THE_TOP")],
    ],
  ],
  [
    9,
    12,
    L("LIFE_AND_FEVER_AND_AGUE"),
    "1f912",
    L("LIFE_AND_THE_DOCTOR"),
    L("LIFE_AND_YOU_HAVE_THE_SHAKES_AND"),
    [
      [
        L("LIFE_AND_TAKE_THE_QUININE"),
        {
          Health: 2,
          money: -10,
          Happiness: -2,
        },
        L("LIFE_AND_I_TOOK_BITTER_QUININE_AND"),
      ],
      [
        L("MILEV_GENERAL_TOUGH_IT_OUT"),
        {
          Health: -6,
        },
        L("LIFE_AND_I_SHOOK_WITH_THE_AGUE"),
      ],
    ],
  ],
  [
    9,
    13,
    L("LIFE_AND_CORN_DODGERS"),
    "1f33e",
    L("LIFE_AND_YOUR_MOTHER"),
    L("LIFE_AND_MOTHER_IS_TEACHING_YOU_TO"),
    [
      [
        L("LIFE_AND_BAKE_A_BATCH"),
        {
          Smarts: 2,
          Respect: 2,
        },
        L("LIFE_AND_I_BAKED_A_BATCH_OF"),
        0.6,
        {
          Happiness: -2,
        },
        L("LIFE_AND_MY_CORN_DODGERS_CAME_OUT"),
      ],
      [
        L("LIFE_AND_EAT_THE_BATTER"),
        {
          Happiness: 4,
        },
        L("LIFE_AND_I_ATE_HALF_THE_BATTER"),
      ],
    ],
  ],
  [
    9,
    13,
    L("LIFE_AND_CAUGHT_FIBBING"),
    "1f62e",
    L("LIFE_AND_YOUR_FATHER"),
    L("LIFE_AND_FATHER_FOUND_OUT_YOU_SAID"),
    [
      [
        L("LIFE_AND_OWN_UP"),
        {
          Respect: 2,
          Happiness: -3,
        },
        L("LIFE_AND_I_OWNED_UP_TO_FIBBING"),
      ],
      [
        L("LIFE_AND_KEEP_LYING"),
        {
          Respect: -4,
        },
        L("LIFE_AND_I_KEPT_LYING_AND_FATHER"),
      ],
    ],
  ],
  [
    9,
    13,
    L("LIFE_AND_RACCOON_KIT"),
    "1f99d",
    L("LIFE_AND_THE_WOODS"),
    L("LIFE_AND_YOU_FOUND_A_BABY_RACCOON"),
    [
      [
        L("LIFE_AND_RAISE_IT"),
        {
          Happiness: 8,
        },
        L("LIFE_AND_I_RAISED_THE_BABY_RACCOON"),
        0.6,
        {
          Respect: -2,
        },
        L("LIFE_AND_THE_RACCOON_GOT_LOOSE_AND"),
      ],
      [
        L("LIFE_AND_LEAVE_IT_BE"),
        {
          Happiness: -2,
        },
        L("LIFE_AND_I_LEFT_THE_BABY_RACCOON"),
      ],
    ],
  ],
  [
    9,
    13,
    L("LIFE_AND_PRAIRIE_FIRE"),
    "1f525",
    L("LIFE_AND_THE_WEATHER"),
    L("LIFE_AND_SMOKE_ON_THE_HORIZON_MEANS"),
    [
      [
        L("LIFE_AND_HELP_PLOW_A_FIREBREAK"),
        {
          Respect: 5,
          Health: -2,
        },
        L("LIFE_AND_I_HELPED_FATHER_PLOW_A"),
      ],
      [
        L("LIFE_AND_WET_THE_ROOF"),
        {
          Respect: 3,
        },
        L("LIFE_AND_I_CARRIED_BUCKETS_TO_WET"),
      ],
    ],
  ],
  [
    9,
    14,
    L("LIFE_AND_FIDDLE_LESSONS"),
    "1f3bb",
    L("LIFE_AND_YOUR_GRANDFATHER"),
    L("LIFE_AND_GRANDFATHER_TAKES_HIS_OLD_FIDDLE"),
    [
      [
        L("LIFE_AND_LEARN_A_REEL"),
        {
          Smarts: 3,
          Happiness: 5,
        },
        L("LIFE_AND_I_LEARNED_TO_SAW_OUT"),
      ],
      [
        L("LIFE_AND_JUST_LISTEN"),
        {
          Happiness: 4,
        },
        L("LIFE_AND_I_LISTENED_TO_GRANDFATHER_PLAY"),
      ],
    ],
  ],
  [
    9,
    14,
    L("LIFE_AND_CAMP_MEETING"),
    "26ea",
    L("LIFE_AND_THE_PREACHER"),
    L("LIFE_AND_THE_WHOLE_COUNTY_HAS_GATHERED"),
    [
      [
        L("LIFE_AND_GO_TO_THE_MOURNERS_BENCH"),
        {
          Respect: 4,
          Happiness: 2,
        },
        L("LIFE_AND_I_WENT_UP_TO_THE"),
      ],
      [
        L("LIFE_AND_SNEAK_OFF_WITH_THE_OTHER"),
        {
          Happiness: 6,
          Respect: -2,
        },
        L("LIFE_AND_I_SNEAKED_OFF_TO_PLAY"),
      ],
    ],
  ],
  [
    9,
    14,
    L("LIFE_AND_CORNET_BAND"),
    "1f941",
    L("LIFE_AND_THE_BANDMASTER"),
    L("LIFE_AND_THE_TOWN_CORNET_BAND_NEEDS"),
    [
      [
        L("FAMILY_EVENTS_JOIN_THE_BAND"),
        {
          Happiness: 6,
          Respect: 3,
        },
        L("LIFE_AND_I_BEAT_THE_DRUM_FOR"),
      ],
      [FL_I18N.L("MILEV_GREENBERETS_DECLINE"), {}, L("LIFE_AND_I_TURNED_DOWN_THE_CORNET")],
    ],
  ],
  [
    10,
    13,
    FL_I18N.L("LIFE_AND_SLINGSHOT"),
    "1f52b",
    "peer",
    "{n} has a forked-stick slingshot and wants to show you how to knock tin cans off the fence.",
    [
      [
        L("LIFE_AND_TAKE_A_SHOT"),
        {
          Happiness: 6,
          friend: 1,
        },
        "I knocked three cans off the fence with {n}'s slingshot.",
        0.7,
        {
          Respect: -4,
        },
        L("LIFE_AND_I_MISSED_THE_CAN_AND"),
      ],
      [
        L("LIFE_AND_AIM_AT_BIRDS"),
        {
          Respect: -2,
          Happiness: 2,
        },
        L("LIFE_AND_I_SHOT_PEBBLES_AT_THE"),
      ],
    ],
  ],
  [
    10,
    13,
    FL_I18N.L("LIFE_AND_SMOKEHOUSE"),
    "1f356",
    L("LIFE_AND_YOUR_FATHER"),
    L("LIFE_AND_FATHER_SAYS_YOU_MUST_KEEP"),
    [
      [
        L("LIFE_AND_TEND_IT_ALL_NIGHT"),
        {
          Respect: 4,
          Health: -2,
        },
        L("LIFE_AND_I_TENDED_THE_SMOKEHOUSE_FIRE"),
      ],
      [
        L("LIFE_AND_DOZE_OFF"),
        {
          Respect: -3,
        },
        L("LIFE_AND_I_DOZED_OFF_AND_THE"),
      ],
    ],
  ],
  [
    10,
    13,
    L("LIFE_AND_WRITING_TO_A_PEN_PAL"),
    "1f4e8",
    L("LIFE_AND_THE_SCHOOLMISTRESS"),
    L("LIFE_AND_THE_SCHOOLMISTRESS_ARRANGED_FOR_THE"),
    [
      [
        L("LIFE_AND_WRITE_ABOUT_THE_FARM"),
        {
          Smarts: 3,
          Happiness: 3,
        },
        L("LIFE_AND_I_WROTE_A_LETTER_TO"),
      ],
      [
        L("LIFE_AND_TELL_TALL_TALES"),
        {
          Happiness: 5,
        },
        L("LIFE_AND_I_WROTE_THAT_I_WRESTLED"),
      ],
    ],
  ],
  [
    10,
    14,
    L("LIFE_AND_MUSTER_DAY"),
    "1f396-fe0f",
    L("LIFE_AND_THE_MILITIA"),
    L("LIFE_AND_IT_IS_MILITIA_MUSTER_DAY"),
    [
      [
        L("LIFE_AND_MARCH_ALONGSIDE"),
        {
          Happiness: 6,
        },
        L("LIFE_AND_I_MARCHED_BESIDE_THE_MILITIA"),
      ],
      [
        L("LIFE_AND_SELL_THEM_LEMONADE"),
        {
          money: 5,
          Smarts: 1,
        },
        L("LIFE_AND_I_SOLD_LEMONADE_TO_THE"),
      ],
    ],
  ],
  [
    10,
    14,
    L("LIFE_AND_BARN_CAT_KITTENS"),
    "1f408",
    L("LIFE_AND_YOUR_FATHER"),
    L("LIFE_AND_FATHER_SAYS_THERE_ARE_TOO"),
    [
      [
        L("LIFE_AND_FIND_THEM_HOMES"),
        {
          Respect: 4,
          Happiness: 3,
        },
        L("LIFE_AND_I_FOUND_HOMES_FOR_EVERY"),
      ],
      [
        L("LIFE_AND_HIDE_THEM_IN_THE_LOFT"),
        {
          Happiness: 4,
          Respect: -2,
        },
        L("LIFE_AND_I_HID_THE_KITTENS_IN"),
      ],
    ],
  ],
  [
    10,
    14,
    L("LIFE_AND_FIRST_RIFLE"),
    "1f52b",
    L("LIFE_AND_YOUR_FATHER"),
    L("LIFE_AND_FATHER_HANDS_YOU_AN_OLD"),
    [
      [
        L("LIFE_AND_SHOOT_AT_A_TARGET"),
        {
          Smarts: 2,
          Respect: 3,
        },
        L("LIFE_AND_I_HIT_THE_TARGET_ON"),
      ],
      [
        L("LIFE_AND_GO_AFTER_SQUIRRELS"),
        {
          Happiness: 5,
          Respect: 2,
        },
        L("LIFE_AND_I_BROUGHT_HOME_TWO_SQUIRRELS"),
        0.5,
        {
          Happiness: -2,
        },
        L("LIFE_AND_I_CAME_HOME_WITH_NOTHING"),
      ],
    ],
  ],
  [
    10,
    14,
    L("LIFE_AND_TAFFY_PULL"),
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
        L("LIFE_AND_EAT_IT_WARM"),
        {
          Happiness: 5,
          Health: -1,
        },
        L("LIFE_AND_I_ATE_THE_TAFFY_WHILE"),
      ],
    ],
  ],
  [
    10,
    14,
    L("LIFE_AND_TELEGRAPH_KEY"),
    "2709-fe0f",
    L("LIFE_AND_THE_TELEGRAPH_OFFICE"),
    L("LIFE_AND_THE_TELEGRAPH_OPERATOR_LETS_YOU"),
    [
      [
        L("LIFE_AND_LEARN_THE_CODE"),
        {
          Smarts: 4,
          Happiness: 4,
        },
        L("LIFE_AND_I_LEARNED_MORSE_CODE_FROM"),
      ],
      [
        L("LIFE_AND_TAP_NONSENSE"),
        {
          Happiness: 3,
        },
        L("LIFE_AND_I_TAPPED_OUT_NONSENSE_AND"),
      ],
    ],
  ],
  [
    10,
    15,
    L("LIFE_AND_WALKING_TO_SCHOOL"),
    "1f97e",
    L("LIFE_AND_THE_WEATHER"),
    L("LIFE_AND_THE_SNOW_IS_UP_TO"),
    [
      [
        L("LIFE_AND_TRUDGE_THROUGH_IT"),
        {
          Health: 3,
          Respect: 3,
          Smarts: 1,
        },
        L("LIFE_AND_I_TRUDGED_THREE_MILES_THROUGH"),
      ],
      [
        L("KID_EVENTS_STAY_HOME"),
        {
          Happiness: 3,
        },
        L("LIFE_AND_I_STAYED_HOME_BY_THE"),
      ],
    ],
  ],
  [
    10,
    15,
    L("LIFE_AND_STOLEN_WATERMELON"),
    "1f34e",
    "peer",
    "{n} wants to sneak into the deacon's melon patch after dark.",
    [
      [
        L("MILEV_GREENBERETS_GO_ALONG"),
        {
          Happiness: 7,
          friend: 1,
        },
        "I ate stolen watermelon by the creek with {n}.",
        0.6,
        {
          Respect: -5,
        },
        L("LIFE_AND_THE_DEACON_CAUGHT_US_AND"),
      ],
      [
        FL_I18N.L("MILEV_GENERAL_REFUSE"),
        {
          Respect: 2,
        },
        L("LIFE_AND_I_SAID_NO_TO_STEALING"),
      ],
    ],
  ],
  [
    11,
    14,
    L("LIFE_AND_CORN_SHUCK_MATTRESS"),
    "1f6cf-fe0f",
    L("LIFE_AND_YOUR_MOTHER"),
    L("LIFE_AND_MOTHER_SAYS_IT_IS_TIME"),
    [
      [
        L("LIFE_AND_STUFF_THEM_FULL"),
        {
          Respect: 2,
          Health: 1,
        },
        L("LIFE_AND_I_RESTUFFED_THE_MATTRESSES_AND"),
      ],
      [
        L("LIFE_AND_JUMP_ON_THE_PILE"),
        {
          Happiness: 6,
        },
        L("LIFE_AND_I_JUMPED_IN_THE_PILE"),
      ],
    ],
  ],
  [
    11,
    14,
    L("LIFE_AND_COUSIN_FROM_THE_CITY"),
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
    L("LIFE_AND_SPELLING_BOOK"),
    "1f4d6",
    L("LIFE_AND_THE_SCHOOLMASTER"),
    L("LIFE_AND_THE_SCHOOLMASTER_SAYS_ANYONE_WHO"),
    [
      [
        L("LIFE_AND_SPELL_THEM_ALL"),
        {
          Smarts: 4,
        },
        L("LIFE_AND_I_SPELLED_EVERY_WORD_AND"),
        0.4,
        {
          Happiness: -2,
        },
        L("LIFE_AND_I_MISSED_PHTHISIC_AND_STAYED"),
      ],
      [L("LIFE_AND_DON_T_TRY"), {}, L("LIFE_AND_I_DIDN_T_EVEN_TRY")],
    ],
  ],
  [
    11,
    15,
    L("LIFE_AND_RIVERBOAT_WHISTLE"),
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
        L("LIFE_AND_DREAM_ABOUT_IT_TOGETHER"),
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
    L("LIFE_AND_CATTLE_DRIVE"),
    "1f402",
    L("LIFE_AND_YOUR_UNCLE"),
    L("LIFE_AND_YOUR_UNCLE_IS_DRIVING_CATTLE"),
    [
      [
        L("LIFE_AND_RIDE_DRAG"),
        {
          Health: 2,
          Respect: 4,
          money: 20,
        },
        L("LIFE_AND_I_RODE_DRAG_ON_THE"),
      ],
      [L("KID_EVENTS_STAY_HOME"), {}, L("LIFE_AND_I_STAYED_HOME_FROM_THE")],
    ],
  ],
  [
    11,
    15,
    FL_I18N.L("LIFE_AND_TYPHOID"),
    "1f912",
    L("LIFE_AND_THE_DOCTOR"),
    L("LIFE_AND_YOU_HAVE_A_FEVER_THAT"),
    [
      [
        L("LIFE_AND_REST_AND_PRAY"),
        {
          Health: -8,
          Happiness: -4,
        },
        L("LIFE_AND_I_LAY_ABED_FOR_WEEKS"),
      ],
      [
        L("LIFE_AND_DRINK_ONLY_BOILED_WATER"),
        {
          Health: -4,
          Smarts: 1,
        },
        L("LIFE_AND_I_DRANK_ONLY_BOILED_WATER"),
      ],
    ],
  ],
  [
    11,
    15,
    L("LIFE_AND_BOX_SOCIAL"),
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
        L("WALMART_ROLE_PRETEND_NOT_TO_NOTICE"),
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
    L("LIFE_AND_HAYING_SEASON"),
    "1f33e",
    L("LIFE_AND_YOUR_FATHER"),
    L("LIFE_AND_THE_HAY_IS_CUT_AND"),
    [
      [
        L("LIFE_AND_PITCH_HAY_TILL_DARK"),
        {
          Health: 3,
          Respect: 4,
        },
        L("LIFE_AND_I_PITCHED_HAY_UNTIL_THE"),
      ],
      [
        L("LIFE_AND_RIDE_THE_HAY_WAGON"),
        {
          Happiness: 5,
        },
        L("LIFE_AND_I_RODE_ON_TOP_OF"),
      ],
    ],
  ],
  [
    12,
    15,
    FL_I18N.L("LIFE_AND_CONFIRMATION"),
    "26ea",
    L("LIFE_AND_THE_PREACHER"),
    L("LIFE_AND_THE_PREACHER_SAYS_YOU_ARE"),
    [
      [
        L("LIFE_AND_STUDY_THE_CATECHISM"),
        {
          Smarts: 2,
          Respect: 4,
        },
        L("LIFE_AND_I_STUDIED_THE_CATECHISM_AND"),
      ],
      [
        L("LIFE_AND_ASK_HARD_QUESTIONS"),
        {
          Smarts: 3,
          Respect: -2,
        },
        L("LIFE_AND_I_ASKED_THE_PREACHER_QUESTIONS"),
      ],
    ],
  ],
  [
    12,
    15,
    L("LIFE_AND_MENDING_FENCES"),
    "1f6a7",
    L("LIFE_AND_YOUR_FATHER"),
    L("LIFE_AND_THE_COWS_BROKE_THROUGH_THE"),
    [
      [
        L("LIFE_AND_MEND_IT_RIGHT"),
        {
          Health: 2,
          Respect: 3,
        },
        L("LIFE_AND_I_MENDED_THE_FENCE_AND"),
      ],
      [
        L("LIFE_AND_PATCH_IT_QUICKLY"),
        {},
        L("LIFE_AND_I_PATCHED_THE_FENCE_QUICKLY"),
        0.5,
        {
          Respect: -3,
        },
        L("LIFE_AND_THE_COWS_GOT_OUT_AGAIN"),
      ],
    ],
  ],
  [
    12,
    15,
    L("LIFE_AND_STEALING_A_SMOKE"),
    "1f6ac",
    "peer",
    "{n} rolled a cigarette from corn silk and dried leaves behind the barn.",
    [
      [
        L("LIFE_AND_TRY_A_PUFF"),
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
    L("LIFE_AND_SINGING_SCHOOL"),
    "1f3b6",
    L("LIFE_AND_THE_SINGING_MASTER"),
    L("LIFE_AND_A_SINGING_MASTER_HAS_COME"),
    [
      [
        L("LIFE_AND_SING_THE_ALTO_PART"),
        {
          Happiness: 6,
          Smarts: 2,
        },
        L("LIFE_AND_I_LEARNED_THE_ALTO_PART"),
      ],
      [
        L("LIFE_AND_SIT_BY_YOUR_SWEETHEART"),
        {
          Happiness: 7,
        },
        L("LIFE_AND_I_SAT_BY_MY_SWEETHEART"),
      ],
    ],
  ],
  [
    12,
    16,
    L("LIFE_AND_KEROSENE_LAMP_FIRE"),
    "1f525",
    L("LIFE_AND_THE_KITCHEN"),
    L("LIFE_AND_YOU_KNOCKED_OVER_A_KEROSENE"),
    [
      [
        L("LIFE_AND_SMOTHER_IT_WITH_A_RUG"),
        {
          Respect: 4,
        },
        L("LIFE_AND_I_SMOTHERED_THE_LAMP_FIRE"),
      ],
      [
        L("LIFE_AND_RUN_FOR_WATER"),
        {},
        L("LIFE_AND_I_RAN_FOR_WATER_AND"),
        0.5,
        {
          Health: -6,
        },
        L("LIFE_AND_I_RAN_BACK_WITH_WATER"),
      ],
    ],
  ],
  [
    12,
    16,
    L("LIFE_AND_SHOOTING_MATCH"),
    "1f52b",
    L("LIFE_AND_THE_TOWN"),
    L("LIFE_AND_THE_TOWN_IS_HOLDING_A"),
    [
      [
        L("LIFE_AND_ENTER_THE_MATCH"),
        {
          Happiness: 6,
          Respect: 3,
        },
        L("LIFE_AND_I_WON_A_TURKEY_AT"),
        0.3,
        {
          Happiness: -2,
        },
        L("LIFE_AND_I_MISSED_THE_MARK_AT"),
      ],
      [FL_I18N.L("SCHOOL_EVENTS_WATCH"), {}, L("LIFE_AND_I_WATCHED_THE_GROWN_MEN")],
    ],
  ],
  [
    12,
    16,
    L("LIFE_AND_HIRED_GIRL"),
    "1f9f9",
    L("LIFE_AND_A_NEIGHBOR"),
    L("LIFE_AND_A_WEALTHY_NEIGHBOR_NEEDS_A"),
    [
      [
        L("LIFE_AND_TAKE_THE_WORK"),
        {
          money: 40,
          Health: -2,
        },
        L("LIFE_AND_I_WORKED_AS_A_HIRED"),
      ],
      [L("KID_EVENTS_STAY_HOME"), {}, L("LIFE_AND_I_STAYED_HOME_AND_HELPED")],
    ],
  ],
  [
    12,
    16,
    L("LIFE_AND_MAIL_ORDER_CATALOG"),
    "1f4d2",
    L("LIFE_AND_THE_POST_OFFICE"),
    L("LIFE_AND_THE_NEW_MAIL_ORDER_CATALOG"),
    [
      [
        L("LIFE_AND_WISH_OVER_EVERY_PAGE"),
        {
          Happiness: 5,
        },
        L("LIFE_AND_I_SPENT_THE_EVENING_WISHING"),
      ],
      [
        L("LIFE_AND_SAVE_UP_FOR_A_POCKETKNIFE"),
        {
          money: -10,
          Happiness: 6,
        },
        L("LIFE_AND_I_SAVED_MY_COINS_AND"),
      ],
    ],
  ],
  [
    12,
    16,
    L("LIFE_AND_GRADUATION_RECITAL"),
    "1f393",
    L("LIFE_AND_THE_SCHOOLMASTER"),
    L("LIFE_AND_YOU_FINISHED_THE_EIGHTH_READER"),
    [
      [
        L("LIFE_AND_GIVE_THE_SPEECH"),
        {
          Smarts: 3,
          Respect: 5,
        },
        L("LIFE_AND_I_GAVE_THE_CLOSING_SPEECH"),
        0.6,
        {
          Happiness: -4,
        },
        L("LIFE_AND_I_FROZE_HALFWAY_THROUGH_MY"),
      ],
      [L("LIFE_AND_LET_SOMEONE_ELSE"), {}, L("LIFE_AND_I_LET_ANOTHER_PUPIL_GIVE")],
    ],
  ],
  [
    13,
    16,
    L("LIFE_AND_COURTING_CANDLE"),
    "1f56f-fe0f",
    "peer",
    "{n} has come calling, and your father lit a short candle; the visit lasts only as long as it burns.",
    [
      [
        L("LIFE_AND_TALK_FAST"),
        {
          Happiness: 7,
          friend: 1,
        },
        "I talked with {n} as fast as I could before the candle died.",
      ],
      [
        L("LIFE_AND_SIT_IN_SHY_SILENCE"),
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
    L("LIFE_AND_BARN_RAISING_LUNCH"),
    "1f35e",
    L("LIFE_AND_YOUR_MOTHER"),
    L("LIFE_AND_THE_NEIGHBORS_ARE_RAISING_A"),
    [
      [
        L("LIFE_AND_CARRY_THE_DINNER_PAILS"),
        {
          Respect: 4,
          Health: 1,
        },
        L("LIFE_AND_I_CARRIED_DINNER_PAILS_TO"),
      ],
      [
        L("LIFE_AND_CLIMB_THE_FRAME"),
        {
          Happiness: 6,
        },
        L("LIFE_AND_I_CLIMBED_THE_BARN_FRAME"),
        0.7,
        {
          Health: -7,
        },
        L("LIFE_AND_I_FELL_FROM_THE_BARN"),
      ],
    ],
  ],
  [
    13,
    16,
    L("LIFE_AND_DANCE_LESSONS"),
    "1f483",
    L("LIFE_AND_THE_DANCING_MASTER"),
    L("LIFE_AND_A_TRAVELING_DANCING_MASTER_IS"),
    [
      [
        L("LIFE_AND_TAKE_LESSONS"),
        {
          Happiness: 6,
          Looks: 1,
          money: -5,
        },
        L("LIFE_AND_I_LEARNED_THE_WALTZ_FROM"),
      ],
      [
        L("LIFE_AND_MOCK_THE_DANCERS"),
        {
          Happiness: 3,
          Respect: -2,
        },
        L("LIFE_AND_I_STOOD_IN_THE_CORNER"),
      ],
    ],
  ],
  [
    13,
    16,
    L("LIFE_AND_NORMAL_SCHOOL"),
    "1f4da",
    L("LIFE_AND_THE_SCHOOLMASTER"),
    L("LIFE_AND_THE_SCHOOLMASTER_THINKS_YOU_COULD"),
    [
      [
        L("LIFE_AND_STUDY_HARD_FOR_IT"),
        {
          Smarts: 5,
          Happiness: 2,
        },
        L("LIFE_AND_I_STUDIED_EVERY_NIGHT_HOPING"),
      ],
      [
        L("LIFE_AND_SAY_THE_FARM_NEEDS_YOU"),
        {
          Respect: 2,
        },
        L("LIFE_AND_I_TOLD_THE_SCHOOLMASTER_THE"),
      ],
    ],
  ],
  [
    13,
    17,
    L("LIFE_AND_CANNING_SEASON"),
    "1f9fa",
    L("LIFE_AND_YOUR_MOTHER"),
    L("LIFE_AND_THE_KITCHEN_IS_STEAMING_WITH"),
    [
      [
        L("LIFE_AND_PUT_UP_EVERY_JAR"),
        {
          Respect: 3,
          Health: 1,
        },
        L("LIFE_AND_I_PUT_UP_A_HUNDRED"),
      ],
      [
        L("LIFE_AND_SNEAK_A_JAR_OF_PEACHES"),
        {
          Happiness: 6,
          Respect: -1,
        },
        L("LIFE_AND_I_ATE_A_WHOLE_JAR"),
      ],
    ],
  ],
  [
    13,
    17,
    L("LIFE_AND_HORSE_RACE"),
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
      [L("LIFE_AND_RIDE_AT_A_WALK"), {}, "I told {n} my horse was too old to race."],
    ],
  ],
  [
    13,
    17,
    L("LIFE_AND_LOST_CALF"),
    "1f404",
    L("LIFE_AND_YOUR_FATHER"),
    L("LIFE_AND_A_CALF_WANDERED_OFF_IN"),
    [
      [
        L("LIFE_AND_SEARCH_THE_CREEK_BOTTOM"),
        {
          Respect: 4,
          Health: -1,
        },
        L("LIFE_AND_I_FOUND_THE_LOST_CALF"),
      ],
      [
        L("LIFE_AND_SEARCH_TILL_DARK_AND_GIVE"),
        {
          Happiness: -3,
        },
        L("LIFE_AND_I_SEARCHED_UNTIL_DARK_BUT"),
      ],
    ],
  ],
  [
    14,
    17,
    L("LIFE_AND_FACTORY_TOWN"),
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
      [L("LIFE_AND_STAY_ON_THE_FARM"), {}, L("LIFE_AND_I_STAYED_ON_THE_FARM")],
    ],
  ],
  [
    14,
    17,
    L("LIFE_AND_SPARKING_ON_THE_PORCH"),
    "1f319",
    "peer",
    "{n} is sitting with you on the porch swing while your parents pretend not to watch from the parlor window.",
    [
      [
        L("LIFE_AND_HOLD_HANDS"),
        {
          Happiness: 8,
          friend: 1,
        },
        "I held hands with {n} on the porch swing.",
      ],
      [
        L("LIFE_AND_TALK_ABOUT_THE_WEATHER"),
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
    L("LIFE_AND_MEDICAL_BOOK"),
    "1f4d6",
    L("LIFE_AND_THE_DOCTOR"),
    L("LIFE_AND_THE_TOWN_DOCTOR_LETS_YOU"),
    [
      [
        L("LIFE_AND_RIDE_ALONG"),
        {
          Smarts: 5,
          Respect: 2,
        },
        L("LIFE_AND_I_RODE_ALONG_WITH_THE"),
      ],
      [
        L("LIFE_AND_FAINT_AT_A_BLOODLETTING"),
        {
          Smarts: 2,
          Happiness: -3,
        },
        L("LIFE_AND_I_FAINTED_DEAD_AWAY_WATCHING"),
      ],
    ],
  ],
  [
    14,
    17,
    L("LIFE_AND_COUNTY_SPELLING_MATCH"),
    "1f41d",
    L("LIFE_AND_THE_COUNTY_SUPERINTENDENT"),
    L("LIFE_AND_YOU_HAVE_BEEN_CHOSEN_TO"),
    [
      [
        L("LIFE_AND_GO_AND_COMPETE"),
        {
          Smarts: 4,
          Respect: 4,
        },
        L("LIFE_AND_I_WON_THE_COUNTY_SPELLING"),
        0.4,
        {
          Respect: 2,
        },
        L("LIFE_AND_I_PLACED_SECOND_AT_THE"),
      ],
      [
        L("LIFE_AND_GET_NERVOUS_AND_STAY_HOME"),
        {
          Happiness: -3,
        },
        L("LIFE_AND_I_GOT_COLD_FEET_AND"),
      ],
    ],
  ],
  [
    14,
    17,
    L("MINING_AND_LOGGING_CAMP"),
    "1fab5",
    L("LIFE_AND_YOUR_UNCLE"),
    L("LIFE_AND_YOUR_UNCLE_SAYS_THE_LOGGING"),
    [
      [
        L("LIFE_AND_GO_TO_THE_CAMP"),
        {
          money: 80,
          Health: -4,
          Respect: 3,
        },
        L("LIFE_AND_I_SPENT_THE_WINTER_AT"),
      ],
      [L("KID_EVENTS_STAY_HOME"), {}, L("LIFE_AND_I_PASSED_ON_THE_LOGGING")],
    ],
  ],
  [
    14,
    17,
    L("LIFE_AND_BUSTLE_AND_CORSET"),
    "1f457",
    L("LIFE_AND_YOUR_MOTHER"),
    L("LIFE_AND_MOTHER_SAYS_YOU_ARE_OLD_2"),
    [
      [
        L("LIFE_AND_DRESS_UP_PROUDLY"),
        {
          Looks: 3,
          Happiness: 4,
        },
        L("LIFE_AND_I_WORE_MY_FIRST_GROWN"),
      ],
      [
        L("LIFE_AND_COMPLAIN_IT_PINCHES"),
        {
          Happiness: -2,
        },
        L("LIFE_AND_I_COMPLAINED_MY_NEW_CLOTHES"),
      ],
    ],
  ],
  [
    15,
    17,
    L("LIFE_AND_SIGNING_ON"),
    "2693",
    L("LIFE_AND_A_SHIP_S_MATE"),
    L("LIFE_AND_A_SHIP_S_MATE_IN"),
    [
      [
        L("LIFE_AND_SIGN_THE_ARTICLES"),
        {
          Happiness: 6,
          Health: -3,
          money: 50,
        },
        L("LIFE_AND_I_SIGNED_ON_AS_A"),
        0.5,
        {
          Happiness: -4,
        },
        L("LIFE_AND_FATHER_HAULED_ME_OFF_THE"),
      ],
      [L("MILEV_GREENBERETS_WALK_AWAY"), {}, L("LIFE_AND_I_WALKED_AWAY_FROM_THE")],
    ],
  ],
  [
    15,
    17,
    L("LIFE_AND_FAMILY_BIBLE"),
    "1f4d6",
    L("LIFE_AND_YOUR_GRANDMOTHER"),
    L("LIFE_AND_GRANDMOTHER_OPENS_THE_FAMILY_BIBLE"),
    [
      [
        L("LIFE_AND_READ_THE_NAMES"),
        {
          Smarts: 2,
          Happiness: 4,
        },
        L("LIFE_AND_I_READ_EVERY_NAME_IN"),
      ],
      [
        L("LIFE_AND_ADD_YOUR_OWN_NAME"),
        {
          Respect: 3,
        },
        L("LIFE_AND_GRANDMOTHER_LET_ME_WRITE_MY"),
      ],
    ],
  ],
  [
    15,
    17,
    L("LIFE_AND_COMING_OF_AGE"),
    "1f382",
    L("LIFE_AND_YOUR_FATHER"),
    L("LIFE_AND_FATHER_TAKES_YOU_ASIDE_AND"),
    [
      [
        L("LIFE_AND_SPEAK_OF_A_TRADE"),
        {
          Respect: 4,
        },
        L("LIFE_AND_I_TOLD_FATHER_I_MEANT"),
      ],
      [
        L("LIFE_AND_SPEAK_OF_GOING_WEST"),
        {
          Happiness: 4,
        },
        L("LIFE_AND_I_TOLD_FATHER_I_DREAMED"),
      ],
      [
        L("LIFE_AND_SAY_YOU_DON_T_KNOW"),
        {
          Happiness: -1,
        },
        L("LIFE_AND_I_TOLD_FATHER_I_DIDN"),
      ],
    ],
  ],
];
// =================================================================================================
// 17. OLD-ERA HANGOUTS AND FILTERS
// =================================================================================================
const OLD_HANG = [
  [
    L("LIFE_AND_BARN_DANCE"),
    "freelife/apple/1f3bb.png",
    [12, 90],
    L("LIFE_AND_WANTS_TO_GO_TO_THE_3"),
    L("LIFE_AND_WENT_TO_THE_BARN_DANCE"),
    L("LIFE_AND_GRAB_YOUR_BOOTS"),
    L("LIFE_AND_NOT_THIS_TIME"),
    [L("LIFE_AND_BARN_DANCE"), L("LIFE_AND_FIDDLE_NIGHT")],
    [
      L("LIFE_AND_THE_FIDDLER_PLAYED_UNTIL_HIS"),
      "{He} swung you so hard in the reel you nearly flew into the hay.",
      L("LIFE_AND_YOU_BOTH_STAMPED_YOUR_FEET"),
    ],
    2,
  ],
  [
    L("LIFE_AND_CHURCH_SOCIAL"),
    "freelife/apple/26ea.png",
    [5, 100],
    L("LIFE_AND_WANTS_YOU_TO_COME_TO"),
    L("LIFE_AND_WENT_TO_THE_CHURCH_SOCIAL"),
    L("LIFE_AND_BRING_A_PIE"),
    L("KID_EVENTS_STAY_HOME"),
    [L("LIFE_AND_CHURCH_SOCIAL"), L("LIFE_AND_PIE_SUPPER")],
    [
      "{He} ate three slices of the minister's wife's pie.",
      L("LIFE_AND_YOU_BOTH_SANG_HYMNS_UNTIL"),
      "{He} won the cake walk and shared the prize with you.",
    ],
  ],
  [
    L("LIFE_AND_COUNTY_FAIR"),
    "freelife/apple/1f404.png",
    [5, 100],
    "wants to go to the county fair to see {x}",
    "went to the county fair and saw {x}",
    L("CRIME_AND_LET_S_GO"),
    L("SPEND_EVENTS_MAYBE_NEXT_YEAR"),
    [L("LIFE_AND_COUNTY_FAIR"), L("LIFE_AND_BLUE_RIBBON_DAY")],
    [
      "{He} bought you a paper cone of roasted peanuts.",
      L("LIFE_AND_YOU_BOTH_GUESSED_THE_WEIGHT"),
      "{He} tried to win a ribbon for {his} pickled beets.",
    ],
    0,
    [
      L("LIFE_AND_THE_PRIZE_HOGS"),
      L("LIFE_AND_THE_PLOWING_CONTEST"),
      L("LIFE_AND_THE_PIE_JUDGING"),
      L("LIFE_AND_THE_BIGGEST_PUMPKIN_IN_THE"),
      L("LIFE_AND_THE_HORSE_PULLING_CONTEST"),
    ],
  ],
  [
    L("MINING_AND_TRAVELING_CIRCUS"),
    "freelife/apple/1f3aa.png",
    [5, 100],
    L("LIFE_AND_WANTS_TO_GO_TO_THE_4"),
    L("LIFE_AND_WENT_TO_THE_TRAVELING_CIRCUS"),
    L("LIFE_AND_BUY_A_TICKET"),
    FL_I18N.L("MILEV_GREENBERETS_PASS"),
    [L("LIFE_AND_CIRCUS_DAY"), L("LIFE_AND_UNDER_THE_BIG_TOP")],
    [
      "{He} could not stop staring at the elephant.",
      L("LIFE_AND_THE_TIGHTROPE_WALKER_MADE_YOU"),
      "{He} bought you a bag of roasted peanuts.",
    ],
  ],
  [
    L("LIFE_AND_MEDICINE_SHOW"),
    "freelife/apple/2697-fe0f.png",
    [8, 100],
    L("LIFE_AND_WANTS_TO_WATCH_THE_MEDICINE"),
    L("LIFE_AND_WATCHED_THE_MEDICINE_SHOW_ON"),
    L("LIFE_AND_HAVE_A_LOOK"),
    L("LIFE_AND_SOUNDS_LIKE_A_SWINDLE"),
    [L("LIFE_AND_MEDICINE_SHOW"), L("LIFE_AND_MIRACLE_TONIC")],
    [
      L("LIFE_AND_THE_DOCTOR_SWORE_HIS_TONIC"),
      "{He} nearly bought a bottle before you stopped {him}.",
      L("LIFE_AND_A_BANJO_PLAYER_AND_A"),
    ],
  ],
  [
    L("LIFE_AND_ICE_SKATING"),
    "freelife/apple/2744-fe0f.png",
    [6, 70],
    L("LIFE_AND_WANTS_TO_GO_ICE_SKATING"),
    L("LIFE_AND_WENT_ICE_SKATING_ON_THE"),
    L("LIFE_AND_LACE_UP"),
    L("LIFE_AND_TOO_COLD"),
    [L("LIFE_AND_SKATING_ON_THE_POND"), L("LIFE_AND_FROZEN_POND")],
    [
      "{He} fell flat on {his} back and laughed until {he} cried.",
      L("LIFE_AND_YOU_SKATED_ARM_IN_ARM"),
      L("LIFE_AND_SOMEONE_BUILT_A_BONFIRE_ON"),
    ],
    2,
  ],
  [
    L("LIFE_AND_SLEIGH_RIDE"),
    "freelife/apple/1f6f7.png",
    [5, 100],
    L("LIFE_AND_WANTS_TO_TAKE_YOU_ON"),
    L("LIFE_AND_WENT_ON_A_SLEIGH_RIDE"),
    L("LIFE_AND_BUNDLE_UP"),
    L("LIFE_AND_STAY_BY_THE_FIRE"),
    [L("LIFE_AND_SLEIGH_RIDE"), L("LIFE_AND_JINGLE_BELLS")],
    [
      L("LIFE_AND_THE_SLEIGH_BELLS_JINGLED_ALL"),
      "{He} tucked a buffalo robe over your knees.",
      L("LIFE_AND_YOU_BOTH_SANG_CAROLS_AS"),
    ],
  ],
  [
    FL_I18N.L("LIFE_AND_PICNIC"),
    "freelife/apple/1f9fa.png",
    [5, 100],
    L("LIFE_AND_WANTS_TO_HAVE_A_PICNIC"),
    L("LIFE_AND_HAD_A_PICNIC_BY_THE"),
    L("LIFE_AND_PACK_A_BASKET"),
    L("LIFE_AND_NOT_TODAY"),
    [L("LIFE_AND_RIVER_PICNIC"), L("LIFE_AND_LAZY_AFTERNOON")],
    [
      "{He} brought cold chicken and a jar of lemonade.",
      L("LIFE_AND_YOU_SKIPPED_STONES_UNTIL_THE"),
      L("LIFE_AND_AN_ANT_COLONY_HELPED_ITSELF"),
    ],
  ],
  [
    FL_I18N.L("ERA_ACTIVITIES_FISHING"),
    "freelife/apple/1f3a3.png",
    [6, 90],
    "wants to go fishing for {x} at the creek",
    "went fishing for {x} at the creek",
    L("LIFE_AND_DIG_SOME_WORMS"),
    L("KID_EVENTS_NO_THANKS"),
    [L("LIFE_AND_GONE_FISHING"), L("LIFE_AND_A_FINE_CATCH")],
    [
      "{He} swore the one that got away was as long as {his} arm.",
      L("LIFE_AND_YOU_CAUGHT_ENOUGH_FOR_SUPPER"),
      L("LIFE_AND_YOU_BOTH_DOZED_OFF_ON"),
    ],
    2,
    ["trout", "catfish", "perch", "bass", "sunfish"],
  ],
  [
    FL_I18N.L("ERA_ACTIVITIES_HUNTING_2"),
    "freelife/apple/1f98c.png",
    [12, 75],
    "wants to go hunting for {x} in the woods",
    "went hunting for {x} in the woods",
    L("LIFE_AND_FETCH_YOUR_RIFLE"),
    L("LIFE_AND_NOT_TODAY"),
    [L("LIFE_AND_HUNTING_TRIP"), L("LIFE_AND_INTO_THE_WOODS")],
    [
      "{He} tracked the game for miles through the frost.",
      L("LIFE_AND_YOU_CAME_HOME_WITH_SOMETHING"),
      "{He} sneezed at the worst possible moment.",
    ],
    2,
    ["deer", L("LIFE_AND_WILD_TURKEY"), "rabbits", "quail", "ducks"],
  ],
  [
    FL_I18N.L("LIFE_AND_HAYRIDE"),
    "freelife/apple/1f33e.png",
    [8, 80],
    L("LIFE_AND_WANTS_TO_GO_ON_A_2"),
    L("LIFE_AND_WENT_ON_A_HAYRIDE_AFTER"),
    L("LIFE_AND_CLIMB_ABOARD"),
    L("LIFE_AND_NOT_THIS_TIME"),
    [L("LIFE_AND_HARVEST_HAYRIDE"), FL_I18N.L("LIFE_AND_HAYRIDE")],
    [
      "{He} stuffed a handful of hay down the back of your collar.",
      L("LIFE_AND_YOU_SANG_SONGS_UNDER_THE"),
      L("LIFE_AND_THE_WAGON_BUMPED_OVER_EVERY"),
    ],
  ],
  [
    L("LIFE_AND_QUILTING_BEE"),
    "freelife/apple/1f9f5.png",
    [12, 100],
    L("LIFE_AND_WANTS_YOU_TO_COME_TO_2"),
    L("LIFE_AND_WENT_TO_THE_QUILTING_BEE"),
    L("LIFE_AND_THREAD_A_NEEDLE"),
    L("LIFE_AND_NOT_MY_SORT_OF_THING"),
    [L("LIFE_AND_QUILTING_BEE"), FL_I18N.L("LIFE_AND_PATCHWORK")],
    [
      "{He} knew every bit of gossip in the county.",
      L("LIFE_AND_THE_FINISHED_QUILT_WAS_A"),
      L("LIFE_AND_YOU_PRICKED_YOUR_FINGER_BUT"),
    ],
  ],
  [
    L("LIFE_AND_HORSEBACK_RIDE"),
    "freelife/apple/1f40e.png",
    [10, 70],
    "wants to go horseback riding {x}",
    "went horseback riding {x}",
    L("LIFE_AND_SADDLE_UP"),
    L("LIFE_AND_NOT_TODAY"),
    [L("LIFE_AND_HORSEBACK_RIDE"), FL_I18N.L("LIFE_AND_GALLOP")],
    [
      "{He} raced you to the old oak and won by a nose.",
      L("LIFE_AND_YOUR_HORSE_STOPPED_TO_EAT"),
      L("LIFE_AND_THE_WIND_IN_YOUR_FACE"),
    ],
    2,
    [
      L("LIFE_AND_ALONG_THE_RIVER"),
      L("LIFE_AND_THROUGH_THE_MEADOWS"),
      L("LIFE_AND_UP_INTO_THE_HILLS"),
      L("LIFE_AND_DOWN_THE_OLD_TURNPIKE"),
      L("LIFE_AND_THROUGH_THE_WOODS"),
    ],
  ],
  [
    L("LIFE_AND_CARDS_AT_THE_TAVERN"),
    "freelife/apple/1f0cf.png",
    [18, 100],
    "wants to play {x} at the tavern",
    "played {x} at the tavern",
    L("LIFE_AND_DEAL_ME_IN"),
    L("22B_NIGHTLIFE_I_LL_PASS"),
    [L("LIFE_AND_CARD_NIGHT"), L("LIFE_AND_LUCKY_HAND")],
    [
      "{He} bluffed the whole table with nothing in {his} hand.",
      L("LIFE_AND_YOU_WON_A_FEW_COINS"),
      L("LIFE_AND_THE_TAVERN_KEEPER_THREATENED_TO"),
    ],
    0,
    ["poker", "whist", "euchre", "cribbage", "faro"],
  ],
  [
    L("LIFE_AND_OPERA_HOUSE"),
    "freelife/apple/1f3ad.png",
    [12, 100],
    "wants to see {x} at the opera house",
    "saw {x} at the opera house",
    L("LIFE_AND_PUT_ON_YOUR_BEST"),
    L("KID_EVENTS_NOT_INTERESTED"),
    [L("LIFE_AND_NIGHT_AT_THE_THEATER"), L("LIFE_AND_CURTAIN_CALL")],
    [
      "{He} wept openly at the final act.",
      L("LIFE_AND_THE_GASLIGHTS_DIMMED_AND_THE"),
      "{He} fell asleep and snored through the second act.",
    ],
    0,
    [FL_I18N.L("LIFE_AND_HAMLET"), FL_I18N.L("LIFE_AND_MACBETH"), L("LIFE_AND_RIP_VAN_WINKLE"), L("LIFE_AND_THE_PIRATES_OF_PENZANCE"), L("LIFE_AND_ROMEO_AND_JULIET")],
  ],
  [
    L("LIFE_AND_LYCEUM_LECTURE"),
    "freelife/apple/1f5e3-fe0f.png",
    [14, 100],
    "wants to hear a lecture on {x} at the lyceum hall",
    "heard a lecture on {x} at the lyceum hall",
    L("LIFE_AND_SOUNDS_FASCINATING"),
    L("LIFE_AND_SOUNDS_DULL"),
    [L("LIFE_AND_LYCEUM_LECTURE"), L("LIFE_AND_AN_EVENING_OF_LEARNING")],
    [
      "{He} asked the speaker a question nobody understood.",
      L("LIFE_AND_YOU_BOTH_ARGUED_ABOUT_IT"),
      L("LIFE_AND_THE_SPEAKER_TALKED_FOR_TWO"),
    ],
    0,
    [
      L("LIFE_AND_THE_WONDERS_OF_ELECTRICITY"),
      "phrenology",
      "temperance",
      L("LIFE_AND_TRAVELS_IN_THE_HOLY_LAND"),
      "astronomy",
      L("LIFE_AND_THE_STEAM_ENGINE"),
    ],
  ],
  [
    FL_I18N.L("RELATIONSHIPS_AND_BASEBALL"),
    "freelife/apple/26be.png",
    [8, 45],
    L("LIFE_AND_WANTS_TO_PLAY_BASEBALL_IN"),
    L("LIFE_AND_PLAYED_BASEBALL_IN_THE_MEADOW"),
    L("LIFE_AND_GRAB_A_BAT"),
    L("LIFE_AND_NOT_TODAY"),
    [L("LIFE_AND_BALL_GAME"), L("LIFE_AND_HOME_RUN")],
    [
      "{He} hit the ball clear into the neighbor's cornfield.",
      L("LIFE_AND_YOU_CAUGHT_A_FLY_BALL"),
      L("LIFE_AND_THE_GAME_ENDED_WHEN_A"),
    ],
    2,
  ],
  [
    FL_I18N.L("LIFE_AND_REGATTA"),
    "freelife/apple/1f6f6.png",
    [14, 100],
    L("LIFE_AND_WANTS_TO_WATCH_THE_ROWING"),
    L("LIFE_AND_WATCHED_THE_ROWING_REGATTA_ON"),
    L("CRIME_AND_LET_S_GO"),
    L("KID_EVENTS_NOT_INTERESTED"),
    [L("LIFE_AND_REGATTA_DAY"), L("LIFE_AND_ON_THE_RIVERBANK")],
    [
      "{He} cheered so loud {he} lost {his} voice.",
      L("LIFE_AND_A_BRASS_BAND_PLAYED_ON"),
      L("LIFE_AND_YOU_BOTH_MADE_A_FRIENDLY"),
    ],
  ],
];
const OLD_KEEP_SRC = new Set(["fam", "parent", "friend", "family", "adult"]);
const OLD_KEEP_KIND = new Set([
  FL_I18N.L("RELATIONSHIPS_AND_LOVE"),
  FL_I18N.L("RELATIONSHIPS_AND_ROMANCE"),
  FL_I18N.L("KID_EVENTS_FAMILY"),
  FL_I18N.L("KID_SOCIAL_MOTHER"),
  FL_I18N.L("LIFE_AND_SIBLING"),
  FL_I18N.L("RELATIONSHIPS_AND_PARENTS"),
  FL_I18N.L("AVATAR_AND_CHILD"),
  L("LIFE_AND_FAMILY_TREE"),
  FL_I18N.L("LIFE_AND_EMERGENCY"),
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
        .replace(/\{He\}/g, who.g === "m" ? "He" : FL_I18N.L("LIFE_EVENTS_SHE"))
        .replace(/\{His\}/g, who.g === "m" ? FL_I18N.L("WAR_AND_HIS") : FL_I18N.L("WAR_AND_HER"))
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
    kind: FL_I18N.L("SALON_SURGERY_LIFE"),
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
        desc: `${fill(build)}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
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
    kind: FL_I18N.L("KID_EVENTS_FRIEND"),
    src: "hangout",
    old: true,
    t: title,
    again: 3,
    ok: () => frLive(25).length > 0,
    make() {
      const pal = any(frLive(25));
      const pr = prOf(pal.g);
      const tagWord = tags ? any(tags) : "";
      const label = pal.best ? L("LIFE_AND_BEST_FRIEND") : "friend";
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
        desc: `${FL_I18N.L("LIFE_AND_YOUR_3", { LABEL: label, FIRST: pal.first, FILL: fill(lead) })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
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
                msg: L("LIFE_AND_MY_AND_I_3", { LABEL: label, FIRST: pal.first, FILL: fill(extra) }),
                title: any(value >= 35 ? scores : [FL_I18N.L("LIFE_AND_DULL"), L("LIFE_AND_COULD_HAVE_BEEN_BETTER"), L("LIFE_AND_NOT_MY_CUP_OF_TEA")]),
                bars: joyBars(value, step, pr),
                text: L("LIFE_AND_YOU_AND_YOUR_4", { LABEL: label, FIRST: pal.first, FILL: fill(extra), LINE: line }),
              };
            },
          ],
          [
            no,
            () => {
              frRel(pal, -rint(2, 5));
              return L("LIFE_AND_I_TURNED_DOWN_MY_S_2", { LABEL: label, FIRST: pal.first, TO_LOWER_CASE: title.toLowerCase() });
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
    tag: FL_I18N.L("KID_EVENTS_PARTY"),
    iconSrc: LEV + "party-planning.png",
    title: L("LIFE_AND_PARTY_PLANNING"),
    lead: L("LIFE_AND_HOW_BIG_AND_HOW_WILD"),
    choices: [
      [L("LIFE_AND_SMALL_AND_CALM"), () => partyNight(big, 0.05, 4)],
      [L("LIFE_AND_SMALL_AND_WILD"), () => partyNight(big, 0.25, 7)],
      [L("LIFE_AND_BIG_AND_CALM"), () => partyNight(big, 0.2, 8)],
      [L("LIFE_AND_BIG_AND_WILD"), () => partyNight(big, 0.5, 12)],
    ],
  });
}
function partyNight(big, odds, base) {
  const school = state.school;
  if (!chance(odds + (big ? 0 : 0.15))) {
    if (school) {
      school.popularity = clamp((school.popularity ?? 40) + Math.round(base / 2));
    }
    say(L("LIFE_AND_I_THREW_A_HOUSE_PARTY"));
    renderStats();
    return notice(L("22B_NIGHTLIFE_PARTY_ANIMAL"), L("LIFE_AND_YOUR_HOUSE_PARTY_WAS_A"), null, true);
  }
  setTimeout(
    () =>
      jCard({
        tag: FL_I18N.L("KID_EVENTS_PARTY"),
        iconSrc: LEV + "party-disturbance.png",
        title: L("LIFE_AND_PARTY_DISTURBANCE"),
        lead: `${FL_I18N.L("LIFE_AND_THE_NEIGHBORS_CALLED_THE_COPS")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        surprise: true,
        choices: [
          [
            L("LIFE_AND_TURN_THE_MUSIC_DOWN"),
            () => {
              if (chance(0.6)) {
                say(L("LIFE_AND_I_TALKED_THE_COPS_OUT"));
                return notice(L("LIFE_AND_CLOSE_CALL"), L("LIFE_AND_THE_COPS_LET_YOU_OFF"), null, true);
              }
              aliveParents().forEach((rel) => (rel.rel = clamp(rel.rel - 8)));
              fx(
                {
                  Happiness: -4,
                },
                "",
              );
              say(L("LIFE_AND_THE_COPS_SHUT_DOWN_MY"));
              return notice(FL_I18N.L("WAR_AND_BUSTED"), L("LIFE_AND_THE_COPS_SHUT_DOWN_YOUR"), null, true);
            },
          ],
          [
            L("LIFE_AND_HIDE_AND_HOPE_THEY_LEAVE"),
            () => {
              if (chance(0.4)) {
                say(L("LIFE_AND_I_HID_UNTIL_THE_COPS"));
                return notice(FL_I18N.L("CRIME_AND_PHEW"), L("LIFE_AND_THE_COPS_EVENTUALLY_GAVE_UP"), null, true);
              }
              aliveParents().forEach((rel) => (rel.rel = clamp(rel.rel - 10)));
              fx(
                {
                  Happiness: -5,
                },
                "",
              );
              say(L("LIFE_AND_THE_COPS_FOUND_ME_HIDING"));
              return notice(FL_I18N.L("WAR_AND_BUSTED"), L("LIFE_AND_THE_COPS_FOUND_YOU_AND"), null, true);
            },
          ],
          [
            L("LIFE_AND_SNEAK_OUT_THE_BACK"),
            () => {
              aliveParents().forEach((rel) => (rel.rel = clamp(rel.rel - (big ? 4 : 12))));
              fx(
                {
                  Happiness: -3,
                },
                "",
              );
              say(L("LIFE_AND_I_SNUCK_OUT_THE_BACK"));
              notice(
                FL_I18N.L("LIFE_AND_DITCHED"),
                L("LIFE_AND_YOU_SNUCK_OUT_BUT_YOUR"),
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
    t: L("LIFE_AND_FAVORITE_DRINK"),
    i: "1f964",
    a: [2, 5],
    plain: FL_I18N.L("KID_EVENTS_CHILDHOOD"),
    make: () => ({
      desc: `${FL_I18N.L("LIFE_AND_AFTER_PLAYING_ALL_MORNING_YOUR")}<br><br>${FL_I18N.L("RELATIONSHIPS_AND_WHAT_WILL_YOU_CHOOSE")}`,
      choices: [
        [
          FL_I18N.L("AVATAR_AND_WATER"),
          () =>
            fx(
              {
                Health: 3,
              },
              L("LIFE_AND_I_ASKED_MY_MOTHER_FOR"),
            ),
        ],
        [
          L("LIFE_AND_A_GLASS_OF_MILK"),
          () =>
            fx(
              {
                Health: 2,
                Happiness: 1,
              },
              L("LIFE_AND_I_ASKED_MY_MOTHER_FOR_2"),
            ),
        ],
        [
          L("LIFE_AND_APPLE_JUICE"),
          () =>
            fx(
              {
                Happiness: 3,
              },
              L("LIFE_AND_I_ASKED_MY_MOTHER_FOR_3"),
            ),
        ],
        [
          L("LIFE_AND_PRUNE_JUICE"),
          () =>
            fx(
              {
                Happiness: -1,
                Health: 1,
              },
              L("LIFE_AND_I_ASKED_MY_MOTHER_FOR_4"),
            ),
        ],
      ],
    }),
  },
  {
    t: FL_I18N.L("LIFE_AND_VACCINATION"),
    i: "1f489",
    a: [1, 5],
    par: FL_I18N.L("KID_SOCIAL_MOTHER"),
    make: (who) => {
      const role = who.role.toLowerCase();
      const him = who.role === "Mother" ? "her" : "him";
      return {
        iconSrc: "health/vaccination.png",
        desc: `${FL_I18N.L("LIFE_AND_YOUR_IS_TAKING_YOU_TO", { ROLE: role })}<br><br>${FL_I18N.L("CRIME_AND_HOW_WILL_YOU_BEHAVE")}`,
        choices: [
          [
            L("LIFE_AND_TRY_TO_STAY_CALM"),
            () => {
              who.rel = clamp(who.rel + 4);
              return fx(
                {
                  Health: 5,
                },
                L("LIFE_AND_I_STAYED_CALM_WHILE_I"),
              );
            },
          ],
          [
            L("KID_EVENTS_THROW_A_TANTRUM"),
            () => {
              who.rel = clamp(who.rel - 4);
              return fx(
                {
                  Health: 5,
                  Happiness: -2,
                },
                L("LIFE_AND_I_THREW_A_TANTRUM_WHILE"),
              );
            },
          ],
          [
            FL_I18N.L("LIFE_AND_BITE_2", { HIM: him }),
            () => {
              who.rel = clamp(who.rel - 10);
              return fx(
                {
                  Health: 5,
                },
                L("LIFE_AND_I_BIT_MY_WHILE_I", { ROLE: role }),
              );
            },
          ],
        ],
      };
    },
  },
  {
    t: FL_I18N.L("LIFE_AND_INTEGRITY"),
    i: "1f633",
    a: [13, 17],
    plain: FL_I18N.L("KID_EVENTS_CHILDHOOD"),
    ok: () => aliveParents().length > 0,
    make: () => ({
      desc: `${FL_I18N.L("LIFE_AND_YOU_TOOK_YOUR_PARENTS_CAR")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      choices: [
        [
          L("LIFE_AND_ADMIT_THAT_I_BROKE_IT"),
          () => {
            aliveParents().forEach((rel) => (rel.rel = clamp(rel.rel - 3)));
            return fx(
              {
                Happiness: -3,
              },
              L("LIFE_AND_I_ADMITTED_TO_MY_PARENTS"),
            );
          },
        ],
        [
          L("LIFE_AND_IT_WASN_T_ME"),
          () => {
            if (chance(0.5)) {
              return fx(
                {
                  Happiness: 2,
                },
                L("LIFE_AND_I_BROKE_MY_PARENTS_CAR"),
              );
            }
            aliveParents().forEach((rel) => (rel.rel = clamp(rel.rel - 12)));
            return fx(
              {
                Happiness: -6,
              },
              L("LIFE_AND_I_LIED_ABOUT_DENTING_MY"),
            );
          },
        ],
      ],
    }),
  },
  {
    t: FL_I18N.L("LIFE_AND_CHEATER"),
    i: "1f62e",
    a: [5, 12],
    ok: () => aliveParents(FL_I18N.L("KID_SOCIAL_MOTHER")).length && aliveParents(FL_I18N.L("KID_SOCIAL_FATHER")).length,
    par: "cheater",
    make: (who) => {
      const other = aliveParents().find((partner) => partner !== who);
      const isFather = who.role === "Father";
      const cheatRole = who.role.toLowerCase();
      const otherRole = other.role.toLowerCase();
      return {
        desc: `${FL_I18N.L("LIFE_AND_YOU_RE_HIDING_IN_YOUR", { CHEAT_ROLE: cheatRole, VALUE: isFather ? "woman" : "man" })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        choices: [
          [
            L("LIFE_AND_THINK_NOTHING_OF_IT"),
            () =>
              fx(
                {
                  Happiness: -2,
                },
                L("LIFE_AND_I_SAW_MY_KISSING_A", { CHEAT_ROLE: cheatRole }),
              ),
          ],
          [
            L("LIFE_AND_TELL_MY", { OTHER_ROLE: otherRole }),
            () => {
              other.rel = clamp(other.rel + 6);
              who.rel = clamp(who.rel - 15);
              const msg = L("LIFE_AND_I_REPORTED_MY_S_CHEATING", { CHEAT_ROLE: cheatRole, OTHER_ROLE: otherRole });
              const concern = rint(55, 100);
              window.FAMILY_DIV?.affair(who, concern);
              return {
                msg: msg,
                title: L("LIFE_AND_BEARER_OF_BAD_NEWS"),
                text: L("LIFE_AND_YOU_REPORTED_YOUR_S_CHEATING", { CHEAT_ROLE: cheatRole, OTHER_ROLE: otherRole }),
                bar: [isFather ? L("LIFE_AND_HER_CONCERN") : L("LIFE_AND_HIS_CONCERN"), concern],
              };
            },
          ],
        ],
      };
    },
  },
  {
    t: L("LIFE_AND_MISCHIEF_MAKER"),
    i: "1f608",
    a: [8, 17],
    plain: FL_I18N.L("SETUP_AND_CRIME"),
    make: () => ({
      desc: `${FL_I18N.L("LIFE_AND_YOU_RE_WONDERING_HOW_MUCH")}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      choices: [
        [
          L("LIFE_AND_IGNORE_THE_THOUGHT"),
          () =>
            fx(
              {
                Smarts: 1,
              },
              L("LIFE_AND_I_IGNORED_THE_URGE_TO"),
            ),
        ],
        [
          L("LIFE_AND_CAUSE_SOME_TROUBLE"),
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
              L("LIFE_AND_I_GOT_CAUGHT_CAUSING_TROUBLE"),
            );
          },
        ],
      ],
    }),
  },
  {
    t: L("LIFE_AND_SKIPPING_SCHOOL"),
    i: "1f92b",
    a: [6, 17],
    kidAge: true,
    ok: () => !!state.school,
    who: FL_I18N.L("SALON_SURGERY_CLASSMATE"),
    make: (who) => ({
      desc: `${FL_I18N.L("LIFE_AND_YOUR_CLASSMATE_WANTS_YOU_TO", { FIRST: who.first, HIM: who.him })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      choices: [
        [
          L("LIFE_AND_REFUSE_TO_GO_WITH", { HIM: who.him }),
          () =>
            fx(
              {
                Smarts: 1,
              },
              L("LIFE_AND_I_REFUSED_TO_SKIP_CLASS", { FIRST: who.first }),
            ),
        ],
        [
          L("LIFE_AND_GO_WITH", { HIM: who.him }),
          () => {
            if (chance(0.65)) {
              addFriend(who, rint(45, 70), "school");
              return fx(
                {
                  Happiness: 5,
                  Smarts: -2,
                },
                L("LIFE_AND_I_SKIPPED_CLASS_WITH_MY", { FIRST: who.first }),
              );
            }
            setTimeout(() => schoolTrouble(1, true, L("LIFE_AND_SKIPPING_CLASS"), true), 0);
            return fx(
              {
                Happiness: -4,
              },
              L("LIFE_AND_I_TRIED_TO_SKIP_CLASS", { FIRST: who.first }),
            );
          },
        ],
        [
          L("LIFE_AND_REPORT_TO_THE_HEADMASTER", { HIM: who.him }),
          () =>
            fx(
              {
                Smarts: 1,
                Happiness: -1,
              },
              L("LIFE_AND_I_REPORTED_MY_CLASSMATE_TO", { FIRST: who.first }),
            ),
        ],
      ],
    }),
  },
  {
    t: L("PARENT_EVENTS_FAMILY_VACATION"),
    i: "2708-fe0f",
    a: [4, 16],
    plain: FL_I18N.L("RELATIONSHIPS_AND_PARENTS"),
    ok: () => aliveParents().length > 0,
    make: () => {
      const spot = pickR(VACATION_SPOTS);
      const sibText = sibPhrase();
      const text = L("LIFE_AND_YOUR_PARENTS_TOOK_ON_A", { SIB_TEXT: sibText, SPOT: spot });
      const bump = (happy, delta, pair) => {
        aliveParents().forEach((rel) => (rel.rel = clamp(rel.rel + delta)));
        fx(
          {
            Happiness: happy,
          },
          "",
        );
        return {
          msg: L("LIFE_AND_MY_PARENTS_TOOK_ON_A", { REPLACE: sibText.replace(/^you\b/, "me").replace(/\byour\b/g, "my"), SPOT: spot }),
          title: FL_I18N.L("LIFE_AND_VACAY"),
          text: text,
          bar: [FL_I18N.L("22B_NIGHTLIFE_ENJOYMENT"), pair],
        };
      };
      return {
        desc: `${FL_I18N.L("LIFE_AND_YOUR_PARENTS_WANT_TO_TAKE", { SIB_TEXT: sibText, SPOT: spot })}<br><br>${FL_I18N.L("CRIME_AND_HOW_WILL_YOU_BEHAVE")}`,
        choices: [
          [L("LIFE_AND_BE_APPRECIATIVE"), () => bump(8, 5, rint(65, 100))],
          [L("LIFE_AND_COMPLAIN_BUT_GO"), () => bump(3, -3, rint(30, 70))],
          [
            L("KID_SOCIAL_REFUSE_TO_GO"),
            () => {
              aliveParents().forEach((rel) => (rel.rel = clamp(rel.rel - 8)));
              return fx(
                {
                  Happiness: -3,
                },
                L("LIFE_AND_I_REFUSED_TO_GO_ON", { SPOT: spot }),
              );
            },
          ],
        ],
      };
    },
  },
  {
    t: L("LIFE_AND_SLEEPOVER_INVITATION"),
    i: "1f4a4",
    a: [6, 13],
    kidAge: true,
    who: FL_I18N.L("KID_EVENTS_FRIEND"),
    make: (who) => ({
      desc: `${FL_I18N.L("LIFE_AND_YOUR_CLASSMATE_HAS_INVITED_YOU", { FULL: who.full, VALUE: who.he === "he" ? "his" : "her" })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      choices: [
        [
          L("MILEV_RANGERS_GO"),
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
              msg: L("LIFE_AND_I_WENT_TO_A_SLEEPOVER", { FIRST: who.first }),
              title: L("22B_NIGHTLIFE_GOOD_TIMES"),
              bars: joyBars(rint(25, 100), rint(25, 100), pr, true),
              text: L("LIFE_AND_YOU_AND_YOUR_CLASSMATE_AT", { FULL: who.full, ANY: any(SLEEP_DID), HIS: pr.his, VALUE: dare ? `<br><br>${dare.replace(/\{him\}/g, pr.him)}` : "" }),
            };
          },
        ],
        [
          L("LIFE_AND_MAKE_UP_AN_EXCUSE"),
          () =>
            fx(
              {
                Happiness: -1,
              },
              L("LIFE_AND_I_MADE_UP_AN_EXCUSE", { FIRST: who.first }),
            ),
        ],
        [
          L("LIFE_AND_SAY_I_M_NOT_INTERESTED"),
          () =>
            fx(
              {
                Happiness: -1,
              },
              L("LIFE_AND_I_TOLD_I_WASN_T", { FIRST: who.first, VALUE: who.he === "he" ? "his" : "her" }),
            ),
        ],
      ],
    }),
  },
];
function featuredEvent(cfg) {
  return {
    kind: cfg.plain || cfg.who || FL_I18N.L("KID_EVENTS_FAMILY"),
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
      .replace(/\{He\}/g, pronoun === "he" ? "He" : FL_I18N.L("LIFE_EVENTS_SHE"))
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
      [FL_I18N.L("WAR_AND_NAME"), `${who.first} ${SURNAME}`],
      [FL_I18N.L("LIFE_AND_RELATION"), who.role],
      [FL_I18N.L("GAME_HTML_AGE"), age],
    ],
    bars: [[FL_I18N.L("WAR_AND_RELATIONSHIP"), who.rel]],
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
  ev.innerHTML = `
      ${info.plain ? `<div class="jm-tag" style="margin-top:12px">${item.kind}</div>` : `<div class="ev-tag ${info.tagClass || ""}"><img class="ev-av" src="${info.avSrc || `emoji/${info.av}.png`}"><span class="who">${info.who}</span><span class="kind">${info.kindText ?? item.kind}</span></div>`}
      <h4><img src="${info.iconSrc || `emoji/${info.icon}.png`}"><span>${info.title}</span></h4>
      <div class="lead">${info.desc}</div>${tableHtml}${barsHtml}
      ${info.choices.map((opt, slot) => `<button class="jm-apply ev-btn${opt[2] && opt[2].hi ? " ev-hi" : ""}" data-c="${slot}">${opt[0]}</button>`).join("")}
      <div class="ev-surprise"><img src="emoji/1f3b2.png"><span>${FL_I18N.L("RELATIONSHIPS_AND_SURPRISE_ME")}</span></div>`;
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
          return iosConfirm(FL_I18N.L("JOBS_AND_CONFIRM"), meta.confirm, () => choose(index));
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
  L("LIFE_AND_MOUTH_NOISES"),
  FL_I18N.L("LIFE_AND_LUNCHTIME"),
  L("KID_EVENTS_TOY_TIME"),
  L("LIFE_AND_GROSS_DINNER"),
  L("LIFE_AND_PICKING_TEAMS"),
  L("LIFE_AND_SIBLING_ARGUMENT"),
  L("KID_EVENTS_10TH_BIRTHDAY"),
  L("KID_EVENTS_TALENT_SHOW"),
  FL_I18N.L("KID_EVENTS_SLEEPOVER"),
  L("LIFE_AND_FIRST_KISS"),
  L("KID_EVENTS_SCHOOL_DANCE"),
  L("LIFE_AND_SCHOOL_FIGHT"),
  L("COWORKER_EVENTS_CLASS_CLOWN"),
  FL_I18N.L("KID_EVENTS_BULLY"),
  L("FAMILY_EVENTS_HOUSE_PARTY"),
  L("LIFE_AND_PARENTS_DISAPPROVE"),
  L("LIFE_AND_PROM_ROYALTY"),
  FL_I18N.L("KID_EVENTS_DAREDEVIL"),
  L("KID_EVENTS_NAME_CALLING"),
  L("LIFE_AND_PREMARITAL_RELATIONS"),
  L("COWORKER_EVENTS_BEST_FRIENDS"),
  L("LIFE_AND_FRIEND_NEEDS_ADVICE"),
  FL_I18N.L("SPEND_EVENTS_CONCERT"),
  L("LIFE_AND_NEW_FRIEND_REQUEST"),
  L("LIFE_AND_PET_KIDNAPPING"),
  L("LIFE_AND_EMERGENCY_RESCUE"),
  L("LIFE_AND_WITNESSED_CRIME"),
  L("LIFE_AND_QUALITY_TIME"),
  FL_I18N.L("LIFE_AND_SPAT"),
  L("LIFE_AND_CHILD_BEHAVIOR"),
  FL_I18N.L("RELATIONSHIPS_AND_PROPOSAL"),
  FL_I18N.L("RELATIONSHIPS_AND_PREGNANCY"),
  FL_I18N.L("LIFE_AND_SQUABBLE"),
  FL_I18N.L("LIFE_AND_VIRGINITY"),
  L("LIFE_AND_CANINE_COURTESY"),
  FL_I18N.L("CRIME_AND_BEHAVIOR"),
  L("LIFE_AND_DATE_NIGHT"),
]);
const REQUESTED_INLINE = [FL_I18N.L("KID_EVENTS_FRIEND"), FL_I18N.L("SALON_SURGERY_PLAYTIME"), FL_I18N.L("KID_EVENTS_BULLY"), FL_I18N.L("KID_EVENTS_ANIMAL"), FL_I18N.L("KID_EVENTS_CRUSH"), FL_I18N.L("RELATIONSHIPS_AND_ROMANCE")];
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
