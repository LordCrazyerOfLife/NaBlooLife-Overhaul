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
  sTitle.textContent = "TAVERNS";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openActivities;
  const done = (state.eraDone ||= {});
  const taverns = [
    {
      id: "home",
      name: state.country === "us" ? "The Village Saloon" : "The Village Tavern",
      town: "Just down the road",
      kind: "home",
    },
    ...TAVERNS().filter((tavern) => tavern.town !== state.city),
  ];
  sList.innerHTML = `<div class="sec">${hasHorse("ride") ? "Riding your own horse" : "By foot or stagecoach"}</div>${taverns
    .map((tavern) => {
      const visited = done[`tav_${tavern.id}`] === state.age;
      const fare = tavernFare(tavern);
      return `<div class="row${visited ? " dis" : ""}" data-tav="${tavern.id}"><img src="emoji/1f37a.png" alt=""><div class="t"><b>${tavern.name}</b><span>${tavern.town}${tavern.id === "home" ? "" : " · " + (visited ? "visited this year" : `trip costs ${usd(eraCash(fare))}`)}${tavern.id === "home" && visited ? " · visited this year" : ""}</span></div>${visited ? "" : DOTS}</div>`;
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
  const place = tavern.id === "home" ? "the tavern" : tavern.name;
  if (fare && state.money < eraCash(fare) + eraCash(0.05)) {
    return notice(
      "Not enough money",
      `The trip to ${tavern.town} costs ${usd(eraCash(fare))}, plus money for drinks.`,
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
    say(`I ${hasHorse("ride") ? "rode" : "took the stagecoach"} to ${tavern.town} to visit ${tavern.name}.`);
  }
  play("tavern");
  const region = tavern.reg && MINE_REGIONS().find((item) => item.k === tavern.reg);
  const faro = tavern.kind === "west" || (tavern.kind === "mining" && state.country === "us");
  const menu = [
    [
      "Have a pint",
      [
        [
          1,
          `I had a pint of ale at ${place}.`,
          {
            Happiness: 5,
            Health: -1,
            money: -0.05,
          },
        ],
      ],
    ],
    [
      "Buy a round for everyone",
      [
        [
          1,
          `I bought a round for everyone at ${place}. They cheered my name!`,
          {
            Happiness: 8,
            Respect: 3,
            money: tavern.kind === "city" ? -0.8 : -0.5,
          },
        ],
      ],
    ],
    [
      faro ? "Play faro" : "Play cards",
      [
        [
          1,
          `I won a game of ${faro ? "faro" : "cards"} at ${place}.`,
          {
            Happiness: 5,
            money: faro ? 1 : 0.5,
          },
        ],
        [
          faro ? 2 : 1,
          `I lost a game of ${faro ? "faro" : "cards"} at ${place}.`,
          {
            Happiness: -3,
            money: faro ? -1 : -0.5,
          },
        ],
      ],
    ],
    [
      "Start a brawl",
      [
        [
          1,
          `I started a brawl at ${place} and won!`,
          {
            Happiness: 6,
            Health: -3,
            Respect: -2,
          },
        ],
        [
          1,
          `I started a brawl at ${place} and got knocked out cold.`,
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
    home: "The tavern is warm, loud and smells of ale. What will you do?",
    city: `${tavern.name} in ${tavern.town} is packed with merchants, sailors and gentlemen. What will you do?`,
    west: `Spurs jingle and a piano plays as you push through the swinging doors of ${tavern.name}. What will you do?`,
    mining: `${tavern.name} in ${tavern.town} is full of dusty miners swapping stories about rich strikes. What will you do?`,
  }[tavern.kind];
  jCard({
    tag: tavern.id === "home" ? "Tavern" : tavern.town,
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
              "Buy a miner a drink for a tip",
              () => {
                const mine = mineSt();
                if (!chance(0.45) || mine.caves.length >= 6) {
                  return eraResult(tavern.name, "emoji/1f37a.png", [
                    1,
                    `I bought an old miner a drink at ${place}, but his stories didn't lead anywhere.`,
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
                  `I bought an old miner a drink at ${place} and he told me where to find ${cave.name} in the ${region.name}. I marked it on my map.`,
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
    return notice("No job", "You need a job before you can work extra hours.", null, true);
  }
  if (done.extra === state.age) {
    return notice("Not again", "You already worked extra hours this year.", null, true);
  }
  const low = cents(Math.max(0.01, job.pay * 0.06));
  const high = cents(Math.max(0.02, job.pay * 0.15));
  jCard({
    tag: "Activity",
    iconSrc: "emoji/1f528.png",
    title: "Work Extra Hours",
    lead: `Your employer at ${job.emp} could use extra hands. How hard will you work?`,
    close: true,
    choices: [
      [
        "Stay a few extra hours",
        () => {
          done.extra = state.age;
          eraResult("Work Extra Hours", "", [
            1,
            `I worked a few extra hours as ${/^[aeiou]/i.test(job.t) ? "an" : "a"} ${job.t.toLowerCase()} and earned ${usd(low)}.`,
            {
              cash: low,
              Health: -2,
              Respect: 1,
            },
          ]);
        },
      ],
      [
        "Work through the night",
        () => {
          done.extra = state.age;
          eraResult("Work Extra Hours", "", [
            1,
            `I worked through the night and earned ${usd(high)}. I'm exhausted.`,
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
    return notice("Not again", "You already wrote a letter this year.", null, true);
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
    return notice("Nobody to write to", "You have no one to write a letter to.", null, true);
  }
  jCard({
    tag: "Activity",
    iconSrc: "freelife/apple/2709-fe0f.png",
    title: "Write a Letter",
    lead: `Who will you write to? Postage costs ${usd(eraCash(0.03))}.`,
    close: true,
    choices: people.map(([who, label]) => [
      label,
      () => {
        done.letter = state.age;
        const delta = rint(4, 10);
        who.rel = clamp((who.rel ?? 60) + delta);
        eraResult("Write a Letter", "", [
          1,
          `I wrote a heartfelt letter to ${label.replace(/ \(.*\)$/, "")}.`,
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
    return notice("Not again", "You already went to a society meeting this year.", null, true);
  }
  const clubName = PG() === "f" ? "Ladies' Club" : "Gentlemen's Club";
  if (state.society) {
    return jCard({
      tag: "Activity",
      iconSrc: "emoji/1f3a9.png",
      title: state.society,
      lead: `You're a member of the ${state.society}.`,
      close: true,
      choices: [
        [
          "Attend a meeting",
          () => {
            done.society = state.age;
            eraResult(state.society, "", [
              1,
              `I attended a meeting of the ${state.society}.`,
              {
                Happiness: 4,
                Smarts: 2,
                Respect: 2,
              },
            ]);
          },
        ],
        [
          "Resign my membership",
          () => {
            say(`I resigned from the ${state.society}.`);
            state.society = null;
          },
          "gray",
        ],
      ],
    });
  }
  const club = (name, cost, effects) => () => {
    if (state.money < eraCash(cost)) {
      return notice("Not enough money", `The ${name} charges ${usd(eraCash(cost))} to join.`, null, true);
    }
    done.society = state.age;
    state.society = name;
    eraResult("Join a Society", "", [
      1,
      `I joined the ${name}.`,
      {
        ...effects,
        money: -cost,
      },
    ]);
  };
  jCard({
    tag: "Activity",
    iconSrc: "emoji/1f3a9.png",
    title: "Join a Society",
    lead: "Which society will you join?",
    close: true,
    choices: [
      [
        `Literary Society (${usd(eraCash(5))})`,
        club("Literary Society", 5, {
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
        `Temperance Society (${usd(eraCash(1))})`,
        club("Temperance Society", 1, {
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
    return notice("Not again", "You already went courting this year.", null, true);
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
  lover.house = "Lives with family";
  const odds = 0.35 + state.stats.Looks / 250 + (state.money > 50 ? 0.1 : 0);
  const ask = (bonus, verb) => () => {
    done.court = state.age;
    if (chance(odds + bonus)) {
      addLover(lover);
      eraResult("Court Someone", "", [
        1,
        `I ${verb} and ${lover.first} ${lover.last} agreed to let me court ${herOf(lover)}.`,
        {
          Happiness: 10,
          Respect: 2,
        },
      ]);
    } else {
      eraResult("Court Someone", "", [
        1,
        `I ${verb}, but ${lover.first} ${lover.last} turned me down.`,
        {
          Happiness: -6,
        },
      ]);
    }
  };
  jCard({
    tag: "Courtship",
    iconSrc: "emoji/2764-fe0f.png",
    title: "Court Someone",
    person: {
      name: `${lover.first} ${lover.last}`,
      look: lover.look,
      g: lover.g,
      age: age,
    },
    lead: `You've caught the eye of ${lover.first} ${lover.last}, a ${age}-year-old ${/^(None|Student|Unemployed|Retired)$/.test(lover.job) ? "local" : lover.job.toLowerCase()}. How will you win ${herOf(lover)} over?`,
    close: true,
    choices: [
      ...(hasHorse()
        ? [
            [
              "Take them for a carriage ride",
              ask(0.12, `took ${lover.first} for a carriage ride behind ${state.horses[0].name}`),
            ],
          ]
        : []),
      ["Send flowers", ask(0, `sent flowers to ${lover.first}`)],
      ["Take a stroll in the park", ask(0.05, `took ${lover.first} for a stroll in the park`)],
      [
        "Ask the family for permission",
        ask(
          chance(0.5) ? 0.15 : -0.2,
          `asked ${lover.first}'s family for permission to court ${herOf(lover)}`,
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
    name: "Bolt-Action Rifle",
    cls: "rifle",
    ico: "hunt/rifle.png?v=2",
    price: [20, 200],
    acc: 60,
    dmg: 70,
    range: 70,
    cap: 5,
    desc: "A reliable rifle for deer, elk, boar, bear and wolves",
  },
  {
    id: "lever",
    name: "Lever-Action Rifle",
    cls: "rifle",
    ico: "hunt/lever.png",
    price: [40, 250],
    acc: 64,
    dmg: 55,
    range: 55,
    cap: 10,
    desc: "A classic frontier rifle that holds plenty of rounds",
  },
  {
    id: "scoped",
    name: "Scoped Rifle",
    cls: "rifle",
    ico: "hunt/scoped.png",
    price: [100, 450],
    acc: 80,
    dmg: 72,
    range: 95,
    cap: 5,
    desc: "A telescopic sight for long-range shots",
  },
  {
    id: "shotgun",
    name: "Double-Barrel Shotgun",
    cls: "shotgun",
    ico: "hunt/shotgun.png?v=2",
    price: [15, 200],
    acc: 70,
    dmg: 50,
    range: 25,
    cap: 2,
    desc: "For ducks, geese, turkeys, pheasants, rabbits and squirrels",
  },
  {
    id: "golden",
    name: "Golden Rifle",
    cls: "rifle",
    ico: "hunt/golden.png",
    price: [500, 5000],
    acc: 88,
    dmg: 85,
    range: 95,
    cap: 5,
    respect: 5,
    desc: "An engraved, gold-plated rifle with a gold scope",
  },
];
const gunBars = (gun) => [
  ["Accuracy", gun.acc, "#f4c044", `${gun.acc}`],
  ["Damage", gun.dmg, "#e8572a", `${gun.dmg}`],
  ["Range", gun.range, "#4caf50", `${gun.range}`],
  ["Capacity", gun.cap * 10, "#9b7bd4", `${gun.cap}`],
];
const gunRange = (gun) => Math.round(gun.range * 2.6);
const AMMO = [
  {
    id: "pouch",
    name: "Cartridge Pouch",
    cls: "rifle",
    n: 10,
    ico: "hunt/ammo-pouch.png",
    price: [0.5, 15],
  },
  {
    id: "crate",
    name: "Crate of Rifle Cartridges",
    cls: "rifle",
    n: 50,
    ico: "hunt/ammo-crate.png",
    price: [2, 60],
  },
  {
    id: "military",
    name: "Military Ammo Crate",
    cls: "rifle",
    n: 200,
    ico: "hunt/ammo-military.png",
    price: [7, 200],
  },
  {
    id: "shells",
    name: "Box of Shotgun Shells",
    cls: "shotgun",
    n: 25,
    ico: "hunt/ammo-shells.png",
    price: [0.75, 12],
  },
  {
    id: "case",
    name: "Case of Shotgun Shells",
    cls: "shotgun",
    n: 100,
    ico: "hunt/ammo-case.png",
    price: [2.5, 40],
  },
];
const AMMO_NAME = {
  rifle: "rifle cartridges",
  shotgun: "shotgun shells",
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
    ["rabbit", "Rabbit", "2018/emoji/1f407.png", "any", 2, 4, 4, 3, 0, 0.2, 0],
    ["squirrel", "Squirrel", "2018/emoji/1f43f.png", "shotgun", 1, 2, 3, 2, 0, 0.3, 0],
    ["pheasant", "Pheasant", "2018/emoji/1f413.png", "shotgun", 2, 3, 8, 5, 0, 0.35, 0],
    ["duck", "Mallard Duck", "emoji/1f986.png", "shotgun", 2, 3, 7, 4, 0, 0.35, 0],
    ["goose", "Canada Goose", "emoji/1f426.png", "shotgun", 7, 12, 6, 8, 0, 0.4, 0],
    ["turkey", "Wild Turkey", "emoji/1f983.png", "shotgun", 12, 24, 5, 10, 60, 0.45, 0],
    ["fox", "Red Fox", "2018/emoji/1f98a.png", "rifle", 8, 15, 0, 60, 150, 0.5, 0],
    ["coyote", "Coyote", "2018/emoji/1f43a.png", "rifle", 25, 40, 0, 45, 100, 0.5, 0],
    ["deer", "Whitetail Deer", "2018/emoji/1f98c.png", "rifle", 100, 220, 8, 40, 350, 0.45, 0],
    ["boar", "Wild Boar", "2018/emoji/1f417.png", "rifle", 100, 250, 7, 25, 250, 0.55, 0.12],
    ["elk", "Elk", "2018/emoji/1f98c.png", "rifle", 400, 700, 9, 80, 3000, 0.6, 0.03],
    ["bear", "Black Bear", "emoji/1f43b.png", "rifle", 200, 500, 3, 400, 1200, 0.65, 0.25],
    ["wolf", "Gray Wolf", "2018/emoji/1f43a.png", "rifle", 60, 110, 0, 250, 500, 0.65, 0.1],
    ["trout", "Rainbow Trout", "emoji/1f41f.png", "rod", 1, 6, 9, 0, 60, 0.3, 0],
    ["bass", "Largemouth Bass", "emoji/1f420.png", "rod", 1, 8, 7, 0, 80, 0.35, 0],
    ["catfish", "Catfish", "emoji/1f41f.png", "rod", 2, 30, 5, 0, 120, 0.4, 0],
    ["salmon", "Salmon", "emoji/1f41f.png", "rod", 4, 30, 10, 0, 150, 0.45, 0],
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
    name: "Woodland",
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
    name: "Open Fields",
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
    name: "Marshland",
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
    name: "Mountains",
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
    name: "River Fishing",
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

const HUNT_GRADE = ["Poor", "Fair", "Good", "Excellent", "Trophy"];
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
    name: isOldEra() ? "Village Market" : "Farmers' Market",
    val: (kill) => kill.meat * 0.7 + kill.pelt * 0.5,
    note: "Buys the whole animal at a low price",
  },
  {
    k: "butcher",
    name: isOldEra() ? "Butcher" : "Wild Game Processor",
    val: (kill, grade) => (grade.grade >= 1 ? kill.meat * 1.05 : 0),
    note: "Pays well for meat, but not for shot-up animals",
  },
  {
    k: "fur",
    name: isOldEra() ? "Fur Trader" : "Fur Buyer",
    val: (kill) => kill.pelt * (isOldEra() ? 3 : 1.25),
    note: "Only buys the hide or feathers",
  },
  {
    k: "taxi",
    name: "Taxidermist",
    val: (kill) => (kill.trophy ? kill.trophy + kill.pelt : 0),
    note: "Pays big for trophy-grade animals",
  },
];
// =================================================================================================
// 6. HUNTING SCREEN AND LICENSE
// =================================================================================================

function openHunting() {
  sTitle.textContent = "HUNTING";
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
  sList.innerHTML = `${
    '<div class="sec">Gear</div>' +
    HUNT_GUNS.filter((item) => hasGun(item.id))
      .map((gun) => {
        const rounds = ammoOf(gun.cls);
        return `<div class="row"><img src="${gun.ico}" alt=""><div class="t"><b>${gun.name}</b><span>${rounds ? `${rounds} ${AMMO_NAME[gun.cls]} left` : `Out of ${AMMO_NAME[gun.cls]}`}</span></div></div>`;
      })
      .join("")
  }<div class="row" data-h="shop"><img src="hunt/ammo-crate.png" alt=""><div class="t"><b>${isOldEra() ? "Gunsmith" : "Gun Shop"}</b><span>Buy guns and boxes of ammunition</span></div>${CHEV}</div>${isOldEra() ? "" : `<div class="row" data-h="license"><img src="emoji/1f4dc.png" alt=""><div class="t"><b>Hunting License</b><span>${licensed ? "Valid for this year" : `Not licensed · ${usd(licenseCost())} for this year`}</span></div>${licensed ? "" : DOTS}</div>`}<div class="sec">Go Out · ${left > 0 ? `${left} trip${left === 1 ? "" : "s"} left this year` : "no trips left this year"}</div>${HUNT_SPOTS.map(
    (kind) => {
      const tooYoung = state.age < kind.min;
      return `<div class="row${tooYoung ? " dis" : ""}" data-spot="${kind.k}"><img src="${kind.ico}" alt=""><div class="t"><b>${kind.name}</b><span>${
        tooYoung
          ? `Age ${kind.min}+`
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
  )}<div class="sec">Selling</div><div class="row" data-h="sell"><img src="emoji/1f969.png" alt=""><div class="t"><b>Sell Your Catch</b><span>${(state.kills || []).length ? `${state.kills.length} in your Assets · ${state.kills.filter((kill) => kill.rotten).length ? "some have gone bad" : "sell before they go bad"}` : "Nothing to sell yet"}</span></div>${CHEV}</div>`;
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
    tag: "Hunting",
    iconSrc: "emoji/1f4dc.png",
    title: "Hunting License",
    lead: "A hunting license lets you hunt legally for the rest of this year.",
    close: true,
    rows: [
      ["Cost", usd(cost)],
      ["Bank Balance", usd(state.money)],
    ],
    choices: [
      [
        "Buy a license",
        () => {
          if (state.money < cost) {
            return notice("Not enough money", `A hunting license costs ${usd(cost)}.`, null, true);
          }
          state.money -= cost;
          state.huntLicense = state.age;
          renderStats();
          say("I bought a hunting license.");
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
  sTitle.textContent = isOldEra() ? "GUNSMITH" : "GUN SHOP";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openHunting;
  const minAge = isOldEra() ? 14 : 18;
  sList.innerHTML = `${'<div class="sec">Guns</div>' + HUNT_GUNS.map((gun, index) => `<div class="row" data-gun="${index}"><img src="${gun.ico}" alt=""><div class="t"><b>${gun.name}</b><span>${hasGun(gun.id) ? "Owned" : usd(gunPrice(gun))} · ${gun.desc}</span></div>${hasGun(gun.id) ? "" : DOTS}</div>`).join("")}<div class="sec">Ammunition · ${ammoOf("rifle")} cartridges · ${ammoOf("shotgun")} shells</div>${AMMO.map((ammo, index) => `<div class="row" data-ammo="${index}"><img src="${ammo.ico}" alt=""><div class="t"><b>${ammo.name}</b><span>${usd(gunPrice(ammo))} · ${ammo.n} ${AMMO_NAME[ammo.cls]}</span></div>${DOTS}</div>`).join("")}`;
  sList.scrollTop = 0;
  const check = (cost) => {
    if (state.age < minAge) {
      notice("Too young", `You must be at least ${minAge} to buy guns or ammunition.`, null, true);
      return false;
    }
    if (!isOldEra() && state.felony) {
      notice(
        "Rejected",
        "The background check flagged your felony conviction. The shop won't sell to you.",
        null,
        true,
      );
      return false;
    }
    return (
      !(state.money < cost) || (notice("Not enough money", `That costs ${usd(cost)}.`, null, true), false)
    );
  };
  sList.querySelectorAll("[data-gun]").forEach(
    (el) =>
      (el.onclick = () => {
        const gun = HUNT_GUNS[+el.dataset.gun];
        const price = gunPrice(gun);
        if (!hasGun(gun.id)) {
          jCard({
            tag: "Gun Shop",
            iconSrc: gun.ico,
            title: gun.name,
            lead: `${gun.desc}. You'll need ${AMMO_NAME[gun.cls]} to use it.`,
            close: true,
            barsTitle: "Stats",
            bars: gunBars(gun),
            rows: [
              ["Price", usd(price)],
              ["Holds", `${gun.cap} ${gun.cls === "rifle" ? "rounds" : "shells"}`],
              ["Effective Range", `${gunRange(gun)} yards`],
              ["Bank Balance", usd(state.money)],
            ],
            choices: [
              [
                "Buy it",
                () => {
                  if (check(price)) {
                    state.money = cents(state.money - price);
                    play("gunCock");
                    (state.guns ||= []).push(gun.id);
                    if (gun.respect) {
                      state.respect = clamp((state.respect ?? 40) + gun.respect);
                    }
                    renderStats();
                    say(`I bought a ${gun.name.toLowerCase()}.`);
                    notice(
                      "New gun",
                      `You bought a ${gun.name.toLowerCase()} for ${usd(price)}.${ammoOf(gun.cls) ? "" : ` Don't forget to buy ${AMMO_NAME[gun.cls]}.`}`,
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
              `I bought ${count === 1 ? `a ${ammo.name.toLowerCase()}` : `${count} × ${ammo.name.toLowerCase()}`}.`,
            );
            notice(
              "Ammunition",
              `You now have ${ammoOf(ammo.cls)} ${AMMO_NAME[ammo.cls]}.`,
              openGunShop,
              true,
            );
          }
        };
        jCard({
          tag: "Gun Shop",
          iconSrc: ammo.ico,
          title: ammo.name,
          lead: `${ammo.n} ${AMMO_NAME[ammo.cls]}. Every shot you take uses one.`,
          close: true,
          rows: [
            ["Price", usd(price)],
            ["You Have", `${ammoOf(ammo.cls)} ${AMMO_NAME[ammo.cls]}`],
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
      "Season over",
      `You've already been out ${HUNT_TRIPS} times this year. Try again next year.`,
      null,
      true,
    );
  }
  const rod = !!kind.pools.rod;
  const guns = HUNT_GUNS.filter((gun) => hasGun(gun.id) && kind.pools[gun.cls]);
  const shop = isOldEra() ? "gunsmith" : "gun shop";
  const choices = rod ? ["rod"] : guns.filter((gun) => ammoOf(gun.cls) > 0).map((gun) => gun.id);
  if (isOldEra() && kind.k === "mountains" && !hasHorse("ride")) {
    return notice(
      "Too far to walk",
      "The mountains are days away. You need a riding horse to hunt there.",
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
          tag: "Hunting",
          iconSrc: "emoji/1f4dc.png",
          title: "No License",
          close: true,
          lead: "You need a hunting license for this year before you can hunt. Hunting without one is poaching.",
          choices: [
            ["Buy a license", buyLicense],
            ["Poach anyway", () => startHunt(kind, choices, true), "gray"],
          ],
        });
      }
    } else {
      return jCard({
        tag: "Hunting",
        iconSrc: AMMO_ICO[guns[0].cls],
        title: "Out of Ammo",
        close: true,
        lead: `You don't have any ${[...new Set(guns.map((gun) => AMMO_NAME[gun.cls]))].join(" or ")}. Buy a box at the ${shop} before you go out.`,
        choices: [[`Go to the ${shop}`, openGunShop]],
      });
    }
  } else {
    return notice(
      "No gun",
      `You need a gun to hunt in the ${kind.name.toLowerCase()}. Guns start at ${usd(Math.min(...HUNT_GUNS.map(gunPrice)))} at the ${shop}.`,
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
        `I slipped on a muddy bank in the ${where} and hurt myself.`,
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
          ? "I fished all day at the river without a single bite."
          : `I spent all day in the ${where} and never got a clean look at anything.`,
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
            ? `${article[0].toUpperCase() + article.slice(1)} ${label} slipped the hook while I played it.`
            : `I waited for a better shot, but the ${label} caught my scent and ran off.`,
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
            `My ${gun.name.toLowerCase()} only wounded the ${label}, and it charged at me! I was badly hurt.`,
            {
              Health: -rint(15, 40),
              Happiness: -10,
              Respect: -1,
            },
          ]);
        } else {
          return eraResult(kind.name, animal.ico, [
            1,
            `I hit ${article} ${label}, but my ${gun.name.toLowerCase()} didn't have the stopping power and it got away wounded.`,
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
          `I ${rod ? "caught" : "shot"} ${article} ${animal.name.toLowerCase()} weighing ${lbs} lb. It's ${HUNT_GRADE[grade].toLowerCase()} quality.${gains.money ? ` A game warden caught me poaching and fined me ${usd(-gains.money)}.` : ""}`,
          gains,
        ]);
      }
      if (!rod && animal.danger && chance(animal.danger)) {
        return eraResult(kind.name, animal.ico, [
          1,
          `I missed, and the ${label} charged at me! I was badly hurt.`,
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
          tag: "Hunting",
          iconSrc: animal.ico,
          title: "Missed!",
          lead: `You missed! The ${label} is running. You have ${ammoLeft} more ${unit}${ammoLeft === 1 ? "" : "s"} loaded in your ${gun.name.toLowerCase()}.`,
          choices: [
            [
              "Fire again",
              () => {
                play("gunCock");
                setTimeout(() => tryShot(false, tries + 1), 350);
              },
            ],
            [
              "Let it go",
              () =>
                eraResult(kind.name, animal.ico, [
                  1,
                  `I missed ${article} ${label} and let it run off.`,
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
          `I wounded ${article} ${animal.name.toLowerCase()}, but it got away.`,
          {
            Happiness: -3,
            Respect: -1,
          },
        ]);
      } else {
        eraResult(kind.name, animal.ico, [
          1,
          rod
            ? `I hooked ${article} ${animal.name.toLowerCase()}, but it broke the line.`
            : `I took a shot at ${article} ${animal.name.toLowerCase()} and missed.`,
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
      tag: rod ? "Fishing" : "Hunting",
      iconSrc: animal.ico,
      title: rod ? "Fish On!" : `${animal.name} Spotted`,
      lead: rod
        ? `Something big is pulling on your line. It feels like ${article} ${animal.name.toLowerCase()}!`
        : `You spot ${article} ${label} about ${dist} yards away. It looks like it weighs around ${Math.round(lbs / 10) * 10 || lbs} lb.${dist > gunRange(gun) ? ` That's past the ${gunRange(gun)}-yard range of your ${gun.name.toLowerCase()}.` : ""}`,
      choices: rod
        ? [
            ["Reel it in hard", () => tryShot(false)],
            ["Play it slowly", () => tryShot(true)],
            [
              "Cut the line",
              () => eraResult(kind.name, animal.ico, [1, "I cut the line and let it go.", {}]),
            ],
          ]
        : [
            ["Take the shot", () => tryShot(false)],
            ["Wait for a better shot", () => tryShot(true)],
            [
              "Let it go",
              () =>
                eraResult(kind.name, animal.ico, [
                  1,
                  `I lowered my ${gun.name.toLowerCase()} and let the ${animal.name.toLowerCase()} go.`,
                  {},
                ]),
            ],
          ],
    });
  };
  if (guns.length > 1) {
    return jCard({
      tag: "Hunting",
      iconSrc: kind.ico,
      title: kind.name,
      lead: "Which gun will you take?",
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
      '<div class="sec">Hunting</div>' +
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
            `<div class="row"><img src="${AMMO_ICO[cls]}" alt=""><div class="t"><b>${AMMO_NAME[cls][0].toUpperCase() + AMMO_NAME[cls].slice(1)} <em>(×${ammoOf(cls)})</em></b><span>Used up one per shot</span></div></div>`,
        )
        .join("") +
      kills
        .map((kill, index) => {
          const game = GAME[kill.sp];
          const vals = killVals(kill);
          const worth = Math.max(...HUNT_BUYERS().map((buyer) => huntCash(buyer.val(vals, kill))));
          return `<div class="row" data-kill="${index}"><img src="${game.ico}" alt=""><div class="t"><b>${game.name} <em>(${kill.lbs} lb)</em></b><span>${killStatus(kill)} · ${worth ? `worth up to ${usd(worth)}` : "worthless now"}</span></div>${DOTS}</div>`;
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
      `${spoiled === 1 ? "Something I caught" : `${spoiled} things I caught`} went bad because I didn't sell ${spoiled === 1 ? "it" : "them"} in time.`,
    );
  }
  if (thrown) {
    say(
      `I threw out ${thrown === 1 ? "a rotten catch" : `${thrown} rotten catches`} that had been lying around for over a year.`,
    );
  }
});
const killStatus = (kill) =>
  kill.rotten ? '<span style="color:#c62828">Gone bad</span>' : `${HUNT_GRADE[kill.grade]} quality · fresh`;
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
  sTitle.textContent = "SELL YOUR CATCH";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = back || openHunting;
  const year = state.birthYear + state.age;
  const change = huntIdxAt(year) / huntIdxAt(year - 1) - 1;
  const kills = state.kills || [];
  const offers = kills.map((kill, index) => [kill, index, killBest(kill)]).filter(([, , price]) => price);
  const total = cents(offers.reduce((sum, [, , offer]) => sum + offer[1], 0));
  sList.innerHTML = `<div class="row dis"><img src="emoji/1f4c8.png" alt=""><div class="t"><b>Game prices in ${year}</b><span>Up ${(change * 100).toFixed(1)}% on last year · sell before your catch goes bad at the end of the year</span></div></div><div class="sec">Buyers</div>${HUNT_BUYERS()
    .map(
      (line) =>
        `<div class="row dis"><img src="emoji/1f6d2.png" alt=""><div class="t"><b>${line.name}</b><span>${line.note}</span></div></div>`,
    )
    .join("")}<div class="sec">Your Catch</div>${
    kills.length
      ? kills
          .map((kill, index) => {
            const game = GAME[kill.sp];
            const best = killBest(kill);
            return `<div class="row" data-sell="${index}"><img src="${game.ico}" alt=""><div class="t"><b>${game.name} <em>(${kill.lbs} lb)</em></b><span>${killStatus(kill)} · ${best ? `best offer ${usd(best[1])} from the ${best[0].name.toLowerCase()}` : "nobody will buy it"}</span></div>${DOTS}</div>`;
          })
          .join("")
      : '<div class="row dis"><div class="t"><b>Nothing to sell</b><span>Go hunting or fishing first</span></div></div>'
  }${offers.length > 1 ? `<div class="row" id="sellAll"><img src="emoji/1f4b0.png" alt=""><div class="t"><b>Sell Everything · ${usd(total)}</b><span>Each piece goes to whoever pays the most</span></div>${DOTS}</div>` : ""}`;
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
      iosConfirm("Sell Everything", `Sell ${offers.length} pieces of game for ${usd(total)}?`, () => {
        let count = 0;
        for (const [kill, , [buyer]] of offers) {
          count += sellRespect(kill, buyer);
        }
        state.kills = kills.filter((index) => !offers.some(([item]) => item === index));
        state.money = cents(state.money + total);
        state.respect = clamp((state.respect ?? 40) + Math.min(10, count));
        renderStats();
        play("coins");
        say(`I sold ${offers.length} pieces of game for ${usd(total)}.`);
        notice(
          "Sold",
          `You sold everything to the best buyers for ${usd(total)}. Folks in town are talking about what a fine hunter you are.`,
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
    tag: "Hunting",
    iconSrc: game.ico,
    title: game.name,
    close: true,
    lead: kill.rotten
      ? "This has gone bad. The meat is rotten and only the hide, feathers or trophy might still be worth something."
      : "Sell it before you age up, or it will go bad.",
    rows: [
      ["Weight", `${kill.lbs} lb`],
      ["Quality", HUNT_GRADE[kill.grade]],
      ["Condition", kill.rotten ? "Gone bad" : "Fresh"],
      ...prices.map(([buyer, cash]) => [buyer.name, usd(cash)]),
    ],
    choices: [
      ...prices.map(([buyer, cash]) => [
        `Sell to the ${buyer.name.toLowerCase().replace(/^the /, "")}`,
        () => {
          state.money = cents(state.money + cash);
          state.respect = clamp((state.respect ?? 40) + sellRespect(kill, buyer));
          play("coins");
          say(`I sold ${label} to the ${buyer.name.toLowerCase()} for ${usd(cash)}.`);
          drop();
        },
      ]),
      ...(!kill.rotten && game.meat
        ? [
            [
              "Cook it at home",
              () => {
                state.stats.Happiness = clamp(state.stats.Happiness + 6);
                state.stats.Health = clamp(state.stats.Health + 3);
                say(`I cooked ${label} at home.`);
                drop();
              },
            ],
          ]
        : []),
      [
        "Throw it away",
        () => {
          say(`I threw away ${label}.`);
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
      "Gold-Bearing Quartz",
      "gold",
      "metal",
      "oz",
      [0.005, 0.2],
      [4, 30],
      "gold-bar",
      "Gold Bar",
      0.03,
    ],
    [
      "placer",
      "Gold Dust & Nuggets",
      "gold-rich",
      "placer",
      "oz",
      null,
      [0.05, 2],
      "gold-bars",
      "Gold Bar",
      0,
    ],
    ["silver", "Silver Ore", "silver", "metal", "oz", [0.3, 6], [5, 40], "silver-bar", "Silver Bar", 0.03],
    [
      "copper",
      "Copper Ore",
      "copper",
      "metal",
      "lb",
      [0.02, 0.25],
      [10, 60],
      "copper-bar",
      "Copper Ingot",
      0.012,
    ],
    [
      "lead",
      "Galena (Lead Ore)",
      "lead",
      "metal",
      "lb",
      [0.3, 0.8],
      [10, 60],
      "iron-bars",
      "Lead Pig",
      0.006,
    ],
    [
      "zinc",
      "Zinc Blende",
      "copper-rich",
      "metal",
      "lb",
      [0.1, 0.5],
      [10, 50],
      "tin-bars",
      "Zinc Slab",
      0.008,
    ],
    [
      "tin",
      "Tin Ore (Cassiterite)",
      "graphite",
      "metal",
      "lb",
      [0.02, 0.1],
      [8, 40],
      "tin-bar",
      "Tin Ingot",
      0.012,
    ],
    ["iron", "Iron Ore", "iron", "metal", "ton", [0.25, 0.6], [30, 120], "iron-bar", "Pig Iron", 0.002],
    ["coal", "Coal", "coal", "bulk", "ton", null, [40, 150]],
    ["graphite", "Graphite", "zinc", "bulk", "lb", null, [5, 30]],
    ["sulfur", "Sulfur", "sulfur", "bulk", "lb", null, [5, 30]],
    ["quartz", "Quartz Crystal", "quartz", "bulk", "lb", null, [3, 20]],
    ["limestone", "Limestone", "limestone", "bulk", "ton", null, [50, 150]],
    ["marble", "Marble", "marble", "bulk", "lb", null, [50, 200]],
    ["obsidian", "Obsidian", "obsidian", "bulk", "lb", null, [3, 20]],
    ["diamond", "Rough Diamond", "diamond", "gem", "ct", null, [0.5, 8]],
    ["ruby", "Ruby", "ruby", "gem", "ct", null, [0.5, 10]],
    ["sapphire", "Sapphire", "sapphire", "gem", "ct", null, [0.5, 12]],
    ["emerald", "Emerald", "emerald", "gem", "ct", null, [0.5, 10]],
    ["amethyst", "Amethyst", "amethyst", "gem", "ct", null, [2, 40]],
    ["turquoise", "Turquoise", "turquoise", "gem", "ct", null, [5, 80]],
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
const ORE_GRADE = ["Poor", "Low Grade", "Average", "Rich", "Bonanza"];
const GEM_GRADE = ["Cloudy", "Fair", "Fine", "Clear", "Flawless"];
const GEM_MULT = [0.25, 0.6, 1, 1.8, 3.5];
const BULK_MULT = [0.5, 0.75, 1, 1.15, 1.3];
const GRADE_FRAC = [0.05, 0.25, 0.45, 0.7, 1];
const MINE_REGIONS = () =>
  state.country === "us"
    ? [
        {
          k: "pa",
          name: "Pennsylvania Coalfields",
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
          name: "Adirondack Iron Hills",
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
          name: "Missouri Lead Belt",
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
          name: "Vermont Marble Quarries",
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
          name: "North Carolina Gem Hills",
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
          name: "Lake Superior Copper Country",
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
          name: "California Goldfields",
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
          name: "Comstock Lode, Nevada",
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
          name: "Arizona Copper Hills",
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
          name: "Oregon Obsidian Cliffs",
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
          name: "Black Hills, Dakota",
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
          name: "Leadville, Colorado",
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
          name: "South Wales Coalfield",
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
          name: "Cornish Tin Mines",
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
          name: "Derbyshire Caverns",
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
          name: "Borrowdale Graphite, Cumberland",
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
          name: "Dolgellau Gold Belt, Wales",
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
          name: "Kildonan Burn, Scotland",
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
          name: "Wicklow Mountains, Ireland",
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
          name: "Durham Coalfield",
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
  cave: "Natural Cave",
  drift: "Drift Mine",
  shaft: "Mine Shaft",
  placer: "Creek Diggings",
};
// =================================================================================================
// 13. MINE TOOLS, SUPPLIES AND TRIPS
// =================================================================================================

const MINE_TOOLS = [
  {
    id: "pick1",
    name: "Iron Pickaxe",
    ico: "mining/pick1.png",
    price: 1.25,
    dur: 20,
    power: 1,
    pick: true,
    desc: "A plain iron pick. Wears out quickly in hard rock",
  },
  {
    id: "pick2",
    name: "Steel Pickaxe",
    ico: "mining/pick2.png",
    price: 2.5,
    dur: 40,
    power: 1.3,
    pick: true,
    desc: "Tempered steel bites deeper and lasts longer",
  },
  {
    id: "pick3",
    name: "Prospector's Pick",
    ico: "mining/pick3.png",
    price: 5,
    dur: 60,
    power: 1.6,
    pick: true,
    desc: "A balanced pick that finds more gems and rich ore",
  },
  {
    id: "shovel",
    name: "Shovel & Gold Pan",
    ico: "mining/shovel.png",
    price: 1,
    desc: "Needed to work creek gravel for gold dust",
  },
  {
    id: "drill",
    name: "Hammer & Hand Drill",
    ico: "mining/drill.png",
    price: 2,
    desc: "Drill holes for blasting charges and break hard rock",
  },
  {
    id: "rope",
    name: "Mining Rope",
    ico: "mining/rope.png",
    price: 0.75,
    desc: "Needed to climb deeper than the second level",
  },
  {
    id: "lantern",
    name: "Miner's Lantern",
    ico: "mining/lantern.png",
    price: 1.25,
    light: true,
    desc: "An oil lantern. No more buying candles",
  },
  {
    id: "davy",
    name: "Davy Safety Lamp",
    ico: "mining/lantern2.png",
    price: 3,
    from: 1816,
    light: true,
    desc: "Its gauze keeps firedamp from exploding in coal mines",
  },
  {
    id: "barrow",
    name: "Wheelbarrow",
    ico: "mining/barrow.png",
    price: 3,
    carry: 250,
    desc: "Carry up to 250 lb of ore out of the mine",
  },
  {
    id: "cart",
    name: "Ore Cart",
    ico: "mining/cart.png",
    price: 20,
    carry: 800,
    desc: "Carry up to 800 lb of ore out of the mine",
  },
];
const MINE_SUPPLY = () => [
  {
    id: "candles",
    name: "Box of Candles",
    ico: "mining/candle.png",
    price: 0.2,
    n: 12,
    desc: "One candle lights one trip underground",
  },
  yearNow() >= 1867
    ? {
        id: "charges",
        name: "Box of Dynamite",
        ico: "mining/dynamite.png",
        price: 3,
        n: 10,
        desc: "10 sticks. Needs a hammer and drill",
      }
    : {
        id: "charges",
        name: "Keg of Black Powder",
        ico: "mining/dynamite.png",
        price: 1.5,
        n: 10,
        desc: "10 blasting charges. Needs a hammer and drill",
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
  `${yearNow() >= 1867 ? "stick" : "charge"}${count === 1 ? "" : "s"} of ${yearNow() >= 1867 ? "dynamite" : "black powder"}`;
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
    return `Cut ${mineral.name.replace(/^Rough /, "")}`;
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
    return "Refined";
  } else if (mineral.cls === "placer") {
    return "Raw gold dust";
  } else if (mineral.cls !== "metal" || ore.assayed) {
    return ORE_GRADE[ore.g];
  } else {
    return "Not assayed";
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
      ["Jeweler", ore.cut ? 0.85 : 0.55],
      ...(state.age >= 18 ? [["Gem Dealer", ore.cut ? 0.95 : 0.7]] : []),
      ["Pawnbroker", 0.35],
    ];
  }
  if (mineral.cls === "placer" && !ore.bar) {
    return [
      ["General Store", 0.78],
      ["Assay Office", 0.92],
    ];
  }
  if (ore.bar) {
    if (/gold|silver|placer/.test(ore.m)) {
      return [
        [us ? "U.S. Mint" : "Bank of England", 0.98],
        ["Metal Merchant", 0.9],
      ];
    } else {
      return [
        ["Foundry", 0.92],
        ["Metal Merchant", 0.85],
      ];
    }
  }
  if (mineral.cls === "metal") {
    if (ore.assayed) {
      return [
        ["Mining Company", 0.6],
        ["Ore Buyer", 0.45],
      ];
    } else {
      return [["Ore Buyer", 0.35]];
    }
  }
  return [
    [
      {
        coal: "Coal Yard",
        iron: "Ironworks",
        graphite: "Pencil Maker",
        sulfur: "Chemist",
        quartz: "Curiosity Shop",
        limestone: "Lime Kiln",
        marble: "Stonemason",
        obsidian: "Curiosity Shop",
      }[ore.m] || "Merchant",
      0.85,
    ],
    ["Village Market", 0.5],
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
      ? ["Creek", "Gulch", "Bar", "Run", "Bend"]
      : kind === "cave"
        ? ["Cave", "Cavern", "Hollow", "Hole"]
        : kind === "shaft"
          ? ["Shaft", "Mine", "Diggings"]
          : ["Drift", "Tunnel", "Mine", "Adit"];
  return {
    id: rint(1, 1000000000),
    name: `${pickR(["Lost Man's", "Rattlesnake", "Widow's", "Hidden", "Devil's", "Eagle", "Lucky", "Black", "Bonanza", "Old Man's", "Hangman", "Whiskey", "Bear", "Thunder", "Raven", "Moonlight", "Copperhead", "Dead Mule"])} ${pickR(names)}`,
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
