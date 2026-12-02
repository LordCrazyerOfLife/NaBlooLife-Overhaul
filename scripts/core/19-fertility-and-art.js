/*
 * FERTILITY CLINIC, SURROGATES AND ART
 *
 * Three features on the Activities screen, plus shared popup helpers used by the whole game:
 *   1. The Fertility clinic: donate eggs or sperm, IVF, surrogates, sterilization (only Surrogate works).
 *   2. Surrogates and sperm donors: pick a donor, ask them, and get a pregnancy or a refusal.
 *   3. Art: paint pictures, take art classes, hold exhibitions, and sell paintings. Fame comes from fans.
 *   5. Shared popup helpers (NUM_WORDS, ordN, capFirst, yrs, X_RED, whenClear, jCard), used by the whole game.
 *
 * HOW IT FITS IN
 *   Plain <script> from game.html. Uses game globals (state, sList, sTitle, sSub, sBack, screen, ev,
 *   evWrap, mods, BIO, makeLover, npcFace, usd, notice, say, fx, renderStats, play, chance, rint,
 *   clamp, pickR, DOTS, CHEV, BACK_ICON, X_ICON, CARD_X). Top-level names are used by other files,
 *   so they keep their names. Only the local variables in them were renamed.
 *
 * CONTENTS
 *   1. Fertility clinic (openFertility)
 *   2. Surrogates and sperm donors
 *   3. Modded looks label
 *   4. Painting and selling art
 *   5. Shared popup helpers (used by the whole game)
 */
// =================================================================================================
// 1. FERTILITY CLINIC
// =================================================================================================
/**
 * The Fertility clinic menu: donate eggs or sperm, IVF, find a surrogate or donor, or get sterilized.
 * Only Surrogate works now. The other options show "coming soon".
 */
function openFertility() {
  sTitle.textContent = "FERTILITY";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openActivities;
  const isFemale = BIO() === "f";
  // A menu row: `id` (also the data-fe value), icon, title and sub-line.
  const row = (id, title, sub) =>
    `<div class="row" data-fe="${id}"><img src="fertility/${id}.png"><div class="t"><b>${title}</b><span>${sub}</span></div>${DOTS}</div>`;
  sList.innerHTML =
    row(
      "donate",
      isFemale ? "Donate Eggs" : "Donate Sperm",
      `Give your ${isFemale ? "eggs" : "sperm"} to someone in need`,
    ) +
    row("ivf", "IVF", "Get in-vitro fertilization") +
    row(
      "surrogate",
      isFemale ? "Sperm Donor" : "Surrogate",
      isFemale ? "Find a sperm donor" : "Hire a surrogate",
    ) +
    row("sterilize", isFemale ? "Tubal Ligation" : "Vasectomy", "Get sterilized");
  sList.scrollTop = 0;
  sList.querySelectorAll("[data-fe]").forEach(
    (el) =>
      (el.onclick = () => {
        play("choice");
        if (el.dataset.fe !== "surrogate") {
          return comingSoon();
        }
        screen.classList.remove("open");
        withLoading(openSurrogates);
      }),
  );
  screen.classList.add("open");
}
// =================================================================================================
// 2. SURROGATES AND SPERM DONORS
// =================================================================================================
/**
 * The donor list: six random people. If you are a woman they are sperm donors, if you are a man
 * they are surrogates.
 */
function openSurrogates() {
  syncProfile();
  const isFemale = BIO() === "f";
  sTitle.textContent = isFemale ? "SPERM DONORS" : "SURROGATES";
  sSub.style.display = "none";
  sBack.innerHTML = X_ICON;
  sBack.onclick = () => screen.classList.remove("open");
  // Six random candidates, each with a cost and the education from their profile.
  const donors = Array.from(
    {
      length: 6,
    },
    () => {
      const donor = makeLover({
        g: isFemale ? "m" : "f",
        ages: isFemale ? [21, 45] : [21, 38],
      });
      donor.cost = localPrice(
        isFemale ? rint(2, 25) * 1000 + rint(0, 9) * 100 : rint(45, 125) * 1000 + rint(0, 9) * 100,
      );
      donor.edu = donor.prof.edu;
      return donor;
    },
  );
  sList.innerHTML = donors
    .map(
      (donor, index) =>
        `<div class="row" data-sg="${index}"><i class="face" data-sgf="${index}"></i><div class="t"><b>${donor.first} ${donor.last} <em>(Age ${loverAge(donor)})</em></b><span>${usd(donor.cost)}</span></div>${DOTS}</div>`,
    )
    .join("");
  sList.querySelectorAll("i[data-sgf]").forEach((el) => {
    const donor = donors[+el.dataset.sgf];
    el.replaceWith(npcFace(donor.look, donor.g, loverAge(donor), "happy", "face"));
  });
  sList.querySelectorAll("[data-sg]").forEach(
    (el) =>
      (el.onclick = () => {
        play("choice");
        surrogateCard(donors[+el.dataset.sg]);
      }),
  );
  sList.scrollTop = 0;
  screen.classList.add("open");
}
/** Puts the person's face into the image slot `target`. */
const sgFace = (lover, target) =>
  target.querySelector("img").replaceWith(npcFace(lover.look, lover.g, loverAge(lover), "happy", "sg-face"));
