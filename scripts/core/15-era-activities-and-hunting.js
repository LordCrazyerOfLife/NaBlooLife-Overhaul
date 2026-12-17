// Taverns, 1800s society (letters, clubs and courting), hunting and guns (the guns, ammo, hunts and
// the game seller), and the mining data tables (ores, mines, caves and claims).
//
// HOW IT FITS IN: a plain <script> loaded with the other core files, in order. Top-level names are
// used by other files, so they are not renamed. Player text is kept exactly as written (translations).
//
// CONTENTS
//  1. TAVERNS (line 25)
//  2. ERA EXTRA INCOME AND LETTERS (line 29)
//  3. SOCIETY AND CLUBS (line 221)
//  4. COURTING (line 321)
//  5. GUNS, AMMO AND GAME DATA (line 412)
//  6. HUNTING SCREEN AND LICENSE (line 739)
//  7. GUN SHOP (line 800)
//  8. STARTING A HUNT (line 900)
//  9. KILLS AND SELLING GAME (line 1019)
//  10. GAME SELLER AND KILL CARDS (line 1334)
//  11. PRICE CURVE (line 1407)
//  12. MINING DATA TABLES (line 1536)
//  13. MINE TOOLS, SUPPLIES AND TRIPS (line 1553)
//  14. ORE VALUE AND QUALITY (line 2216)
//  15. ORE BUYERS AND DEPOSITS (line 2369)
//  16. CAVES AND CLAIMS (line 2446)

// =================================================================================================
// 1. TAVERNS
// =================================================================================================

function openTaverns() {
  sTitle.textContent = FL_I18N.L("ERA_ACTIVITIES_TAVERNS");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openActivities;
  const done = (state.eraDone ||= {});
  const taverns = [
    {
      id: "home",
      name: state.country === "us" ? L("ERA_ACTIVITIES_THE_VILLAGE_SALOON") : L("ERA_ACTIVITIES_THE_VILLAGE_TAVERN"),
      town: L("ERA_ACTIVITIES_JUST_DOWN_THE_ROAD"),
      kind: "home",
    },
    ...TAVERNS().filter((tavern) => tavern.town !== state.city),
  ];
  sList.innerHTML = `<div class="sec">${hasHorse("ride") ? L("ERA_ACTIVITIES_RIDING_YOUR_OWN_HORSE") : L("ERA_ACTIVITIES_BY_FOOT_OR_STAGECOACH")}</div>${taverns
    .map((tavern) => {
      const visited = done[`tav_${tavern.id}`] === state.age;
      const fare = tavernFare(tavern);
      return `<div class="row${visited ? " dis" : ""}" data-tav="${tavern.id}"><img src="emoji/1f37a.png" alt=""><div class="t"><b>${tavern.name}</b><span>${tavern.town}${tavern.id === "home" ? "" : " · " + (visited ? L("ERA_ACTIVITIES_VISITED_THIS_YEAR") : L("ERA_ACTIVITIES_TRIP_COSTS", { USD: usd(eraCash(fare)) }))}${tavern.id === "home" && visited ? FL_I18N.L("ERA_ACTIVITIES_VISITED_THIS_YEAR_2") : ""}</span></div>${visited ? "" : DOTS}</div>`;
    })
    .join("")}`;
  sList.scrollTop = 0;
  sList.querySelectorAll("[data-tav]").forEach(
    (el) =>
      (el.onclick = () => {
        if (!el.classList.contains("dis")) {
          play("choice");
          visitTavern(taverns.find((entry) => entry.id === el.dataset.tav));
        }
      }),
  );
  screen.classList.add("open");
}
function visitTavern(tavern) {
  const done = (state.eraDone ||= {});
  const fare = tavernFare(tavern);
  const place = tavern.id === "home" ? L("ERA_ACTIVITIES_THE_TAVERN") : tavern.name;
  if (fare && state.money < eraCash(fare) + eraCash(0.05)) {
    return notice(
      L("MY_JOB_NOT_ENOUGH_MONEY"),
      L("ERA_ACTIVITIES_THE_TRIP_TO_COSTS_PLUS", { TOWN: tavern.town, USD: usd(eraCash(fare)) }),
      null,
      true,
    );
  }
  done[`tav_${tavern.id}`] = state.age;
  if (fare) {
    eraFx({
      money: -fare,
    });
    if (hasHorse("ride")) {
      play("gallop");
    }
    say(L("ERA_ACTIVITIES_I_TO_TO_VISIT", { VALUE: hasHorse("ride") ? "rode" : L("ERA_ACTIVITIES_TOOK_THE_STAGECOACH"), TOWN: tavern.town, NAME: tavern.name }));
  }
  play("tavern");
  const region = tavern.reg && MINE_REGIONS().find((item) => item.k === tavern.reg);
  const faro = tavern.kind === "west" || (tavern.kind === "mining" && state.country === "us");
  const menu = [
    [
      L("ERA_ACTIVITIES_HAVE_A_PINT"),
      [
        [
          1,
          L("ERA_ACTIVITIES_I_HAD_A_PINT_OF", { PLACE: place }),
          {
            Happiness: 5,
            Health: -1,
            money: -0.05,
          },
        ],
      ],
    ],
    [
      L("ERA_ACTIVITIES_BUY_A_ROUND_FOR_EVERYONE"),
      [
        [
          1,
          L("ERA_ACTIVITIES_I_BOUGHT_A_ROUND_FOR", { PLACE: place }),
          {
            Happiness: 8,
            Respect: 3,
            money: tavern.kind === "city" ? -0.8 : -0.5,
          },
        ],
      ],
    ],
    [
      faro ? L("ERA_ACTIVITIES_PLAY_FARO") : L("ERA_ACTIVITIES_PLAY_CARDS"),
      [
        [
          1,
          L("ERA_ACTIVITIES_I_WON_A_GAME_OF", { VALUE: faro ? "faro" : "cards", PLACE: place }),
          {
            Happiness: 5,
            money: faro ? 1 : 0.5,
          },
        ],
        [
          faro ? 2 : 1,
          L("ERA_ACTIVITIES_I_LOST_A_GAME_OF", { VALUE: faro ? "faro" : "cards", PLACE: place }),
          {
            Happiness: -3,
            money: faro ? -1 : -0.5,
          },
        ],
      ],
    ],
    [
      L("ERA_ACTIVITIES_START_A_BRAWL"),
      [
        [
          1,
          L("ERA_ACTIVITIES_I_STARTED_A_BRAWL_AT", { PLACE: place }),
          {
            Happiness: 6,
            Health: -3,
            Respect: -2,
          },
        ],
        [
          1,
          L("ERA_ACTIVITIES_I_STARTED_A_BRAWL_AT_2", { PLACE: place }),
          {
            Happiness: -6,
            Health: -12,
            Respect: -6,
          },
        ],
      ],
    ],
  ];
  const flavor = {
    home: L("ERA_ACTIVITIES_THE_TAVERN_IS_WARM_LOUD"),
    city: L("ERA_ACTIVITIES_IN_IS_PACKED_WITH_MERCHANTS", { NAME: tavern.name, TOWN: tavern.town }),
    west: L("ERA_ACTIVITIES_SPURS_JINGLE_AND_A_PIANO", { NAME: tavern.name }),
    mining: L("ERA_ACTIVITIES_IN_IS_FULL_OF_DUSTY", { NAME: tavern.name, TOWN: tavern.town }),
  }[tavern.kind];
  jCard({
    tag: tavern.id === "home" ? FL_I18N.L("ERA_ACTIVITIES_TAVERN") : tavern.town,
    iconSrc: "emoji/1f37a.png",
    title: tavern.name,
    lead: flavor,
    close: true,
    choices: [
      ...menu.map(([label, odds]) => [
        label,
        () => {
          if (/pint|round/.test(label)) {
            drankAlcohol(/round/.test(label) ? 2 : 1);
          }
          eraResult(tavern.name, "emoji/1f37a.png", eraRoll(odds));
        },
      ]),
      ...(region
        ? [
            [
              L("ERA_ACTIVITIES_BUY_A_MINER_A_DRINK"),
              () => {
                const mine = mineSt();
                if (!chance(0.45) || mine.caves.length >= 6) {
                  return eraResult(tavern.name, "emoji/1f37a.png", [
                    1,
                    L("ERA_ACTIVITIES_I_BOUGHT_AN_OLD_MINER", { PLACE: place }),
                    {
                      Happiness: 2,
                      money: -0.1,
                    },
                  ]);
                }
                const cave = newCave(region);
                mine.caves.push(cave);
                eraResult(tavern.name, "emoji/1f37a.png", [
                  1,
                  L("ERA_ACTIVITIES_I_BOUGHT_AN_OLD_MINER_2", { PLACE: place, NAME: cave.name, NAME_2: region.name }),
                  {
                    Happiness: 4,
                    money: -0.1,
                  },
                ]);
              },
            ],
          ]
        : []),
    ],
  });
}
// =================================================================================================
// 2. ERA EXTRA INCOME AND LETTERS
// =================================================================================================

function eraExtra() {
  const job = state.job;
  const done = (state.eraDone ||= {});
  if (!job) {
    return notice(L("ERA_ACTIVITIES_NO_JOB"), L("ERA_ACTIVITIES_YOU_NEED_A_JOB_BEFORE"), null, true);
  }
  if (done.extra === state.age) {
    return notice(L("MARKET_HORSES_NOT_AGAIN"), L("ERA_ACTIVITIES_YOU_ALREADY_WORKED_EXTRA_HOURS"), null, true);
  }
  const low = cents(Math.max(0.01, job.pay * 0.06));
  const high = cents(Math.max(0.02, job.pay * 0.15));
  jCard({
    tag: FL_I18N.L("MONEY_AND_ACTIVITY"),
    iconSrc: "emoji/1f528.png",
    title: L("MARKET_HORSES_WORK_EXTRA_HOURS"),
    lead: L("ERA_ACTIVITIES_YOUR_EMPLOYER_AT_COULD_USE", { EMP: job.emp }),
    close: true,
    choices: [
      [
        L("ERA_ACTIVITIES_STAY_A_FEW_EXTRA_HOURS"),
        () => {
          done.extra = state.age;
          eraResult(L("MARKET_HORSES_WORK_EXTRA_HOURS"), "", [
            1,
            L("ERA_ACTIVITIES_I_WORKED_A_FEW_EXTRA", { VALUE: /^[aeiou]/i.test(job.t) ? "an" : "a", TO_LOWER_CASE: job.t.toLowerCase(), USD: usd(low) }),
            {
              cash: low,
              Health: -2,
              Respect: 1,
            },
          ]);
        },
      ],
      [
        L("ERA_ACTIVITIES_WORK_THROUGH_THE_NIGHT"),
        () => {
          done.extra = state.age;
          eraResult(L("MARKET_HORSES_WORK_EXTRA_HOURS"), "", [
            1,
            L("ERA_ACTIVITIES_I_WORKED_THROUGH_THE_NIGHT", { USD: usd(high) }),
            {
              cash: high,
              Health: -6,
              Happiness: -3,
            },
          ]);
        },
      ],
    ],
  });
}
function eraLetter() {
  const done = (state.eraDone ||= {});
  if (done.letter === state.age) {
    return notice(L("MARKET_HORSES_NOT_AGAIN"), L("ERA_ACTIVITIES_YOU_ALREADY_WROTE_A_LETTER"), null, true);
  }
  const people = [
    ...state.parents
      .filter((person) => !person.dead)
      .map((person) => [person, `${person.first} (${person.role})`]),
    ...(state.lovers || [])
      .filter((person) => !person.dead)
      .map((person) => [person, `${person.first} (${loverTitle(person)})`]),
    ...(state.friends || [])
      .filter((person) => !person.dead && person.first)
      .slice(0, 3)
      .map((person) => [person, `${person.first} ${person.last || ""}`.trim()]),
  ].slice(0, 5);
  if (!people.length) {
    return notice(L("ERA_ACTIVITIES_NOBODY_TO_WRITE_TO"), L("ERA_ACTIVITIES_YOU_HAVE_NO_ONE_TO"), null, true);
  }
  jCard({
    tag: FL_I18N.L("MONEY_AND_ACTIVITY"),
    iconSrc: "freelife/apple/2709-fe0f.png",
    title: L("MARKET_HORSES_WRITE_A_LETTER"),
    lead: L("ERA_ACTIVITIES_WHO_WILL_YOU_WRITE_TO", { USD: usd(eraCash(0.03)) }),
    close: true,
    choices: people.map(([who, label]) => [
      label,
      () => {
        done.letter = state.age;
        const delta = rint(4, 10);
        who.rel = clamp((who.rel ?? 60) + delta);
        eraResult(L("MARKET_HORSES_WRITE_A_LETTER"), "", [
          1,
          L("ERA_ACTIVITIES_I_WROTE_A_HEARTFELT_LETTER", { REPLACE: label.replace(/ \(.*\)$/, "") }),
          {
            Happiness: 4,
            Respect: 1,
            money: -0.03,
          },
        ]);
      },
    ]),
  });
}
// =================================================================================================
// 3. SOCIETY AND CLUBS
// =================================================================================================

