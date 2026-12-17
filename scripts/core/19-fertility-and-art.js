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
  sTitle.textContent = FL_I18N.L("FERTILITY_AND_FERTILITY");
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
      isFemale ? L("FERTILITY_AND_DONATE_EGGS") : L("FERTILITY_AND_DONATE_SPERM"),
      L("FERTILITY_AND_GIVE_YOUR_TO_SOMEONE_IN", { VALUE: isFemale ? "eggs" : "sperm" }),
    ) +
    row("ivf", "IVF", L("FERTILITY_AND_GET_IN_VITRO_FERTILIZATION")) +
    row(
      "surrogate",
      isFemale ? L("FERTILITY_AND_SPERM_DONOR") : FL_I18N.L("RELATIONSHIPS_AND_SURROGATE"),
      isFemale ? L("FERTILITY_AND_FIND_A_SPERM_DONOR") : L("FERTILITY_AND_HIRE_A_SURROGATE"),
    ) +
    row("sterilize", isFemale ? L("FERTILITY_AND_TUBAL_LIGATION") : FL_I18N.L("FERTILITY_AND_VASECTOMY"), L("FERTILITY_AND_GET_STERILIZED"));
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
  sTitle.textContent = isFemale ? L("FERTILITY_AND_SPERM_DONORS") : FL_I18N.L("FERTILITY_AND_SURROGATES");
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
const sgRole = (lover) => (lover.g === "m" ? L("FERTILITY_AND_SPERM_DONOR_2") : "surrogate");
/** Card for one candidate, with a Select button that opens the donor screen. */
function surrogateCard(lover) {
  jCard({
    tag: FL_I18N.L("RELATIONSHIPS_AND_FERTILITY"),
    iconSrc: "emoji/1f469.png",
    title: `${lover.first} ${lover.last}`,
    close: true,
    lead: L("FERTILITY_AND_APPROACH_TO_BE_YOUR_TODAY", { FIRST: lover.first, LAST: lover.last, SG_ROLE: sgRole(lover) }),
    rows: [
      [FL_I18N.L("JOBS_AND_COST"), usd(lover.cost)],
      [FL_I18N.L("GAME_HTML_AGE"), loverAge(lover)],
      [FL_I18N.L("SPEND_EVENTS_EDUCATION"), lover.edu],
      [FL_I18N.L("GAME_HTML_OCCUPATION"), lover.job],
    ],
    bars: [
      [FL_I18N.L("LIFE_EVENTS_LOOKS"), lover.looks],
      [FL_I18N.L("LIFE_EVENTS_SMARTS"), lover.smarts],
      [FL_I18N.L("RELATIONSHIPS_AND_CRAZINESS"), lover.crazy, barCol(100 - lover.crazy)],
    ],
    choices: [[FL_I18N.L("FERTILITY_AND_SELECT", { HER_OF: herOf(lover) }), () => setTimeout(() => surrogateDonors(lover), 80)]],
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
      first: FL_I18N.L("FERTILITY_AND_ANONYMOUS"),
      last: FL_I18N.L("FERTILITY_AND_DONOR"),
      g: "m",
      anon: true,
    });
  }
  const optionsOf = (list) =>
    list
      .map(
        (person, index) =>
          `<option value="${index}">${person.first} ${person.last} (${((who) => (who.you ? FL_I18N.L("JOBS_AND_YOU") : who === lover ? capWords(roleName) : who.anon ? FL_I18N.L("FERTILITY_AND_ANONYMOUS") : loverTitle(who)))(person)})</option>`,
      )
      .join("");
  ev.classList.remove("death18");
  ev.innerHTML = `<div class="jcw"><div class="jm-x" id="sgX" style="left:-14px;top:-14px">${CARD_X}</div><div class="jm-tag" style="margin-top:12px">${FL_I18N.L("RELATIONSHIPS_AND_FERTILITY")}</div>
      <h4><img src="emoji/1f469.png" alt=""><span>${lover.first} ${lover.last}</span></h4>
      <div class="lead">${FL_I18N.L("FERTILITY_AND_ASK_TO_BE_YOUR_TODAY", { FIRST: lover.first, LAST: lover.last, ROLE_NAME: roleName })}</div>
      <table class="jc"><tbody><tr><td><b>${FL_I18N.L("RELATIONSHIPS_AND_COST")}</b> ${usd(lover.cost)}</td></tr></tbody></table>
      <label class="hr-lab">${FL_I18N.L("FERTILITY_AND_PICK_YOUR_EGG_DONOR")}</label><div class="hr-sel"><select id="sgEgg">${optionsOf(eggChoices)}</select></div>
      <label class="hr-lab">${FL_I18N.L("FERTILITY_AND_PICK_YOUR_SPERM_DONOR")}</label><div class="hr-sel"><select id="sgSperm">${optionsOf(spermChoices)}</select></div>
      <button class="jm-apply ev-btn" data-c="1">${FL_I18N.L("FERTILITY_AND_ASK", { HER_WORD: herWord })}</button><button class="jm-apply ev-btn" data-c="0">${FL_I18N.L("RELATIONSHIPS_AND_ACTUALLY_NEVER_MIND")}</button>
      <div class="ev-surprise"><img src="emoji/1f3b2.png"><span>${FL_I18N.L("RELATIONSHIPS_AND_SURPRISE_ME")}</span></div></div>`;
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
        L("HOUSING_CARS_FLAT_BROKE"),
        L("FERTILITY_AND_YOU_CAN_T_AFFORD_TO", { FIRST: lover.first, ROLE_NAME: roleName }),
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
    const pronoun = partner.g === "f" ? FL_I18N.L("LIFE_EVENTS_SHE") : "He";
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
          title: FL_I18N.L("RELATIONSHIPS_AND_SURROGATE"),
          lead: `${FL_I18N.L("FERTILITY_AND_YOUR_IS_NOT_INTERESTED_IN", { RELATION: relation, FIRST: partner.first, ROLE_NAME: roleName })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
          surprise: true,
          choices: [
            [
              L("FERTILITY_AND_ARGUE_WITH", { OBJECT_PRONOUN: objectPronoun }),
              () => {
                partner.rel = clamp(partner.rel - rint(5, 12));
                if (chance(0.4)) {
                  say(
                    L("FERTILITY_AND_I_ARGUED_WITH_MY_ABOUT", { RELATION: relation, FIRST: partner.first, ROLE_NAME: roleName, PRONOUN: pronoun }),
                  );
                  return proceed();
                }
                say(L("FERTILITY_AND_I_ARGUED_WITH_MY_ABOUT_2", { RELATION: relation, FIRST: partner.first, ROLE_NAME: roleName }));
                notice(
                  L("MONEY_AND_SHUT_DOWN"),
                  L("FERTILITY_AND_YOU_ARGUED_WITH_BUT_STILL", { FIRST: partner.first, TO_LOWER_CASE: pronoun.toLowerCase(), ROLE_NAME: roleName }),
                  null,
                  true,
                );
              },
            ],
            [
              L("FERTILITY_AND_PROCEED_ANYWAY"),
              () => {
                partner.rel = clamp(partner.rel - rint(10, 20));
                partner.sgGrudge = true;
                proceed();
              },
            ],
            [
              L("RELATIONSHIPS_AND_NEVER_MIND_THEN"),
              () =>
                say(
                  L("FERTILITY_AND_I_DECIDED_NOT_TO_USE", { ROLE_NAME: roleName, RELATION: relation, FIRST: partner.first }),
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
    [L("FERTILITY_AND_NOT_A_CHANCE"), "{She}'s worried you won't live long enough to raise a child."],
    [L("FERTILITY_AND_BAD_OMEN"), "{She} thinks you look way too sickly to be a parent."],
  ],
  age: [
    [L("JOBS_AND_TOO_OLD"), "{She} thinks you're too old to be starting a family."],
    [L("KID_EVENTS_NO_WAY"), "{She} says you'd be mistaken for the kid's great-grandparent."],
  ],
  looks: [
    ["{She} was weird anyways", "{She} thinks you're a little too creepy to be parenting a child."],
    [FL_I18N.L("FERTILITY_AND_RUDE"), "{She} took one look at you and laughed."],
  ],
  any: [
    [L("FERTILITY_AND_NO_MONEY_FOR_YOU_THEN"), "{She} doesn't like your attitude."],
    ["Changed {her} mind", "{She} decided {she} isn't ready to help you have a child."],
    [L("RELATIONSHIPS_AND_NOT_HAPPENING"), "{She} got a bad vibe from you."],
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
    say(L("FERTILITY_AND_I_ASKED_TO_BE_MY", { FULL_NAME: fullName, SG_ROLE: sgRole(lover), HE: pronouns.he }));
    return setTimeout(
      () =>
        notice(title, `${FL_I18N.L("FERTILITY_AND_HAS_REFUSED_TO_BE_YOUR", { FULL_NAME: fullName, SG_ROLE: sgRole(lover) })}<br><br>${body}`, sgGrudge, true),
      80,
    );
  }
  state.money -= lover.cost;
  renderStats();
  if (lover.g === "m") {
    (state.babies ||= []).push({
      due: state.age + 1,
      keep: true,
      role: L("FERTILITY_AND_SPERM_DONOR_2"),
      other: {
        first: lover.first,
        last: lover.last,
        g: "m",
        look: lover.look,
      },
    });
    say(L("FERTILITY_AND_I_PAID_TO_BE_MY", { FULL_NAME: fullName, USD: usd(lover.cost) }));
    fx(
      {
        Happiness: +rint(4, 9),
      },
      "",
    );
    return setTimeout(
      () =>
        notice(
          FL_I18N.L("FERTILITY_AND_PREGNANT"),
          `${FL_I18N.L("FERTILITY_AND_AGREED_TO_BE_YOUR_SPERM", { FULL_NAME: fullName })}<br><br>${FL_I18N.L("FERTILITY_AND_YOU_ARE_NOW_PREGNANT")}`,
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
  say(L("FERTILITY_AND_I_PAID_TO_BE_MY_2", { FULL_NAME: fullName, USD: usd(lover.cost) }));
  fx(
    {
      Happiness: +rint(4, 9),
    },
    "",
  );
  setTimeout(
    () =>
      notice(
        FL_I18N.L("FERTILITY_AND_PREGNANT"),
        L("FERTILITY_AND_AGREED_TO_BE_YOUR_SURROGATE", { FULL_NAME: fullName }),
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
  const pronoun = lover.g === "f" ? FL_I18N.L("LIFE_EVENTS_SHE") : "He";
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
      title: FL_I18N.L("FIGHT_EVENTS_ARGUMENT"),
      lead: `${FL_I18N.L("FERTILITY_AND_YOUR_IS_ARGUING_WITH_YOU", { RELATION: relation, FIRST: lover.first, POSSESSIVE: possessive })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      surprise: true,
      choices: [
        [
          L("FERTILITY_AND_APOLOGIZE_TO", { OBJECT_PRONOUN: objectPronoun }),
          () => {
            lover.rel = clamp(lover.rel + rint(3, 8));
            say(
              L("FERTILITY_AND_I_APOLOGIZED_TO_MY_FOR", { RELATION: relation, FIRST: lover.first, POSSESSIVE: possessive }),
            );
          },
        ],
        [
          L("FERTILITY_AND_ARGUE_BACK_TO", { OBJECT_PRONOUN: objectPronoun }),
          () => {
            lover.rel = clamp(lover.rel - rint(8, 15));
            if (lover.rel < 20 && chance(0.5)) {
              toEx(lover);
              say(
                L("FERTILITY_AND_MY_BROKE_UP_WITH_ME", { RELATION: relation, FIRST: lover.first }),
              );
              return notice(FL_I18N.L("FERTILITY_AND_DUMPED"), L("FERTILITY_AND_BROKE_UP_WITH_YOU", { PRONOUN: pronoun }), null, true);
            }
            say(L("FERTILITY_AND_I_ARGUED_WITH_MY_ABOUT_3", { RELATION: relation, FIRST: lover.first }));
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
  mods.modHair && mods.modSkin ? L("FERTILITY_AND_MODDED_LOOKS") : mods.modSkin ? L("FERTILITY_AND_MODDED_SKIN_EYES") : L("FERTILITY_AND_MODDED_HAIR");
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
    [FL_I18N.L("AVATAR_AND_SUNSET"), FL_I18N.L("MONEY_AND_MORNING"), FL_I18N.L("FERTILITY_AND_SILENT"), FL_I18N.L("JOBS_AND_GOLDEN"), FL_I18N.L("FERTILITY_AND_MISTY"), FL_I18N.L("FERTILITY_AND_DISTANT"), FL_I18N.L("FERTILITY_AND_AUTUMN"), FL_I18N.L("AVATAR_AND_FROZEN")],
    [FL_I18N.L("FERTILITY_AND_HILLS"), FL_I18N.L("AVATAR_AND_HARBOR"), FL_I18N.L("FERTILITY_AND_VALLEY"), FL_I18N.L("FERTILITY_AND_MEADOW"), FL_I18N.L("FERTILITY_AND_SHORE"), FL_I18N.L("AVATAR_AND_FOREST"), FL_I18N.L("FERTILITY_AND_LAKE"), FL_I18N.L("FERTILITY_AND_FIELDS")],
  ],
  Portrait: [
    [FL_I18N.L("MARKET_HORSES_LADY"), L("FERTILITY_AND_OLD_MAN"), FL_I18N.L("FERTILITY_AND_STRANGER"), FL_I18N.L("JOBS_DANCER"), FL_I18N.L("AVATAR_AND_SAILOR"), FL_I18N.L("RELATIONSHIPS_AND_GIRL"), FL_I18N.L("RELATIONSHIPS_AND_BOY"), FL_I18N.L("FERTILITY_AND_WIDOW")],
    [L("FERTILITY_AND_IN_BLUE"), L("FERTILITY_AND_WITH_A_HAT"), L("FERTILITY_AND_AT_THE_WINDOW"), FL_I18N.L("FERTILITY_AND_SMILING"), L("FERTILITY_AND_IN_RED"), FL_I18N.L("FERTILITY_AND_DREAMING"), L("FERTILITY_AND_WITH_PEARLS"), FL_I18N.L("FERTILITY_AND_ALONE")],
  ],
  "Still Life": [
    [L("FERTILITY_AND_BOWL_OF"), L("FERTILITY_AND_VASE_OF"), L("FERTILITY_AND_PLATE_OF"), L("FERTILITY_AND_BASKET_OF"), L("FERTILITY_AND_JAR_OF"), L("FERTILITY_AND_TABLE_OF")],
    [FL_I18N.L("FERTILITY_AND_LEMONS"), FL_I18N.L("FERTILITY_AND_SUNFLOWERS"), FL_I18N.L("FERTILITY_AND_PEARS"), FL_I18N.L("FERTILITY_AND_ROSES"), FL_I18N.L("ACCOUNT_MARKET_APPLES"), FL_I18N.L("FERTILITY_AND_SHELLS"), FL_I18N.L("FERTILITY_AND_CANDLES"), FL_I18N.L("FERTILITY_AND_GRAPES")],
  ],
  Abstract: [
    [FL_I18N.L("FERTILITY_AND_FRACTURED"), FL_I18N.L("HOUSING_CARS_ELECTRIC"), FL_I18N.L("FERTILITY_AND_SILENT"), FL_I18N.L("FERTILITY_AND_INFINITE"), FL_I18N.L("FERTILITY_AND_BROKEN"), FL_I18N.L("FERTILITY_AND_LIQUID"), FL_I18N.L("FERTILITY_AND_NEON"), FL_I18N.L("FERTILITY_AND_BURNING")],
    [FL_I18N.L("FERTILITY_AND_THOUGHTS"), FL_I18N.L("FERTILITY_AND_NOISE"), FL_I18N.L("FERTILITY_AND_GEOMETRY"), FL_I18N.L("FERTILITY_AND_ECHOES"), FL_I18N.L("FERTILITY_AND_MEMORY"), FL_I18N.L("FERTILITY_AND_CHAOS"), FL_I18N.L("FERTILITY_AND_RHYTHM"), FL_I18N.L("FERTILITY_AND_STATIC")],
  ],
  Animal: [
    [FL_I18N.L("FERTILITY_AND_SLEEPING"), FL_I18N.L("FERTILITY_AND_WILD"), FL_I18N.L("FERTILITY_AND_LONELY"), FL_I18N.L("FERTILITY_AND_PROUD"), FL_I18N.L("FERTILITY_AND_CURIOUS"), FL_I18N.L("FERTILITY_AND_OLD"), FL_I18N.L("FERTILITY_AND_LITTLE"), FL_I18N.L("AVATAR_AND_MIDNIGHT")],
    [FL_I18N.L("FERTILITY_AND_FOX"), FL_I18N.L("PETS_DOG"), FL_I18N.L("PETS_WOLF"), FL_I18N.L("FERTILITY_AND_HORSE"), FL_I18N.L("PETS_CAT"), FL_I18N.L("FERTILITY_AND_OWL"), FL_I18N.L("FERTILITY_AND_STAG"), FL_I18N.L("PETS_RABBIT")],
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
    say(L("FERTILITY_AND_PEOPLE_ARE_STARTING_TO_RECOGNIZE"));
    setTimeout(
      () => notice(L("FERTILITY_AND_FAME_UNLOCKED"), L("FERTILITY_AND_SO_MANY_PEOPLE_LOVE_YOUR")),
      0,
    );
  }
}
/**
 * Sale price choices: [price multiplier of the value, sell difficulty (higher is harder), label].
 * The first choice (market value) is the easiest to sell.
 */
const PRICE_TIERS = [
  [1, 0, L("FERTILITY_AND_MARKET_VALUE")],
  [1.25, 25, "+25%"],
  [1.5, 100, "+50%"],
  [2, 300, FL_I18N.L("FERTILITY_AND_DOUBLE")],
  [3, 1000, FL_I18N.L("FERTILITY_AND_TRIPLE")],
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
  quality >= 95 ? FL_I18N.L("SOCIAL_ACCOUNTS_MASTERPIECE") : quality >= 70 ? FL_I18N.L("MY_JOB_HIGH") : quality >= 40 ? FL_I18N.L("FERTILITY_AND_MEDIUM") : FL_I18N.L("MY_JOB_LOW");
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
  sTitle.textContent = FL_I18N.L("FERTILITY_AND_PAINTING");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = paintBack || openOccupation;
  // Activity row helper. A disabled row is greyed out and has no arrow.
  const row = (id, icon, label, value, tail = DOTS, disabled) =>
    `<div class="row${disabled ? " dis" : ""}" data-pa="${id}"><img src="${icon}"><div class="t"><b>${label}</b><span>${value}</span></div>${disabled ? "" : tail}</div>`;
  sList.innerHTML = `<div class="row"><img src="art/ui-palette.png"><div class="t"><b>${art.fame >= 60 ? L("FERTILITY_AND_FAMOUS_PAINTER") : art.fameOn ? L("FERTILITY_AND_KNOWN_PAINTER") : FL_I18N.L("JOBS_PAINTER")} <em>(${art.fans.toLocaleString("en-US")} fans)</em></b>${sBar(L("FERTILITY_AND_PAINTING_SKILL"), art.skill)}${art.fameOn ? sBar(FL_I18N.L("SETUP_AND_FAME"), art.fame) : sBar(L("FERTILITY_AND_FANS_TO_FAME", { MIN: Math.min(art.fans, FAME_AT), FAME_AT: FAME_AT }), Math.min(100, art.fans))}</div></div><div class="sec">${FL_I18N.L("GAME_HTML_ACTIVITIES")}</div>${row("paint", "art/ui-palette.png", FL_I18N.L("FERTILITY_AND_PAINT"), L("FERTILITY_AND_CREATE_A_NEW_PAINTING_3", { MADE_THIS_YEAR: madeThisYear }), DOTS, madeThisYear >= 3)}${row("class", "emoji/1f9d1-200d-1f3eb.png", L("SCHOOL_EVENTS_ART_CLASS"), art.classAge === state.age ? L("FERTILITY_AND_ALREADY_TOOK_ONE_THIS_YEAR") : L("FERTILITY_AND_IMPROVE_YOUR_TECHNIQUE", { USD: usd(150) }), DOTS, art.classAge === state.age)}${row("show", "art/art-411.png", FL_I18N.L("FERTILITY_AND_EXHIBITION"), art.showAge === state.age ? L("FERTILITY_AND_ALREADY_HELD_ONE_THIS_YEAR") : L("FERTILITY_AND_SHOW_YOUR_PAINTINGS_AT_A"), DOTS, art.showAge === state.age)}${state.paintings.length ? `<div class="sec">${FL_I18N.L("FERTILITY_AND_YOUR_PAINTINGS")}</div>` + state.paintings.map((painting, index) => `<div class="row" data-art="${index}"><img src="${artImg(painting)}"><div class="t"><b>"${painting.title}" <em>(${painting.medium} ${painting.subject})</em></b><span class="sal">${usd(artValue(painting))}</span></div>${CHEV}</div>`).join("") : ""}`;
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
            return notice(L("JOBS_AND_NOT_ENOUGH"), L("FERTILITY_AND_YOU_NEED_FOR_AN_ART", { USD: usd(150) }));
          }
          if (!isKid) {
            state.money -= 150;
          }
          const gain = rint(4, 9);
          art.skill = clamp(art.skill + gain);
          art.classAge = state.age;
          renderStats();
          say(L("FERTILITY_AND_I_TOOK_AN_ART_CLASS", { VALUE: isKid ? FL_I18N.L("FERTILITY_AND_MY_PARENTS_PAID_FOR_IT") : "" }));
          notice(
            L("SCHOOL_EVENTS_ART_CLASS"),
            `${FL_I18N.L("FERTILITY_AND_YOU_TOOK_AN_ART_CLASS")}<br><br>${FL_I18N.L("FERTILITY_AND_PAINTING_SKILL_2", { GAIN: gain })}`,
          );
          return openPainting();
        }
        if (action === "show") {
          const paintings = state.paintings;
          if (!paintings.length) {
            return notice(FL_I18N.L("FERTILITY_AND_EXHIBITION"), L("FERTILITY_AND_YOU_NEED_AT_LEAST_ONE"));
          }
          const avgQuality =
            paintings.reduce((sum, painting) => sum + painting.quality, 0) / paintings.length;
          const fansGained = avgQuality < 30 ? rint(0, 5) : Math.round(avgQuality / 2 + rint(5, 30));
          const galleryName = FL_I18N.L("FERTILITY_AND_GALLERY", { PICK_R: pickR([L("FERTILITY_AND_THE_VELVET"), L("FERTILITY_AND_BLUE_DOOR"), FL_I18N.L("FERTILITY_AND_NORTHSIDE"), L("FERTILITY_AND_GILDED_FRAME"), L("FERTILITY_AND_LITTLE_BRICK"), L("FERTILITY_AND_MODERN_MUSE")]) });
          const fameGained = art.fameOn && avgQuality >= 30 ? rint(1, 4) : 0;
          art.showAge = state.age;
          art.fame = clamp(art.fame + fameGained);
          state.stats.Happiness = clamp(state.stats.Happiness + (avgQuality >= 30 ? 6 : -3));
          renderStats();
          say(L("FERTILITY_AND_I_HELD_AN_ART_EXHIBITION", { GALLERY_NAME: galleryName }));
          notice(
            FL_I18N.L("FERTILITY_AND_EXHIBITION"),
            `${avgQuality < 30 ? L("FERTILITY_AND_CRITICS_HATED_YOUR_EXHIBITION_AT", { GALLERY_NAME: galleryName }) : L("FERTILITY_AND_YOUR_EXHIBITION_AT_DREW_A", { GALLERY_NAME: galleryName })}<br><br>+${fansGained} fans${fameGained ? ` · Fame +${fameGained}` : ""}`,
          );
          addFans(fansGained);
          return openPainting();
        }
      }),
  );
}
/** The Paint card: pick a subject and a medium, then start. Adults pay for the medium. */
function paintCard() {
  ev.innerHTML = `
      <div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>
      <div class="jm-tag" style="margin-top:12px">${FL_I18N.L("KID_EVENTS_ART")}</div>
      <h4><img src="art/ui-palette.png" alt=""><span>${FL_I18N.L("FERTILITY_AND_PAINT")}</span></h4>
      <div class="lead">${FL_I18N.L("FERTILITY_AND_WHAT_DO_YOU_WANT_TO")}</div>
      <label class="hr-lab">${FL_I18N.L("SCHOOL_AND_PICK_YOUR_SUBJECT")}</label>
      <div class="hr-sel"><select id="pSubj">${Object.keys(
    ART_SUBJECTS,
  )
    .map((name) => `<option>${name}</option>`)
    .join(
      "",
    )}</select></div>
      <label class="hr-lab">${FL_I18N.L("FERTILITY_AND_PICK_YOUR_MEDIUM")}</label>
      <div class="hr-sel"><select id="pMed">${Object.entries(
    ART_MEDIUMS,
  )
    .map(
      ([mediumName, [cost]]) =>
        `<option value="${mediumName}">${mediumName}${state.age >= 18 ? ` (${usd(cost)})` : ""}</option>`,
    )
    .join("")}</select></div>
      <button class="jm-apply ev-btn" id="pGo">${FL_I18N.L("SPECIAL_LIFE_START_PAINTING")}</button>`;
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
      return notice(L("JOBS_AND_NOT_ENOUGH"), L("FERTILITY_AND_YOU_NEED_FOR_SUPPLIES", { USD: usd(medCost), TO_LOWER_CASE: medium.toLowerCase() }));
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
    say(FL_I18N.L("FERTILITY_AND_I_PAINTED", { TITLE: title, DESC: desc }));
    notice(
      quality >= 95 ? FL_I18N.L("FERTILITY_AND_MASTERPIECE") : L("FERTILITY_AND_NEW_PAINTING"),
      `${FL_I18N.L("FERTILITY_AND_YOU_PAINTED", { TITLE: title, DESC: desc })}<br><br>${FL_I18N.L("FERTILITY_AND_QUALITY_2", { ART_STARS: artStars(quality) })}<br>${FL_I18N.L("SERIAL_KILLER_WORTH_ABOUT", { USD: usd(artValue(painting)) })}`,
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
  ev.innerHTML = `
      <div class="jm-x" id="propX"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>
      <div class="jm-tag">${FL_I18N.L("KID_EVENTS_ART")}</div>
      <h4><img src="${artImg(painting)}" alt=""><span>"${painting.title}"</span></h4>
      <div class="lead">${FL_I18N.L("FERTILITY_AND_YOUR_PAINTING", { TO_LOWER_CASE: painting.medium.toLowerCase(), TO_LOWER_CASE_2: painting.subject.toLowerCase() })}</div>
      <table><tbody>
        <tr><td><b>${FL_I18N.L("FERTILITY_AND_VALUE")}</b> ${usd(value)}</td></tr>
        <tr><td><b>${FL_I18N.L("FERTILITY_AND_QUALITY")}</b> ${artStars(painting.quality)}</td></tr>
        <tr><td><b>${FL_I18N.L("FERTILITY_AND_SUBJECT")}</b> ${painting.subject}</td></tr>
        <tr><td><b>${FL_I18N.L("FERTILITY_AND_MEDIUM_2")}</b> ${painting.medium}</td></tr>
        <tr><td><b>${FL_I18N.L("FERTILITY_AND_PAINTED")}</b> ${ageYears === 0 ? L("MY_JOB_THIS_YEAR") : L("FERTILITY_AND_YEAR_AGO", { AGE_YEARS: ageYears, VALUE: ageYears > 1 ? "s" : "" })}</td></tr>
        <tr><td><b>${FL_I18N.L("FERTILITY_AND_YOUR_FANS")}</b> ${state.art.fans.toLocaleString("en-US")}${state.art.fameOn ? ` · Fame ${state.art.fame}%` : ""}</td></tr>
      </tbody></table>
      <div class="ev-bars"><b>${FL_I18N.L("HOUSING_CARS_QUALITY")}</b><i><u style="width:${Math.max(2, painting.quality)}%;background:${barCol(painting.quality)}"></u></i></div>
      <label class="hr-lab">${FL_I18N.L("WAR_AND_PICK_YOUR_LIST_PRICE")}</label>
      <div class="hr-sel"><select id="artPrice">${PRICE_TIERS.map(([multiplier], tier) => `<option value="${tier}">${usd(Math.round((value * multiplier) / 10) * 10)}</option>`).join("")}</select></div>
      <button class="jm-apply ev-btn" data-p="sell">${painting.triedAge === state.age ? L("FERTILITY_AND_NO_BUYERS_UNTIL_NEXT_YEAR") : L("MILEV_RAIDERS_SELL_IT")}</button>`;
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
        L("FERTILITY_AND_I_TRIED_TO_SELL_MY", { TITLE: painting.title, USD: usd(Math.round((value * priceMult) / 10) * 10) }),
      );
      notice(
        L("FERTILITY_AND_NO_BUYERS"),
        `${FL_I18N.L("FERTILITY_AND_NOBODY_WAS_WILLING_TO_PAY", { USD: usd(Math.round((value * priceMult) / 10) * 10), TITLE: painting.title })}<br><br>${FL_I18N.L("FERTILITY_AND_TRY_AGAIN_NEXT_YEAR_IT")}`,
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
    say(L("FERTILITY_AND_I_SOLD_MY_PAINTING_FOR", { TITLE: painting.title, USD: usd(price) }));
    notice(
      L("ACCOUNT_SECURITY_SOLD"),
      `${FL_I18N.L("FERTILITY_AND_A_COLLECTOR_BOUGHT_YOUR_PAINTING", { TITLE: painting.title, USD: usd(price) })}<br><br>+${fans} fans${fameGain ? ` · Fame +${fameGain}` : ""}`,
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
  L("WAR_AND_NO"),
  FL_I18N.L("FERTILITY_AND_ONE"),
  FL_I18N.L("FERTILITY_AND_TWO"),
  FL_I18N.L("FERTILITY_AND_THREE"),
  FL_I18N.L("FERTILITY_AND_FOUR"),
  FL_I18N.L("FERTILITY_AND_FIVE"),
  FL_I18N.L("FERTILITY_AND_SIX"),
  FL_I18N.L("FERTILITY_AND_SEVEN"),
  FL_I18N.L("FERTILITY_AND_EIGHT"),
  FL_I18N.L("FERTILITY_AND_NINE"),
  FL_I18N.L("FERTILITY_AND_TEN"),
  FL_I18N.L("FERTILITY_AND_ELEVEN"),
  FL_I18N.L("CARS_TWELVE"),
];
/** Ordinal number: 1 gives "1st", 12 gives "12th", 23 gives "23rd". */
const ordN = (num) =>
  num + (num % 100 >= 11 && num % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][num % 10] || "th");
/** Capitalizes the first letter of a text. */
const capFirst = (text) => text[0].toUpperCase() + text.slice(1);
/** A count with "year" or "years": 1 year, 2 years. */
const yrs = (count) => FL_I18N.L("FERTILITY_AND_YEAR", { COUNT: count, VALUE: count === 1 ? "" : "s" });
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
  tag = FL_I18N.L("FERTILITY_AND_JUSTICE"),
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
  ev.innerHTML = `<div class="jcw"${green ? " data-green" : ""}>${close ? `<div class="jm-x" id="jcX" style="left:-14px;top:-14px">${X_RED}</div>` : ""}${tagHtml}\n      <h4><img src="${iconSrc}" alt=""><span>${title}</span></h4>\n      ${lead ? `<div class="lead">${lead}</div>` : ""}\n      ${rows.length ? `<table class="jc"><tbody>${rows.map(([label, value]) => `<tr><td><b>${label}:</b> ${value}</td></tr>`).join("")}</tbody></table>` : ""}\n      ${barsTitle ? `<div class="ev-bars-h">${barsTitle}</div>` : ""}\n      ${bars.length ? `<div class="ev-bars${bars.some((bar) => bar[3]) ? " pct" : ""}">${bars.map(([label, amount, color, note]) => `<b>${label}</b><i><u style="width:${Math.max(amount, 3)}%;background:${color || barCol(amount)}"></u></i>${note ? `<em>${note}</em>` : ""}`).join("")}</div>` : ""}\n      ${choices.map((choice, index) => `<button class="jm-apply ev-btn${choice[2] === "gold" ? " gd" : choice[2] === "green" ? " hr-green" : choice[2] === "dark" ? " dk" : choice[2] === "gray" ? " gy" : choice[2] === "tgreen" ? " tg" : choice[2] === "tyellow" ? " ty" : choice[2] === "tred" ? " tr" : ""}" data-c="${index}">${choice[0]}</button>`).join("")}\n      ${ok ? '<button class="jm-apply ev-btn hr-green" data-c="ok">OK</button>' : ""}\n      ${surprise ? `<div class="ev-surprise"><img src="emoji/1f3b2.png"><span>${FL_I18N.L("RELATIONSHIPS_AND_SURPRISE_ME")}</span></div>` : ""}</div>`;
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