/** The role word for this person: "sperm donor" or "surrogate". */
const sgRole = (lover) => (lover.g === "m" ? "sperm donor" : "surrogate");
/** Card for one candidate, with a Select button that opens the donor screen. */
function surrogateCard(lover) {
  jCard({
    tag: "Fertility",
    iconSrc: "emoji/1f469.png",
    title: `${lover.first} ${lover.last}`,
    close: true,
    lead: `Approach ${lover.first} ${lover.last} to be your ${sgRole(lover)} today!`,
    rows: [
      ["Cost", usd(lover.cost)],
      ["Age", loverAge(lover)],
      ["Education", lover.edu],
      ["Occupation", lover.job],
    ],
    bars: [
      ["Looks", lover.looks],
      ["Smarts", lover.smarts],
      ["Craziness", lover.crazy, barCol(100 - lover.crazy)],
    ],
    choices: [[`Select ${herOf(lover)}`, () => setTimeout(() => surrogateDonors(lover), 80)]],
  });
  sgFace(lover, ev.querySelector("h4"));
}
/** Your partner (spouse or main lover) who may be asked first about a surrogate. Null if you have none. */
const fertPartner = () => (state.spouse && !state.spouse.dead ? state.spouse : null) || mainLover() || null;
/**
 * The donor screen: pick an egg donor and a sperm donor, then ask. If you have a partner who does
 * not agree yet, the partner is asked first.
 */
function surrogateDonors(lover) {
  const partner = fertPartner();
  const me = {
    first: state.first,
    last: SURNAME,
    g: PG(),
    you: true,
  };
  const loverIsMale = lover.g === "m";
  const roleName = sgRole(lover);
  const herWord = herOf(lover);
  const eggChoices = loverIsMale
    ? [me]
    : [...(BIO() === "f" ? [me] : []), ...(partner && partner.g === "f" ? [partner] : []), lover];
  const spermChoices = loverIsMale
    ? [lover]
    : [...(BIO() === "m" ? [me] : []), ...(partner && partner.g === "m" ? [partner] : [])];
  if (!spermChoices.length) {
    spermChoices.push({
      first: "Anonymous",
      last: "Donor",
      g: "m",
      anon: true,
    });
  }
  const optionsOf = (list) =>
    list
      .map(
        (person, index) =>
          `<option value="${index}">${person.first} ${person.last} (${((who) => (who.you ? "You" : who === lover ? capWords(roleName) : who.anon ? "Anonymous" : loverTitle(who)))(person)})</option>`,
      )
      .join("");
  ev.classList.remove("death18");
  ev.innerHTML = `<div class="jcw"><div class="jm-x" id="sgX" style="left:-14px;top:-14px">${CARD_X}</div><div class="jm-tag" style="margin-top:12px">Fertility</div>\n      <h4><img src="emoji/1f469.png" alt=""><span>${lover.first} ${lover.last}</span></h4>\n      <div class="lead">Ask ${lover.first} ${lover.last} to be your ${roleName} today!</div>\n      <table class="jc"><tbody><tr><td><b>Cost:</b> ${usd(lover.cost)}</td></tr></tbody></table>\n      <label class="hr-lab">Pick your egg donor:</label><div class="hr-sel"><select id="sgEgg">${optionsOf(eggChoices)}</select></div>\n      <label class="hr-lab">Pick your sperm donor:</label><div class="hr-sel"><select id="sgSperm">${optionsOf(spermChoices)}</select></div>\n      <button class="jm-apply ev-btn" data-c="1">Ask ${herWord}</button><button class="jm-apply ev-btn" data-c="0">Actually, never mind</button>\n      <div class="ev-surprise"><img src="emoji/1f3b2.png"><span>Surprise me!</span></div></div>`;
  sgFace(lover, ev.querySelector("h4"));
  ev.style.overflow = "visible";
  const hideCard = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  document.getElementById("sgX").onclick = () => {
    play("dismiss");
    hideCard();
  };
  const choose = (ask) => {
    const egg = eggChoices[+document.getElementById("sgEgg").value];
    const sperm = spermChoices[+document.getElementById("sgSperm").value];
    hideCard();
    if (!ask) {
      return;
    }
    if (state.money < lover.cost) {
      return notice(
        "Flat broke",
        `You can't afford to hire ${lover.first} as your ${roleName}.`,
        null,
        false,
        brokeRows(lover.cost),
      );
    }
    screen.classList.remove("open");
    const proceed = () => askSurrogate(lover, egg, sperm);
    if (!partner || chance(clamp(partner.rel) / 160)) {
      return proceed();
    }
    const relation = loverTitle(partner).toLowerCase();
    const pronoun = partner.g === "f" ? "She" : "He";
    const objectPronoun = partner.g === "f" ? "her" : "him";
    setTimeout(
      () =>
        jCard({
          tag: loverTitle(partner),
          person: {
            name: `${partner.first} ${partner.last}`,
            look: partner.look,
            g: partner.g,
            age: loverAge(partner),
          },
          iconSrc: "fertility/surrogate.png",
          title: "Surrogate",
          lead: `Your ${relation}, ${partner.first}, is not interested in using a ${roleName}.<br><br>What will you do?`,
          surprise: true,
          choices: [
            [
              `Argue with ${objectPronoun}`,
              () => {
                partner.rel = clamp(partner.rel - rint(5, 12));
                if (chance(0.4)) {
                  say(
                    `I argued with my ${relation}, ${partner.first}, about using a ${roleName}. ${pronoun} eventually came around.`,
                  );
                  return proceed();
                }
                say(`I argued with my ${relation}, ${partner.first}, about using a ${roleName}.`);
                notice(
                  "Shut down",
                  `You argued with ${partner.first}, but ${pronoun.toLowerCase()} still doesn't want a ${roleName}.`,
                  null,
                  true,
                );
              },
            ],
            [
              "Proceed anyway",
              () => {
                partner.rel = clamp(partner.rel - rint(10, 20));
                partner.sgGrudge = true;
                proceed();
              },
            ],
            [
              "Never mind then",
              () =>
                say(
                  `I decided not to use a ${roleName} because my ${relation}, ${partner.first}, wasn't interested.`,
                ),
            ],
          ],
        }),
      80,
    );
  };
  ev.querySelectorAll("[data-c]").forEach((el) => (el.onclick = () => choose(el.dataset.c === "1")));
  ev.querySelector(".ev-surprise").onclick = () => choose(chance(0.5));
  evWrap.classList.add("open");
}
/** Refusal texts by reason. {She}, {she} and {her} are filled in with the candidate's pronouns. */
const SG_NO = {
  health: [
    ["Not a chance", "{She}'s worried you won't live long enough to raise a child."],
    ["Bad omen", "{She} thinks you look way too sickly to be a parent."],
  ],
  age: [
    ["Too old", "{She} thinks you're too old to be starting a family."],
    ["No way", "{She} says you'd be mistaken for the kid's great-grandparent."],
  ],
  looks: [
    ["{She} was weird anyways", "{She} thinks you're a little too creepy to be parenting a child."],
    ["Rude", "{She} took one look at you and laughed."],
  ],
  any: [
    ["No money for you then", "{She} doesn't like your attitude."],
    ["Changed {her} mind", "{She} decided {she} isn't ready to help you have a child."],
    ["Not happening", "{She} got a bad vibe from you."],
  ],
};
/**
 * Asks the candidate to agree. The chance depends on your health, looks and age, and on how
 * "crazy" the candidate is. A refusal shows a reason. An agreement costs money and adds a baby to
 * state.babies.
 */