function eraSociety() {
  const done = (state.eraDone ||= {});
  if (done.society === state.age) {
    return notice(L("MARKET_HORSES_NOT_AGAIN"), L("ERA_ACTIVITIES_YOU_ALREADY_WENT_TO_A"), null, true);
  }
  const clubName = PG() === "f" ? L("ERA_ACTIVITIES_LADIES_CLUB") : L("ERA_ACTIVITIES_GENTLEMEN_S_CLUB");
  if (state.society) {
    return jCard({
      tag: FL_I18N.L("MONEY_AND_ACTIVITY"),
      iconSrc: "emoji/1f3a9.png",
      title: state.society,
      lead: L("ERA_ACTIVITIES_YOU_RE_A_MEMBER_OF", { SOCIETY: state.society }),
      close: true,
      choices: [
        [
          L("ERA_ACTIVITIES_ATTEND_A_MEETING"),
          () => {
            done.society = state.age;
            eraResult(state.society, "", [
              1,
              L("ERA_ACTIVITIES_I_ATTENDED_A_MEETING_OF", { SOCIETY: state.society }),
              {
                Happiness: 4,
                Smarts: 2,
                Respect: 2,
              },
            ]);
          },
        ],
        [
          L("ERA_ACTIVITIES_RESIGN_MY_MEMBERSHIP"),
          () => {
            say(L("ERA_ACTIVITIES_I_RESIGNED_FROM_THE", { SOCIETY: state.society }));
            state.society = null;
          },
          "gray",
        ],
      ],
    });
  }
  const club = (name, cost, effects) => () => {
    if (state.money < eraCash(cost)) {
      return notice(L("MY_JOB_NOT_ENOUGH_MONEY"), L("ERA_ACTIVITIES_THE_CHARGES_TO_JOIN", { NAME: name, USD: usd(eraCash(cost)) }), null, true);
    }
    done.society = state.age;
    state.society = name;
    eraResult(L("MARKET_HORSES_JOIN_A_SOCIETY"), "", [
      1,
      L("ERA_ACTIVITIES_I_JOINED_THE", { NAME: name }),
      {
        ...effects,
        money: -cost,
      },
    ]);
  };
  jCard({
    tag: FL_I18N.L("MONEY_AND_ACTIVITY"),
    iconSrc: "emoji/1f3a9.png",
    title: L("MARKET_HORSES_JOIN_A_SOCIETY"),
    lead: L("ERA_ACTIVITIES_WHICH_SOCIETY_WILL_YOU_JOIN"),
    close: true,
    choices: [
      [
        L("ERA_ACTIVITIES_LITERARY_SOCIETY", { USD: usd(eraCash(5)) }),
        club(L("ERA_ACTIVITIES_LITERARY_SOCIETY_2"), 5, {
          Smarts: 5,
          Respect: 4,
        }),
      ],
      [
        `${clubName} (${usd(eraCash(25))})`,
        club(clubName, 25, {
          Happiness: 6,
          Looks: 2,
          Respect: 8,
        }),
      ],
      [
        L("ERA_ACTIVITIES_TEMPERANCE_SOCIETY", { USD: usd(eraCash(1)) }),
        club(L("ERA_ACTIVITIES_TEMPERANCE_SOCIETY_2"), 1, {
          Health: 4,
          Respect: 3,
        }),
      ],
    ],
  });
}
// =================================================================================================
// 4. COURTING
// =================================================================================================

function eraCourt() {
  const done = (state.eraDone ||= {});
  if (done.court === state.age) {
    return notice(L("MARKET_HORSES_NOT_AGAIN"), L("ERA_ACTIVITIES_YOU_ALREADY_WENT_COURTING_THIS"), null, true);
  }
  const lover = makeLover({
    g:
      state.sexuality === "Gay" || (state.sexuality === "Bisexual" && chance(0.5))
        ? PG()
        : PG() === "f"
          ? "m"
          : "f",
  });
  const age = state.age + lover.ageOffset;
  lover.prof = null;
  profileOf(lover, age);
  lover.job = lover.prof.job;
  lover.money = lover.prof.money;
  lover.house = L("ERA_ACTIVITIES_LIVES_WITH_FAMILY");
  const odds = 0.35 + state.stats.Looks / 250 + (state.money > 50 ? 0.1 : 0);
  const ask = (bonus, verb) => () => {
    done.court = state.age;
    if (chance(odds + bonus)) {
      addLover(lover);
      eraResult(L("MARKET_HORSES_COURT_SOMEONE"), "", [
        1,
        L("ERA_ACTIVITIES_I_AND_AGREED_TO_LET", { VERB: verb, FIRST: lover.first, LAST: lover.last, HER_OF: herOf(lover) }),
        {
          Happiness: 10,
          Respect: 2,
        },
      ]);
    } else {
      eraResult(L("MARKET_HORSES_COURT_SOMEONE"), "", [
        1,
        L("ERA_ACTIVITIES_I_BUT_TURNED_ME_DOWN", { VERB: verb, FIRST: lover.first, LAST: lover.last }),
        {
          Happiness: -6,
        },
      ]);
    }
  };
  jCard({
    tag: FL_I18N.L("ERA_ACTIVITIES_COURTSHIP"),
    iconSrc: "emoji/2764-fe0f.png",
    title: L("MARKET_HORSES_COURT_SOMEONE"),
    person: {
      name: `${lover.first} ${lover.last}`,
      look: lover.look,
      g: lover.g,
      age: age,
    },
    lead: L("ERA_ACTIVITIES_YOU_VE_CAUGHT_THE_EYE", { FIRST: lover.first, LAST: lover.last, AGE: age, VALUE: /^(None|Student|Unemployed|Retired)$/.test(lover.job) ? "local" : lover.job.toLowerCase(), HER_OF: herOf(lover) }),
    close: true,
    choices: [
      ...(hasHorse()
        ? [
            [
              L("ERA_ACTIVITIES_TAKE_THEM_FOR_A_CARRIAGE"),
              ask(0.12, L("ERA_ACTIVITIES_TOOK_FOR_A_CARRIAGE_RIDE", { FIRST: lover.first, NAME: state.horses[0].name })),
            ],
          ]
        : []),
      [L("FAMILY_EVENTS_SEND_FLOWERS"), ask(0, L("ERA_ACTIVITIES_SENT_FLOWERS_TO", { FIRST: lover.first }))],
      [L("ERA_ACTIVITIES_TAKE_A_STROLL_IN_THE"), ask(0.05, L("ERA_ACTIVITIES_TOOK_FOR_A_STROLL_IN", { FIRST: lover.first }))],
      [
        L("ERA_ACTIVITIES_ASK_THE_FAMILY_FOR_PERMISSION"),
        ask(
          chance(0.5) ? 0.15 : -0.2,
          L("ERA_ACTIVITIES_ASKED_S_FAMILY_FOR_PERMISSION", { FIRST: lover.first, HER_OF: herOf(lover) }),
        ),
      ],
    ],
  });
}
// =================================================================================================
// 5. GUNS, AMMO AND GAME DATA
// =================================================================================================
const HUNT_GUNS = [
  {
    id: "rifle",
    name: L("ERA_ACTIVITIES_BOLT_ACTION_RIFLE"),
    cls: "rifle",
    ico: "hunt/rifle.png?v=2",
    price: [20, 200],
    acc: 60,
    dmg: 70,
    range: 70,
    cap: 5,
    desc: L("ERA_ACTIVITIES_A_RELIABLE_RIFLE_FOR_DEER"),
  },
  {
    id: "lever",
    name: L("ERA_ACTIVITIES_LEVER_ACTION_RIFLE"),
    cls: "rifle",
    ico: "hunt/lever.png",
    price: [40, 250],
    acc: 64,
    dmg: 55,
    range: 55,
    cap: 10,
    desc: L("ERA_ACTIVITIES_A_CLASSIC_FRONTIER_RIFLE_THAT"),
  },
  {
    id: "scoped",
    name: L("ERA_ACTIVITIES_SCOPED_RIFLE"),
    cls: "rifle",
    ico: "hunt/scoped.png",
    price: [100, 450],
    acc: 80,
    dmg: 72,
    range: 95,
    cap: 5,
    desc: L("ERA_ACTIVITIES_A_TELESCOPIC_SIGHT_FOR_LONG"),
  },
  {
    id: "shotgun",
    name: L("ERA_ACTIVITIES_DOUBLE_BARREL_SHOTGUN"),
    cls: "shotgun",
    ico: "hunt/shotgun.png?v=2",
    price: [15, 200],
    acc: 70,
    dmg: 50,
    range: 25,
    cap: 2,
    desc: L("ERA_ACTIVITIES_FOR_DUCKS_GEESE_TURKEYS_PHEASANTS"),
  },
  {
    id: "golden",
    name: L("ERA_ACTIVITIES_GOLDEN_RIFLE"),
    cls: "rifle",
    ico: "hunt/golden.png",
    price: [500, 5000],
    acc: 88,
    dmg: 85,
    range: 95,
    cap: 5,
    respect: 5,
    desc: L("ERA_ACTIVITIES_AN_ENGRAVED_GOLD_PLATED_RIFLE"),
  },
];
const gunBars = (gun) => [
  [FL_I18N.L("ERA_ACTIVITIES_ACCURACY"), gun.acc, "#f4c044", `${gun.acc}`],
  [FL_I18N.L("ERA_ACTIVITIES_DAMAGE"), gun.dmg, "#e8572a", `${gun.dmg}`],
  [FL_I18N.L("ERA_ACTIVITIES_RANGE"), gun.range, "#4caf50", `${gun.range}`],
  [FL_I18N.L("ERA_ACTIVITIES_CAPACITY"), gun.cap * 10, "#9b7bd4", `${gun.cap}`],
];
const gunRange = (gun) => Math.round(gun.range * 2.6);
const AMMO = [
  {
    id: "pouch",
    name: L("ERA_ACTIVITIES_CARTRIDGE_POUCH"),
    cls: "rifle",
    n: 10,
    ico: "hunt/ammo-pouch.png",
    price: [0.5, 15],
  },
  {
    id: "crate",
    name: L("ERA_ACTIVITIES_CRATE_OF_RIFLE_CARTRIDGES"),
    cls: "rifle",
    n: 50,
    ico: "hunt/ammo-crate.png",
    price: [2, 60],
  },
  {
    id: "military",
    name: L("ERA_ACTIVITIES_MILITARY_AMMO_CRATE"),
    cls: "rifle",
    n: 200,
    ico: "hunt/ammo-military.png",
    price: [7, 200],
  },
  {
    id: "shells",
    name: L("ERA_ACTIVITIES_BOX_OF_SHOTGUN_SHELLS"),
    cls: "shotgun",
    n: 25,
    ico: "hunt/ammo-shells.png",
    price: [0.75, 12],
  },
  {
    id: "case",
    name: L("ERA_ACTIVITIES_CASE_OF_SHOTGUN_SHELLS"),
    cls: "shotgun",
    n: 100,
    ico: "hunt/ammo-case.png",
    price: [2.5, 40],
  },
];
const AMMO_NAME = {
  rifle: L("ERA_ACTIVITIES_RIFLE_CARTRIDGES"),
  shotgun: L("ERA_ACTIVITIES_SHOTGUN_SHELLS"),
};
const AMMO_ICO = {
  rifle: "hunt/ammo-crate.png",
  shotgun: "hunt/ammo-shells.png",
};
const ammoOf = (cls) => (state.ammo || {})[cls] || 0;
const gunOf = (id) => HUNT_GUNS.find((gun) => gun.id === id);
// Animal table, keyed by species. gun is the gun class it is hunted with ("rod" means fishing);
// lo and hi are the weight range in pounds; meat, pelt and trophy are the value of each part;
// diff and danger say how hard and how risky the hunt is.
const GAME = Object.fromEntries(
  [
    ["rabbit", FL_I18N.L("PETS_RABBIT"), "2018/emoji/1f407.png", "any", 2, 4, 4, 3, 0, 0.2, 0],
    ["squirrel", FL_I18N.L("ERA_ACTIVITIES_SQUIRREL"), "2018/emoji/1f43f.png", "shotgun", 1, 2, 3, 2, 0, 0.3, 0],
    ["pheasant", FL_I18N.L("ERA_ACTIVITIES_PHEASANT"), "2018/emoji/1f413.png", "shotgun", 2, 3, 8, 5, 0, 0.35, 0],
    ["duck", L("ERA_ACTIVITIES_MALLARD_DUCK"), "emoji/1f986.png", "shotgun", 2, 3, 7, 4, 0, 0.35, 0],
    ["goose", L("ERA_ACTIVITIES_CANADA_GOOSE"), "emoji/1f426.png", "shotgun", 7, 12, 6, 8, 0, 0.4, 0],
    ["turkey", L("ERA_ACTIVITIES_WILD_TURKEY"), "emoji/1f983.png", "shotgun", 12, 24, 5, 10, 60, 0.45, 0],
    ["fox", L("ERA_ACTIVITIES_RED_FOX"), "2018/emoji/1f98a.png", "rifle", 8, 15, 0, 60, 150, 0.5, 0],
    ["coyote", FL_I18N.L("PETS_COYOTE"), "2018/emoji/1f43a.png", "rifle", 25, 40, 0, 45, 100, 0.5, 0],
    ["deer", L("ERA_ACTIVITIES_WHITETAIL_DEER"), "2018/emoji/1f98c.png", "rifle", 100, 220, 8, 40, 350, 0.45, 0],
    ["boar", L("ERA_ACTIVITIES_WILD_BOAR"), "2018/emoji/1f417.png", "rifle", 100, 250, 7, 25, 250, 0.55, 0.12],
    ["elk", FL_I18N.L("ERA_ACTIVITIES_ELK"), "2018/emoji/1f98c.png", "rifle", 400, 700, 9, 80, 3000, 0.6, 0.03],
    ["bear", L("ERA_ACTIVITIES_BLACK_BEAR"), "emoji/1f43b.png", "rifle", 200, 500, 3, 400, 1200, 0.65, 0.25],
    ["wolf", L("ERA_ACTIVITIES_GRAY_WOLF"), "2018/emoji/1f43a.png", "rifle", 60, 110, 0, 250, 500, 0.65, 0.1],
    ["trout", L("ERA_ACTIVITIES_RAINBOW_TROUT"), "emoji/1f41f.png", "rod", 1, 6, 9, 0, 60, 0.3, 0],
    ["bass", L("ERA_ACTIVITIES_LARGEMOUTH_BASS"), "emoji/1f420.png", "rod", 1, 8, 7, 0, 80, 0.35, 0],
    ["catfish", FL_I18N.L("ERA_ACTIVITIES_CATFISH"), "emoji/1f41f.png", "rod", 2, 30, 5, 0, 120, 0.4, 0],
    ["salmon", FL_I18N.L("ERA_ACTIVITIES_SALMON"), "emoji/1f41f.png", "rod", 4, 30, 10, 0, 150, 0.45, 0],
  ].map(([id, name, icon, gun, lo, hi, meat, pelt, trophy, diff, danger]) => [
    id,
    {
      id: id,
      name: name,
      ico: icon,
      gun: gun,
      lo: lo,
      hi: hi,
      meat: meat,
      pelt: pelt,
      trophy: trophy,
      diff: diff,
      danger: danger,
    },
  ]),
);
const HUNT_SPOTS = [
  {
    k: "woods",
    name: FL_I18N.L("ERA_ACTIVITIES_WOODLAND"),
    ico: "2018/emoji/1f332.png",
    min: 12,
    pools: {
      rifle: [
        ["deer", 45],
        ["boar", 12],
        ["fox", 15],
        ["rabbit", 20],
        ["wolf", 8],
      ],
      shotgun: [
        ["rabbit", 40],
        ["squirrel", 35],
        ["turkey", 25],
      ],
    },
  },
  {
    k: "fields",
    name: L("ERA_ACTIVITIES_OPEN_FIELDS"),
    ico: "emoji/1f3de-fe0f.png",
    min: 12,
    pools: {
      rifle: [
        ["rabbit", 35],
        ["coyote", 30],
        ["fox", 15],
        ["deer", 20],
      ],
      shotgun: [
        ["pheasant", 50],
        ["rabbit", 35],
        ["turkey", 15],
      ],
    },
  },
  {
    k: "marsh",
    name: FL_I18N.L("ERA_ACTIVITIES_MARSHLAND"),
    ico: "emoji/1f986.png",
    min: 12,
    pools: {
      rifle: [
        ["boar", 60],
        ["deer", 40],
      ],
      shotgun: [
        ["duck", 65],
        ["goose", 35],
      ],
    },
  },
  {
    k: "mountains",
    name: FL_I18N.L("ERA_ACTIVITIES_MOUNTAINS"),
    ico: "emoji/1f3d4-fe0f.png",
    min: 18,
    pools: {
      rifle: [
        ["elk", 40],
        ["bear", 25],
        ["deer", 25],
        ["wolf", 10],
      ],
      shotgun: [["turkey", 100]],
    },
  },
  {
    k: "river",
    name: L("ERA_ACTIVITIES_RIVER_FISHING"),
    ico: "emoji/1f3a3.png",
    min: 6,
    pools: {
      rod: [
        ["trout", 35],
        ["bass", 30],
        ["catfish", 25],
        ["salmon", 10],
      ],
    },
  },
];
// A kill's grade (0 = Poor up to 4 = Trophy) and the value multiplier for each grade.