function askSurrogate(lover, eggDonor, spermDonor) {
  const health = state.stats.Health;
  const looks = state.stats.Looks;
  const age = state.age;
  const fullName = `${lover.first} ${lover.last}`;
  // Chance (5% to 92%) that the candidate agrees.
  const chanceOk = Math.max(
    0.05,
    Math.min(
      0.92,
      0.55 + (health - 50) / 160 + (looks - 50) / 180 - Math.max(0, age - 40) * 0.018 - lover.crazy / 600,
    ),
  );
  if (!chance(chanceOk)) {
    const reason =
      health < 35 && chance(0.6)
        ? "health"
        : age > 55 && chance(0.6)
          ? "age"
          : looks < 35 && chance(0.6)
            ? "looks"
            : "any";
    const pronouns = prOf(lover);
    const fill = (text) =>
      text
        .replace(/\{She\}/g, pronouns.He)
        .replace(/\{she\}/g, pronouns.he)
        .replace(/\{her\}/g, pronouns.his);
    const [title, body] = pickR(SG_NO[reason]).map(fill);
    say(`I asked ${fullName} to be my ${sgRole(lover)}, but ${pronouns.he} refused.`);
    return setTimeout(
      () =>
        notice(title, `${fullName} has refused to be your ${sgRole(lover)}.<br><br>${body}`, sgGrudge, true),
      80,
    );
  }
  state.money -= lover.cost;
  renderStats();
  if (lover.g === "m") {
    (state.babies ||= []).push({
      due: state.age + 1,
      keep: true,
      role: "sperm donor",
      other: {
        first: lover.first,
        last: lover.last,
        g: "m",
        look: lover.look,
      },
    });
    say(`I paid ${fullName} ${usd(lover.cost)} to be my sperm donor. I'm now pregnant!`);
    fx(
      {
        Happiness: +rint(4, 9),
      },
      "",
    );
    return setTimeout(
      () =>
        notice(
          "Pregnant!",
          `${fullName} agreed to be your sperm donor.<br><br>You are now pregnant!`,
          sgGrudge,
          true,
        ),
      80,
    );
  }
  // The other parent recorded on the baby: whoever is not the surrogate.
  const otherParent =
    eggDonor.you || eggDonor === lover ? (spermDonor.you || spermDonor.anon ? lover : spermDonor) : eggDonor;
  (state.babies ||= []).push({
    due: state.age + 1,
    keep: true,
    surrogate: {
      first: lover.first,
      last: lover.last,
    },
    role: "surrogate",
    other: {
      first: otherParent.first,
      last: otherParent.last,
      g: otherParent.g,
      look: otherParent.look,
    },
  });
  say(`I paid ${fullName} ${usd(lover.cost)} to be my surrogate. She's now pregnant with my baby!`);
  fx(
    {
      Happiness: +rint(4, 9),
    },
    "",
  );
  setTimeout(
    () =>
      notice(
        "Pregnant!",
        `${fullName} agreed to be your surrogate and is now pregnant with your baby!`,
        sgGrudge,
        true,
      ),
    80,
  );
}
/**
 * Runs once you went ahead against your partner's wishes (the sgGrudge flag). The partner argues
 * with you, and you can apologize or argue back.
 */
function sgGrudge() {
  const lover = fertPartner();
  if (!lover || !lover.sgGrudge) {
    return;
  }
  delete lover.sgGrudge;
  const relation = loverTitle(lover).toLowerCase();
  const objectPronoun = lover.g === "f" ? "her" : "him";
  const possessive = lover.g === "f" ? "her" : "his";
  const pronoun = lover.g === "f" ? "She" : "He";
  queuePopup(() =>
    jCard({
      tag: loverTitle(lover),
      person: {
        name: `${lover.first} ${lover.last}`,
        look: lover.look,
        g: lover.g,
        age: loverAge(lover),
        mood: "angry",
      },
      iconSrc: "emoji/1f92c.png",
      title: "Argument",
      lead: `Your ${relation}, ${lover.first}, is arguing with you because you went to a fertility clinic against ${possessive} wishes.<br><br>What will you do?`,
      surprise: true,
      choices: [
        [
          `Apologize to ${objectPronoun}`,
          () => {
            lover.rel = clamp(lover.rel + rint(3, 8));
            say(
              `I apologized to my ${relation}, ${lover.first}, for going to a fertility clinic against ${possessive} wishes.`,
            );
          },
        ],
        [
          `Argue back to ${objectPronoun}`,
          () => {
            lover.rel = clamp(lover.rel - rint(8, 15));
            if (lover.rel < 20 && chance(0.5)) {
              toEx(lover);
              say(
                `My ${relation}, ${lover.first}, broke up with me after we argued about the fertility clinic.`,
              );
              return notice("Dumped", `${pronoun} broke up with you!`, null, true);
            }
            say(`I argued with my ${relation}, ${lover.first}, about the fertility clinic.`);
          },
        ],
      ],
    }),
  );
}
// =================================================================================================
// 3. MODDED LOOKS LABEL
// =================================================================================================
/** Name of the Modded menu entry: "Modded Hair", "Modded Skin & Eyes", or "Modded Looks" for both. */
const modLooksName = () =>
  mods.modHair && mods.modSkin ? "Modded Looks" : mods.modSkin ? "Modded Skin & Eyes" : "Modded Hair";
// =================================================================================================
// 4. PAINTING AND SELLING ART
// =================================================================================================
/** Painting subjects. Each list holds the sprite numbers (art/art-N.png) used for that subject. */
const ART_SUBJECTS = {
  Landscape: [401, 411, 428, 429, 430, 431, 435, 439],
  Portrait: [403, 404, 405, 409, 410, 412, 416, 418, 425, 433],
  "Still Life": [400, 402, 421, 426, 427, 436],
  Abstract: [414, 417, 419, 423, 424, 434, 437, 438, 440],
  Animal: [413, 420, 422],
};
/** Mediums: [cost per painting for adults, value multiplier]. */
const ART_MEDIUMS = {
  Oil: [60, 1.3],
  Acrylic: [30, 1],
  Watercolor: [25, 0.9],
  Charcoal: [10, 0.7],
  "Spray Paint": [40, 0.85],
};
/** Title words for paintings: for each subject, [first words, second words]. */
const ART_WORDS = {
  Landscape: [
    ["Sunset", "Morning", "Silent", "Golden", "Misty", "Distant", "Autumn", "Frozen"],
    ["Hills", "Harbor", "Valley", "Meadow", "Shore", "Forest", "Lake", "Fields"],
  ],
  Portrait: [
    ["Lady", "Old Man", "Stranger", "Dancer", "Sailor", "Girl", "Boy", "Widow"],
    ["in Blue", "with a Hat", "at the Window", "Smiling", "in Red", "Dreaming", "with Pearls", "Alone"],
  ],
  "Still Life": [
    ["Bowl of", "Vase of", "Plate of", "Basket of", "Jar of", "Table of"],
    ["Lemons", "Sunflowers", "Pears", "Roses", "Apples", "Shells", "Candles", "Grapes"],
  ],
  Abstract: [
    ["Fractured", "Electric", "Silent", "Infinite", "Broken", "Liquid", "Neon", "Burning"],
    ["Thoughts", "Noise", "Geometry", "Echoes", "Memory", "Chaos", "Rhythm", "Static"],
  ],
  Animal: [
    ["Sleeping", "Wild", "Lonely", "Proud", "Curious", "Old", "Little", "Midnight"],
    ["Fox", "Dog", "Wolf", "Horse", "Cat", "Owl", "Stag", "Rabbit"],
  ],
};
/**
 * The painter's stats: skill (0-100), fame, fans, how many paintings sold, whether fame is on, and
 * the year of the last art class and the last exhibition (by age). `made` counts paintings per age.
 */