const HUNT_GRADE = [FL_I18N.L("ERA_ACTIVITIES_POOR"), FL_I18N.L("WEB_AND_FAIR"), FL_I18N.L("WEB_AND_GOOD"), FL_I18N.L("ERA_ACTIVITIES_EXCELLENT"), FL_I18N.L("ERA_ACTIVITIES_TROPHY")];
const HUNT_MULT = [0.35, 0.65, 1, 1.3, 1.6];
const HUNT_TRIPS = 4;
const gunPrice = (gun) => (isOldEra() ? eraCash(gun.price[0]) : localPrice(gun.price[1]));
const huntIdxAt = (year) =>
  Math.max(0.5, isOldEra() ? Math.pow(1.015, year - 1850) : Math.pow(1.025, year - 2025));
const huntIdx = () => huntIdxAt(state.birthYear + state.age);
const huntCash = (amount) =>
  amount <= 0
    ? 0
    : isOldEra()
      ? Math.max(0.01, eraCash(amount * 0.01 * huntIdx()))
      : Math.max(1, Math.round(amount * huntIdx() * (PRICE_LVL[state.country] || 1)));
const licenseCost = () => localPrice(35);
const hasGun = (id) => (state.guns || []).includes(id);
const killVals = (kill) => {
  const game = GAME[kill.sp];
  const mult = HUNT_MULT[kill.grade];
  const rot = kill.rotten ? 0.35 : 1;
  return {
    meat: kill.rotten || !game.meat ? 0 : game.meat * kill.lbs * (game.gun === "rod" ? 0.6 : 0.45) * mult,
    pelt: game.pelt * mult * rot,
    trophy:
      kill.grade >= 3 && game.trophy
        ? game.trophy *
          (kill.grade === 4 ? 1 : 0.45) *
          (0.5 + (kill.lbs - game.lo) / Math.max(1, game.hi - game.lo)) *
          rot
        : 0,
  };
};
const HUNT_BUYERS = () => [
  {
    k: "market",
    name: isOldEra() ? L("ERA_ACTIVITIES_VILLAGE_MARKET") : L("ERA_ACTIVITIES_FARMERS_MARKET"),
    val: (kill) => kill.meat * 0.7 + kill.pelt * 0.5,
    note: L("ERA_ACTIVITIES_BUYS_THE_WHOLE_ANIMAL_AT"),
  },
  {
    k: "butcher",
    name: isOldEra() ? FL_I18N.L("JOBS_BUTCHER") : L("ERA_ACTIVITIES_WILD_GAME_PROCESSOR"),
    val: (kill, grade) => (grade.grade >= 1 ? kill.meat * 1.05 : 0),
    note: L("ERA_ACTIVITIES_PAYS_WELL_FOR_MEAT_BUT"),
  },
  {
    k: "fur",
    name: isOldEra() ? L("ERA_ACTIVITIES_FUR_TRADER") : L("ERA_ACTIVITIES_FUR_BUYER"),
    val: (kill) => kill.pelt * (isOldEra() ? 3 : 1.25),
    note: L("ERA_ACTIVITIES_ONLY_BUYS_THE_HIDE_OR"),
  },
  {
    k: "taxi",
    name: FL_I18N.L("ERA_ACTIVITIES_TAXIDERMIST"),
    val: (kill) => (kill.trophy ? kill.trophy + kill.pelt : 0),
    note: L("ERA_ACTIVITIES_PAYS_BIG_FOR_TROPHY_GRADE"),
  },
];
// =================================================================================================
// 6. HUNTING SCREEN AND LICENSE
// =================================================================================================

function openHunting() {
  sTitle.textContent = FL_I18N.L("ERA_ACTIVITIES_HUNTING");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openActivities;
  const huntYear =
    state.huntYear && state.huntYear.age === state.age
      ? state.huntYear
      : (state.huntYear = {
          age: state.age,
          n: 0,
        });
  const left = HUNT_TRIPS - huntYear.n;
  const licensed = isOldEra() || state.huntLicense === state.age;
  sList.innerHTML = `${`<div class="sec">${FL_I18N.L("ERA_ACTIVITIES_GEAR")}</div>` +
    HUNT_GUNS.filter((item) => hasGun(item.id))
      .map((gun) => {
        const rounds = ammoOf(gun.cls);
        return `<div class="row"><img src="${gun.ico}" alt=""><div class="t"><b>${gun.name}</b><span>${rounds ? FL_I18N.L("ERA_ACTIVITIES_LEFT", { ROUNDS: rounds, AMMO_NAME: AMMO_NAME[gun.cls] }) : L("ERA_ACTIVITIES_OUT_OF", { AMMO_NAME: AMMO_NAME[gun.cls] })}</span></div></div>`;
      })
      .join("")}<div class="row" data-h="shop"><img src="hunt/ammo-crate.png" alt=""><div class="t"><b>${isOldEra() ? FL_I18N.L("ERA_ACTIVITIES_GUNSMITH") : L("ERA_ACTIVITIES_GUN_SHOP")}</b><span>${FL_I18N.L("ERA_ACTIVITIES_BUY_GUNS_AND_BOXES_OF")}</span></div>${CHEV}</div>${isOldEra() ? "" : `<div class="row" data-h="license"><img src="emoji/1f4dc.png" alt=""><div class="t"><b>${FL_I18N.L("ERA_ACTIVITIES_HUNTING_LICENSE")}</b><span>${licensed ? L("ERA_ACTIVITIES_VALID_FOR_THIS_YEAR") : L("ERA_ACTIVITIES_NOT_LICENSED_FOR_THIS_YEAR", { USD: usd(licenseCost()) })}</span></div>${licensed ? "" : DOTS}</div>`}<div class="sec">${FL_I18N.L("ERA_ACTIVITIES_GO_OUT", { L: left > 0 ? L("ERA_ACTIVITIES_TRIP_LEFT_THIS_YEAR", { LEFT: left, VALUE: left === 1 ? "" : "s" }) : L("ERA_ACTIVITIES_NO_TRIPS_LEFT_THIS_YEAR") })}</div>${HUNT_SPOTS.map(
    (kind) => {
      const tooYoung = state.age < kind.min;
      return `<div class="row${tooYoung ? " dis" : ""}" data-spot="${kind.k}"><img src="${kind.ico}" alt=""><div class="t"><b>${kind.name}</b><span>${
        tooYoung
          ? FL_I18N.L("ERA_ACTIVITIES_AGE", { MIN: kind.min })
          : ((tier) =>
              [
                ...new Set(
                  Object.values(tier.pools)
                    .flat()
                    .map(([gameId]) => GAME[gameId].name),
                ),
              ].join(", "))(kind)
      }</span></div>${tooYoung ? "" : DOTS}</div>`;
    },
  ).join(
    "",
  )}<div class="sec">${FL_I18N.L("ACCOUNT_MARKET_SELLING")}</div><div class="row" data-h="sell"><img src="emoji/1f969.png" alt=""><div class="t"><b>${FL_I18N.L("ERA_ACTIVITIES_SELL_YOUR_CATCH_2")}</b><span>${(state.kills || []).length ? L("ERA_ACTIVITIES_IN_YOUR_ASSETS", { LENGTH: state.kills.length, VALUE: state.kills.filter((kill) => kill.rotten).length ? L("ERA_ACTIVITIES_SOME_HAVE_GONE_BAD") : L("ERA_ACTIVITIES_SELL_BEFORE_THEY_GO_BAD") }) : L("ERA_ACTIVITIES_NOTHING_TO_SELL_YET")}</span></div>${CHEV}</div>`;
  sList.scrollTop = 0;
  sList.querySelectorAll("[data-h]").forEach(
    (el) =>
      (el.onclick = () => {
        play("choice");
        const action = el.dataset.h;
        if (action === "shop") {
          openGunShop();
        } else if (action === "sell") {
          openGameSeller(openHunting);
        } else if (action === "license" && !licensed) {
          buyLicense();
        }
      }),
  );
  sList.querySelectorAll("[data-spot]").forEach(
    (el) =>
      (el.onclick = () => {
        if (!el.classList.contains("dis")) {
          play("choice");
          goHunt(HUNT_SPOTS.find((hunt) => hunt.k === el.dataset.spot));
        }
      }),
  );
  screen.classList.add("open");
}
function buyLicense() {
  const cost = licenseCost();
  jCard({
    tag: FL_I18N.L("ERA_ACTIVITIES_HUNTING_2"),
    iconSrc: "emoji/1f4dc.png",
    title: L("ERA_ACTIVITIES_HUNTING_LICENSE"),
    lead: L("ERA_ACTIVITIES_A_HUNTING_LICENSE_LETS_YOU"),
    close: true,
    rows: [
      [FL_I18N.L("JOBS_AND_COST"), usd(cost)],
      [L("SETUP_AND_BANK_BALANCE"), usd(state.money)],
    ],
    choices: [
      [
        L("ERA_ACTIVITIES_BUY_A_LICENSE"),
        () => {
          if (state.money < cost) {
            return notice(L("MY_JOB_NOT_ENOUGH_MONEY"), L("ERA_ACTIVITIES_A_HUNTING_LICENSE_COSTS", { USD: usd(cost) }), null, true);
          }
          state.money -= cost;
          state.huntLicense = state.age;
          renderStats();
          say(L("ERA_ACTIVITIES_I_BOUGHT_A_HUNTING_LICENSE"));
          openHunting();
        },
      ],
    ],
  });
}
// =================================================================================================
// 7. GUN SHOP
// =================================================================================================