state.art = {
  skill: rint(0, 12),
  fame: 0,
  fans: 0,
  sold: 0,
  fameOn: false,
  made: {},
  classAge: -1,
  showAge: -1,
};
// Fans needed to switch fame on.
const FAME_AT = 100;
/** Adds fans. Reaching FAME_AT switches fame on and shows a notice. */
function addFans(amount) {
  const art = state.art;
  art.fans += amount;
  if (!art.fameOn && art.fans >= FAME_AT) {
    art.fameOn = true;
    art.fame = Math.max(art.fame, 5);
    renderStats();
    say("People are starting to recognize me for my paintings.");
    setTimeout(
      () => notice("Fame unlocked!", "So many people love your paintings that you are becoming famous!"),
      0,
    );
  }
}
/**
 * Sale price choices: [price multiplier of the value, sell difficulty (higher is harder), label].
 * The first choice (market value) is the easiest to sell.
 */
const PRICE_TIERS = [
  [1, 0, "Market value"],
  [1.25, 25, "+25%"],
  [1.5, 100, "+50%"],
  [2, 300, "Double"],
  [3, 1000, "Triple"],
];
// Your paintings: { title, subject, medium, quality, made, sprite }.
state.paintings = [];
/** What a painting is worth. Quality, medium, fame, fans and age all change the value. Rounded to 10. */
const artValue = (painting) => {
  const years = Math.max(0, state.age - painting.made);
  const [, mediumMult] = ART_MEDIUMS[painting.medium];
  const value =
    (40 + (painting.quality / 100) ** 2 * 9000) *
    (1 + state.art.fame / 12) *
    (1 + Math.min(state.art.fans, 2000) / 2000) *
    mediumMult *
    1.07 ** years *
    (painting.quality >= 95 ? 3 : 1);
  return Math.round(value / 10) * 10;
};
/** Quality label: Low, Medium, High, or Masterpiece (95 and up). */
const artStars = (quality) =>
  quality >= 95 ? "Masterpiece" : quality >= 70 ? "High" : quality >= 40 ? "Medium" : "Low";
const artImg = (painting) => `art/art-${painting.sprite}.png`;
// Where the Back button of the Painting screen goes. Set when openPainting is called with a function.
let paintBack = null;
/**
 * The Painting screen: skill and fans, the activities (Paint, Art Class, Exhibition), and your
 * paintings. Each year you can paint 3 times, take 1 class and hold 1 exhibition.
 */