function openGunShop() {
  sTitle.textContent = isOldEra() ? FL_I18N.L("ERA_ACTIVITIES_GUNSMITH_2") : L("ERA_ACTIVITIES_GUN_SHOP_2");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openHunting;
  const minAge = isOldEra() ? 14 : 18;
  sList.innerHTML = `${`<div class="sec">${FL_I18N.L("ERA_ACTIVITIES_GUNS")}</div>` + HUNT_GUNS.map((gun, index) => `<div class="row" data-gun="${index}"><img src="${gun.ico}" alt=""><div class="t"><b>${gun.name}</b><span>${hasGun(gun.id) ? FL_I18N.L("ERA_ACTIVITIES_OWNED") : usd(gunPrice(gun))} · ${gun.desc}</span></div>${hasGun(gun.id) ? "" : DOTS}</div>`).join("")}<div class="sec">${FL_I18N.L("ERA_ACTIVITIES_AMMUNITION_CARTRIDGES_SHELLS", { AMMO_OF: ammoOf("rifle"), AMMO_OF_2: ammoOf("shotgun") })}</div>${AMMO.map((ammo, index) => `<div class="row" data-ammo="${index}"><img src="${ammo.ico}" alt=""><div class="t"><b>${ammo.name}</b><span>${usd(gunPrice(ammo))} · ${ammo.n} ${AMMO_NAME[ammo.cls]}</span></div>${DOTS}</div>`).join("")}`;
  sList.scrollTop = 0;
  const check = (cost) => {
    if (state.age < minAge) {
      notice(L("JOBS_AND_TOO_YOUNG_2"), L("ERA_ACTIVITIES_YOU_MUST_BE_AT_LEAST", { MIN_AGE: minAge }), null, true);
      return false;
    }
    if (!isOldEra() && state.felony) {
      notice(
        FL_I18N.L("LIFE_EVENTS_REJECTED"),
        L("ERA_ACTIVITIES_THE_BACKGROUND_CHECK_FLAGGED_YOUR"),
        null,
        true,
      );
      return false;
    }
    return (
      !(state.money < cost) || (notice(L("MY_JOB_NOT_ENOUGH_MONEY"), L("RELATIONSHIPS_AND_THAT_COSTS", { USD: usd(cost) }), null, true), false)
    );
  };
  sList.querySelectorAll("[data-gun]").forEach(
    (el) =>
      (el.onclick = () => {
        const gun = HUNT_GUNS[+el.dataset.gun];
        const price = gunPrice(gun);
        if (!hasGun(gun.id)) {
          jCard({
            tag: L("ERA_ACTIVITIES_GUN_SHOP"),
            iconSrc: gun.ico,
            title: gun.name,
            lead: L("ERA_ACTIVITIES_YOU_LL_NEED_TO_USE", { DESC: gun.desc, AMMO_NAME: AMMO_NAME[gun.cls] }),
            close: true,
            barsTitle: FL_I18N.L("ERA_ACTIVITIES_STATS"),
            bars: gunBars(gun),
            rows: [
              [FL_I18N.L("HOUSING_CARS_PRICE"), usd(price)],
              [FL_I18N.L("ERA_ACTIVITIES_HOLDS"), `${gun.cap} ${gun.cls === "rifle" ? "rounds" : "shells"}`],
              [L("ERA_ACTIVITIES_EFFECTIVE_RANGE"), FL_I18N.L("ERA_ACTIVITIES_YARDS", { GUN_RANGE: gunRange(gun) })],
              [L("SETUP_AND_BANK_BALANCE"), usd(state.money)],
            ],
            choices: [
              [
                L("MILEV_GREENBERETS_BUY_IT"),
                () => {
                  if (check(price)) {
                    state.money = cents(state.money - price);
                    play("gunCock");
                    (state.guns ||= []).push(gun.id);
                    if (gun.respect) {
                      state.respect = clamp((state.respect ?? 40) + gun.respect);
                    }
                    renderStats();
                    say(FL_I18N.L("ERA_ACTIVITIES_I_BOUGHT_A", { TO_LOWER_CASE: gun.name.toLowerCase() }));
                    notice(
                      L("ERA_ACTIVITIES_NEW_GUN"),
                      L("ERA_ACTIVITIES_YOU_BOUGHT_A_FOR", { TO_LOWER_CASE: gun.name.toLowerCase(), USD: usd(price), VALUE: ammoOf(gun.cls) ? "" : FL_I18N.L("ERA_ACTIVITIES_DON_T_FORGET_TO_BUY", { AMMO_NAME: AMMO_NAME[gun.cls] }) }),
                      openGunShop,
                      true,
                    );
                  }
                },
              ],
            ],
          });
        }
      }),
  );
  sList.querySelectorAll("[data-ammo]").forEach(
    (el) =>
      (el.onclick = () => {
        const ammo = AMMO[+el.dataset.ammo];
        const price = gunPrice(ammo);
        const buy = (count) => {
          if (check(price * count)) {
            play("coins");
            state.money = cents(state.money - price * count);
            (state.ammo ||= {})[ammo.cls] = ammoOf(ammo.cls) + ammo.n * count;
            renderStats();
            say(
              FL_I18N.L("ERA_ACTIVITIES_I_BOUGHT", { VALUE: count === 1 ? `a ${ammo.name.toLowerCase()}` : `${count} × ${ammo.name.toLowerCase()}` }),
            );
            notice(
              FL_I18N.L("ERA_ACTIVITIES_AMMUNITION"),
              L("ERA_ACTIVITIES_YOU_NOW_HAVE", { AMMO_OF: ammoOf(ammo.cls), AMMO_NAME: AMMO_NAME[ammo.cls] }),
              openGunShop,
              true,
            );
          }
        };
        jCard({
          tag: L("ERA_ACTIVITIES_GUN_SHOP"),
          iconSrc: ammo.ico,
          title: ammo.name,
          lead: L("ERA_ACTIVITIES_EVERY_SHOT_YOU_TAKE_USES", { N: ammo.n, AMMO_NAME: AMMO_NAME[ammo.cls] }),
          close: true,
          rows: [
            [FL_I18N.L("HOUSING_CARS_PRICE"), usd(price)],
            [L("ERA_ACTIVITIES_YOU_HAVE"), `${ammoOf(ammo.cls)} ${AMMO_NAME[ammo.cls]}`],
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
// =================================================================================================
// 8. STARTING A HUNT
// =================================================================================================

function goHunt(kind) {
  if (
    (state.huntYear && state.huntYear.age === state.age
      ? state.huntYear
      : (state.huntYear = {
          age: state.age,
          n: 0,
        })
    ).n >= HUNT_TRIPS
  ) {
    return notice(
      L("ERA_ACTIVITIES_SEASON_OVER"),
      L("ERA_ACTIVITIES_YOU_VE_ALREADY_BEEN_OUT", { HUNT_TRIPS: HUNT_TRIPS }),
      null,
      true,
    );
  }
  const rod = !!kind.pools.rod;
  const guns = HUNT_GUNS.filter((gun) => hasGun(gun.id) && kind.pools[gun.cls]);
  const shop = isOldEra() ? "gunsmith" : L("ERA_ACTIVITIES_GUN_SHOP_3");
  const choices = rod ? ["rod"] : guns.filter((gun) => ammoOf(gun.cls) > 0).map((gun) => gun.id);
  if (isOldEra() && kind.k === "mountains" && !hasHorse("ride")) {
    return notice(
      L("ERA_ACTIVITIES_TOO_FAR_TO_WALK"),
      L("ERA_ACTIVITIES_THE_MOUNTAINS_ARE_DAYS_AWAY"),
      null,
      true,
    );
  } else if (rod || guns.length) {
    if (choices.length) {
      if (rod || isOldEra() || state.huntLicense === state.age) {
        startHunt(kind, choices, false);
        return;
      } else {
        return jCard({
          tag: FL_I18N.L("ERA_ACTIVITIES_HUNTING_2"),
          iconSrc: "emoji/1f4dc.png",
          title: L("ERA_ACTIVITIES_NO_LICENSE"),
          close: true,
          lead: L("ERA_ACTIVITIES_YOU_NEED_A_HUNTING_LICENSE"),
          choices: [
            [L("ERA_ACTIVITIES_BUY_A_LICENSE"), buyLicense],
            [L("ERA_ACTIVITIES_POACH_ANYWAY"), () => startHunt(kind, choices, true), "gray"],
          ],
        });
      }
    } else {
      return jCard({
        tag: FL_I18N.L("ERA_ACTIVITIES_HUNTING_2"),
        iconSrc: AMMO_ICO[guns[0].cls],
        title: L("ERA_ACTIVITIES_OUT_OF_AMMO"),
        close: true,
        lead: L("ERA_ACTIVITIES_YOU_DON_T_HAVE_ANY", { JOIN: [...new Set(guns.map((gun) => AMMO_NAME[gun.cls]))].join(" or "), SHOP: shop }),
        choices: [[L("ERA_ACTIVITIES_GO_TO_THE", { SHOP: shop }), openGunShop]],
      });
    }
  } else {
    return notice(
      L("ERA_ACTIVITIES_NO_GUN"),
      L("ERA_ACTIVITIES_YOU_NEED_A_GUN_TO", { TO_LOWER_CASE: kind.name.toLowerCase(), USD: usd(Math.min(...HUNT_GUNS.map(gunPrice))), SHOP: shop }),
      null,
      true,
    );
  }
}
function startHunt(kind, guns, rain) {
  const rod = guns[0] === "rod";
  const shot = (gunId) => {
    const gun = gunOf(gunId);
    const cls = rod ? "rod" : gun.cls;
    state.huntYear.n++;
    const skill = state.huntSkill || 0;
    const where = kind.name.toLowerCase();
    if (chance(0.02)) {
      return eraResult(kind.name, kind.ico, [
        1,
        L("ERA_ACTIVITIES_I_SLIPPED_ON_A_MUDDY", { WHERE: where }),
        {
          Health: -8,
          Happiness: -4,
        },
      ]);
    }
    if (!chance(rod ? 0.85 : 0.75)) {
      state.huntSkill = Math.min(100, skill + 1);
      return eraResult(kind.name, kind.ico, [
        1,
        rod
          ? L("ERA_ACTIVITIES_I_FISHED_ALL_DAY_AT")
          : L("ERA_ACTIVITIES_I_SPENT_ALL_DAY_IN", { WHERE: where }),
        {
          Happiness: -1,
        },
      ]);
    }
    const pool = kind.pools[cls];
    const animal = GAME[eraRoll(pool.map(([key, weight]) => [weight, key]))[1]];
    const lbs = rint(animal.lo, animal.hi);
    const dist = cls === "shotgun" ? rint(15, 60) : rint(30, 260);
    const article = /^[AEIOU]/.test(animal.name) ? "an" : "a";
    const label = animal.name.toLowerCase();
    const tryShot = (flushed, tries = 1) => {
      if (flushed && tries === 1 && chance(rod ? 0.2 : 0.25)) {
        return eraResult(kind.name, animal.ico, [
          1,
          rod
            ? L("ERA_ACTIVITIES_SLIPPED_THE_HOOK_WHILE_I", { VALUE: article[0].toUpperCase() + article.slice(1), LABEL: label })
            : L("ERA_ACTIVITIES_I_WAITED_FOR_A_BETTER", { LABEL: label }),
          {
            Happiness: -2,
          },
        ]);
      }
      play(rod ? "fishReel" : "gunshot");
      if (!rod) {
        state.ammo[gun.cls] = Math.max(0, ammoOf(gun.cls) - 1);
      }
      const penalty = rod ? 0 : (Math.max(0, dist - gunRange(gun)) / 50) * 0.1;
      const odds = Math.max(
        0.05,
        Math.min(
          0.95,
          0.45 +
            skill * 0.004 +
            (flushed ? 0.15 : 0) +
            (gun ? (gun.acc - 60) * 0.005 : 0) -
            animal.diff * 0.4 -
            penalty -
            (tries > 1 ? 0.1 : 0) -
            (state.stats.Health < 30 ? 0.15 : 0),
        ),
      );
      state.huntSkill = Math.min(100, skill + rint(2, 4));
      const landed = chance(odds);
      if (landed && !rod && !chance(Math.min(1, gun.dmg / (animal.diff * 110)))) {
        if (animal.danger && chance(animal.danger * 1.5)) {
          return eraResult(kind.name, animal.ico, [
            1,
            L("ERA_ACTIVITIES_MY_ONLY_WOUNDED_THE_AND", { TO_LOWER_CASE: gun.name.toLowerCase(), LABEL: label }),
            {
              Health: -rint(15, 40),
              Happiness: -10,
              Respect: -1,
            },
          ]);
        } else {
          return eraResult(kind.name, animal.ico, [
            1,
            L("ERA_ACTIVITIES_I_HIT_BUT_MY_DIDN", { ARTICLE: article, LABEL: label, TO_LOWER_CASE: gun.name.toLowerCase() }),
            {
              Happiness: -3,
              Respect: -1,
            },
          ]);
        }
      }
      if (landed) {
        const grade = Math.max(
          0,
          Math.min(
            animal.trophy ? 4 : 3,
            Math.floor(
              Math.random() * 2 +
                skill / 50 +
                (flushed ? 0.5 : 0) +
                ((lbs - animal.lo) / Math.max(1, animal.hi - animal.lo)) * 0.8,
            ),
          ),
        );
        (state.kills ||= []).push({
          sp: animal.id,
          lbs: lbs,
          grade: grade,
          at: state.age,
        });
        const gains = {
          Happiness: grade >= 3 ? 10 : 6,
          Respect: (grade === 4 ? 3 : 0) + (animal.trophy >= 500 ? 3 : 0) + (rain ? -4 : 0),
        };
        if (rain && chance(0.25)) {
          gains.money = -localPrice(500);
          gains.Respect -= 4;
        }
        if (rod) {
          setTimeout(() => play("fishSplash"), 700);
        }
        return eraResult(kind.name, animal.ico, [
          1,
          L("ERA_ACTIVITIES_I_WEIGHING_LB_IT_S", { VALUE: rod ? "caught" : "shot", ARTICLE: article, TO_LOWER_CASE: animal.name.toLowerCase(), LBS: lbs, TO_LOWER_CASE_2: HUNT_GRADE[grade].toLowerCase(), VALUE_2: gains.money ? FL_I18N.L("ERA_ACTIVITIES_A_GAME_WARDEN_CAUGHT_ME", { USD: usd(-gains.money) }) : "" }),
          gains,
        ]);
      }
      if (!rod && animal.danger && chance(animal.danger)) {
        return eraResult(kind.name, animal.ico, [
          1,
          L("ERA_ACTIVITIES_I_MISSED_AND_THE_CHARGED", { LABEL: label }),
          {
            Health: -rint(15, 40),
            Happiness: -10,
          },
        ]);
      }
      const ammoLeft = rod ? 0 : Math.min(gun.cap - tries, ammoOf(gun.cls));
      const unit = gun && gun.cls === "rifle" ? "round" : "shell";
      if (ammoLeft > 0 && chance(0.6)) {
        return jCard({
          tag: FL_I18N.L("ERA_ACTIVITIES_HUNTING_2"),
          iconSrc: animal.ico,
          title: L("ERA_ACTIVITIES_MISSED"),
          lead: L("ERA_ACTIVITIES_YOU_MISSED_THE_IS_RUNNING", { LABEL: label, AMMO_LEFT: ammoLeft, UNIT: unit, VALUE: ammoLeft === 1 ? "" : "s", TO_LOWER_CASE: gun.name.toLowerCase() }),
          choices: [
            [
              L("ERA_ACTIVITIES_FIRE_AGAIN"),
              () => {
                play("gunCock");
                setTimeout(() => tryShot(false, tries + 1), 350);
              },
            ],
            [
              L("MILEV_GENERAL_LET_IT_GO"),
              () =>
                eraResult(kind.name, animal.ico, [
                  1,
                  L("ERA_ACTIVITIES_I_MISSED_AND_LET_IT", { ARTICLE: article, LABEL: label }),
                  {
                    Happiness: -2,
                  },
                ]),
            ],
          ],
        });
      } else if (!rod && tries === 1 && chance(0.35)) {
        return eraResult(kind.name, animal.ico, [
          1,
          L("ERA_ACTIVITIES_I_WOUNDED_BUT_IT_GOT", { ARTICLE: article, TO_LOWER_CASE: animal.name.toLowerCase() }),
          {
            Happiness: -3,
            Respect: -1,
          },
        ]);
      } else {
        eraResult(kind.name, animal.ico, [
          1,
          rod
            ? L("ERA_ACTIVITIES_I_HOOKED_BUT_IT_BROKE", { ARTICLE: article, TO_LOWER_CASE: animal.name.toLowerCase() })
            : L("ERA_ACTIVITIES_I_TOOK_A_SHOT_AT", { ARTICLE: article, TO_LOWER_CASE: animal.name.toLowerCase() }),
          {
            Happiness: -2,
          },
        ]);
        return;
      }
    };
    play(
      rod
        ? "fishSplash"
        : animal.id === "wolf"
          ? "wolfHowl"
          : /^(pheasant|duck|goose|turkey)$/.test(animal.id)
            ? "birdCall"
            : "choice",
    );
    jCard({
      tag: rod ? FL_I18N.L("ERA_ACTIVITIES_FISHING") : FL_I18N.L("ERA_ACTIVITIES_HUNTING_2"),
      iconSrc: animal.ico,
      title: rod ? L("ERA_ACTIVITIES_FISH_ON") : FL_I18N.L("ERA_ACTIVITIES_SPOTTED", { NAME: animal.name }),
      lead: rod
        ? L("ERA_ACTIVITIES_SOMETHING_BIG_IS_PULLING_ON", { ARTICLE: article, TO_LOWER_CASE: animal.name.toLowerCase() })
        : L("ERA_ACTIVITIES_YOU_SPOT_ABOUT_YARDS_AWAY", { ARTICLE: article, LABEL: label, DIST: dist, VALUE: Math.round(lbs / 10) * 10 || lbs, VALUE_2: dist > gunRange(gun) ? FL_I18N.L("ERA_ACTIVITIES_THAT_S_PAST_THE_YARD", { GUN_RANGE: gunRange(gun), TO_LOWER_CASE: gun.name.toLowerCase() }) : "" }),
      choices: rod
        ? [
            [L("ERA_ACTIVITIES_REEL_IT_IN_HARD"), () => tryShot(false)],
            [L("ERA_ACTIVITIES_PLAY_IT_SLOWLY"), () => tryShot(true)],
            [
              L("ERA_ACTIVITIES_CUT_THE_LINE"),
              () => eraResult(kind.name, animal.ico, [1, L("ERA_ACTIVITIES_I_CUT_THE_LINE_AND"), {}]),
            ],
          ]
        : [
            [L("MILEV_GREENBERETS_TAKE_THE_SHOT"), () => tryShot(false)],
            [L("ERA_ACTIVITIES_WAIT_FOR_A_BETTER_SHOT"), () => tryShot(true)],
            [
              L("MILEV_GENERAL_LET_IT_GO"),
              () =>
                eraResult(kind.name, animal.ico, [
                  1,
                  L("ERA_ACTIVITIES_I_LOWERED_MY_AND_LET", { TO_LOWER_CASE: gun.name.toLowerCase(), TO_LOWER_CASE_2: animal.name.toLowerCase() }),
                  {},
                ]),
            ],
          ],
    });
  };
  if (guns.length > 1) {
    return jCard({
      tag: FL_I18N.L("ERA_ACTIVITIES_HUNTING_2"),
      iconSrc: kind.ico,
      title: kind.name,
      lead: L("ERA_ACTIVITIES_WHICH_GUN_WILL_YOU_TAKE"),
      close: true,
      choices: guns.map((gunId) => {
        const gun = gunOf(gunId);
        return [
          `${gun.name} (${ammoOf(gun.cls)} ${gun.cls === "rifle" ? "rounds" : "shells"})`,
          () => shot(gunId),
        ];
      }),
    });
  }
  shot(guns[0]);
}
// =================================================================================================
// 9. KILLS AND SELLING GAME
// =================================================================================================

function killRows() {
  const kills = state.kills || [];
  if (kills.length || (state.guns || []).length || ammoOf("rifle") || ammoOf("shotgun")) {
    return (
      `<div class="sec">${FL_I18N.L("ERA_ACTIVITIES_HUNTING_2")}</div>` +
      (state.guns || [])
        .map((kill) => {
          const gun = gunOf(kill);
          if (gun) {
            return `<div class="row"><img src="${gun.ico}" alt=""><div class="t"><b>${gun.name}</b><span>${gun.desc}</span></div></div>`;
          } else {
            return "";
          }
        })
        .join("") +
      ["rifle", "shotgun"]
        .filter((cls) => ammoOf(cls))
        .map(
          (cls) =>
            `<div class="row"><img src="${AMMO_ICO[cls]}" alt=""><div class="t"><b>${AMMO_NAME[cls][0].toUpperCase() + AMMO_NAME[cls].slice(1)} <em>(×${ammoOf(cls)})</em></b><span>${FL_I18N.L("ERA_ACTIVITIES_USED_UP_ONE_PER_SHOT")}</span></div></div>`,
        )
        .join("") +
      kills
        .map((kill, index) => {
          const game = GAME[kill.sp];
          const vals = killVals(kill);
          const worth = Math.max(...HUNT_BUYERS().map((buyer) => huntCash(buyer.val(vals, kill))));
          return `<div class="row" data-kill="${index}"><img src="${game.ico}" alt=""><div class="t"><b>${game.name} <em>(${kill.lbs} lb)</em></b><span>${killStatus(kill)} · ${worth ? L("ERA_ACTIVITIES_WORTH_UP_TO", { USD: usd(worth) }) : L("ERA_ACTIVITIES_WORTHLESS_NOW")}</span></div>${DOTS}</div>`;
        })
        .join("")
    );
  } else {
    return "";
  }
}
document.getElementById("ageBtn").addEventListener("click", () => {
  if (state.dead || !state.kills) {
    return;
  }
  let spoiled = 0;
  let thrown = 0;
  state.kills = state.kills.filter(
    (kill) =>
      kill.at >= state.age || (kill.rotten ? (thrown++, false) : ((kill.rotten = true), spoiled++, true)),
  );
  if (spoiled) {
    say(
      L("ERA_ACTIVITIES_WENT_BAD_BECAUSE_I_DIDN", { VALUE: spoiled === 1 ? L("ERA_ACTIVITIES_SOMETHING_I_CAUGHT") : L("ERA_ACTIVITIES_THINGS_I_CAUGHT", { SPOILED: spoiled }), VALUE_2: spoiled === 1 ? "it" : "them" }),
    );
  }
  if (thrown) {
    say(
      L("ERA_ACTIVITIES_I_THREW_OUT_THAT_HAD", { VALUE: thrown === 1 ? L("ERA_ACTIVITIES_A_ROTTEN_CATCH") : L("ERA_ACTIVITIES_ROTTEN_CATCHES", { THROWN: thrown }) }),
    );
  }
});
const killStatus = (kill) =>
  kill.rotten ? `<span style="color:#c62828">${FL_I18N.L("ERA_ACTIVITIES_GONE_BAD")}</span>` : L("ERA_ACTIVITIES_QUALITY_FRESH", { HUNT_GRADE: HUNT_GRADE[kill.grade] });
const killBest = (kill) => {
  const vals = killVals(kill);
  return (
    HUNT_BUYERS()
      .map((buyer) => [buyer, huntCash(buyer.val(vals, kill))])
      .filter(([, amount]) => amount > 0)
      .sort((best, cand) => cand[1] - best[1])[0] || null
  );
};
const sellRespect = (kill, kind) =>
  Math.max(1, kill.grade) + (kind.k === "taxi" ? 2 : 0) - (kill.rotten ? 1 : 0);
// =================================================================================================
// 10. GAME SELLER AND KILL CARDS
// =================================================================================================

function openGameSeller(back) {
  sTitle.textContent = L("ERA_ACTIVITIES_SELL_YOUR_CATCH");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = back || openHunting;
  const year = state.birthYear + state.age;
  const change = huntIdxAt(year) / huntIdxAt(year - 1) - 1;
  const kills = state.kills || [];
  const offers = kills.map((kill, index) => [kill, index, killBest(kill)]).filter(([, , price]) => price);
  const total = cents(offers.reduce((sum, [, , offer]) => sum + offer[1], 0));
  sList.innerHTML = `<div class="row dis"><img src="emoji/1f4c8.png" alt=""><div class="t"><b>${FL_I18N.L("ERA_ACTIVITIES_GAME_PRICES_IN", { YEAR: year })}</b><span>${FL_I18N.L("ERA_ACTIVITIES_UP_ON_LAST_YEAR_SELL", { TO_FIXED: (change * 100).toFixed(1) })}</span></div></div><div class="sec">${FL_I18N.L("ERA_ACTIVITIES_BUYERS")}</div>${HUNT_BUYERS()
    .map(
      (line) =>
        `<div class="row dis"><img src="emoji/1f6d2.png" alt=""><div class="t"><b>${line.name}</b><span>${line.note}</span></div></div>`,
    )
    .join("")}<div class="sec">${FL_I18N.L("ERA_ACTIVITIES_YOUR_CATCH")}</div>${kills.length
      ? kills
          .map((kill, index) => {
            const game = GAME[kill.sp];
            const best = killBest(kill);
            return `<div class="row" data-sell="${index}"><img src="${game.ico}" alt=""><div class="t"><b>${game.name} <em>(${kill.lbs} lb)</em></b><span>${killStatus(kill)} · ${best ? L("ERA_ACTIVITIES_BEST_OFFER_FROM_THE", { USD: usd(best[1]), TO_LOWER_CASE: best[0].name.toLowerCase() }) : L("ERA_ACTIVITIES_NOBODY_WILL_BUY_IT")}</span></div>${DOTS}</div>`;
          })
          .join("")
      : `<div class="row dis"><div class="t"><b>${FL_I18N.L("ACCOUNT_MARKET_NOTHING_TO_SELL")}</b><span>${FL_I18N.L("ERA_ACTIVITIES_GO_HUNTING_OR_FISHING_FIRST")}</span></div></div>`}${offers.length > 1 ? `<div class="row" id="sellAll"><img src="emoji/1f4b0.png" alt=""><div class="t"><b>${FL_I18N.L("ERA_ACTIVITIES_SELL_EVERYTHING_2", { USD: usd(total) })}</b><span>${FL_I18N.L("ERA_ACTIVITIES_EACH_PIECE_GOES_TO_WHOEVER")}</span></div>${DOTS}</div>` : ""}`;
  sList.scrollTop = 0;
  sList.querySelectorAll("[data-sell]").forEach(
    (el) =>
      (el.onclick = () => {
        play("choice");
        killCard(+el.dataset.sell, () => openGameSeller(back));
      }),
  );
  const sellAll = document.getElementById("sellAll");
  if (sellAll) {
    sellAll.onclick = () => {
      play("choice");
      iosConfirm(L("ERA_ACTIVITIES_SELL_EVERYTHING"), L("ERA_ACTIVITIES_SELL_PIECES_OF_GAME_FOR", { LENGTH: offers.length, USD: usd(total) }), () => {
        let count = 0;
        for (const [kill, , [buyer]] of offers) {
          count += sellRespect(kill, buyer);
        }
        state.kills = kills.filter((index) => !offers.some(([item]) => item === index));
        state.money = cents(state.money + total);
        state.respect = clamp((state.respect ?? 40) + Math.min(10, count));
        renderStats();
        play("coins");
        say(L("ERA_ACTIVITIES_I_SOLD_PIECES_OF_GAME", { LENGTH: offers.length, USD: usd(total) }));
        notice(
          FL_I18N.L("ACCOUNT_SECURITY_SOLD_2"),
          L("ERA_ACTIVITIES_YOU_SOLD_EVERYTHING_TO_THE", { USD: usd(total) }),
          () => openGameSeller(back),
          true,
        );
      });
    };
  }
  screen.classList.add("open");
}
function killCard(index, back) {
  const kill = state.kills[index];
  if (!kill) {
    return;
  }
  const game = GAME[kill.sp];
  const vals = killVals(kill);
  const prices = HUNT_BUYERS()
    .map((buyer) => [buyer, huntCash(buyer.val(vals, kill))])
    .filter(([, price]) => price > 0);
  const label = `${/^[AEIOU]/.test(game.name) ? "an" : "a"} ${kill.rotten ? "spoiled" : HUNT_GRADE[kill.grade].toLowerCase()} ${game.name.toLowerCase()}`;
  const drop = () => {
    state.kills.splice(index, 1);
    renderStats();
    (back || openAssets)();
  };
  jCard({
    tag: FL_I18N.L("ERA_ACTIVITIES_HUNTING_2"),
    iconSrc: game.ico,
    title: game.name,
    close: true,
    lead: kill.rotten
      ? L("ERA_ACTIVITIES_THIS_HAS_GONE_BAD_THE")
      : L("ERA_ACTIVITIES_SELL_IT_BEFORE_YOU_AGE"),
    rows: [
      [FL_I18N.L("ERA_ACTIVITIES_WEIGHT"), `${kill.lbs} lb`],
      [FL_I18N.L("HOUSING_CARS_QUALITY"), HUNT_GRADE[kill.grade]],
      [FL_I18N.L("HOUSING_CARS_CONDITION"), kill.rotten ? L("ERA_ACTIVITIES_GONE_BAD") : FL_I18N.L("ERA_ACTIVITIES_FRESH")],
      ...prices.map(([buyer, cash]) => [buyer.name, usd(cash)]),
    ],
    choices: [
      ...prices.map(([buyer, cash]) => [
        L("ERA_ACTIVITIES_SELL_TO_THE", { REPLACE: buyer.name.toLowerCase().replace(/^the /, "") }),
        () => {
          state.money = cents(state.money + cash);
          state.respect = clamp((state.respect ?? 40) + sellRespect(kill, buyer));
          play("coins");
          say(L("ERA_ACTIVITIES_I_SOLD_TO_THE_FOR", { LABEL: label, TO_LOWER_CASE: buyer.name.toLowerCase(), USD: usd(cash) }));
          drop();
        },
      ]),
      ...(!kill.rotten && game.meat
        ? [
            [
              L("ERA_ACTIVITIES_COOK_IT_AT_HOME"),
              () => {
                state.stats.Happiness = clamp(state.stats.Happiness + 6);
                state.stats.Health = clamp(state.stats.Health + 3);
                say(L("ERA_ACTIVITIES_I_COOKED_AT_HOME", { LABEL: label }));
                drop();
              },
            ],
          ]
        : []),
      [
        L("ERA_ACTIVITIES_THROW_IT_AWAY"),
        () => {
          say(L("ERA_ACTIVITIES_I_THREW_AWAY", { LABEL: label }));
          drop();
        },
        "gray",
      ],
    ],
  });
}
// =================================================================================================
// 11. PRICE CURVE
// =================================================================================================

const priceAt = (steps, year) => {
  if (year <= steps[0][0]) {
    return steps[0][1];
  }
  for (let step = 1; step < steps.length; step++) {
    if (year <= steps[step][0]) {
      const [prevYear, prevPrice] = steps[step - 1];
      const [nextYear, nextPrice] = steps[step];
      return prevPrice + ((nextPrice - prevPrice) * (year - prevYear)) / (nextYear - prevYear);
    }
  }
  return steps[steps.length - 1][1];
};
// =================================================================================================
// 12. MINING DATA TABLES
// =================================================================================================

const ORE_PRICE = {
  gold: [
    [1800, 19.39],
    [1833, 19.39],
    [1834, 20.67],
    [1933, 20.67],
    [1934, 35],
    [1967, 35],
    [1968, 39],
    [1969, 41],
    [1970, 36],
    [1971, 41],
    [1972, 58],
    [1973, 97],
    [1974, 154],
    [1975, 161],
    [1976, 125],
    [1977, 148],
    [1978, 193],
    [1979, 306],
    [1980, 615],
    [1981, 460],
    [1982, 376],
    [1983, 424],
    [1984, 361],
    [1985, 317],
    [1986, 368],
    [1987, 447],
    [1988, 437],
    [1989, 381],
    [1990, 383],
    [1991, 362],
    [1992, 344],
    [1993, 360],
    [1994, 384],
    [1995, 384],
    [1996, 388],
    [1997, 331],
    [1998, 294],
    [1999, 279],
    [2000, 279],
    [2001, 271],
    [2002, 310],
    [2003, 363],
    [2004, 409],
    [2005, 445],
    [2006, 604],
    [2007, 695],
    [2008, 872],
    [2009, 972],
    [2010, 1225],
    [2011, 1572],
    [2012, 1669],
    [2013, 1411],
    [2014, 1266],
    [2015, 1160],
    [2016, 1251],
    [2017, 1257],
    [2018, 1268],
    [2019, 1393],
    [2020, 1770],
    [2021, 1799],
    [2022, 1800],
    [2023, 1943],
    [2024, 2386],
    [2025, 3400],
    [2026, 4000],
  ],
  silver: [
    [1800, 1.29],
    [1840, 1.3],
    [1850, 1.32],
    [1860, 1.35],
    [1870, 1.33],
    [1873, 1.3],
    [1876, 1.16],
    [1880, 1.15],
    [1885, 1.07],
    [1890, 1.05],
    [1893, 0.78],
    [1895, 0.65],
    [1899, 0.6],
    [1915, 0.51],
    [1919, 1.12],
    [1920, 1],
    [1921, 0.63],
    [1929, 0.53],
    [1932, 0.28],
    [1934, 0.48],
    [1940, 0.35],
    [1946, 0.8],
    [1950, 0.74],
    [1960, 0.91],
    [1964, 1.29],
    [1968, 2.14],
    [1970, 1.77],
    [1972, 1.68],
    [1974, 4.71],
    [1977, 4.62],
    [1979, 11.09],
    [1980, 20.6],
    [1981, 10.52],
    [1982, 7.95],
    [1983, 11.44],
    [1985, 6.14],
    [1987, 7.01],
    [1990, 4.83],
    [1993, 4.31],
    [1996, 5.2],
    [1999, 5.22],
    [2001, 4.37],
    [2004, 6.67],
    [2006, 11.55],
    [2008, 15],
    [2010, 20.2],
    [2011, 35.12],
    [2012, 31.15],
    [2013, 23.79],
    [2015, 15.68],
    [2018, 15.71],
    [2020, 20.5],
    [2021, 25.14],
    [2022, 21.73],
    [2023, 23.35],
    [2024, 28.27],
    [2025, 40],
    [2026, 48],
  ],
  copper: [
    [1800, 0.3],
    [1840, 0.24],
    [1850, 0.22],
    [1860, 0.23],
    [1870, 0.21],
    [1880, 0.21],
    [1890, 0.15],
    [1899, 0.17],
    [1920, 0.18],
    [1950, 0.21],
    [1980, 1],
    [2000, 0.82],
    [2010, 3.4],
    [2026, 4.3],
  ],
  lead: [
    [1800, 0.06],
    [1850, 0.05],
    [1880, 0.05],
    [1899, 0.045],
    [1950, 0.13],
    [2000, 0.2],
    [2026, 0.9],
  ],
  zinc: [
    [1800, 0.06],
    [1880, 0.05],
    [1899, 0.058],
    [1950, 0.14],
    [2000, 0.5],
    [2026, 1.2],
  ],
  tin: [
    [1800, 0.25],
    [1850, 0.3],
    [1880, 0.21],
    [1899, 0.27],
    [1950, 0.95],
    [2000, 2.5],
    [2026, 14],
  ],
  iron: [
    [1800, 30],
    [1860, 23],
    [1880, 28],
    [1899, 19],
    [1950, 50],
    [2000, 150],
    [2026, 450],
  ],
  coal: [
    [1800, 9],
    [1830, 11],
    [1840, 8],
    [1860, 5.5],
    [1880, 4.5],
    [1899, 4],
    [1950, 15],
    [2000, 25],
    [2026, 120],
  ],
  graphite: [
    [1800, 0.08],
    [1899, 0.05],
    [2000, 0.3],
    [2026, 0.6],
  ],
  sulfur: [
    [1800, 0.02],
    [1899, 0.012],
    [2026, 0.08],
  ],
  quartz: [
    [1800, 0.05],
    [1899, 0.06],
    [2026, 3],
  ],
  limestone: [
    [1800, 1],
    [1899, 1.2],
    [2026, 15],
  ],
  marble: [
    [1800, 0.01],
    [1899, 0.012],
    [2026, 0.3],
  ],
  obsidian: [
    [1800, 0.02],
    [1899, 0.03],
    [2026, 2],
  ],
  diamond: [
    [1800, 15],
    [1870, 10],
    [1899, 12],
    [1950, 60],
    [2000, 300],
    [2026, 500],
  ],
  ruby: [
    [1800, 8],
    [1899, 10],
    [1950, 50],
    [2026, 400],
  ],
  sapphire: [
    [1800, 6],
    [1899, 8],
    [1950, 40],
    [2026, 250],
  ],
  emerald: [
    [1800, 8],
    [1899, 10],
    [1950, 60],
    [2026, 400],
  ],
  amethyst: [
    [1800, 1],
    [1899, 0.4],
    [2026, 8],
  ],
  turquoise: [
    [1800, 0.3],
    [1899, 0.2],
    [2026, 3],
  ],
};
const MINERALS = Object.fromEntries(
  [
    [
      "gold",
      L("ERA_ACTIVITIES_GOLD_BEARING_QUARTZ"),
      "gold",
      "metal",
      "oz",
      [0.005, 0.2],
      [4, 30],
      "gold-bar",
      L("ERA_ACTIVITIES_GOLD_BAR"),
      0.03,
    ],
    [
      "placer",
      L("ERA_ACTIVITIES_GOLD_DUST_NUGGETS"),
      "gold-rich",
      "placer",
      "oz",
      null,
      [0.05, 2],
      "gold-bars",
      L("ERA_ACTIVITIES_GOLD_BAR"),
      0,
    ],
    ["silver", L("ERA_ACTIVITIES_SILVER_ORE"), "silver", "metal", "oz", [0.3, 6], [5, 40], "silver-bar", L("ERA_ACTIVITIES_SILVER_BAR"), 0.03],
    [
      "copper",
      L("ERA_ACTIVITIES_COPPER_ORE"),
      "copper",
      "metal",
      "lb",
      [0.02, 0.25],
      [10, 60],
      "copper-bar",
      L("ERA_ACTIVITIES_COPPER_INGOT"),
      0.012,
    ],
    [
      "lead",
      L("ERA_ACTIVITIES_GALENA_LEAD_ORE"),
      "lead",
      "metal",
      "lb",
      [0.3, 0.8],
      [10, 60],
      "iron-bars",
      L("ERA_ACTIVITIES_LEAD_PIG"),
      0.006,
    ],
    [
      "zinc",
      L("ERA_ACTIVITIES_ZINC_BLENDE"),
      "copper-rich",
      "metal",
      "lb",
      [0.1, 0.5],
      [10, 50],
      "tin-bars",
      L("ERA_ACTIVITIES_ZINC_SLAB"),
      0.008,
    ],
    [
      "tin",
      L("ERA_ACTIVITIES_TIN_ORE_CASSITERITE"),
      "graphite",
      "metal",
      "lb",
      [0.02, 0.1],
      [8, 40],
      "tin-bar",
      L("ERA_ACTIVITIES_TIN_INGOT"),
      0.012,
    ],
    ["iron", L("ERA_ACTIVITIES_IRON_ORE"), "iron", "metal", "ton", [0.25, 0.6], [30, 120], "iron-bar", L("ERA_ACTIVITIES_PIG_IRON"), 0.002],
    ["coal", FL_I18N.L("ERA_ACTIVITIES_COAL"), "coal", "bulk", "ton", null, [40, 150]],
    ["graphite", FL_I18N.L("ERA_ACTIVITIES_GRAPHITE"), "zinc", "bulk", "lb", null, [5, 30]],
    ["sulfur", FL_I18N.L("ERA_ACTIVITIES_SULFUR"), "sulfur", "bulk", "lb", null, [5, 30]],
    ["quartz", L("ERA_ACTIVITIES_QUARTZ_CRYSTAL"), "quartz", "bulk", "lb", null, [3, 20]],
    ["limestone", FL_I18N.L("ERA_ACTIVITIES_LIMESTONE"), "limestone", "bulk", "ton", null, [50, 150]],
    ["marble", FL_I18N.L("ERA_ACTIVITIES_MARBLE"), "marble", "bulk", "lb", null, [50, 200]],
    ["obsidian", FL_I18N.L("ERA_ACTIVITIES_OBSIDIAN"), "obsidian", "bulk", "lb", null, [3, 20]],
    ["diamond", L("ERA_ACTIVITIES_ROUGH_DIAMOND"), "diamond", "gem", "ct", null, [0.5, 8]],
    ["ruby", FL_I18N.L("AVATAR_AND_RUBY"), "ruby", "gem", "ct", null, [0.5, 10]],
    ["sapphire", FL_I18N.L("AVATAR_AND_SAPPHIRE"), "sapphire", "gem", "ct", null, [0.5, 12]],
    ["emerald", FL_I18N.L("AVATAR_AND_EMERALD"), "emerald", "gem", "ct", null, [0.5, 10]],
    ["amethyst", FL_I18N.L("AVATAR_AND_AMETHYST"), "amethyst", "gem", "ct", null, [2, 40]],
    ["turquoise", FL_I18N.L("ERA_ACTIVITIES_TURQUOISE"), "turquoise", "gem", "ct", null, [5, 80]],
  ].map(([id, name, icon, cls, unit, content, amt, sprite, barName, fee]) => [
    id,
    {
      id: id,
      name: name,
      ico: `mining/${icon}.png`,
      cls: cls,
      unit: unit,
      content: content,
      amt: amt,
      bar: sprite && `mining/${sprite}.png`,
      barName: barName,
      fee: fee,
    },
  ]),
);
const ORE_GRADE = [FL_I18N.L("ERA_ACTIVITIES_POOR"), L("ERA_ACTIVITIES_LOW_GRADE"), FL_I18N.L("ERA_ACTIVITIES_AVERAGE"), FL_I18N.L("ERA_ACTIVITIES_RICH"), FL_I18N.L("ERA_ACTIVITIES_BONANZA")];
const GEM_GRADE = [FL_I18N.L("ERA_ACTIVITIES_CLOUDY"), FL_I18N.L("WEB_AND_FAIR"), FL_I18N.L("ERA_ACTIVITIES_FINE"), FL_I18N.L("ERA_ACTIVITIES_CLEAR"), FL_I18N.L("ERA_ACTIVITIES_FLAWLESS")];
const GEM_MULT = [0.25, 0.6, 1, 1.8, 3.5];
const BULK_MULT = [0.5, 0.75, 1, 1.15, 1.3];
const GRADE_FRAC = [0.05, 0.25, 0.45, 0.7, 1];
const MINE_REGIONS = () =>
  state.country === "us"
    ? [
        {
          k: "pa",
          name: L("ERA_ACTIVITIES_PENNSYLVANIA_COALFIELDS"),
          from: 1800,
          far: false,
          kinds: ["drift", "shaft"],
          hz: "coal",
          dep: [
            ["coal", 70],
            ["iron", 6],
            ["stone", 24],
          ],
        },
        {
          k: "adk",
          name: L("ERA_ACTIVITIES_ADIRONDACK_IRON_HILLS"),
          from: 1800,
          far: false,
          kinds: ["drift", "cave"],
          hz: "rock",
          dep: [
            ["iron", 45],
            ["graphite", 8],
            ["stone", 47],
          ],
        },
        {
          k: "mo",
          name: L("ERA_ACTIVITIES_MISSOURI_LEAD_BELT"),
          from: 1800,
          far: false,
          kinds: ["cave", "drift"],
          hz: "rock",
          dep: [
            ["lead", 40],
            ["zinc", 15],
            ["stone", 45],
          ],
        },
        {
          k: "vt",
          name: L("ERA_ACTIVITIES_VERMONT_MARBLE_QUARRIES"),
          from: 1800,
          far: false,
          kinds: ["cave"],
          hz: "rock",
          dep: [
            ["marble", 55],
            ["limestone", 30],
            ["stone", 15],
          ],
        },
        {
          k: "nc",
          name: L("ERA_ACTIVITIES_NORTH_CAROLINA_GEM_HILLS"),
          from: 1800,
          far: false,
          kinds: ["cave", "placer"],
          hz: "cave",
          dep: [
            ["emerald", 3],
            ["ruby", 3],
            ["sapphire", 4],
            ["amethyst", 10],
            ["placer", 4],
            ["quartz", 26],
            ["stone", 50],
          ],
        },
        {
          k: "mi",
          name: L("ERA_ACTIVITIES_LAKE_SUPERIOR_COPPER_COUNTRY"),
          from: 1845,
          far: true,
          kinds: ["shaft", "drift"],
          hz: "rock",
          dep: [
            ["copper", 40],
            ["silver", 3],
            ["stone", 57],
          ],
        },
        {
          k: "ca",
          name: L("ERA_ACTIVITIES_CALIFORNIA_GOLDFIELDS"),
          from: 1848,
          far: true,
          kinds: ["placer", "drift", "cave"],
          hz: "rock",
          dep: [
            ["placer", 35],
            ["gold", 8],
            ["quartz", 10],
            ["stone", 47],
          ],
        },
        {
          k: "nv",
          name: L("ERA_ACTIVITIES_COMSTOCK_LODE_NEVADA"),
          from: 1859,
          far: true,
          kinds: ["shaft", "drift"],
          hz: "rock",
          dep: [
            ["silver", 30],
            ["gold", 8],
            ["lead", 10],
            ["quartz", 12],
            ["stone", 40],
          ],
        },
        {
          k: "az",
          name: L("ERA_ACTIVITIES_ARIZONA_COPPER_HILLS"),
          from: 1870,
          far: true,
          kinds: ["drift", "cave"],
          hz: "rock",
          dep: [
            ["copper", 35],
            ["turquoise", 8],
            ["gold", 3],
            ["stone", 54],
          ],
        },
        {
          k: "or",
          name: L("ERA_ACTIVITIES_OREGON_OBSIDIAN_CLIFFS"),
          from: 1850,
          far: true,
          kinds: ["cave"],
          hz: "cave",
          dep: [
            ["obsidian", 40],
            ["sulfur", 15],
            ["stone", 45],
          ],
        },
        {
          k: "sd",
          name: L("ERA_ACTIVITIES_BLACK_HILLS_DAKOTA"),
          from: 1874,
          far: true,
          kinds: ["placer", "shaft"],
          hz: "rock",
          dep: [
            ["gold", 25],
            ["placer", 15],
            ["stone", 60],
          ],
        },
        {
          k: "co",
          name: L("ERA_ACTIVITIES_LEADVILLE_COLORADO"),
          from: 1877,
          far: true,
          kinds: ["shaft", "drift"],
          hz: "rock",
          dep: [
            ["silver", 30],
            ["lead", 20],
            ["gold", 5],
            ["zinc", 5],
            ["stone", 40],
          ],
        },
      ]
    : [
        {
          k: "wal",
          name: L("ERA_ACTIVITIES_SOUTH_WALES_COALFIELD"),
          from: 1800,
          far: false,
          kinds: ["drift", "shaft"],
          hz: "coal",
          dep: [
            ["coal", 70],
            ["iron", 8],
            ["stone", 22],
          ],
        },
        {
          k: "cor",
          name: L("ERA_ACTIVITIES_CORNISH_TIN_MINES"),
          from: 1800,
          far: false,
          kinds: ["shaft", "drift"],
          hz: "rock",
          dep: [
            ["tin", 35],
            ["copper", 20],
            ["stone", 45],
          ],
        },
        {
          k: "der",
          name: L("ERA_ACTIVITIES_DERBYSHIRE_CAVERNS"),
          from: 1800,
          far: false,
          kinds: ["cave"],
          hz: "cave",
          dep: [
            ["lead", 30],
            ["limestone", 20],
            ["amethyst", 4],
            ["stone", 46],
          ],
        },
        {
          k: "cum",
          name: L("ERA_ACTIVITIES_BORROWDALE_GRAPHITE_CUMBERLAND"),
          from: 1800,
          far: false,
          kinds: ["drift", "cave"],
          hz: "rock",
          dep: [
            ["graphite", 30],
            ["quartz", 10],
            ["stone", 60],
          ],
        },
        {
          k: "dol",
          name: L("ERA_ACTIVITIES_DOLGELLAU_GOLD_BELT_WALES"),
          from: 1844,
          far: true,
          kinds: ["drift", "placer"],
          hz: "rock",
          dep: [
            ["gold", 10],
            ["placer", 6],
            ["quartz", 20],
            ["stone", 64],
          ],
        },
        {
          k: "kil",
          name: L("ERA_ACTIVITIES_KILDONAN_BURN_SCOTLAND"),
          from: 1869,
          far: true,
          kinds: ["placer"],
          hz: "cave",
          dep: [
            ["placer", 15],
            ["stone", 85],
          ],
        },
        {
          k: "wic",
          name: L("ERA_ACTIVITIES_WICKLOW_MOUNTAINS_IRELAND"),
          from: 1800,
          far: true,
          kinds: ["placer", "drift"],
          hz: "rock",
          dep: [
            ["placer", 8],
            ["copper", 15],
            ["lead", 10],
            ["stone", 67],
          ],
        },
        {
          k: "dur",
          name: L("ERA_ACTIVITIES_DURHAM_COALFIELD"),
          from: 1800,
          far: true,
          kinds: ["shaft"],
          hz: "coal",
          dep: [
            ["coal", 75],
            ["stone", 25],
          ],
        },
      ];
const regionOf = (code) => MINE_REGIONS().find((region) => region.k === code) || MINE_REGIONS()[0];
const regionsOpen = () => MINE_REGIONS().filter((reg) => yearNow() >= reg.from);
const CAVE_IMG = {
  cave: [0, 1, 7, 9],
  drift: [3, 4, 6, 10],
  shaft: [3, 6, 10],
  placer: [2, 5, 8],
};
const CAVE_KIND = {
  cave: L("ERA_ACTIVITIES_NATURAL_CAVE"),
  drift: L("ERA_ACTIVITIES_DRIFT_MINE"),
  shaft: L("ERA_ACTIVITIES_MINE_SHAFT"),
  placer: L("ERA_ACTIVITIES_CREEK_DIGGINGS"),
};
// =================================================================================================
// 13. MINE TOOLS, SUPPLIES AND TRIPS
// =================================================================================================

const MINE_TOOLS = [
  {
    id: "pick1",
    name: L("ERA_ACTIVITIES_IRON_PICKAXE"),
    ico: "mining/pick1.png",
    price: 1.25,
    dur: 20,
    power: 1,
    pick: true,
    desc: L("ERA_ACTIVITIES_A_PLAIN_IRON_PICK_WEARS"),
  },
  {
    id: "pick2",
    name: L("ERA_ACTIVITIES_STEEL_PICKAXE"),
    ico: "mining/pick2.png",
    price: 2.5,
    dur: 40,
    power: 1.3,
    pick: true,
    desc: L("ERA_ACTIVITIES_TEMPERED_STEEL_BITES_DEEPER_AND"),
  },
  {
    id: "pick3",
    name: L("ERA_ACTIVITIES_PROSPECTOR_S_PICK"),
    ico: "mining/pick3.png",
    price: 5,
    dur: 60,
    power: 1.6,
    pick: true,
    desc: L("ERA_ACTIVITIES_A_BALANCED_PICK_THAT_FINDS"),
  },
  {
    id: "shovel",
    name: L("ERA_ACTIVITIES_SHOVEL_GOLD_PAN"),
    ico: "mining/shovel.png",
    price: 1,
    desc: L("ERA_ACTIVITIES_NEEDED_TO_WORK_CREEK_GRAVEL"),
  },
  {
    id: "drill",
    name: L("ERA_ACTIVITIES_HAMMER_HAND_DRILL"),
    ico: "mining/drill.png",
    price: 2,
    desc: L("ERA_ACTIVITIES_DRILL_HOLES_FOR_BLASTING_CHARGES"),
  },
  {
    id: "rope",
    name: L("ERA_ACTIVITIES_MINING_ROPE"),
    ico: "mining/rope.png",
    price: 0.75,
    desc: L("ERA_ACTIVITIES_NEEDED_TO_CLIMB_DEEPER_THAN"),
  },
  {
    id: "lantern",
    name: L("ERA_ACTIVITIES_MINER_S_LANTERN"),
    ico: "mining/lantern.png",
    price: 1.25,
    light: true,
    desc: L("ERA_ACTIVITIES_AN_OIL_LANTERN_NO_MORE"),
  },
  {
    id: "davy",
    name: L("ERA_ACTIVITIES_DAVY_SAFETY_LAMP"),
    ico: "mining/lantern2.png",
    price: 3,
    from: 1816,
    light: true,
    desc: L("ERA_ACTIVITIES_ITS_GAUZE_KEEPS_FIREDAMP_FROM"),
  },
  {
    id: "barrow",
    name: FL_I18N.L("ERA_ACTIVITIES_WHEELBARROW"),
    ico: "mining/barrow.png",
    price: 3,
    carry: 250,
    desc: L("ERA_ACTIVITIES_CARRY_UP_TO_250_LB"),
  },
  {
    id: "cart",
    name: L("ERA_ACTIVITIES_ORE_CART"),
    ico: "mining/cart.png",
    price: 20,
    carry: 800,
    desc: L("ERA_ACTIVITIES_CARRY_UP_TO_800_LB"),
  },
];
const MINE_SUPPLY = () => [
  {
    id: "candles",
    name: L("ERA_ACTIVITIES_BOX_OF_CANDLES"),
    ico: "mining/candle.png",
    price: 0.2,
    n: 12,
    desc: L("ERA_ACTIVITIES_ONE_CANDLE_LIGHTS_ONE_TRIP"),
  },
  yearNow() >= 1867
    ? {
        id: "charges",
        name: L("ERA_ACTIVITIES_BOX_OF_DYNAMITE"),
        ico: "mining/dynamite.png",
        price: 3,
        n: 10,
        desc: L("ERA_ACTIVITIES_10_STICKS_NEEDS_A_HAMMER"),
      }
    : {
        id: "charges",
        name: L("ERA_ACTIVITIES_KEG_OF_BLACK_POWDER"),
        ico: "mining/dynamite.png",
        price: 1.5,
        n: 10,
        desc: L("ERA_ACTIVITIES_10_BLASTING_CHARGES_NEEDS_A"),
      },
];
const MINE_TRIPS = 6;
const mineSt = () =>
  (state.mine ||= {
    picks: [],
    tools: [],
    candles: 0,
    charges: 0,
    skill: 0,
    dust: 0,
    caves: [],
  });
const hasMTool = (id) => mineSt().tools.includes(id);
const bestPick = () =>
  mineSt()
    .picks.filter((tool) => tool.dur > 0)
    .map((pick) => ({
      ...MINE_TOOLS.find((item) => item.id === pick.id),
      p: pick,
    }))
    .sort((first, second) => second.power - first.power)[0] || null;
const hasPick = () => !!bestPick();
const mineCarry = () =>
  Math.max(100, ...MINE_TOOLS.filter((tool) => tool.carry && hasMTool(tool.id)).map((tool) => tool.carry));
const chargeName = (count) =>
  `${yearNow() >= 1867 ? "stick" : "charge"}${count === 1 ? "" : "s"} of ${yearNow() >= 1867 ? "dynamite" : L("ERA_ACTIVITIES_BLACK_POWDER")}`;
const isMinerJob = () => isOldEra() && state.job && /^(Cave|Coal) Miner$/.test(state.job.t);
const mineTripsLeft = () => {
  const mine = mineSt();
  if (!mine.trip || mine.trip.age !== state.age) {
    mine.trip = {
      age: state.age,
      n: 0,
    };
  }
  return 6 + (isMinerJob() ? 4 : 0) - mine.trip.n;
};
// =================================================================================================
// 14. ORE VALUE AND QUALITY
// =================================================================================================

const oreCash = (amount) =>
  amount <= 0
    ? 0
    : isOldEra()
      ? Math.max(0.01, eraCash(amount))
      : Math.max(1, Math.round(amount * (PRICE_LVL[state.country] || 1)));
const oreAge = (ore) => Math.max(0, yearNow() - (ore.at || yearNow()));
const oreGrowth = (ore) => Math.min(6, Math.pow(1.02, oreAge(ore)));
const oreTrue = (ore) => {
  const mineral = MINERALS[ore.m];
  const year = yearNow();
  const price = priceAt(ORE_PRICE[ore.m === "placer" ? "gold" : ore.m], year);
  if (mineral.cls === "gem") {
    return ore.amt * price * GEM_MULT[ore.g] * (ore.cut ? 4 : 1);
  } else if (mineral.cls === "bulk") {
    return ore.amt * (mineral.unit === "ton" ? price / 2000 : price) * BULK_MULT[ore.g];
  } else if (ore.bar) {
    return ore.amt * (mineral.unit === "ton" ? price / 2000 : price);
  } else if (mineral.cls === "placer") {
    return ore.amt * 0.85 * price;
  } else {
    return ore.amt * ore.c * (mineral.unit === "ton" ? price / 2000 : price);
  }
};
const oreGuess = (ore) => {
  const mineral = MINERALS[ore.m];
  if (mineral.cls !== "metal" || ore.bar || ore.assayed) {
    return oreTrue(ore);
  }
  const unitPrice = priceAt(ORE_PRICE[ore.m], yearNow()) / (mineral.unit === "ton" ? 2000 : 1);
  return ((ore.amt * (mineral.content[0] + mineral.content[1])) / 2) * 0.45 * unitPrice;
};
const oreName = (ore) => {
  const mineral = MINERALS[ore.m];
  if (ore.bar) {
    return mineral.barName;
  } else if (mineral.cls === "gem" && ore.cut) {
    return FL_I18N.L("ERA_ACTIVITIES_CUT", { REPLACE: mineral.name.replace(/^Rough /, "") });
  } else {
    return mineral.name;
  }
};
const oreIco = (ore) => (ore.bar ? MINERALS[ore.m].bar : MINERALS[ore.m].ico);
const oreAmt = (ore) => {
  const mineral = MINERALS[ore.m];
  if (mineral.cls === "gem") {
    return +ore.amt.toFixed(2) + " carats";
  } else if (mineral.cls !== "placer" || ore.bar) {
    if (ore.amt >= 2000) {
      return +(ore.amt / 2000).toFixed(1) + " tons";
    } else if (ore.bar && mineral.unit === "oz") {
      return `${ore.amt.toFixed(2)} oz`;
    } else {
      return `${Math.round(ore.amt)} lb`;
    }
  } else {
    return `${ore.amt.toFixed(2)} oz`;
  }
};
const oreQual = (ore) => {
  const mineral = MINERALS[ore.m];
  if (mineral.cls === "gem") {
    return `${GEM_GRADE[ore.g]}${ore.cut ? ", cut" : ", uncut"}`;
  } else if (ore.bar) {
    return FL_I18N.L("ERA_ACTIVITIES_REFINED");
  } else if (mineral.cls === "placer") {
    return L("ERA_ACTIVITIES_RAW_GOLD_DUST");
  } else if (mineral.cls !== "metal" || ore.assayed) {
    return ORE_GRADE[ore.g];
  } else {
    return L("ERA_ACTIVITIES_NOT_ASSAYED");
  }
};
// =================================================================================================
// 15. ORE BUYERS AND DEPOSITS
// =================================================================================================

const ORE_BUYERS = (ore) => {
  const mineral = MINERALS[ore.m];
  const us = state.country === "us";
  if (mineral.cls === "gem") {
    return [
      [FL_I18N.L("JOBS_JEWELER"), ore.cut ? 0.85 : 0.55],
      ...(state.age >= 18 ? [[L("ERA_ACTIVITIES_GEM_DEALER"), ore.cut ? 0.95 : 0.7]] : []),
      [FL_I18N.L("ERA_ACTIVITIES_PAWNBROKER"), 0.35],
    ];
  }
  if (mineral.cls === "placer" && !ore.bar) {
    return [
      [L("AVATAR_AND_GENERAL_STORE"), 0.78],
      [L("ERA_ACTIVITIES_ASSAY_OFFICE"), 0.92],
    ];
  }
  if (ore.bar) {
    if (/gold|silver|placer/.test(ore.m)) {
      return [
        [us ? L("ERA_ACTIVITIES_U_S_MINT") : L("BANKING_AND_BANK_OF_ENGLAND"), 0.98],
        [L("ERA_ACTIVITIES_METAL_MERCHANT"), 0.9],
      ];
    } else {
      return [
        [FL_I18N.L("ERA_ACTIVITIES_FOUNDRY"), 0.92],
        [L("ERA_ACTIVITIES_METAL_MERCHANT"), 0.85],
      ];
    }
  }
  if (mineral.cls === "metal") {
    if (ore.assayed) {
      return [
        [L("ERA_ACTIVITIES_MINING_COMPANY"), 0.6],
        [L("ERA_ACTIVITIES_ORE_BUYER"), 0.45],
      ];
    } else {
      return [[L("ERA_ACTIVITIES_ORE_BUYER"), 0.35]];
    }
  }
  return [
    [
      {
        coal: L("ERA_ACTIVITIES_COAL_YARD"),
        iron: FL_I18N.L("ERA_ACTIVITIES_IRONWORKS"),
        graphite: L("ERA_ACTIVITIES_PENCIL_MAKER"),
        sulfur: FL_I18N.L("AVATAR_AND_CHEMIST"),
        quartz: L("ERA_ACTIVITIES_CURIOSITY_SHOP"),
        limestone: L("ERA_ACTIVITIES_LIME_KILN"),
        marble: FL_I18N.L("ERA_ACTIVITIES_STONEMASON"),
        obsidian: L("ERA_ACTIVITIES_CURIOSITY_SHOP"),
      }[ore.m] || FL_I18N.L("AVATAR_AND_MERCHANT"),
      0.85,
    ],
    [L("ERA_ACTIVITIES_VILLAGE_MARKET"), 0.5],
  ];
};
const oreSale = (ore, amount) => oreCash(oreTrue(ore) * amount * oreGrowth(ore));
const oreWorth = (ore) => oreCash(oreGuess(ore) * oreGrowth(ore));
const pickDeposit = (region, depth, counts = {}) => {
  const richRe = /gold|placer|silver|diamond|ruby|sapphire|emerald/;
  return eraRoll(
    region.dep.map(([key, amount]) => [
      key === "stone"
        ? amount * (1 - (depth - 1) * 0.1)
        : amount * (richRe.test(key) ? 1 + (depth - 1) * 0.3 : 1) * (counts[MINERALS[key].cls] || 1),
      key,
    ]),
  )[1];
};
const makeOre = (mineral, depth, richness, scale = 1) => {
  const info = MINERALS[mineral];
  let tier = Math.max(0, Math.min(4, Math.floor(Math.random() * 3 + depth * 0.35 + richness * 0.5 - 0.6)));
  if (tier === 4 && chance(0.5)) {
    tier = 3;
  }
  const amount = info.amt[0] + Math.random() * (info.amt[1] - info.amt[0]);
  const ore = {
    m: mineral,
    amt:
      info.cls === "gem" || info.cls === "placer"
        ? Math.round(amount * richness * scale * 100) / 100
        : Math.max(1, Math.round(amount * richness * scale)),
    g: tier,
    at: yearNow(),
  };
  if (info.cls === "metal") {
    ore.c =
      info.content[0] + (info.content[1] - info.content[0]) * GRADE_FRAC[tier] * (0.8 + Math.random() * 0.4);
    ore.assayed = false;
  }
  return ore;
};
const oreLbs = (ore) => {
  const mineral = MINERALS[ore.m];
  if (mineral.cls === "gem") {
    return 0;
  } else if (mineral.cls === "placer") {
    return ore.amt / 14.6;
  } else {
    return ore.amt;
  }
};
// =================================================================================================
// 16. CAVES AND CLAIMS
// =================================================================================================
const newCave = (region) => {
  const kind = pickR(region.kinds);
  const names =
    kind === "placer"
      ? [FL_I18N.L("KID_EVENTS_CREEK"), FL_I18N.L("ERA_ACTIVITIES_GULCH"), FL_I18N.L("FIGHT_EVENTS_BAR"), FL_I18N.L("SCHOOL_EVENTS_RUN"), FL_I18N.L("ERA_ACTIVITIES_BEND")]
      : kind === "cave"
        ? [FL_I18N.L("ERA_ACTIVITIES_CAVE"), FL_I18N.L("ERA_ACTIVITIES_CAVERN"), FL_I18N.L("ERA_ACTIVITIES_HOLLOW"), FL_I18N.L("ERA_ACTIVITIES_HOLE")]
        : kind === "shaft"
          ? [FL_I18N.L("ERA_ACTIVITIES_SHAFT"), FL_I18N.L("ERA_ACTIVITIES_MINE"), FL_I18N.L("ERA_ACTIVITIES_DIGGINGS")]
          : [FL_I18N.L("ERA_ACTIVITIES_DRIFT"), FL_I18N.L("ERA_ACTIVITIES_TUNNEL"), FL_I18N.L("ERA_ACTIVITIES_MINE"), FL_I18N.L("ERA_ACTIVITIES_ADIT")];
  return {
    id: rint(1, 1000000000),
    name: `${pickR([L("ERA_ACTIVITIES_LOST_MAN_S"), FL_I18N.L("ERA_ACTIVITIES_RATTLESNAKE"), "Widow's", FL_I18N.L("ACCOUNT_SECURITY_HIDDEN"), "Devil's", FL_I18N.L("ERA_ACTIVITIES_EAGLE"), FL_I18N.L("KID_EVENTS_LUCKY"), FL_I18N.L("AVATAR_AND_BLACK"), FL_I18N.L("ERA_ACTIVITIES_BONANZA"), L("ERA_ACTIVITIES_OLD_MAN_S"), FL_I18N.L("ERA_ACTIVITIES_HANGMAN"), FL_I18N.L("ACCOUNT_MARKET_WHISKEY"), FL_I18N.L("JOBS_AND_BEAR"), FL_I18N.L("MARKET_HORSES_THUNDER"), FL_I18N.L("ERA_ACTIVITIES_RAVEN"), FL_I18N.L("ERA_ACTIVITIES_MOONLIGHT"), FL_I18N.L("ERA_ACTIVITIES_COPPERHEAD"), L("ERA_ACTIVITIES_DEAD_MULE")])} ${pickR(names)}`,
    reg: region.k,
    kind: kind,
    img: `mining/cave${pickR(CAVE_IMG[kind])}.png`,
    depth: kind === "placer" ? 2 : rint(2, 5),
    rich: Math.round((0.6 + Math.random() * 0.9) * 100) / 100,
    left: 100,
    workers: 0,
    claim: false,
  };
};
const caveSigns = (cave) =>
  regionOf(cave.reg)
    .dep.filter(([key]) => key !== "stone")
    .sort((first, second) => second[1] - first[1])
    .slice(0, 2)
    .map(([key]) => MINERALS[key].name.toLowerCase());
const claimCost = (cave) =>
  eraCash(Math.round((10 + cave.rich * 40 + cave.depth * 6) * Math.max(0.1, cave.left / 100)));
const workerWage = () => eraCash(300);
const mineScene = (cave) => `<img class="mine-scene" src="${cave.img}" alt="">`;