function openPainting(back) {
  if (back) {
    paintBack = back;
  }
  const art = state.art;
  const madeThisYear = art.made[state.age] || 0;
  sTitle.textContent = "PAINTING";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = paintBack || openOccupation;
  // Activity row helper. A disabled row is greyed out and has no arrow.
  const row = (id, icon, label, value, tail = DOTS, disabled) =>
    `<div class="row${disabled ? " dis" : ""}" data-pa="${id}"><img src="${icon}"><div class="t"><b>${label}</b><span>${value}</span></div>${disabled ? "" : tail}</div>`;
  sList.innerHTML = `<div class="row"><img src="art/ui-palette.png"><div class="t"><b>${art.fame >= 60 ? "Famous Painter" : art.fameOn ? "Known Painter" : "Painter"} <em>(${art.fans.toLocaleString("en-US")} fans)</em></b>${sBar("Painting Skill", art.skill)}${art.fameOn ? sBar("Fame", art.fame) : sBar(`Fans (${Math.min(art.fans, FAME_AT)}/${FAME_AT} to Fame)`, Math.min(100, art.fans))}</div></div><div class="sec">Activities</div>${row("paint", "art/ui-palette.png", "Paint", `Create a new painting (${madeThisYear}/3 this year)`, DOTS, madeThisYear >= 3)}${row("class", "emoji/1f9d1-200d-1f3eb.png", "Art Class", art.classAge === state.age ? "Already took one this year" : `Improve your technique (${usd(150)})`, DOTS, art.classAge === state.age)}${row("show", "art/art-411.png", "Exhibition", art.showAge === state.age ? "Already held one this year" : "Show your paintings at a gallery", DOTS, art.showAge === state.age)}${state.paintings.length ? '<div class="sec">Your Paintings</div>' + state.paintings.map((painting, index) => `<div class="row" data-art="${index}"><img src="${artImg(painting)}"><div class="t"><b>"${painting.title}" <em>(${painting.medium} ${painting.subject})</em></b><span class="sal">${usd(artValue(painting))}</span></div>${CHEV}</div>`).join("") : ""}`;
  sList.scrollTop = 0;
  sList
    .querySelectorAll("[data-art]")
    .forEach((el) => (el.onclick = () => artCard(state.paintings[+el.dataset.art], () => openPainting())));
  sList.querySelectorAll("[data-pa]").forEach(
    (el) =>
      (el.onclick = () => {
        if (el.classList.contains("dis")) {
          return;
        }
        const action = el.dataset.pa;
        play("choice");
        if (action === "paint") {
          return paintCard();
        }
        if (action === "class") {
          const isKid = state.age < 18;
          if (!isKid && state.money < 150) {
            return notice("Not enough", `You need ${usd(150)} for an art class.`);
          }
          if (!isKid) {
            state.money -= 150;
          }
          const gain = rint(4, 9);
          art.skill = clamp(art.skill + gain);
          art.classAge = state.age;
          renderStats();
          say(`I took an art class${isKid ? " (my parents paid for it)" : ""}.`);
          notice(
            "Art Class",
            `You took an art class and learned new techniques.<br><br>Painting skill +${gain}`,
          );
          return openPainting();
        }
        if (action === "show") {
          const paintings = state.paintings;
          if (!paintings.length) {
            return notice("Exhibition", "You need at least one painting to hold an exhibition.");
          }
          const avgQuality =
            paintings.reduce((sum, painting) => sum + painting.quality, 0) / paintings.length;
          const fansGained = avgQuality < 30 ? rint(0, 5) : Math.round(avgQuality / 2 + rint(5, 30));
          const galleryName = `${pickR(["The Velvet", "Blue Door", "Northside", "Gilded Frame", "Little Brick", "Modern Muse"])} Gallery`;
          const fameGained = art.fameOn && avgQuality >= 30 ? rint(1, 4) : 0;
          art.showAge = state.age;
          art.fame = clamp(art.fame + fameGained);
          state.stats.Happiness = clamp(state.stats.Happiness + (avgQuality >= 30 ? 6 : -3));
          renderStats();
          say(`I held an art exhibition at ${galleryName}.`);
          notice(
            "Exhibition",
            `${avgQuality < 30 ? `Critics hated your exhibition at ${galleryName}.` : `Your exhibition at ${galleryName} drew a big crowd!`}<br><br>+${fansGained} fans${fameGained ? ` · Fame +${fameGained}` : ""}`,
          );
          addFans(fansGained);
          return openPainting();
        }
      }),
  );
}
/** The Paint card: pick a subject and a medium, then start. Adults pay for the medium. */
function paintCard() {
  ev.innerHTML = `\n      <div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>\n      <div class="jm-tag" style="margin-top:12px">Art</div>\n      <h4><img src="art/ui-palette.png" alt=""><span>Paint</span></h4>\n      <div class="lead">What do you want to paint?</div>\n      <label class="hr-lab">Pick your subject:</label>\n      <div class="hr-sel"><select id="pSubj">${Object.keys(
    ART_SUBJECTS,
  )
    .map((name) => `<option>${name}</option>`)
    .join(
      "",
    )}</select></div>\n      <label class="hr-lab">Pick your medium:</label>\n      <div class="hr-sel"><select id="pMed">${Object.entries(
    ART_MEDIUMS,
  )
    .map(
      ([mediumName, [cost]]) =>
        `<option value="${mediumName}">${mediumName}${state.age >= 18 ? ` (${usd(cost)})` : ""}</option>`,
    )
    .join("")}</select></div>\n      <button class="jm-apply ev-btn" id="pGo">Start painting</button>`;
  ev.style.overflow = "visible";
  const hide = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  document.getElementById("propX").onclick = hide;
  document.getElementById("pGo").onclick = () => {
    const subject = document.getElementById("pSubj").value;
    const medium = document.getElementById("pMed").value;
    const medCost = state.age >= 18 ? ART_MEDIUMS[medium][0] : 0;
    hide();
    if (state.money < medCost) {
      return notice("Not enough", `You need ${usd(medCost)} for ${medium.toLowerCase()} supplies.`);
    }
    state.money -= medCost;
    const art = state.art;
    const quality = clamp(Math.round(art.skill * 0.75 + rint(-15, 25) + state.stats.Smarts / 10));
    art.skill = clamp(art.skill + (art.skill > 80 ? rint(0, 2) : rint(1, 4)));
    art.made[state.age] = (art.made[state.age] || 0) + 1;
    const [firstWords, secondWords] = ART_WORDS[subject];
    const title = `${pickR(firstWords)} ${pickR(secondWords)}`;
    const painting = {
      title: title,
      subject: subject,
      medium: medium,
      quality: quality,
      made: state.age,
      sprite: pickR(ART_SUBJECTS[subject]),
    };
    state.paintings.push(painting);
    renderStats();
    const desc = `${/^[aeiou]/i.test(medium) ? "an" : "a"} ${medium.toLowerCase()} ${subject.toLowerCase()}`;
    say(`I painted "${title}", ${desc}.`);
    notice(
      quality >= 95 ? "Masterpiece!" : "New Painting",
      `You painted "${title}", ${desc}.<br><br>Quality: ${artStars(quality)}<br>Worth about ${usd(artValue(painting))}`,
    );
    openPainting();
  };
  evWrap.classList.add("open");
}
/**
 * The card for one of your paintings: its details, a price choice and a Sell button. You can try
 * to sell once per year.
 */
function artCard(painting, after) {
  const value = artValue(painting);
  const ageYears = state.age - painting.made;
  ev.innerHTML = `\n      <div class="jm-x" id="propX"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>\n      <div class="jm-tag">Art</div>\n      <h4><img src="${artImg(painting)}" alt=""><span>"${painting.title}"</span></h4>\n      <div class="lead">Your ${painting.medium.toLowerCase()} ${painting.subject.toLowerCase()} painting.</div>\n      <table><tbody>\n        <tr><td><b>Value:</b> ${usd(value)}</td></tr>\n        <tr><td><b>Quality:</b> ${artStars(painting.quality)}</td></tr>\n        <tr><td><b>Subject:</b> ${painting.subject}</td></tr>\n        <tr><td><b>Medium:</b> ${painting.medium}</td></tr>\n        <tr><td><b>Painted:</b> ${ageYears === 0 ? "This year" : `${ageYears} year${ageYears > 1 ? "s" : ""} ago`}</td></tr>\n        <tr><td><b>Your Fans:</b> ${state.art.fans.toLocaleString("en-US")}${state.art.fameOn ? ` · Fame ${state.art.fame}%` : ""}</td></tr>\n      </tbody></table>\n      <div class="ev-bars"><b>Quality</b><i><u style="width:${Math.max(2, painting.quality)}%;background:${barCol(painting.quality)}"></u></i></div>\n      <label class="hr-lab">Pick your list price:</label>\n      <div class="hr-sel"><select id="artPrice">${PRICE_TIERS.map(([multiplier], tier) => `<option value="${tier}">${usd(Math.round((value * multiplier) / 10) * 10)}</option>`).join("")}</select></div>\n      <button class="jm-apply ev-btn" data-p="sell">${painting.triedAge === state.age ? "No buyers until next year" : "Sell it"}</button>`;
  const closeCard = () => evWrap.classList.remove("open");
  document.getElementById("propX").onclick = closeCard;
  ev.querySelector('[data-p="sell"]').onclick = () => {
    if (painting.triedAge === state.age) {
      return;
    }
    const tierIndex = +document.getElementById("artPrice").value;
    const [priceMult, bonus] = PRICE_TIERS[tierIndex];
    closeCard();
    const sellChance = tierIndex === 0 ? 0.95 : Math.min(0.9, 0.2 + (state.art.fans * 0.7) / bonus);
    if (!chance(sellChance)) {
      painting.triedAge = state.age;
      say(
        `I tried to sell my painting "${painting.title}" for ${usd(Math.round((value * priceMult) / 10) * 10)}, but nobody bought it.`,
      );
      notice(
        "No buyers",
        `Nobody was willing to pay ${usd(Math.round((value * priceMult) / 10) * 10)} for "${painting.title}".<br><br>Try again next year. It'll be worth more by then.`,
      );
      if (after) {
        after();
      }
      return;
    }
    const price = Math.round((value * priceMult * (0.97 + Math.random() * 0.06)) / 10) * 10;
    const fans = Math.max(1, Math.round(painting.quality / 4 + rint(0, 10)));
    const fameGain = state.art.fameOn ? Math.max(1, Math.round(painting.quality / 30)) : 0;
    state.money += price;
    state.art.sold++;
    state.art.fame = clamp(state.art.fame + fameGain);
    state.paintings.splice(state.paintings.indexOf(painting), 1);
    renderStats();
    say(`I sold my painting "${painting.title}" for ${usd(price)}.`);
    notice(
      "Sold!",
      `A collector bought your painting "${painting.title}" for ${usd(price)}!<br><br>+${fans} fans${fameGain ? ` · Fame +${fameGain}` : ""}`,
    );
    addFans(fans);
    if (after) {
      after();
    }
  };
  evWrap.classList.add("open");
}
/** Sells a painting without a card and returns the money earned. */
function sellPainting(painting) {
  const price = artValue(painting);
  const fanGain = Math.max(1, Math.round(painting.quality / 2 + rint(5, 15)));
  state.money += price;
  state.art.sold++;
  if (state.art.fameOn) {
    state.art.fame = clamp(state.art.fame + Math.max(1, Math.round(painting.quality / 30)));
  }
  state.paintings.splice(state.paintings.indexOf(painting), 1);
  addFans(fanGain);
  return price;
}
// Each year, a famous painter's fame grows a little more.
document.getElementById("ageBtn").addEventListener("click", () => {
  const art = state.art;
  if (!state.dead && art.fameOn) {
    art.fame = clamp(art.fame + rint(1, 3) + Math.floor(art.fans / 500));
    renderStats();
  }
});
// =================================================================================================
// 5. SHARED POPUP HELPERS (USED BY THE WHOLE GAME)
// =================================================================================================
// Used by many files: keep these top-level names as they are.
/** Numbers 0 to 12 as words ("Two"). The index is the number. */
const NUM_WORDS = [
  "No",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
];
/** Ordinal number: 1 gives "1st", 12 gives "12th", 23 gives "23rd". */
const ordN = (num) =>
  num + (num % 100 >= 11 && num % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][num % 10] || "th");
/** Capitalizes the first letter of a text. */
const capFirst = (text) => text[0].toUpperCase() + text.slice(1);
/** A count with "year" or "years": 1 year, 2 years. */
const yrs = (count) => `${count} year${count === 1 ? "" : "s"}`;
/** The red X icon used to close popup cards. */
const X_RED =
  '<svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg>';
/** Runs `action` once no popup, death screen or funeral is open. Checks again every 450 ms. */
const whenClear = (action) =>
  overlayOpen() || deathQueue.length || state.funeralPending
    ? setTimeout(() => whenClear(action), 450)
    : action();
/**
 * The popup card used across the game. Options: tag, brick (red style), green, person (a face and a
 * name), iconSrc, title, lead, rows (label/value table), barsTitle and bars (meter rows), choices
 * (buttons, each [label, action, style]), surprise (random choice), close (X button) and ok (OK button).
 */

function jCard({
  tag = "Justice",
  brick: brick,
  green: green,
  person: person,
  iconSrc: iconSrc,
  title: title,
  lead: lead,
  rows = [],
  barsTitle: barsTitle,
  bars = [],
  choices = [],
  surprise: surprise,
  close: close,
  ok: ok,
}) {
  if (state.dead) {
    return;
  }
  if (
    runPopupQueue.auto &&
    isModernText([tag, title, lead, ...choices.map((choice) => choice[0])].join(" "))
  ) {
    return;
  }
  const tagHtml = person
    ? `<div class="ev-tag${brick ? " brick" : ""}" style="margin-top:12px"><img class="ev-av" src="emoji/1f464.png"><span class="who">${person.name}</span><span class="kind">${tag}</span></div>`
    : `<div class="jm-tag${brick ? " brick" : ""}" style="margin-top:12px">${tag}</div>`;
  ev.innerHTML = `<div class="jcw"${green ? " data-green" : ""}>${close ? `<div class="jm-x" id="jcX" style="left:-14px;top:-14px">${X_RED}</div>` : ""}${tagHtml}\n      <h4><img src="${iconSrc}" alt=""><span>${title}</span></h4>\n      ${lead ? `<div class="lead">${lead}</div>` : ""}\n      ${rows.length ? `<table class="jc"><tbody>${rows.map(([label, value]) => `<tr><td><b>${label}:</b> ${value}</td></tr>`).join("")}</tbody></table>` : ""}\n      ${barsTitle ? `<div class="ev-bars-h">${barsTitle}</div>` : ""}\n      ${bars.length ? `<div class="ev-bars${bars.some((bar) => bar[3]) ? " pct" : ""}">${bars.map(([label, amount, color, note]) => `<b>${label}</b><i><u style="width:${Math.max(amount, 3)}%;background:${color || barCol(amount)}"></u></i>${note ? `<em>${note}</em>` : ""}`).join("")}</div>` : ""}\n      ${choices.map((choice, index) => `<button class="jm-apply ev-btn${choice[2] === "gold" ? " gd" : choice[2] === "green" ? " hr-green" : choice[2] === "dark" ? " dk" : choice[2] === "gray" ? " gy" : choice[2] === "tgreen" ? " tg" : choice[2] === "tyellow" ? " ty" : choice[2] === "tred" ? " tr" : ""}" data-c="${index}">${choice[0]}</button>`).join("")}\n      ${ok ? '<button class="jm-apply ev-btn hr-green" data-c="ok">OK</button>' : ""}\n      ${surprise ? '<div class="ev-surprise"><img src="emoji/1f3b2.png"><span>Surprise me!</span></div>' : ""}</div>`;
  if (person) {
    ev.querySelector(".ev-av").replaceWith(
      npcFace(person.look, person.g, person.age, person.mood || "happy", "ev-av"),
    );
  }
  ev.classList.remove("death18");
  ev.style.overflow = close ? "visible" : "";
  const hideCard = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  const choose = (which) => {
    hideCard();
    if (which !== "ok" && choices[which] && window.noteChoice) {
      noteChoice({
        tag: tag,
        title: title,
        lead: lead,
        person: person,
        choice: choices[which][0],
      });
    }
    (which === "ok" ? ok : choices[which][1])();
  };
  ev.querySelectorAll("[data-c]").forEach(
    (el) => (el.onclick = () => choose(el.dataset.c === "ok" ? "ok" : +el.dataset.c)),
  );
  const surpriseBtn = ev.querySelector(".ev-surprise");
  if (surpriseBtn) {
    surpriseBtn.onclick = () => choose(rint(0, choices.length - 1));
  }
  if (close) {
    document.getElementById("jcX").onclick = () => {
      play("dismiss");
      hideCard();
      if (typeof close == "function") {
        close();
      }
    };
  }
  evWrap.classList.add("open");
  if (close) {
    queueMicrotask(() => {
      const closeBtn = document.getElementById("jcX");
      if (!!closeBtn && !(ev.scrollHeight <= ev.clientHeight + 2)) {
        ev.style.setProperty("overflow", "auto", "important");
        closeBtn.style.left = "6px";
        closeBtn.style.top = "6px";
      }
    });
  }
}
