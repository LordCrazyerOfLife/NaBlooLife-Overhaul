/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */

// =====================================================================================================
// RELATIONSHIPS AND LOVE
// =====================================================================================================
// Everyone in the player's life, in one file:
//  - RELATIONSHIPS: the Relationships screen, parents, relatives, children and friends, and the actions
//    you can do with any of them (compliment, gift, ask for money, insult, ...).
//  - LOVE: meeting people, dating, hookups, making love, pregnancy, babies, engagement, weddings,
//    prenups, divorce, cheating and breakups.
//
// HOW IT FITS IN
//  - A plain <script> (no modules), loaded by game.html where 06-relationships.js used to be.
//    Every top-level name here is visible to the other game files, and many are used elsewhere
//    (rint, openRelationships, relActRows, bindRelActs, parentAction, friendAge, moodOf, relGain,
//    makeLover, romanceOdds, loverAge, loverTitle, addLover, toEx, openLover, MARRIAGE, LOVE, ...).
//    Search the whole project before renaming one.
//  - Text the player sees must stay in English exactly as written: the translation system (i18n.js)
//    matches these sentences word for word, and some game code reads screen text back.
//
// WHO IS WHO
//  - state.parents   your mother and father. Their age is p.ageAtBirth + state.age, gender is p.gender.
//  - state.family    every other relative. f.kind says who they are ("sibling", "child", "cousin", ...).
//  - state.friends   friends. Their age is stored as an offset: see friendAge().
//  - state.lovers    people you're seeing. The one with `main: true` is your partner;
//                    lover.bride = engaged, lover.married = married (and then state.spouse === lover).
//  - state.exes      exes.   state.babies   pregnancies waiting to be born.
//  - Everyone has `rel`, the relationship bar from 0 to 100.
//
// CONTENTS
//   -- GENERAL --
//   1. General helpers used by the whole game
//   -- RELATIONSHIPS --
//   2. The relationships screen
//   3. Living abroad and moving away
//   4. Spend time with all
//   5. Every year: family you don't see drifts apart
//   6. Relationship helpers
//   7. Relative screen
//   8. Child screen
//   9. Friends
//  10. The action list shared by everyone
//  11. Parent screen
//  12. The actions
//   -- LOVE --
//  13. Word lists and tuning numbers
//  14. Love helpers
//  15. Attraction: will they say yes?
//  16. Creating a new lover
//  17. Starting and ending a relationship
//  18. Love cards
//  19. The love menu
//  20. Friends who become more than friends
//  21. One night stands
//  22. The partner screen
//  23. Proposal
//  24. Wedding, eloping, prenup, and sharing money
//  25. Divorce
//  26. Birth control, making love, and pregnancy
//  27. Cheating
//  28. Babies being born
//  29. Exes and the celebrity profile
//  30. Marriage pressure
//  31. Every year (age up)
//  32. What other files can call
// =====================================================================================================

// =====================================================================================================
// 1. GENERAL HELPERS USED BY THE WHOLE GAME
// =====================================================================================================
// Not about relationships, but later files use them while they load, so they must stay at the top of this file.

state.props = [];

/** A random whole number from min to max, both included. */
const rint = (min, max) => min + Math.floor(Math.random() * (max - min + 1));

/** Monthly payment on a 30-year mortgage at 5.5% for 80% of the price (20% down). */
const mortgageMonthly = (price) => {
  const monthlyRate = 0.055 / 12;
  const loan = 0.8 * price;
  return Math.round((loan * monthlyRate * (1 + monthlyRate) ** 360) / ((1 + monthlyRate) ** 360 - 1));
};

// =====================================================================================================
// 2. THE RELATIONSHIPS SCREEN
// =====================================================================================================

/** Groups of relatives on the Relationships screen: [family kinds in the group, heading]. In this order. */
const RELATIVE_SECTIONS = [
  [["stepparent", "exstepparent"], FL_I18N.L("RELATIONSHIPS_AND_STEPPARENTS")],
  [["sibling"], FL_I18N.L("KID_EVENTS_SIBLINGS")],
  [["halfsibling"], "Half-Siblings"],
  [["stepsibling", "exstepsibling"], FL_I18N.L("RELATIONSHIPS_AND_STEPSIBLINGS")],
  [["nibling"], L("RELATIONSHIPS_AND_NIECES_NEPHEWS")],
  [["grandparent"], FL_I18N.L("RELATIONSHIPS_AND_GRANDPARENTS")],
  [["auntuncle"], L("RELATIONSHIPS_AND_AUNTS_UNCLES")],
  [["cousin", "cousinkid"], FL_I18N.L("RELATIONSHIPS_AND_COUSINS")],
  [["child"], FL_I18N.L("RELATIONSHIPS_AND_CHILDREN")],
];

/** Opens Relationships: parents, relatives, lovers, pets, friends, and "Spend Time With All". */
function openRelationships() {
  syncProfile();
  sTitle.textContent = FL_I18N.L("RELATIONSHIPS_AND_RELATIONSHIPS");
  sSub.style.display = "none";
  sBack.innerHTML = X_ICON;
  sBack.onclick = () => screen.classList.remove("open");

  const famousClass = (person) => (person.celeb && ftOn() ? " ft-famous" : "");

  // the old (non-"flui") layout shows a locked "Commune" row at the top
  const specialSection = document.querySelector(".phone").classList.contains("flui")
    ? ""
    : `<div class="sec">${FL_I18N.L("RELATIONSHIPS_AND_SPECIAL")}</div>
       <div class="row sm dis"><img src="emoji/1f56f-fe0f.png"><div class="t"><b>${FL_I18N.L("RELATIONSHIPS_AND_COMMUNE")}</b><span>${FL_I18N.L("RELATIONSHIPS_AND_START_A_CULT")}</span></div></div>`;

  const parentRow = (parent, index) => {
    if (parent.dead) return deadRow(`${parent.first} ${SURNAME}`, parent.role, parent);
    const hasCustody = state.pm && state.pm.custody === parent.role && state.age < 18;
    const inPrison = parent.jail && parent.jail.until > state.age;
    return `<div class="row sm${famousClass(parent)}" data-p="${index}"><i class="face" data-face="${index}"></i><div class="t"><b>${relName(parent, SURNAME)} <em>(${parent.role}${hasCustody ? ", Custody" : ""}${inPrison ? L("RELATIONSHIPS_AND_IN_PRISON") : ""})</em>${ftStar(parent)}</b>${relBar(parent.rel)}</div>${CHEV}</div>`;
  };
  const parentsSection = `<div class="sec">${FL_I18N.L("RELATIONSHIPS_AND_PARENTS")}</div>` + state.parents.map(parentRow).join("");

  const relativeRow = (relative) => {
    const index = state.family.indexOf(relative);
    if (relative.dead) return deadRow(`${relative.first} ${relative.last}`, relTitle(relative), relative);
    return `<div class="row sm${famousClass(relative)}" data-fam="${index}"><i class="fmc" data-fm="${index}"></i><div class="t"><b>${relName(relative, relative.last)} <em>(${relTitle(relative)})</em>${ftStar(relative)}</b>${relBar(relative.rel)}</div>${CHEV}</div>`;
  };
  const relativesSections = RELATIVE_SECTIONS.map(([kinds, heading]) => {
    // relAge < 0 means not born yet; famOn hides relatives the player switched off
    const relatives = state.family.filter((f) => kinds.includes(f.kind) && relAge(f) >= 0 && famOn(f));
    return relatives.length ? `<div class="sec">${heading}</div>` + relatives.map(relativeRow).join("") : "";
  }).join("");

  // main partner first
  const loverRow = (lover) => {
    const index = state.lovers.indexOf(lover);
    return `<div class="row sm" data-lover="${index}"><i class="lvf" data-lvi="${index}"></i><div class="t"><b>${lover.first} ${lover.last} <em>(${loverTitle(lover)})</em></b>${relBar(lover.rel)}</div>${CHEV}</div>`;
  };
  const exesRow = `<div class="row" data-exes="1"><img src="love/exes.png"><div class="t"><b>${FL_I18N.L("RELATIONSHIPS_AND_EXES")}</b><span>${FL_I18N.L("RELATIONSHIPS_AND_VIEW_YOUR_EXES")}</span></div>${CHEV}</div>`;
  const loveSection =
    state.lovers.length || state.exes.length
      ? `<div class="sec">${FL_I18N.L("RELATIONSHIPS_AND_LOVE")}</div>` +
        [...state.lovers]
          .sort((a, b) => b.main - a.main)
          .map(loverRow)
          .join("") +
        (state.exes.length ? exesRow : "")
      : "";

  // pets-plus.js can add extra rows to the Pets section
  const extraPetRows = window.petExtraRows ? window.petExtraRows() : "";
  const petRow = (pet, index) =>
    `<div class="row sm" data-pet="${index}"><img src="${petSprite(pet)}"><div class="t"><b>${pet.name} <em>(${"family" === pet.owner ? FL_I18N.L("RELATIONSHIPS_AND_FAMILY") : ""}${pet.breed})</em></b>${relBar(pet.rel)}</div>${CHEV}</div>`;
  const petsSection =
    state.pets.length || extraPetRows ? `<div class="sec">${FL_I18N.L("RELATIONSHIPS_AND_PETS")}</div>` + state.pets.map(petRow).join("") + extraPetRows : "";

  const friendRow = (friend, index) =>
    `<div class="row sm" data-fr="${index}"><i class="ffc" data-ff="${index}"></i><div class="t"><b>${friend.first} ${friend.last} <em>(${friend.best ? L("RELATIONSHIPS_AND_BEST_FRIEND") : FL_I18N.L("KID_EVENTS_FRIEND")}${friend.away ? L("RELATIONSHIPS_AND_MOVED_AWAY") : ""})</em></b>${relBar(friend.rel)}</div>${CHEV}</div>`;
  const friendsSection = state.friends.length ? `<div class="sec">${FL_I18N.L("KID_EVENTS_FRIENDS")}</div>` + state.friends.map(friendRow).join("") : "";

  const spendAllButton =
    state.age >= 13
      ? `<div class="shopbtn" id="spendAll"><img src="emoji/1f570-fe0f.png" alt="" style="width:44px;height:44px"><span>${FL_I18N.L("RELATIONSHIPS_AND_SPEND_TIME_WITH_ALL")}</span></div>`
      : "";

  sList.innerHTML =
    specialSection +
    parentsSection +
    relativesSections +
    loveSection +
    petsSection +
    friendsSection +
    ftLateRows() + // extra rows from the family tree feature
    spendAllButton;

  fillParentFaces();
  fillFriendFaces();
  fillFamilyFaces();
  ftBindLate();

  const spendAll = document.getElementById("spendAll");
  if (spendAll) {
    spendAll.onclick = () => {
      play("choice");
      spendTimeWithAll();
    };
  }
  sList.querySelectorAll("[data-p]").forEach((row) => (row.onclick = () => openParent(+row.dataset.p)));
  sList.querySelectorAll("[data-fam]").forEach((row) => (row.onclick = () => openRelative(+row.dataset.fam)));
  sList.querySelectorAll("[data-fr]").forEach((row) => (row.onclick = () => openFriend(+row.dataset.fr)));
  sList.querySelectorAll("[data-pet]").forEach((row) => (row.onclick = () => openPet(+row.dataset.pet)));
  sList.querySelectorAll("i.lvf").forEach((placeholder) => {
    const lover = state.lovers[+placeholder.dataset.lvi];
    placeholder.replaceWith(npcFace(lover.look, lover.g, loverAge(lover), moodOf(lover.rel), "face"));
  });
  sList.querySelectorAll("[data-lover]").forEach((row) => (row.onclick = () => openLover(+row.dataset.lover)));
  const exes = sList.querySelector("[data-exes]");
  if (exes) exes.onclick = openExes;
  screen.classList.add("open");
}

// swipe navigation: forward in the list, back on the header
navWatch(sList, 1);
navWatch(sBack.parentElement, -1);

// =====================================================================================================
// 3. LIVING ABROAD AND MOVING AWAY
// =====================================================================================================

/** True if this person lives in another country than the player. */
const livesAbroad = (person) => !!person && !!person.livesIn && person.livesIn !== state.country;

/**
 * The player is moving to another country: everyone stays behind in the old country, except the
 * people `comesWithYou(person)` says yes to. Properties remember which country they are in.
 */
function leaveCountry(comesWithYou = () => false) {
  const oldCountry = state.country;
  (state.props || []).forEach((property) => {
    property.country ||= oldCountry;
  });
  [...(state.parents || []), ...(state.family || []), ...(state.friends || []), ...(state.lovers || [])].forEach(
    (person) => {
      if (person.dead) return;
      if (comesWithYou(person)) delete person.livesIn;
      else person.livesIn ||= oldCountry;
    },
  );
}

/** People who move with you by default: your spouse and your children under 18. */
const keepHousehold = (person) =>
  person === state.spouse || person.married || ("child" === person.kind && relAge(person) < 18);

// =====================================================================================================
// 4. SPEND TIME WITH ALL
// =====================================================================================================

/** "your father, your mother and your sister, Ann" (uses ", and" when the names contain commas). */
const joinPeople = (list) =>
  list.length < 2
    ? list.join("")
    : 2 === list.length
      ? list[0] + (list[0].includes(",") ? ", and " : " and ") + list[1]
      : list.slice(0, -1).join(", ") + ", and " + list[list.length - 1];

/**
 * Once a year: spend time with everyone who lives in your country.
 * People who don't like you (relationship under 25, or half the time under 40) refuse and like you
 * a little less; everyone else likes you more.
 */
function spendTimeWithAll() {
  // [person, how they're called in sentences]
  const everyone = [
    ...state.parents
      .filter((parent) => !parent.dead && !livesAbroad(parent))
      .map((parent) => [parent, "your " + ("Mother" === parent.role ? "mother" : "father")]),
    ...state.lovers
      .filter((lover) => !livesAbroad(lover))
      .map((lover) => [lover, `your ${loverTitle(lover).toLowerCase()}, ${lover.first}`]),
    ...state.family
      .filter((relative) => !relative.dead && famOn(relative) && relAge(relative) >= 0 && !livesAbroad(relative))
      .map((relative) => [relative, `your ${relTitle(relative).toLowerCase()}, ${relative.first}`]),
    ...state.friends.filter((friend) => !livesAbroad(friend)).map((friend) => [friend, L("RELATIONSHIPS_AND_YOUR_FRIEND", { FIRST: friend.first })]),
  ];

  jCard({
    tag: FL_I18N.L("KID_EVENTS_FAMILY"),
    iconSrc: "emoji/1f570-fe0f.png",
    title: L("WAR_AND_SPEND_TIME"),
    lead: L("RELATIONSHIPS_AND_SPEND_TIME_WITH_EACH_OF"),
    rows: [[FL_I18N.L("GAME_HTML_RELATIONSHIPS"), everyone.length]],
    close: true,
    choices: [
      [
        L("RELATIONSHIPS_AND_SPEND_TIME_WITH_THEM"),
        () => {
          screen.classList.remove("open");
          if (!everyone.length) {
            return notice(L("RELATIONSHIPS_AND_NOBODY_AROUND"), L("RELATIONSHIPS_AND_YOU_DON_T_HAVE_ANYONE"), null, true);
          }
          if (state.spentAllAt === state.age) {
            return notice(L("RELATIONSHIPS_AND_ALREADY_DONE"), L("RELATIONSHIPS_AND_YOU_ALREADY_SPENT_TIME_WITH"), null, true);
          }
          state.spentAllAt = state.age;

          const came = [];
          const refused = [];
          everyone.forEach(([person, called]) => {
            person.seenAt = state.age;
            if (person.rel < 25 || (person.rel < 40 && chance(0.5))) {
              person.rel = clamp(person.rel - rint(0, 2));
              refused.push(called);
            } else {
              person.rel = clamp(person.rel + rint(3, 8));
              came.push(called);
            }
          });

          // family time helps a depressed player; "still down" means it didn't help this time
          const depression = came.length ? depressedFamilyTime() : null;
          fx(
            {
              Happiness:
                came.length && "still down" !== depression
                  ? depression
                    ? +rint(6, 12)
                    : Math.min(10, 2 + came.length)
                  : 0,
            },
            "",
          );

          const capitalized = (text) => text.charAt(0).toUpperCase() + text.slice(1);
          const inDiary = (list) => joinPeople(list).replace(/\byour\b/g, "my");
          if (came.length) say(L("RELATIONSHIPS_AND_I_SPENT_TIME_WITH", { IN_DIARY: inDiary(came) }));
          if (refused.length) say(L("RELATIONSHIPS_AND_REFUSED_TO_SPEND_TIME_WITH", { CAPITALIZED: capitalized(inDiary(refused)) }));
          notice(
            came.length ? L("RELATIONSHIPS_AND_TIME_WELL_SPENT") : L("RELATIONSHIPS_AND_NOBODY_SHOWED_UP"),
            (came.length ? L("RELATIONSHIPS_AND_YOU_SPENT_TIME_WITH", { JOIN_PEOPLE: joinPeople(came) }) : "") +
              (refused.length
                ? L("RELATIONSHIPS_AND_REFUSED_TO_SPEND_TIME_WITH_2", { VALUE: came.length ? "<br><br>" : "", CAPITALIZED: capitalized(joinPeople(refused)) })
                : ""),
            null,
            true,
          );
        },
      ],
    ],
  });
}

// =====================================================================================================
// 5. EVERY YEAR: FAMILY YOU DON'T SEE DRIFTS APART
// =====================================================================================================

// From age 5: parents and siblings (3+ years old) you haven't seen for 2+ years like you a bit less.
// The longer it's been, the bigger the drop (at most 6 a year).
document.getElementById("ageBtn").addEventListener("click", () => {
  if (state.dead || state.age < 5) return;
  const siblingKinds = ["sibling", "halfsibling", "stepsibling"];
  const closeFamily = [
    ...state.parents.filter((parent) => !parent.dead),
    ...state.family.filter((relative) => !relative.dead && siblingKinds.includes(relative.kind) && relAge(relative) >= 3),
  ];
  for (const person of closeFamily) {
    person.seenAt ??= state.age - 1;
    const yearsApart = state.age - person.seenAt;
    if (yearsApart >= 2) person.rel = clamp(person.rel - Math.min(6, rint(1, 3) + Math.floor(yearsApart / 3)));
  }
});

state.friends = [];

// =====================================================================================================
// 6. RELATIONSHIP HELPERS
// =====================================================================================================

/** A friend's age (friends store it as an offset from the player's age). */
const friendAge = (friend) => Math.max(0, state.age + friend.ageOffset);

/** The face to draw for a relationship value: sad under 25, angry under 40, happy otherwise. */
const moodOf = (rel) => (rel < 25 ? "sad" : rel < 40 ? "angry" : "happy");

/**
 * How much a nice action raises the relationship: a random amount from min to max, bigger when the
 * relationship is low and smaller when it is already high. Always at least 1.
 */
const relGain = (person, min, max) => Math.max(1, Math.round(rint(min, max) * (1 + (55 - clamp(person.rel)) / 90)));

/** "his" / "her" and "he" / "she" for a child. */
const chHis = (child) => ("m" === child.g ? "his" : "her");
const chHe = (child) => ("m" === child.g ? "he" : "she");

/** Swaps the friend face placeholders (<i class="ffc">) for real faces. */
function fillFriendFaces() {
  sList.querySelectorAll("i.ffc").forEach((placeholder) => {
    const friend = state.friends[+placeholder.dataset.ff];
    placeholder.replaceWith(npcFace(friend.look, friend.g, friendAge(friend), moodOf(friend.rel), "face"));
  });
}

/** Swaps the relative face placeholders (<i class="fmc">) for real faces. */
function fillFamilyFaces() {
  sList.querySelectorAll("i.fmc").forEach((placeholder) => {
    const relative = state.family[+placeholder.dataset.fm];
    placeholder.replaceWith(npcFace(relative.look, relative.g, relAge(relative), moodOf(relative.rel), "face"));
  });
}

/** Swaps the parent face placeholders (<i class="face">) for real faces. */
function fillParentFaces() {
  sList.querySelectorAll("i.face").forEach((placeholder) => {
    const parent = state.parents[+placeholder.dataset.face];
    placeholder.replaceWith(
      npcFace(parent.look, parent.gender, parent.ageAtBirth + state.age, moodOf(parent.rel), "face"),
    );
  });
}

/** The top of a person screen: their profile row, the Edit row and the "Activities" heading. */
const profileAndEditRows = (faceHtml, name, age, rel, herHim) =>
  `<div class="row sm" data-prof="1">${faceHtml}<div class="t"><b>${name} <em>(Age ${age})</em></b>${relBar(rel)}</div>${DOTS}</div>
       <div class="row sm" data-a="edit"><img src="rel/edit.png"><div class="t"><b>${FL_I18N.L("WAR_AND_EDIT")}</b><span>${FL_I18N.L("RELATIONSHIPS_AND_EDIT", { HER_HIM: herHim })}</span></div>${GOD_SEAL}</div>
       <div class="sec">${FL_I18N.L("GAME_HTML_ACTIVITIES")}</div>`;

// =====================================================================================================
// 7. RELATIVE SCREEN
// =====================================================================================================

/**
 * Opens a relative (state.family[index]). Children get their own screen.
 * Step-siblings also get Cut Ties, Ask Out (if you could date them) and Hook Up (both adults).
 */
function openRelative(index) {
  if (state.family[index] && "child" === state.family[index].kind) return openChild(index);
  const relative = state.family[index];
  const herHim = "m" === relative.g ? "him" : "her";
  const label = relLabel(relative); // "stepsister", "cousin", ...
  const age = relAge(relative);
  const isStepSibling = /stepsibling$/.test(relative.kind);
  const bothAdults = state.age >= 18 && age >= 18;
  const stepSiblingActions = isStepSibling
    ? [
        ["cut", "love/exes.png", L("RELATIONSHIPS_AND_CUT_TIES"), L("RELATIONSHIPS_AND_STOP_HAVING_ANYTHING_TO_DO", { HER_HIM: herHim })],
        ...(state.age >= 12 && canDate(age) ? [["askout", "occ/cw-askout.png", L("WAR_AND_ASK_OUT"), L("RELATIONSHIPS_AND_ASK_OUT", { HER_HIM: herHim })]] : []),
        ...(bothAdults ? [["hookup", "occ/cw-hookup.png", L("WAR_AND_HOOK_UP"), L("RELATIONSHIPS_AND_HOOK_UP_WITH", { HER_HIM: herHim })]] : []),
      ]
    : [];

  sTitle.textContent = relTitle(relative).toUpperCase();
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openRelationships;
  sList.innerHTML =
    profileAndEditRows(`<i class="fmc" data-fm="${index}"></i>`, relName(relative, relative.last), age, relative.rel, herHim) +
    relActRows(herHim, stepSiblingActions);
  fillFamilyFaces();
  sList.querySelector("[data-prof]").onclick = () => profileCard(relative, age, relName(relative, relative.last), relTitle(relative));

  const fullName = `${relative.first} ${relative.last}`;
  const sheHe = "f" === relative.g ? "she" : "he";
  const reopen = () => openRelative(index);
  bindRelActs(relative, { role: relTitle(relative), name: fullName, g: relative.g, age: age }, reopen, {
    edit: () => godEdit(relative, { role: relTitle(relative), age: age, g: relative.g }, reopen),
    hookup: () => hookUpWith(relative, fullName, label, age),
    askout: () => askOutStepSibling(relative, label, fullName, sheHe, age),
    cut: () =>
      iosConfirm(FL_I18N.L("JOBS_AND_CONFIRM"), L("RELATIONSHIPS_AND_ARE_YOU_SURE_YOU_WANT", { FIRST: relative.first }), () => {
        state.family.splice(state.family.indexOf(relative), 1);
        say(L("RELATIONSHIPS_AND_I_CUT_TIES_WITH_MY", { LABEL: label, FIRST: relative.first }));
        openRelationships();
      }),
  });
}

/** Ask a step-sibling out. If they say yes they stop being family and become your lover. */
function askOutStepSibling(relative, label, fullName, sheHe, age) {
  relative.sexuality ??= chance(0.85) ? FL_I18N.L("WAR_AND_STRAIGHT") : pickR([FL_I18N.L("WAR_AND_GAY"), FL_I18N.L("WAR_AND_BISEXUAL")]);
  const couldBeInterested =
    "Straight" === relative.sexuality ? relative.g !== PG() : "Gay" !== relative.sexuality || relative.g === PG();
  screen.classList.remove("open");

  if (couldBeInterested && relative.rel >= 40 && chance(romanceOdds(relative, { base: 0.45, rel: relative.rel }))) {
    const lover = makeLover({ g: relative.g, ages: [age, age] });
    Object.assign(lover, {
      first: relative.first,
      last: relative.last,
      look: relative.look,
      ageOffset: age - state.age,
      rel: Math.max(60, relative.rel),
      sexuality: relative.sexuality,
    });
    state.family.splice(state.family.indexOf(relative), 1);
    const brokeUpText = addLover(lover);
    state.stats.Happiness = clamp(state.stats.Happiness + rint(5, 10));
    renderStats();
    say(L("RELATIONSHIPS_AND_I_ASKED_OUT_MY_AND", { LABEL: label, FULL_NAME: fullName, SHE_HE: sheHe }));
    return notice(
      L("RELATIONSHIPS_AND_LOVE_IS_IN_THE_AIR"),
      L("RELATIONSHIPS_AND_YOU_ASKED_OUT_YOUR_AND", { LABEL: label, FULL_NAME: fullName, SHE_HE: sheHe, BROKE_UP_TEXT: brokeUpText }),
      null,
      true,
    );
  }

  relative.rel = clamp(relative.rel - rint(6, 14));
  renderStats();
  say(L("RELATIONSHIPS_AND_I_ASKED_OUT_MY_BUT", { LABEL: label, FULL_NAME: fullName, SHE_HE: sheHe }));
  notice(FL_I18N.L("WAR_AND_AWKWARD"), L("RELATIONSHIPS_AND_SAID_NO_FAMILY_DINNERS_ARE", { FULL_NAME: fullName }), null, true);
}

// =====================================================================================================
// 8. CHILD SCREEN
// =====================================================================================================

/**
 * Opens one of your children (state.family[index]).
 *  - Under 18: Abandon and Adopt Out.
 *  - Under 4: only Doctor (plus locked Recruit/Spy) and Switch Lives; from 4 the usual actions.
 *  - An abandoned child only accepts gifts, and you can try to reconnect.
 */
function openChild(index) {
  const child = state.family[index];
  const herHim = "m" === child.g ? "him" : "her";
  const SheHe = "m" === child.g ? "He" : FL_I18N.L("LIFE_EVENTS_SHE");
  const label = relLabel(child); // "son" / "daughter"
  const age = relAge(child);

  sTitle.textContent = label.toUpperCase();
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openRelationships;

  // a child-screen row; disabled rows are greyed out and do nothing
  const row = (id, icon, title, subtitle, enabled, rightSide = DOTS) =>
    `<div class="row sm${enabled ? "" : " dis"}"${enabled ? ` data-ca="${id}"` : ""}><img src="${icon}"><div class="t"><b>${title}</b><span>${subtitle}</span></div>${enabled ? rightSide : ""}</div>`;

  let activities;
  if (child.abandoned) {
    // every action is locked except Gift, plus Reconnect
    const scratch = document.createElement("div");
    scratch.innerHTML = relActRows(herHim);
    scratch.querySelectorAll("[data-a]").forEach((actionRow) => {
      if ("gift" === actionRow.dataset.a) return;
      actionRow.removeAttribute("data-a");
      actionRow.classList.add("dis");
      actionRow.querySelector(".dots")?.remove();
    });
    activities = scratch.innerHTML + row("reconnect", "night/reconnect.png", FL_I18N.L("FAMILY_EVENTS_RECONNECT"), L("RELATIONSHIPS_AND_TRY_TO_RECONNECT_WITH", { HER_HIM: herHim }), true);
  } else {
    activities =
      (age < 18
        ? row("abandon", "night/abandon.png", FL_I18N.L("RELATIONSHIPS_AND_ABANDON"), FL_I18N.L("RELATIONSHIPS_AND_ABANDON_2", { HER_HIM: herHim }), true) +
          row("adoptout", "night/adoptout.png", L("RELATIONSHIPS_AND_ADOPT_OUT"), L("RELATIONSHIPS_AND_PUT_UP_FOR_ADOPTION", { HER_HIM: herHim }), true)
        : "") +
      row("doctor", "night/doctor.png", FL_I18N.L("AVATAR_AND_DOCTOR"), L("RELATIONSHIPS_AND_TAKE_TO_THE_DOCTOR", { HER_HIM: herHim }), true) +
      (age >= 4
        ? relActRows(herHim)
        : row("recruit", "rel/recruit.png", FL_I18N.L("RELATIONSHIPS_AND_RECRUIT"), L("RELATIONSHIPS_AND_RECRUIT_FOR_YOUR_CULT", { HER_HIM: herHim }), false) +
          row("spy", "rel/spy.png", FL_I18N.L("RELATIONSHIPS_AND_SPY"), L("RELATIONSHIPS_AND_SPY_ON", { HER_HIM: herHim }), false));
  }

  sList.innerHTML =
    `<div class="row sm" data-prof="1"><i class="fmc" data-fm="${index}"></i><div class="t"><b>${child.first} ${child.last} <em>(Age ${age})</em></b>${relBar(child.rel)}</div>${DOTS}</div>` +
    row("edit", "rel/edit.png", FL_I18N.L("WAR_AND_EDIT"), FL_I18N.L("RELATIONSHIPS_AND_EDIT", { HER_HIM: herHim }), true, GOD_SEAL) +
    `<div class="sec">${FL_I18N.L("GAME_HTML_ACTIVITIES")}</div>` +
    activities +
    (age < 4 && !child.abandoned ? row("switch", "night/switch.png", L("RELATIONSHIPS_AND_SWITCH_LIVES"), L("RELATIONSHIPS_AND_PLAY_AS", { HER_HIM: herHim }), true) : "");
  fillFamilyFaces();
  sList.querySelector("[data-prof]").onclick = () => profileCard(child, age, `${child.first} ${child.last}`, relTitle(child));

  const closeAndNotify = (title, text) => {
    screen.classList.remove("open");
    renderStats();
    notice(title, text, null, true);
  };
  const reopen = () => openChild(index);
  const actions = {
    edit: () => godEdit(child, { role: label, age: age, g: child.g }, reopen),
    switch: () => confirmSwitch(child, age),
    abandon: () =>
      iosConfirm(FL_I18N.L("JOBS_AND_CONFIRM"), L("RELATIONSHIPS_AND_ARE_YOU_SURE_YOU_WANT_2", { LABEL: label, FIRST: child.first }), () => {
        child.abandoned = true;
        child.rel = 0;
        say(L("RELATIONSHIPS_AND_I_ABANDONED_MY", { LABEL: label, FIRST: child.first }));
        closeAndNotify(FL_I18N.L("RELATIONSHIPS_AND_ADIOS"), L("RELATIONSHIPS_AND_YOU_ABANDONED_YOUR", { LABEL: label, FIRST: child.first }));
      }),
    adoptout: () =>
      iosConfirm(FL_I18N.L("JOBS_AND_CONFIRM"), L("RELATIONSHIPS_AND_ARE_YOU_SURE_YOU_WANT_3", { LABEL: label, FIRST: child.first }), () => {
        child.adoptedOut = true;
        state.family.splice(state.family.indexOf(child), 1);
        say(L("RELATIONSHIPS_AND_I_PUT_MY_UP_FOR", { LABEL: label, FIRST: child.first }));
        closeAndNotify(FL_I18N.L("RELATIONSHIPS_AND_GOODBYE"), L("RELATIONSHIPS_AND_YOU_PUT_YOUR_UP_FOR", { LABEL: label, FIRST: child.first }));
      }),
    doctor: () => {
      const earInfection = chance(0.15);
      if (earInfection) state.stats.Happiness = clamp(state.stats.Happiness - 2);
      say(L("RELATIONSHIPS_AND_I_TOOK_MY_TO_THE", { LABEL: label, FIRST: child.first }));
      closeAndNotify(
        FL_I18N.L("RELATIONSHIPS_AND_CHECKUP"),
        earInfection
          ? L("RELATIONSHIPS_AND_THE_DOCTOR_FOUND_A_MILD", { FIRST: child.first })
          : L("RELATIONSHIPS_AND_THE_DOCTOR_SAYS_YOUR_IS", { LABEL: label, FIRST: child.first }),
      );
    },
    // older children are a bit more willing to forgive (30% to 60%)
    reconnect: () => {
      if (chance(0.3 + Math.min(0.3, age / 60))) {
        child.abandoned = false;
        child.rel = rint(15, 35);
        say(L("RELATIONSHIPS_AND_I_RECONNECTED_WITH_MY", { LABEL: label, FIRST: child.first }));
        return closeAndNotify(
          FL_I18N.L("RELATIONSHIPS_AND_REUNITED"),
          L("RELATIONSHIPS_AND_YOU_RECONNECTED_WITH_YOUR_S", { LABEL: label, FIRST: child.first, SHE_HE: SheHe }),
        );
      }
      say(L("RELATIONSHIPS_AND_I_TRIED_TO_RECONNECT_WITH", { LABEL: label, FIRST: child.first, CH_HE: chHe(child) }));
      closeAndNotify(FL_I18N.L("LIFE_EVENTS_REJECTED"), L("RELATIONSHIPS_AND_YOUR_WANTS_NOTHING_TO_DO", { LABEL: label, FIRST: child.first }));
    },
  };

  sList.querySelectorAll("[data-ca]").forEach((rowEl) => (rowEl.onclick = () => actions[rowEl.dataset.ca] && actions[rowEl.dataset.ca]()));
  bindRelActs(child, { role: relTitle(child), name: `${child.first} ${child.last}`, g: child.g, age: age }, reopen, actions);
}

// =====================================================================================================
// 9. FRIENDS
// =====================================================================================================

/**
 * Adds someone as a friend with relationship `rel`. `where` = "school" marks them as a school friend.
 * If they're already your friend, only the school mark is added.
 */
function addFriend(person, rel, where) {
  const existing = state.friends.find((friend) => friend.first === person.first && friend.last === person.last);
  if (existing) {
    if ("school" === where) existing.school = true;
    return;
  }
  state.friends.push({
    first: person.first,
    last: person.last,
    g: person.g,
    look: person.look,
    ageOffset: person.age - state.age,
    rel: rel,
    ...("school" === where ? { school: true } : {}),
  });
}

/** True if this friend is from school (marked as one, or one of your current classmates). */
const schoolPal = (friend) =>
  !!friend.school ||
  !!(state.school && (state.school.classmates || []).some((mate) => mate.first === friend.first && mate.last === friend.last));

/** Opens a friend (state.friends[index]): the usual actions plus End Friendship, Ask Out and Hook Up. */
function openFriend(index) {
  const friend = state.friends[index];
  const herHim = "m" === friend.g ? "him" : "her";
  const age = friendAge(friend);
  const fullName = `${friend.first} ${friend.last}`;
  const reopen = () => openFriend(index);

  sTitle.textContent = FL_I18N.L("RELATIONSHIPS_AND_FRIEND");
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openRelationships;
  const bothAdults = state.age >= 18 && age >= 18;
  sList.innerHTML =
    profileAndEditRows(`<i class="ffc" data-ff="${index}"></i>`, fullName, age, friend.rel, herHim) +
    relActRows(herHim, [
      ["end", "love/exes.png", L("RELATIONSHIPS_AND_END_FRIENDSHIP"), L("RELATIONSHIPS_AND_STOP_BEING_FRIENDS_WITH", { HER_HIM: herHim })],
      ...(state.age >= 12 && canDate(age) ? [["askout", "occ/cw-askout.png", L("WAR_AND_ASK_OUT"), L("RELATIONSHIPS_AND_ASK_OUT", { HER_HIM: herHim })]] : []),
      ...(bothAdults ? [["hookup", "occ/cw-hookup.png", L("WAR_AND_HOOK_UP"), L("RELATIONSHIPS_AND_HOOK_UP_WITH", { HER_HIM: herHim })]] : []),
    ]);
  fillFriendFaces();
  sList.querySelector("[data-prof]").onclick = () => profileCard(friend, friendAge(friend), fullName, FL_I18N.L("KID_EVENTS_FRIEND"));

  bindRelActs(friend, { role: FL_I18N.L("KID_EVENTS_FRIEND"), name: fullName, g: friend.g, age: friendAge(friend) }, reopen, {
    edit: () => godEdit(friend, { role: FL_I18N.L("KID_EVENTS_FRIEND"), age: friendAge(friend), g: friend.g }, reopen),
    hookup: () => hookUpWith(friend, fullName, "friend", friendAge(friend)),
    askout: () => askOutFriend(friend),
    end: () =>
      iosConfirm(FL_I18N.L("JOBS_AND_CONFIRM"), L("RELATIONSHIPS_AND_ARE_YOU_SURE_YOU_WANT_4", { FIRST: friend.first }), () => {
        state.friends.splice(state.friends.indexOf(friend), 1);
        say(L("RELATIONSHIPS_AND_I_ENDED_MY_FRIENDSHIP_WITH", { FIRST: friend.first }));
        openRelationships();
      }),
  });
  // the femboy content pack adds its own rows to some friends
  window.FL_FEMBOY && window.FL_FEMBOY.decorate(friend, index, reopen);
}


// =====================================================================================================
// 10. THE ACTION LIST SHARED BY EVERYONE
// =====================================================================================================

/**
 * The standard actions on a person screen, sorted A to Z, plus `extraActions`
 * ([id, icon, title, subtitle] each). Recruit and Spy are always locked.
 * `herHim` is "her" or "him" for the subtitles.
 */
function relActRows(herHim, extraActions = []) {
  // [id, icon, title, subtitle, enabled]
  const standard = [
    ["askmoney", "rel/askmoney.png", L("RELATIONSHIPS_AND_ASK_FOR_MONEY"), L("RELATIONSHIPS_AND_ASK_FOR_MONEY_2", { HER_HIM: herHim }), 1],
    ["compliment", "rel/compliment.png", FL_I18N.L("COWORKER_EVENTS_COMPLIMENT"), L("RELATIONSHIPS_AND_PAY_A_COMPLIMENT", { HER_HIM: herHim }), 1],
    ["talk", "rel/talk.png", FL_I18N.L("WAR_AND_CONVERSATION"), L("RELATIONSHIPS_AND_HAVE_A_CONVERSATION_WITH", { HER_HIM: herHim }), 1],
    ["deal", "rel/deal.png", FL_I18N.L("WAR_AND_DEAL"), L("RELATIONSHIPS_AND_SELL_SOMETHING_TO", { HER_HIM: herHim }), 1],
    ["gift", "rel/gift.png", FL_I18N.L("WAR_AND_GIFT"), L("RELATIONSHIPS_AND_GIVE_A_GIFT", { HER_HIM: herHim }), 1],
    ["givemoney", "rel/givemoney.png", L("RELATIONSHIPS_AND_GIVE_MONEY"), L("RELATIONSHIPS_AND_GIVE_SOME_MONEY", { HER_HIM: herHim }), 1],
    ["insult", "rel/insult.png", FL_I18N.L("WAR_AND_INSULT"), FL_I18N.L("RELATIONSHIPS_AND_INSULT", { HER_HIM: herHim }), 1],
    ["movie", "rel/movie.png", L("JOBS_MOVIE_THEATER"), L("RELATIONSHIPS_AND_GO_TO_THE_MOVIES_WITH", { HER_HIM: herHim }), 1],
    ["recruit", "rel/recruit.png", FL_I18N.L("RELATIONSHIPS_AND_RECRUIT"), L("RELATIONSHIPS_AND_RECRUIT_FOR_YOUR_CULT", { HER_HIM: herHim }), 0],
    ["time", "rel/time.png", L("WAR_AND_SPEND_TIME"), L("RELATIONSHIPS_AND_SPEND_TIME_WITH", { HER_HIM: herHim }), 1],
    ["spy", "rel/spy.png", FL_I18N.L("RELATIONSHIPS_AND_SPY"), L("RELATIONSHIPS_AND_SPY_ON", { HER_HIM: herHim }), 0],
    ["switch", "night/switch.png", L("RELATIONSHIPS_AND_SWITCH_LIVES"), L("RELATIONSHIPS_AND_PLAY_AS", { HER_HIM: herHim }), 1],
  ];
  return [...standard, ...extraActions.map((action) => [...action, 1])]
    .sort((a, b) => a[2].localeCompare(b[2]))
    .map(
      ([id, icon, title, subtitle, enabled]) =>
        `<div class="row sm ${enabled ? "" : "dis"}" ${enabled ? `data-a="${id}"` : ""}><img src="${icon}"><div class="t"><b>${title}</b><span>${subtitle}</span></div>${enabled ? DOTS : ""}</div>`,
    )
    .join("");
}

/**
 * Makes the action rows ([data-a]) on the current screen work.
 *  person          who the actions are done to
 *  info            { role, name, g, age } for the popups
 *  reopenScreen    reopens this person's screen
 *  customActions   { actionId: function } for actions this screen handles itself
 * Anything else is "switch" (play as them) or one of the standard actions in parentAction().
 */
function bindRelActs(person, info, reopenScreen, customActions = {}) {
  sList.querySelectorAll("[data-a]").forEach((rowEl) => {
    rowEl.onclick = () => {
      const action = rowEl.dataset.a;
      if (customActions[action]) return customActions[action]();
      if ("switch" === action) return confirmSwitch(person, info.age);
      parentAction(person, action, reopenScreen, info);
    };
  });
}

// =====================================================================================================
// 11. PARENT SCREEN
// =====================================================================================================

/** Opens a parent (state.parents[index]). Recruit and Spy are locked; Switch Lives only while alive. */
function openParent(index) {
  const parent = state.parents[index];
  const herHim = "f" === parent.gender ? "her" : "him";
  const age = parent.ageAtBirth + state.age;
  sTitle.textContent = parent.role.toUpperCase();
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openRelationships;

  // icon is rel/<icon>.png; a row without an action id does nothing
  const row = (icon, title, subtitle, enabled, actionId) =>
    `<div class="row sm ${enabled ? "" : "dis"}" ${actionId ? `data-a="${actionId}"` : ""}><img src="rel/${icon}.png"><div class="t"><b>${title}</b><span>${subtitle}</span></div>${enabled ? DOTS : ""}</div>`;
  const gmailRow =
    window.FL_SEND_GMAIL && packOn("game-features-v2") ? row("gmail", FL_I18N.L("RELATIONSHIPS_AND_GMAIL"), L("RELATIONSHIPS_AND_SEND_AN_EMAIL_TO", { HER_HIM: herHim }), true, "gmail") : "";

  sList.innerHTML =
    profileAndEditRows(`<i class="face" data-face="${index}"></i>`, relName(parent, SURNAME), age, parent.rel, herHim) +
    row("askmoney", L("RELATIONSHIPS_AND_ASK_FOR_MONEY"), L("RELATIONSHIPS_AND_ASK_FOR_MONEY_2", { HER_HIM: herHim }), true, "askmoney") +
    row("compliment", FL_I18N.L("COWORKER_EVENTS_COMPLIMENT"), L("RELATIONSHIPS_AND_PAY_A_COMPLIMENT", { HER_HIM: herHim }), true, "compliment") +
    row("talk", FL_I18N.L("WAR_AND_CONVERSATION"), L("RELATIONSHIPS_AND_HAVE_A_CONVERSATION_WITH", { HER_HIM: herHim }), true, "talk") +
    row("deal", FL_I18N.L("WAR_AND_DEAL"), L("RELATIONSHIPS_AND_SELL_SOMETHING_TO", { HER_HIM: herHim }), true, "deal") +
    row("gift", FL_I18N.L("WAR_AND_GIFT"), L("RELATIONSHIPS_AND_GIVE_A_GIFT", { HER_HIM: herHim }), true, "gift") +
    row("givemoney", L("RELATIONSHIPS_AND_GIVE_MONEY"), L("RELATIONSHIPS_AND_GIVE_SOME_MONEY", { HER_HIM: herHim }), true, "givemoney") +
    gmailRow +
    row("insult", FL_I18N.L("WAR_AND_INSULT"), FL_I18N.L("RELATIONSHIPS_AND_INSULT", { HER_HIM: herHim }), true, "insult") +
    row("movie", L("JOBS_MOVIE_THEATER"), L("RELATIONSHIPS_AND_GO_TO_THE_MOVIES_WITH", { HER_HIM: herHim }), true, "movie") +
    row("recruit", FL_I18N.L("RELATIONSHIPS_AND_RECRUIT"), L("RELATIONSHIPS_AND_RECRUIT_FOR_YOUR_CULT", { HER_HIM: herHim }), false) +
    row("time", L("WAR_AND_SPEND_TIME"), L("RELATIONSHIPS_AND_SPEND_TIME_WITH", { HER_HIM: herHim }), true, "time") +
    row("spy", FL_I18N.L("RELATIONSHIPS_AND_SPY"), L("RELATIONSHIPS_AND_SPY_ON", { HER_HIM: herHim }), false) +
    (parent.dead ? "" : switchRow(herHim));
  fillParentFaces();
  sList.querySelector("[data-prof]").onclick = () => profileCard(parent, age, relName(parent, SURNAME), parent.role);

  const reopen = () => openParent(index);
  sList.querySelectorAll("[data-a]").forEach((rowEl) => {
    rowEl.onclick = () => {
      const action = rowEl.dataset.a;
      if ("gmail" === action) return window.FL_SEND_GMAIL && window.FL_SEND_GMAIL(parent); // [Game Features v2 pack]
      if ("edit" === action) return godEdit(parent, { role: parent.role, age: parent.ageAtBirth + state.age, g: parent.gender }, reopen);
      if ("switch" === action) return confirmSwitch(parent, parent.ageAtBirth + state.age);
      parentAction(parent, action, reopen);
    };
  });
}

// =====================================================================================================
// 12. THE ACTIONS
// =====================================================================================================

/** Things you can try to sell to someone with "Deal". */
const DEAL_ITEMS = [
  L("RELATIONSHIPS_AND_A_HOMEMADE_FLAMETHROWER"),
  L("RELATIONSHIPS_AND_A_PORTABLE_SPEAKER"),
  L("RELATIONSHIPS_AND_A_STOLEN_LIBRARY_BOOK"),
  L("RELATIONSHIPS_AND_A_JAR_OF_NUTMEG"),
  L("RELATIONSHIPS_AND_A_REUSABLE_WATER_BOTTLE"),
  L("RELATIONSHIPS_AND_SOME_USED_GYM_SOCKS"),
  L("RELATIONSHIPS_AND_A_SIGNED_BASEBALL"),
  L("RELATIONSHIPS_AND_A_LAVA_LAMP"),
  L("RELATIONSHIPS_AND_A_BROKEN_TOASTER"),
  L("RELATIONSHIPS_AND_A_PET_ROCK"),
  L("RELATIONSHIPS_AND_A_VINTAGE_LUNCHBOX"),
  L("RELATIONSHIPS_AND_A_KNOCKOFF_ROLEX"),
  L("RELATIONSHIPS_AND_A_BAG_OF_MARBLES"),
  L("RELATIONSHIPS_AND_A_HAUNTED_DOLL"),
];

/** Gifts: [name, price]. Pricier gifts are appreciated more. */
const GIFT_ITEMS = [
  [L("RELATIONSHIPS_AND_CAN_OPENER"), 5],
  [L("RELATIONSHIPS_AND_POKER_SET"), 36],
  [L("RELATIONSHIPS_AND_BOX_OF_MISMATCHED_SOCKS"), 3],
  [L("RELATIONSHIPS_AND_VASE_OF_ORCHIDS"), 45],
  [L("RELATIONSHIPS_AND_BOUQUET_OF_TULIPS"), 36],
  [L("RELATIONSHIPS_AND_SCENTED_CANDLES"), 15],
  [L("RELATIONSHIPS_AND_COFFEE_MUG"), 8],
  [L("RELATIONSHIPS_AND_BOX_OF_CHOCOLATES"), 20],
  [L("RELATIONSHIPS_AND_BOTTLE_OF_WINE"), 30],
  [L("RELATIONSHIPS_AND_SILK_TIE"), 40],
  [L("RELATIONSHIPS_AND_LEATHER_WALLET"), 60],
  [L("RELATIONSHIPS_AND_GOLD_WATCH"), 450],
];

/** What's playing at the movie theater: [title, genre]. */
const MOVIES = [
  [L("RELATIONSHIPS_AND_MY_BUDDING_FLOWER"), FL_I18N.L("RELATIONSHIPS_AND_INDIE")],
  [L("RELATIONSHIPS_AND_EXPLOSION_STREET_4"), FL_I18N.L("RELATIONSHIPS_AND_ACTION")],
  [L("RELATIONSHIPS_AND_THE_LAST_LAUGH"), FL_I18N.L("RELATIONSHIPS_AND_COMEDY")],
  [L("RELATIONSHIPS_AND_WHISPERS_IN_THE_ATTIC"), FL_I18N.L("RELATIONSHIPS_AND_HORROR")],
  [L("RELATIONSHIPS_AND_LOVE_IN_LISBON"), FL_I18N.L("RELATIONSHIPS_AND_ROMANCE")],
  [L("RELATIONSHIPS_AND_GALAXY_RAIDERS"), "Sci-Fi"],
  [L("RELATIONSHIPS_AND_THE_QUIET_ORCHARD"), FL_I18N.L("RELATIONSHIPS_AND_DRAMA")],
  [L("RELATIONSHIPS_AND_POCKET_DRAGONS"), FL_I18N.L("RELATIONSHIPS_AND_ANIMATION")],
  [L("RELATIONSHIPS_AND_CASE_CLOSED"), FL_I18N.L("RELATIONSHIPS_AND_THRILLER")],
];

/** What a Conversation can be about. */
const TALK_TOPICS = [
  L("RELATIONSHIPS_AND_THE_SECRET_RIBBONS_ON_NABLOOLIFE"),
  L("RELATIONSHIPS_AND_THE_WEATHER"),
  "politics",
  L("RELATIONSHIPS_AND_YOUR_FUTURE"),
  L("RELATIONSHIPS_AND_THE_GOOD_OLD_DAYS"),
  "sports",
  L("RELATIONSHIPS_AND_THEIR_WORK"),
  L("RELATIONSHIPS_AND_A_TV_SHOW"),
  L("RELATIONSHIPS_AND_FAMILY_DRAMA"),
  L("RELATIONSHIPS_AND_THE_NEWS"),
];

/** "You called your father ___!" */
const INSULTS = ["a chump", "a loser", "a buffoon", "a dingbat", "a nincompoop", "a dork", "lazy", "ugly", "stupid"];

/** "You called your father ___." */
const COMPLIMENTS = ["money", "smart", "beautiful", "hilarious", L("RELATIONSHIPS_AND_A_GREAT_COOK"), "kind", "stylish", "wise"];

/** Spend Time activities: [to ask them, what you did]. */
const PARK_PLACES = [
  [L("RELATIONSHIPS_AND_GO_TO_THE_PARK"), L("RELATIONSHIPS_AND_WENT_TO_THE_PARK")],
  [L("RELATIONSHIPS_AND_GO_FOR_A_WALK"), L("RELATIONSHIPS_AND_WENT_FOR_A_WALK")],
  [L("RELATIONSHIPS_AND_GET_ICE_CREAM"), L("RELATIONSHIPS_AND_GOT_ICE_CREAM")],
  [L("RELATIONSHIPS_AND_GO_FISHING"), L("RELATIONSHIPS_AND_WENT_FISHING")],
  [L("RELATIONSHIPS_AND_GO_BOWLING"), L("RELATIONSHIPS_AND_WENT_BOWLING")],
  [L("RELATIONSHIPS_AND_PLAY_MINI_GOLF"), L("RELATIONSHIPS_AND_PLAYED_MINI_GOLF")],
  [L("RELATIONSHIPS_AND_GO_TO_THE_BEACH"), L("RELATIONSHIPS_AND_WENT_TO_THE_BEACH")],
];

/** The cash register sound. */
const chaChing = () => {
  new Audio("sounds/a16_sndChaChing.wav").play().catch(() => {});
};

/**
 * Asking for money: what a person with this much money (moneyPct, 0-100) usually gives.
 * Each row is [money percent up to, smallest gift, usual biggest gift, rare jackpot biggest gift].
 */
const ALLOWANCE_TABLE = [
  [10, 1, 10, 20],
  [25, 5, 30, 60],
  [40, 15, 75, 150],
  [60, 30, 200, 500],
  [75, 75, 500, 1e3],
  [90, 150, 1500, 4e3],
  [99, 500, 4e3, 1e4],
  [100, 1e3, 6e3, 2e4],
];

/**
 * Does one of the standard actions with anyone (the name is old: it's used for every kind of person).
 *  person          parent, relative, friend or lover
 *  action          "askmoney", "compliment", "talk", "time", "insult", "deal", "gift", "givemoney", "movie"
 *  reopenScreen    reopens their screen (not used by every action)
 *  info            { role, name, g, age, onInsult? }. Leave it out for a parent: it's built for you.
 * Used by other files.
 */
function parentAction(person, action, reopenScreen, info) {
  info = info || {
    role: person.role,
    name: `${person.first} ${SURNAME}`,
    g: person.gender,
    age: person.ageAtBirth + state.age,
  };

  // you can't hang out with someone in another country
  if (("time" === action || "movie" === action) && livesAbroad(person)) {
    const countryName = (COUNTRIES[person.livesIn] || [person.livesIn])[0];
    screen.classList.remove("open");
    return notice(
      L("RELATIONSHIPS_AND_TOO_FAR_AWAY"),
      L("RELATIONSHIPS_AND_YOUR_LIVES_IN_YOU_LL", { TO_LOWER_CASE: info.role.toLowerCase(), COUNTRY_NAME: countryName, VALUE: "movie" === action ? L("RELATIONSHIPS_AND_GO_TO_THE_MOVIES_WITH_2") : L("RELATIONSHIPS_AND_SPEND_TIME_WITH_2"), VALUE_2: "f" === info.g ? "her" : "him" }),
      null,
      true,
    );
  }
  // these count as seeing them this year (see "Every year")
  if (["time", "movie", "talk", "gift"].includes(action)) person.seenAt = state.age;

  const ctx = {
    person: person,
    info: info,
    role: info.role.toLowerCase(), // "father", "sister", "friend", ...
    her: "f" === info.g ? "her" : "him",
    she: "f" === info.g ? "she" : "he",
    Her: "f" === info.g ? FL_I18N.L("WAR_AND_HER") : FL_I18N.L("WAR_AND_HIS"),
    age: info.age,
    // their money and personality (generosity is profile.gen)
    profile: profileOf(person, info.age),
  };

  if ("askmoney" === action) return askForMoney(ctx);
  if ("compliment" === action) return complimentPerson(ctx);
  if ("talk" === action) return talkToPerson(ctx);
  if ("time" === action) return spendTimeWithPerson(ctx);
  if ("insult" === action) return insultPerson(ctx);
  if ("deal" === action) return sellSomethingTo(ctx);
  if ("gift" === action) return giveGiftTo(ctx);
  if ("givemoney" === action) return giveMoneyTo(ctx);
  if ("movie" === action) return goToMoviesWith(ctx);
}

// ---- helpers for the actions ------------------------------------------------------------------------

/** One colored bar under a notice ("His Appreciation", "Agreement", ...). */
const actionBar = (label, value) =>
  `<div class="ev-bars nb"><b>${label}</b><i><u style="width:${Math.max(value, 1)}%;background:${barCol(value)}"></u></i></div>`;

/** Several colored bars under a notice: [[label, value], ...]. */
const actionBars = (bars) =>
  `<div class="ev-bars nb">${bars.map(([label, value]) => `<b>${label}</b><i><u style="width:${Math.max(value, 1)}%;background:${barCol(value)}"></u></i>`).join("")}</div>`;

/** Closes the menu, updates the stats bar and shows a notice (same arguments as notice()). */
const actionNotice = (...noticeArgs) => {
  screen.classList.remove("open");
  renderStats();
  notice(...noticeArgs);
};

/** People who don't like you (relationship under 20) often refuse: up to 70% when it's 0. */
const refusesToHangOut = (person) => person.rel < 20 && chance(0.7 - person.rel / 30);

/** Opens an action popup with the person's face, name and role on top. Returns a function that closes it. */
function actionCard(ctx, bodyHtml) {
  ev.innerHTML =
    `<div class="jm-x" id="propX" style="left:-14px;top:-14px">${CARD_X}</div>\n        <div class="ev-tag" style="margin-top:12px"><canvas class="ev-av" width="250" height="250"></canvas><span class="who">${ctx.info.name}</span><span class="kind">${ctx.info.role}</span></div>` +
    bodyHtml;
  ev.querySelector(".ev-av").replaceWith(npcFace(ctx.person.look, ctx.info.g, ctx.age, moodOf(ctx.person.rel), "ev-av"));
  ev.style.overflow = "visible";
  const close = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  document.getElementById("propX").onclick = close;
  evWrap.classList.add("open");
  return close;
}

// ---- the actions ------------------------------------------------------------------------------------

/**
 * Ask for Money. How likely they say yes depends on how generous and rich they are and how much they
 * like you, and drops with every ask this year. From the 5th ask in a year they get annoyed.
 */
function askForMoney({ person, role, her, she, profile }) {
  iosConfirm(FL_I18N.L("JOBS_AND_CONFIRM"), L("RELATIONSHIPS_AND_ARE_YOU_SURE_YOU_WANT_5", { ROLE: role }), () => {
    // asks this year before this one (the counter resets every year)
    person.moneyAsks = person.moneyAsks && person.moneyAsks.age === state.age ? person.moneyAsks : { age: state.age, n: 0 };
    const earlierAsks = person.moneyAsks.n++;
    const wealth = moneyPct(profile.money);
    const generosity = profile.gen ?? 50;
    const She = capFirst(she);

    if (earlierAsks >= 4 && !chance(0.08)) {
      person.rel = clamp(person.rel - rint(5, 10));
      say(L("RELATIONSHIPS_AND_MY_TOLD_ME_TO_STOP", { ROLE: role, HER: her }));
      return actionNotice(
        L("RELATIONSHIPS_AND_STOP_BEGGING"),
        `${FL_I18N.L("RELATIONSHIPS_AND_YOUR_IS_GETTING_ANNOYED_BY", { ROLE: role, HER: her })}<br><br>${FL_I18N.L("RELATIONSHIPS_AND_TOLD_YOU_TO_STOP_TREATING", { SHE: She, HER: her })}`,
        null,
        true,
      );
    }

    const odds = Math.max(
      0.02,
      Math.min(0.9, (generosity / 100) * (0.45 + wealth / 400 + person.rel / 500) + 0.03 - 0.13 * earlierAsks),
    );
    if (profile.money <= 0 || !chance(odds)) {
      if (earlierAsks) person.rel = clamp(person.rel - rint(0, 3));
      // a random excuse, or none (the empty string)
      const excuse =
        pickR(
          [
            profile.money < 1e3 && FL_I18N.L("RELATIONSHIPS_AND_SAID_CAN_T_AFFORD_IT", { SHE: She, SHE_2: she }),
            state.age >= 18 && FL_I18N.L("RELATIONSHIPS_AND_TOLD_YOU_TO_GO_FIND", { SHE: She }),
            person.rel < 30 && FL_I18N.L("RELATIONSHIPS_AND_S_STILL_UPSET_WITH_YOU", { SHE: She }),
            earlierAsks > 0 && FL_I18N.L("RELATIONSHIPS_AND_SAID_ALREADY_GAVE_YOU_MONEY", { SHE: She, SHE_2: she }),
            "",
          ].filter((reason) => false !== reason),
        ) || "";
      say(L("RELATIONSHIPS_AND_I_ASKED_MY_FOR_MONEY", { ROLE: role, SHE: she }));
      return actionNotice(L("RELATIONSHIPS_AND_NO_MONEY"), L("RELATIONSHIPS_AND_YOU_ASKED_YOUR_FOR_SOME", { ROLE: role, SHE: she, EXCUSE: excuse }), null, true);
    }

    // how much: usually between smallest and biggest (generous people give more), 6% of the time a jackpot
    const [, smallest, biggest, jackpot] = ALLOWANCE_TABLE.find((row) => wealth <= row[0]);
    const baseAmount = chance(0.06)
      ? rint(biggest, jackpot)
      : Math.round(smallest + (biggest - smallest) * Math.random() ** (1.6 - generosity / 100));
    // adjusted for the era and country, and never more than a quarter of what they have
    const amount = isOldEra()
      ? Math.max(0.05, Math.min(eraCash(baseAmount / 100), cents(0.1 * profile.money)))
      : Math.max(1, Math.min(Math.round(baseAmount * (PRICE_LVL[state.country] || 1)), Math.max(1, Math.round(0.25 * profile.money))));

    profile.money -= amount;
    state.money += amount;
    chaChing();
    say(L("RELATIONSHIPS_AND_MY_GAVE_ME", { ROLE: role, USD: usd(amount) }));
    actionNotice(L("RELATIONSHIPS_AND_MONEY"), L("RELATIONSHIPS_AND_YOU_ASKED_YOUR_FOR_SOME_2", { ROLE: role, SHE: she, USD: usd(amount) }), null, true);
  });
}

/** Compliment: always works. */
function complimentPerson({ person, role, Her }) {
  const compliment = pickR(COMPLIMENTS);
  const appreciation = clamp(rint(25, 95));
  person.rel = clamp(person.rel + relGain(person, 3, 7));
  say(L("RELATIONSHIPS_AND_I_CALLED_MY", { ROLE: role, COMPLIMENT: compliment }));
  return actionNotice(L("RELATIONSHIPS_AND_BIG_FAN"), L("RELATIONSHIPS_AND_YOU_CALLED_YOUR", { ROLE: role, COMPLIMENT: compliment }), null, true, actionBar(FL_I18N.L("RELATIONSHIPS_AND_APPRECIATION", { HER: Her }), appreciation));
}

/** Conversation: they may refuse. If you mostly agree (over 35) the relationship goes up. */
function talkToPerson({ person, role, she }) {
  if (refusesToHangOut(person)) {
    say(L("RELATIONSHIPS_AND_I_TRIED_TO_TALK_TO", { ROLE: role, SHE: she }));
    return actionNotice(FL_I18N.L("RELATIONSHIPS_AND_DENIED"), L("RELATIONSHIPS_AND_YOUR_DIDN_T_WANT_TO", { ROLE: role }), null, true);
  }
  const agreement = clamp(rint(20, 100));
  person.rel = clamp(person.rel + (agreement > 35 ? relGain(person, 4, 9) : rint(-2, 1)));
  const topic = pickR(TALK_TOPICS);
  say(L("RELATIONSHIPS_AND_MY_AND_I_HAD_A", { ROLE: role, TOPIC: topic }));
  return actionNotice(L("RELATIONSHIPS_AND_LET_S_TALK"), L("RELATIONSHIPS_AND_YOU_AND_YOUR_HAD_A", { ROLE: role, TOPIC: topic }), null, true, actionBar(FL_I18N.L("RELATIONSHIPS_AND_AGREEMENT"), agreement));
}

/** Spend Time: they may refuse. Also helps a depressed player feel better. */
function spendTimeWithPerson({ person, role, she, Her }) {
  if (refusesToHangOut(person)) {
    const askedTo = pickR(PARK_PLACES)[0];
    say(L("RELATIONSHIPS_AND_I_ASKED_MY_TO_BUT", { ROLE: role, ASKED_TO: askedTo, SHE: she }));
    return actionNotice(FL_I18N.L("RELATIONSHIPS_AND_DENIED"), L("RELATIONSHIPS_AND_YOU_ASKED_YOUR_TO_BUT", { ROLE: role, ASKED_TO: askedTo, SHE: she }), null, true);
  }
  const [, whatWeDid] = pickR(PARK_PLACES);
  const myEnjoyment = rint(30, 100);
  const theirEnjoyment = rint(20, 100);
  person.rel = clamp(person.rel + relGain(person, 6, 14));
  // family time helps a depressed player; "still down" means it didn't help this time
  const depression = depressedFamilyTime();
  const stillDown = "still down" === depression;
  fx({ Happiness: stillDown ? 0 : depression ? +rint(6, 12) : +rint(1, 4) }, "");
  say(L("RELATIONSHIPS_AND_MY_AND_I", { ROLE: role, WHAT_WE_DID: whatWeDid, VALUE: stillDown ? FL_I18N.L("RELATIONSHIPS_AND_I_STILL_FELT_DOWN_AFTERWARDS") : depression ? FL_I18N.L("RELATIONSHIPS_AND_IT_REALLY_LIFTED_MY_SPIRITS") : "" }));
  return actionNotice(
    L("RELATIONSHIPS_AND_QUALITY_TIME"),
    L("RELATIONSHIPS_AND_YOU_AND_YOUR", { ROLE: role, WHAT_WE_DID: whatWeDid, VALUE: stillDown ? FL_I18N.L("RELATIONSHIPS_AND_IT_WAS_NICE_BUT_YOU") : depression ? FL_I18N.L("RELATIONSHIPS_AND_IT_REALLY_LIFTED_YOUR_SPIRITS") : "" }),
    null,
    true,
    actionBars([
      [L("RELATIONSHIPS_AND_YOUR_ENJOYMENT"), stillDown ? Math.min(myEnjoyment, 25) : myEnjoyment],
      [FL_I18N.L("RELATIONSHIPS_AND_ENJOYMENT", { HER: Her }), theirEnjoyment],
    ]),
  );
}

/** Insult: the relationship drops, and 5% of the time it turns into a fight they may report to the police. */
function insultPerson({ person, info, role, her }) {
  return iosConfirm(FL_I18N.L("JOBS_AND_CONFIRM"), L("RELATIONSHIPS_AND_ARE_YOU_SURE_YOU_WANT_6", { ROLE: role }), () => {
    const insult = pickR(INSULTS);
    person.rel = clamp(person.rel - rint(5, 12));
    say(L("RELATIONSHIPS_AND_I_CALLED_MY_2", { ROLE: role, INSULT: insult }));
    actionNotice(L("RELATIONSHIPS_AND_STAY_CLASSY"), L("RELATIONSHIPS_AND_YOU_CALLED_YOUR_2", { ROLE: role, INSULT: insult }), null, true);
    if (chance(0.05)) {
      const hit = any(KID_HITS); // "slapped", "punched", ...
      say(L("RELATIONSHIPS_AND_THINGS_GOT_HEATED_AND_I", { HIT: hit, ROLE: role }));
      return queuePopup(() =>
        notice(
          L("RELATIONSHIPS_AND_THINGS_GOT_HEATED"),
          L("RELATIONSHIPS_AND_AFTER_YOU_CALLED_YOUR_THINGS", { ROLE: role, INSULT: insult, HIT: hit, HER: her }),
          () => {
            if (!chance(0.6)) return info.onInsult && info.onInsult();
            say(L("RELATIONSHIPS_AND_MY_CALLED_THE_COPS_ON", { ROLE: role }));
            notice(L("RELATIONSHIPS_AND_WHAT_A_SNITCH"), L("RELATIONSHIPS_AND_YOUR_CALLED_THE_COPS_ON", { ROLE: role }), () => arrest("assault"), true);
          },
          true,
        ),
      );
    }
    // some screens react to an insult (for example a coworker)
    info.onInsult && info.onInsult();
  });
}

/** Deal: sell them some junk. People who don't like you usually say no. */
function sellSomethingTo(ctx) {
  const { person, role, her, she, profile } = ctx;
  const close = actionCard(
    ctx,
    `<h4><img src="rel/deal.png"><span>${FL_I18N.L("WAR_AND_DEAL")}</span></h4><div class="lead">${FL_I18N.L("RELATIONSHIPS_AND_SELL_YOUR_SOMETHING_TODAY", { ROLE: role })}</div>
        <label class="hr-lab">${FL_I18N.L("RELATIONSHIPS_AND_PICK_AN_ITEM")}</label><div class="hr-sel"><select id="dealSel">${DEAL_ITEMS.map((item, i) => `<option value="${i}">${item}</option>`).join("")}</select></div>
        <button class="jm-apply ev-btn" id="dealGo">${FL_I18N.L("RELATIONSHIPS_AND_MAKE_AN_OFFER", { HER: her })}</button>`,
  );
  document.getElementById("dealGo").onclick = () => {
    const item = DEAL_ITEMS[+document.getElementById("dealSel").value];
    iosConfirm(FL_I18N.L("JOBS_AND_CONFIRM"), L("RELATIONSHIPS_AND_ARE_YOU_SURE_YOU_WANT_7", { ROLE: role }), () => {
      close();
      if (person.rel < 25 && chance(0.6)) {
        say(L("RELATIONSHIPS_AND_I_TRIED_TO_SELL_TO", { TO_LOWER_CASE: item.toLowerCase(), ROLE: role, SHE: she }));
        return actionNotice(L("RELATIONSHIPS_AND_NO_SALE"), L("RELATIONSHIPS_AND_YOUR_WASN_T_INTERESTED_IN", { ROLE: role, TO_LOWER_CASE: item.toLowerCase() }), null, true);
      }
      const price = rint(5, 120);
      const dealing = clamp(Math.round(price / 1.4));
      state.money += price;
      profile.money = Math.max(0, profile.money - price);
      chaChing();
      say(L("RELATIONSHIPS_AND_I_SOLD_TO_MY_FOR", { TO_LOWER_CASE: item.toLowerCase(), ROLE: role, USD: usd(price) }));
      actionNotice(L("RELATIONSHIPS_AND_THE_FAMILY_DISCOUNT"), L("RELATIONSHIPS_AND_YOU_SOLD_TO_YOUR_FOR", { TO_LOWER_CASE: item.toLowerCase(), ROLE: role, USD: usd(price) }), null, true, actionBar(FL_I18N.L("SETUP_AND_DEALING"), dealing));
    });
  };
}

/** Gift: pick one and pay for it. Pricier gifts are appreciated more (with some luck). */
function giveGiftTo(ctx) {
  const { person, role, her, Her } = ctx;
  const close = actionCard(
    ctx,
    `<h4><img src="rel/gift.png"><span>${FL_I18N.L("WAR_AND_GIFT")}</span></h4><div class="lead">${FL_I18N.L("RELATIONSHIPS_AND_GIVE_YOUR_A_GIFT_TODAY", { ROLE: role })}</div>
        <label class="hr-lab">${FL_I18N.L("RELATIONSHIPS_AND_PICK_YOUR_GIFT")}</label><div class="hr-sel"><select id="giftSel">${GIFT_ITEMS.map(([name, price], i) => `<option value="${i}">${name} (${usd(price)})</option>`).join("")}</select></div>
        <button class="jm-apply ev-btn" id="giftGo">${FL_I18N.L("RELATIONSHIPS_AND_GIVE_IT_TO", { HER: her })}</button>`,
  );
  document.getElementById("giftGo").onclick = () => {
    const [gift, price] = GIFT_ITEMS[+document.getElementById("giftSel").value];
    close();
    if (state.money < price) return actionNotice(L("JOBS_AND_NOT_ENOUGH"), L("RELATIONSHIPS_AND_YOU_NEED_FOR_THAT_GIFT", { USD: usd(price) }), null, true);
    state.money -= price;
    const appreciation = clamp(Math.round(10 + 4 * Math.sqrt(price) + rint(-10, 20)));
    person.rel = clamp(person.rel + Math.max(2, Math.round(appreciation / 6)));
    say(L("RELATIONSHIPS_AND_I_GAVE_MY_A", { ROLE: role, TO_LOWER_CASE: gift.toLowerCase() }));
    actionNotice(L("RELATIONSHIPS_AND_SHOULD_I_GIFT_WRAP_IT"), L("RELATIONSHIPS_AND_YOU_GAVE_YOUR_A", { ROLE: role, TO_LOWER_CASE: gift.toLowerCase() }), null, true, actionBar(FL_I18N.L("RELATIONSHIPS_AND_APPRECIATION", { HER: Her }), appreciation));
  };
}

/** Give Money: a slider up to $10,000 (or everything with the "unlimited give" mod). */
function giveMoneyTo(ctx) {
  const { person, role, her, Her, profile } = ctx;
  const maxAmount = Math.max(1, mods.unlimitedGive ? state.money : Math.min(state.money, 1e4));
  if (state.money < 1) return actionNotice(L("JOBS_AND_NOT_ENOUGH"), L("RELATIONSHIPS_AND_YOU_DON_T_HAVE_ANY"), null, true);
  const close = actionCard(
    ctx,
    `<h4><img src="rel/givemoney.png"><span>${FL_I18N.L("RELATIONSHIPS_AND_GIVE_MONEY")}</span></h4><div class="lead">${FL_I18N.L("RELATIONSHIPS_AND_GIVE_YOUR_SOME_MONEY_TODAY", { ROLE: role })}</div>
        <table><tbody><tr><td style="text-align:center;padding-left:0"><b>${FL_I18N.L("RELATIONSHIPS_AND_BANK_BALANCE")}</b> ${usd(state.money)}</td></tr></tbody></table>
        <div class="gm-row"><span class="hr-lab" style="margin:0">${FL_I18N.L("RELATIONSHIPS_AND_AMOUNT")}</span><b id="gmAmt">${usd(maxAmount)}</b></div>
        <input type="range" class="gm-range" id="gmRange" min="1" max="${maxAmount}" value="${maxAmount}">
        <button class="jm-apply ev-btn" id="gmGo">${FL_I18N.L("RELATIONSHIPS_AND_GIVE_IT_TO", { HER: her })}</button>`,
  );
  const slider = document.getElementById("gmRange");
  slider.oninput = () => (document.getElementById("gmAmt").textContent = usd(+slider.value));
  document.getElementById("gmGo").onclick = () => {
    const amount = +slider.value;
    close();
    state.money -= amount;
    profile.money += amount;
    const appreciation = clamp(Math.round(15 + 0.8 * Math.sqrt(amount)));
    person.rel = clamp(person.rel + Math.max(2, Math.round(appreciation / 6)));
    say(L("RELATIONSHIPS_AND_I_GAVE_MY", { ROLE: role, USD: usd(amount) }));
    actionNotice(FL_I18N.L("RELATIONSHIPS_AND_GENEROUS"), L("RELATIONSHIPS_AND_YOU_GAVE_YOUR", { ROLE: role, USD: usd(amount) }), null, true, actionBar(FL_I18N.L("RELATIONSHIPS_AND_APPRECIATION", { HER: Her }), appreciation));
  };
}

/** Movie Theater: a random movie. They may refuse; if they enjoy it (over 40) the relationship goes up more. */
function goToMoviesWith(ctx) {
  const { person, role, her, she, Her } = ctx;
  const [movie, genre] = pickR(MOVIES);
  const close = actionCard(
    ctx,
    `<h4><img src="rel/movie.png"><span>${FL_I18N.L("JOBS_MOVIE_THEATER")}</span></h4><div class="lead">${FL_I18N.L("RELATIONSHIPS_AND_TAKE_YOUR_TO_THE_THEATER", { ROLE: role })}</div>
        <table><tbody><tr><td style="text-align:center;padding-left:0"><b>${FL_I18N.L("RELATIONSHIPS_AND_MOVIE")}</b> ${movie}</td></tr><tr><td style="text-align:center;padding-left:0"><b>${FL_I18N.L("RELATIONSHIPS_AND_GENRE")}</b> ${genre}</td></tr></tbody></table>
        <button class="jm-apply ev-btn" id="mvGo">${FL_I18N.L("RELATIONSHIPS_AND_TAKE_TO_THE_THEATER", { HER: her })}</button>`,
  );
  document.getElementById("mvGo").onclick = () => {
    close();
    screen.classList.remove("open");
    if (refusesToHangOut(person)) {
      say(L("RELATIONSHIPS_AND_I_ASKED_MY_TO_SEE", { ROLE: role, SHE: she }));
      return actionNotice(FL_I18N.L("RELATIONSHIPS_AND_DENIED"), L("RELATIONSHIPS_AND_YOU_ASKED_YOUR_TO_SEE", { ROLE: role, SHE: she }), null, true);
    }
    const myEnjoyment = rint(10, 100);
    const theirEnjoyment = rint(5, 100);
    person.rel = clamp(person.rel + (theirEnjoyment > 40 ? relGain(person, 5, 12) : rint(1, 4)));
    fx({ Happiness: +rint(2, 6) }, "");
    say(L("RELATIONSHIPS_AND_I_TOOK_MY_TO_THE_2", { ROLE: role, MOVIE: movie }));
    actionNotice(
      FL_I18N.L("RELATIONSHIPS_AND_BRAVO"),
      L("RELATIONSHIPS_AND_YOU_TOOK_YOUR_TO_THE", { ROLE: role, MOVIE: movie }),
      null,
      true,
      actionBars([
        [L("RELATIONSHIPS_AND_YOUR_ENJOYMENT"), myEnjoyment],
        [FL_I18N.L("RELATIONSHIPS_AND_ENJOYMENT", { HER: Her }), theirEnjoyment],
      ]),
    );
    achSeen.has("Moviegoer") || showAchievement(FL_I18N.L("RELATIONSHIPS_AND_MOVIEGOER"), L("RELATIONSHIPS_AND_GO_TO_A_MOVIE"));
  };
}

// =====================================================================================================
// 13. WORD LISTS AND TUNING NUMBERS
// =====================================================================================================

const LOVE_PLACES = [
  L("RELATIONSHIPS_AND_AT_THE_GYM"),
  L("RELATIONSHIPS_AND_AT_A_COFFEE_SHOP"),
  L("RELATIONSHIPS_AND_AT_THE_GROCERY_STORE"),
  L("RELATIONSHIPS_AND_AT_A_PARTY"),
  L("RELATIONSHIPS_AND_AT_THE_PARK"),
  L("RELATIONSHIPS_AND_ON_THE_BUS"),
  L("RELATIONSHIPS_AND_AT_THE_LIBRARY"),
  L("RELATIONSHIPS_AND_AT_A_CONCERT"),
  L("RELATIONSHIPS_AND_AT_THE_BEACH"),
  L("RELATIONSHIPS_AND_AT_A_BAR"),
  L("RELATIONSHIPS_AND_AT_THE_MALL"),
  L("RELATIONSHIPS_AND_AT_WORK"),
  L("RELATIONSHIPS_AND_AT_A_WEDDING"),
  L("RELATIONSHIPS_AND_IN_LINE_AT_THE_BANK"),
];

/** Jobs a random celebrity lover can have (used by makeLover with { celeb: true }). */
const CELEB_JOBS = [
  L("RELATIONSHIPS_AND_MOVIE_STAR"),
  L("RELATIONSHIPS_AND_POP_STAR"),
  FL_I18N.L("RELATIONSHIPS_AND_RAPPER"),
  L("JOBS_AND_PRO_ATHLETE"),
  FL_I18N.L("RELATIONSHIPS_AND_SUPERMODEL"),
  L("RELATIONSHIPS_AND_TV_HOST"),
  FL_I18N.L("RELATIONSHIPS_AND_INFLUENCER"),
  L("RELATIONSHIPS_AND_ROCK_STAR"),
  FL_I18N.L("RELATIONSHIPS_AND_COMEDIAN"),
  L("RELATIONSHIPS_AND_REALITY_TV_STAR"),
];

/** Countries the player can pick for a mail-order bride. */
const BRIDE_LANDS = [
  FL_I18N.L("MY_JOB_RUSSIA"),
  FL_I18N.L("MY_JOB_UKRAINE"),
  L("RELATIONSHIPS_AND_THE_PHILIPPINES"),
  FL_I18N.L("RELATIONSHIPS_AND_THAILAND"),
  FL_I18N.L("MY_JOB_COLOMBIA"),
  FL_I18N.L("RELATIONSHIPS_AND_BRAZIL"),
  FL_I18N.L("MY_JOB_VIETNAM"),
  FL_I18N.L("RELATIONSHIPS_AND_MOLDOVA"),
  FL_I18N.L("RELATIONSHIPS_AND_PERU"),
  FL_I18N.L("RELATIONSHIPS_AND_BELARUS"),
];

/**
 * How much the player's Looks change their dating chances.
 * Each row is [stat up to this value, bonus]. Example: Looks 70 falls in the "75" row, so +0.08.
 */
const LOOKS_MOD = [
  [10, -0.3],
  [25, -0.2],
  [40, -0.08],
  [60, 0],
  [75, 0.08],
  [89, 0.15],
  [99, 0.22],
  [100, 0.25],
];

/** Same idea as LOOKS_MOD, for the player's Smarts. */
const SMARTS_MOD = [
  [15, -0.15],
  [30, -0.06],
  [50, 0],
  [70, 0.04],
  [90, 0.1],
  [100, 0.15],
];

/** Age choices on the dating app cards: [label, youngest, oldest]. */
const AGE_BANDS = [
  ["18-19", 18, 19],
  ["20-29", 20, 29],
  ["30-39", 30, 39],
  ["40-49", 40, 49],
  ["50-59", 50, 59],
  ["60-69", 60, 69],
  ["70-79", 70, 79],
  ["80+", 80, 95],
];

/** Net worth filter on the dating app: [label, minimum money]. */
const WORTH = [
  [L("RELATIONSHIPS_AND_IT_DOESN_T_MATTER"), 0],
  ["$12k+", 12e3],
  ["$25k+", 25e3],
  ["$63k+", 63e3],
  ["$127k+", 127e3],
  ["$319k+", 319e3],
  ["$639k+", 639e3],
  ["$1.3M+", 13e5],
];

/** Gender choices on the gay dating app: [label shown, body gender used for the face]. null = random. */
const APP_GENDERS = [
  [FL_I18N.L("WAR_AND_MALE"), "m"],
  [FL_I18N.L("WAR_AND_FEMALE"), "f"],
  [FL_I18N.L("RELATIONSHIPS_AND_GENDERQUEER"), null],
  ["Non-Binary", null],
  [L("RELATIONSHIPS_AND_TRANSGENDER_FEMALE"), "f"],
  [L("RELATIONSHIPS_AND_TRANSGENDER_MALE"), "m"],
];

/** What the celebrity dating app costs. */
const CELEB_FEE = 1e5;

/**
 * Celebrity types on the celebrity dating app. Each row is:
 * [type, [job title if male, job title if female], label for the detail, possible details, [min worth, max worth]]
 * Royals get their country as the detail instead of a random pick.
 */
const CELEB_TYPES = [
  [
    FL_I18N.L("RELATIONSHIPS_AND_ATHLETE"),
    [L("JOBS_AND_PRO_ATHLETE"), L("JOBS_AND_PRO_ATHLETE")],
    FL_I18N.L("RELATIONSHIPS_AND_SPORT"),
    [FL_I18N.L("RELATIONSHIPS_AND_BASKETBALL"), FL_I18N.L("RELATIONSHIPS_AND_FOOTBALL"), FL_I18N.L("RELATIONSHIPS_AND_SOCCER"), FL_I18N.L("RELATIONSHIPS_AND_BASEBALL"), FL_I18N.L("RELATIONSHIPS_AND_HOCKEY"), FL_I18N.L("RELATIONSHIPS_AND_TENNIS"), FL_I18N.L("RELATIONSHIPS_AND_GOLF"), FL_I18N.L("RELATIONSHIPS_AND_BOXING"), "MMA"],
    [2e6, 5e8],
  ],
  [
    FL_I18N.L("JOBS_ACTOR"),
    [L("RELATIONSHIPS_AND_FAMOUS_ACTOR"), L("RELATIONSHIPS_AND_FAMOUS_ACTRESS")],
    FL_I18N.L("RELATIONSHIPS_AND_GENRE_2"),
    [FL_I18N.L("RELATIONSHIPS_AND_ACTION"), FL_I18N.L("RELATIONSHIPS_AND_COMEDY"), FL_I18N.L("RELATIONSHIPS_AND_DRAMA"), FL_I18N.L("RELATIONSHIPS_AND_HORROR"), FL_I18N.L("RELATIONSHIPS_AND_MUSICAL"), FL_I18N.L("RELATIONSHIPS_AND_ROMANCE"), "Sci-Fi", FL_I18N.L("RELATIONSHIPS_AND_THRILLER"), FL_I18N.L("RELATIONSHIPS_AND_WESTERN"), FL_I18N.L("RELATIONSHIPS_AND_FANTASY")],
    [1e6, 2e9],
  ],
  [
    FL_I18N.L("JOBS_MUSICIAN"),
    [L("RELATIONSHIPS_AND_FAMOUS_MUSICIAN"), L("RELATIONSHIPS_AND_FAMOUS_MUSICIAN")],
    FL_I18N.L("RELATIONSHIPS_AND_GENRE_2"),
    [FL_I18N.L("RELATIONSHIPS_AND_POP"), FL_I18N.L("RELATIONSHIPS_AND_ROCK"), L("RELATIONSHIPS_AND_HIP_HOP"), FL_I18N.L("RELATIONSHIPS_AND_COUNTRY"), "R&B", FL_I18N.L("RELATIONSHIPS_AND_JAZZ"), "EDM", FL_I18N.L("RELATIONSHIPS_AND_CLASSICAL"), FL_I18N.L("RELATIONSHIPS_AND_LATIN"), "K-Pop"],
    [1e6, 4e9],
  ],
  [FL_I18N.L("JOBS_MODEL"), [FL_I18N.L("RELATIONSHIPS_AND_SUPERMODEL"), FL_I18N.L("RELATIONSHIPS_AND_SUPERMODEL")], FL_I18N.L("RELATIONSHIPS_AND_SPECIALTY"), [FL_I18N.L("RELATIONSHIPS_AND_RUNWAY"), FL_I18N.L("SPEND_EVENTS_FASHION"), FL_I18N.L("RELATIONSHIPS_AND_SWIMSUIT"), FL_I18N.L("RELATIONSHIPS_AND_FITNESS"), FL_I18N.L("RELATIONSHIPS_AND_COMMERCIAL")], [1e5, 1e8]],
  [
    FL_I18N.L("RELATIONSHIPS_AND_INFLUENCER"),
    [L("RELATIONSHIPS_AND_FAMOUS_INFLUENCER"), L("RELATIONSHIPS_AND_FAMOUS_INFLUENCER")],
    FL_I18N.L("RELATIONSHIPS_AND_NICHE"),
    [FL_I18N.L("SPEND_EVENTS_BEAUTY"), FL_I18N.L("KID_EVENTS_GAMING"), FL_I18N.L("RELATIONSHIPS_AND_LIFESTYLE"), FL_I18N.L("RELATIONSHIPS_AND_FITNESS"), FL_I18N.L("RELATIONSHIPS_AND_COMEDY"), FL_I18N.L("SPEND_EVENTS_TRAVEL"), FL_I18N.L("SPEND_EVENTS_FOOD")],
    [1e5, 25e7],
  ],
  ["CEO", ["CEO", "CEO"], FL_I18N.L("RELATIONSHIPS_AND_INDUSTRY"), [FL_I18N.L("KID_EVENTS_TECH"), FL_I18N.L("JOBS_RETAIL"), FL_I18N.L("RELATIONSHIPS_AND_ENERGY"), FL_I18N.L("RELATIONSHIPS_AND_FINANCE"), FL_I18N.L("SPEND_EVENTS_FASHION"), FL_I18N.L("RELATIONSHIPS_AND_MEDIA"), FL_I18N.L("RELATIONSHIPS_AND_AUTOMOTIVE")], [1e6, 3e9]],
  [FL_I18N.L("AVATAR_AND_ROYAL"), [FL_I18N.L("SETUP_AND_PRINCE"), FL_I18N.L("SETUP_AND_PRINCESS")], FL_I18N.L("JOBS_AND_TITLE"), null, [5e6, 5e9]],
];

/** Love menu options that are switched off. Tapping one shows "... is not available right now." */
const LOVE_OFF = new Set(["bride"]);

/** Where you can propose: [name, bonus to the chance of a yes, words used in the story]. */
const PROPOSAL_SETTINGS = [
  [L("RELATIONSHIPS_AND_ROSE_GARDEN"), 0.1, L("RELATIONSHIPS_AND_IN_A_ROSE_GARDEN")],
  [L("RELATIONSHIPS_AND_FANCY_RESORT"), 0.1, L("RELATIONSHIPS_AND_AT_A_FANCY_RESORT")],
  [L("RELATIONSHIPS_AND_BEACH_AT_SUNSET"), 0.1, L("RELATIONSHIPS_AND_ON_THE_BEACH_AT_SUNSET")],
  [L("RELATIONSHIPS_AND_EIFFEL_TOWER"), 0.12, L("RELATIONSHIPS_AND_AT_THE_EIFFEL_TOWER")],
  [L("RELATIONSHIPS_AND_SKI_LODGE"), 0.06, L("RELATIONSHIPS_AND_AT_A_SKI_LODGE")],
  [FL_I18N.L("RELATIONSHIPS_AND_VINEYARD"), 0.08, L("RELATIONSHIPS_AND_AT_A_VINEYARD")],
  [L("RELATIONSHIPS_AND_HOT_AIR_BALLOON"), 0.1, L("RELATIONSHIPS_AND_IN_A_HOT_AIR_BALLOON")],
  [L("RELATIONSHIPS_AND_HAUNTED_MANSION"), 0, L("RELATIONSHIPS_AND_IN_A_HAUNTED_MANSION")],
  [L("RELATIONSHIPS_AND_ROLLER_COASTER"), 0, L("RELATIONSHIPS_AND_ON_A_ROLLER_COASTER")],
  [L("RELATIONSHIPS_AND_CRICKET_MATCH"), -0.02, L("RELATIONSHIPS_AND_AT_A_CRICKET_MATCH")],
  [L("RELATIONSHIPS_AND_CATTLE_FARM"), -0.04, L("RELATIONSHIPS_AND_ON_A_CATTLE_FARM")],
  [L("RELATIONSHIPS_AND_HOT_TUB"), -0.06, L("RELATIONSHIPS_AND_IN_A_HOT_TUB")],
  [FL_I18N.L("RELATIONSHIPS_AND_SUPERMARKET"), -0.1, L("RELATIONSHIPS_AND_AT_THE_SUPERMARKET")],
  [L("RELATIONSHIPS_AND_SWINGERS_CLUB"), -0.15, L("RELATIONSHIPS_AND_AT_A_SWINGERS_CLUB")],
  [L("RELATIONSHIPS_AND_MARIJUANA_FARM"), -0.12, L("RELATIONSHIPS_AND_ON_A_MARIJUANA_FARM")],
  [L("RELATIONSHIPS_AND_FAST_FOOD_RESTAURANT"), -0.1, L("RELATIONSHIPS_AND_AT_A_FAST_FOOD_RESTAURANT")],
  [FL_I18N.L("RELATIONSHIPS_AND_FUNERAL"), -0.25, L("RELATIONSHIPS_AND_AT_A_FUNERAL")],
  [L("RELATIONSHIPS_AND_GAS_STATION"), -0.12, L("RELATIONSHIPS_AND_AT_A_GAS_STATION")],
  [L("RELATIONSHIPS_AND_DENTIST_S_OFFICE"), -0.1, L("RELATIONSHIPS_AND_AT_THE_DENTIST_S_OFFICE")],
  [L("JOBS_BOWLING_ALLEY"), -0.04, L("RELATIONSHIPS_AND_AT_A_BOWLING_ALLEY")],
];

/** Wedding venues: [name, base price before local prices and a ±20% wobble]. */
const WEDDING_VENUES = [
  [FL_I18N.L("RELATIONSHIPS_AND_BARN"), 2500],
  [FL_I18N.L("RELATIONSHIPS_AND_WINERY"), 9e3],
  [L("RELATIONSHIPS_AND_COUNTRY_CLUB"), 16e3],
  [FL_I18N.L("RELATIONSHIPS_AND_VINEYARD"), 11e3],
  [FL_I18N.L("JOBS_CHURCH"), 5e3],
  [FL_I18N.L("RELATIONSHIPS_AND_BEACH"), 7e3],
  [FL_I18N.L("RELATIONSHIPS_AND_COURTHOUSE"), 200],
  [FL_I18N.L("RELATIONSHIPS_AND_CASTLE"), 55e3],
  [FL_I18N.L("KID_EVENTS_BACKYARD"), 1200],
  [L("RELATIONSHIPS_AND_CRUISE_SHIP"), 3e4],
  [L("RELATIONSHIPS_AND_HOTEL_BALLROOM"), 2e4],
  [FL_I18N.L("RELATIONSHIPS_AND_MOUNTAINTOP"), 8e3],
];

/** Honeymoon spots: [name, base price]. Only the part before the comma is used in sentences. */
const HONEYMOON_SPOTS = [
  [L("RELATIONSHIPS_AND_MECCA_SAUDI_ARABIA"), 1300],
  [L("RELATIONSHIPS_AND_PYRAMIDS_OF_EGYPT"), 2200],
  [L("RELATIONSHIPS_AND_BEIRUT_LEBANON"), 1800],
  [L("RELATIONSHIPS_AND_MIDDELFART_DENMARK"), 2400],
  [FL_I18N.L("RELATIONSHIPS_AND_BERMUDA"), 4500],
  [L("RELATIONSHIPS_AND_BURNING_MAN_FESTIVAL_NEVADA"), 2e3],
  [L("RELATIONSHIPS_AND_TAJ_MAHAL_INDIA"), 2600],
  [L("RELATIONSHIPS_AND_SAHARA_DESERT"), 1700],
  [L("RELATIONSHIPS_AND_COPENHAGEN_DENMARK"), 3200],
  [L("RELATIONSHIPS_AND_GOBI_DESERT_CHINA"), 2100],
  [L("RELATIONSHIPS_AND_PARIS_FRANCE"), 5200],
  [L("RELATIONSHIPS_AND_BALI_INDONESIA"), 4e3],
  [FL_I18N.L("RELATIONSHIPS_AND_MALDIVES"), 9e3],
  [FL_I18N.L("RELATIONSHIPS_AND_HAWAII"), 5500],
  [L("RELATIONSHIPS_AND_TOKYO_JAPAN"), 6e3],
  [L("RELATIONSHIPS_AND_LAS_VEGAS_NEVADA"), 2500],
  [L("RELATIONSHIPS_AND_ROME_ITALY"), 4800],
  [L("RELATIONSHIPS_AND_CANCU_N_MEXICO"), 3e3],
];

const ICON_RING = "emoji/1f48d.png";
const ICON_WEDDING = "love/wedding.png";
const ICON_PRENUP = "emoji/1f4dc.png";
const ICON_BROKEN_HEART = "emoji/1f494.png";
const ICON_PILL = "emoji/1f48a.png";
const ICON_HEART = "emoji/2764-fe0f.png";
const ICON_ANGRY = "emoji/1f621.png";
const ICON_PREGNANT = "love2/pregnant.png";

/** Things your partner can complain about when they break up with you. */
const BREAKUP_EXCUSES = (lover) => [
  L("RELATIONSHIPS_AND_YOU_TWO_HAVE_GROWN_APART"),
  L("RELATIONSHIPS_AND_IT_S_TIME_TO_SEE"),
  L("RELATIONSHIPS_AND_THE_SPARK_JUST_ISN_T"),
  FL_I18N.L("RELATIONSHIPS_AND_YOUR_HABITS_DRIVE") + herOf(lover) + " crazy",
  L("RELATIONSHIPS_AND_YOU_USE_WAY_TOO_MANY"),
  L("RELATIONSHIPS_AND_YOU_CHEW_TOO_LOUDLY"),
  FL_I18N.L("RELATIONSHIPS_AND_YOU_NEVER_LAUGH_AT") + ("f" === lover.g ? "her" : "his") + " jokes",
  L("RELATIONSHIPS_AND_YOU_SNORE_LIKE_A_CHAINSAW"),
  L("RELATIONSHIPS_AND_YOU_TALK_ABOUT_YOURSELF_TOO"),
  L("RELATIONSHIPS_AND_YOU_RE_TOO_CLINGY"),
  L("RELATIONSHIPS_AND_YOUR_TASTE_IN_MUSIC_IS"),
  L("RELATIONSHIPS_AND_YOU_TAKE_TOO_MANY_SELFIES"),
];

/** Where a date night can happen. */
const DATE_NIGHT_PLACES = [
  L("RELATIONSHIPS_AND_A_FANCY_RESTAURANT"),
  L("RELATIONSHIPS_AND_THE_MOVIES"),
  L("RELATIONSHIPS_AND_A_PICNIC_IN_THE_PARK"),
  L("RELATIONSHIPS_AND_A_KARAOKE_BAR"),
  L("RELATIONSHIPS_AND_THE_BEACH"),
  L("RELATIONSHIPS_AND_A_BOWLING_ALLEY"),
  L("RELATIONSHIPS_AND_A_COMEDY_CLUB"),
];

// --- "When are we getting married?" lines. Each row is [how annoyed (0 calm, 1 impatient, 2 fed up), text].
// In the text: {n} = their first name, {y} = years together, {e} = years engaged,
// {he} {He} {him} {his} = their pronouns, {spouse} = "wife" or "husband".

/** Used while you are dating but not engaged. */
const NAG_LINES_DATING = [
  [0, '{n} smiled at you over dinner. "So... we\'ve been together {y} years. Have you ever thought about marriage?"'],
  [0, "{n} left a bridal magazine open on the coffee table. On a page with a ring circled."],
  [
    0,
    '"My friend just got engaged," {n} said. "Her boyfriend proposed on a beach. Isn\'t that sweet?" {He} looked at you for a very long time.',
  ],
  [0, "{n} asked, very casually, what your ring size is. Then what you think {his} ring size is."],
  [0, '{n} showed you a wedding on Instagram. "If we ever did it, I\'d want something like that. Just saying."'],
  [0, '{n} squeezed your hand. "I can see myself spending my whole life with you. Can you?"'],
  [0, "{n}'s mom asked you, in front of everyone, \"So when are you two getting married?\" {n} didn't help at all."],
  [0, "{n} said, \"No pressure. But I'm not getting any younger, and I'd really love to be your {spouse}.\""],
  [1, '{n} sighed. "We\'ve talked about this. You keep saying soon. When is soon?"'],
  [1, "{n} got back from a friend's wedding and didn't talk to you for the whole drive home."],
  [1, '"Everyone keeps asking me when we\'re getting married," {n} said. "I\'m tired of saying I don\'t know."'],
  [1, "{n} said, \"I'm starting to feel like you're just not that into this. Into us.\""],
  [1, '{n} threw a ring catalog on the bed. "I did the research for you. Pick one."'],
  [1, '{n} said, "My little sister is engaged. My LITTLE sister. Do you know how that makes me look?"'],
  [1, '{n} crossed {his} arms. "{y} years. Give me one good reason we\'re not married yet."'],
  [1, "{n} said, \"I'm not asking for a castle wedding. I'm asking for a commitment.\""],
  [2, '{n} slammed a door. "I am DONE waiting for you to decide if I\'m good enough to marry!"'],
  [2, '{n} said coldly, "I gave you the best years of my life. Either put a ring on it or I\'m leaving."'],
  [2, '{n} started crying in the middle of an argument. "Why don\'t you want to marry me?!"'],
  [2, "{n} said, \"I talked to a lawyer about what I'd get if we split. I hope I never need it. That's up to you.\""],
  [2, "{n} packed a bag and left it by the door. \"That's for me if you say 'not yet' one more time.\""],
  [2, '{n} told your friends at a party that you\'re "allergic to commitment." Nobody laughed.'],
  [2, '{n} said, "My therapist says I deserve someone who wants me. Do you want me or not?"'],
  [2, '{n} gave you a deadline: "Married by next year, or we\'re over."'],
];

/** Used while you are engaged but haven't had the wedding. */
const NAG_LINES_ENGAGED = [
  [0, '{n} looked at {his} engagement ring. "So, should we pick a date? Any date?"'],
  [0, "{n} has started a wedding Pinterest board. It has 400 pins."],
  [1, '"We\'ve been engaged for {e} years," {n} said. "At this point it\'s not an engagement, it\'s a hostage situation."'],
  [1, '{n} said, "My family keeps asking when the wedding is. I keep making up dates."'],
  [2, '{n} took off the ring and put it on the table. "Plan the wedding, or I\'m giving this back."'],
  [2, "{n} said, \"I'm not going to be engaged forever. Either we do this, or we don't.\""],
];

/** Their reaction when you answer "Soon, I promise". */
const NAG_REPLIES_SOON = [
  '{n} said, "I\'ll hold you to that."',
  '{n} sighed. "Okay. Soon."',
  '{n} gave you a long look. "You said that last time."',
  "{n} rolled {his} eyes.",
];

/** Their reaction when you answer "I'm not ready". */
const NAG_REPLIES_NOT_READY = [
  "{n} went quiet for the rest of the night.",
  "{n} said {he} needs some space to think.",
  "{n} slept on the couch.",
  '{n} said, "Fine." It was not fine.',
];

/** Their reaction when you say you never want to get married. */
const NAG_REPLIES_NEVER = [
  "{n} looked like you'd slapped {him}.",
  '{n} said, "Then what have we been doing all this time?"',
  "{n} started crying.",
];

// =====================================================================================================
// 14. LOVE HELPERS
// =====================================================================================================

/** A lover's age. Lovers store their age as an offset from the player's age. Used by other files. */
const loverAge = (lover) => state.age + lover.ageOffset;

/** "Male" / "Female", or the label they picked on the gay dating app ("Non-Binary", ...). */
const genderWord = (lover) => ({ m: FL_I18N.L("WAR_AND_MALE"), f: FL_I18N.L("WAR_AND_FEMALE") })[lover.gLabel] || lover.gLabel;

/** "her" or "him". Used by other files. */
const herOf = (person) => ("f" === person.g ? "her" : "him");

/** "She" or "He". Used by other files. */
const sheOf = (person) => ("f" === person.g ? FL_I18N.L("LIFE_EVENTS_SHE") : "He");

/** Every pronoun form for a person, for building sentences. */
const pronounsOf = (person) =>
  "f" === person.g
    ? { he: "she", He: FL_I18N.L("LIFE_EVENTS_SHE"), him: "her", his: "her", His: FL_I18N.L("WAR_AND_HER") }
    : { he: "he", He: "He", him: "him", his: "his", His: FL_I18N.L("WAR_AND_HIS") };

/**
 * What the player calls this lover: Husband/Wife, Fiancé/Fiancée, Boyfriend/Girlfriend, or Lover
 * (a lover who isn't the main partner). Used by many other files.
 */
const loverTitle = (lover) => {
  const isMale = "m" === lover.g;
  if (lover.married) return isMale ? FL_I18N.L("RELATIONSHIPS_AND_HUSBAND") : FL_I18N.L("RELATIONSHIPS_AND_WIFE");
  if (!lover.main) return FL_I18N.L("RELATIONSHIPS_AND_LOVER");
  if (lover.bride) return isMale ? "Fiancé" : "Fiancée";
  return "f" === lover.g ? FL_I18N.L("RELATIONSHIPS_AND_GIRLFRIEND") : FL_I18N.L("RELATIONSHIPS_AND_BOYFRIEND");
};

/** What an ex is called in the Exes list. */
const exTitle = (ex) => {
  const isMale = "m" === ex.g;
  if (ex.wasMarried) return isMale ? "Ex-Husband" : "Ex-Wife";
  if (ex.bride) return isMale ? "Ex-Fiancé" : "Ex-Fiancée";
  return "f" === ex.g ? "Ex-Girlfriend" : "Ex-Boyfriend";
};

/** The "person" block for jCard (their face and name at the top of a popup). */
const cardPerson = (lover, mood = "happy") => ({
  name: `${lover.first} ${lover.last}`,
  look: lover.look,
  g: lover.g,
  age: loverAge(lover),
  mood: mood,
});

/** "a" or "an" for a word. */
const articleFor = (word) => (/^[aeiou]/i.test(word) ? "an" : "a");

/** "Paris, France" -> "Paris". */
const shortPlaceName = (place) => place.split(",")[0];

/** The player's net worth including investments. */
const myTotalNetWorth = () => netWorth() + (window.INVEST && INVEST.worth ? INVEST.worth() : 0);

/** How a ring appears in the ring dropdown: "Fake Diamond Ring (2ct)". */
const ringLabel = (ring) => `${ring.fake && ring.known ? FL_I18N.L("RELATIONSHIPS_AND_FAKE") : ""}${ring.name}${ring.ct ? ` (${ring.ct}ct)` : ""}`;

/** How a ring appears in a sentence: "a 2-carat diamond ring", "an emerald ring". */
const ringInSentence = (ring) =>
  `${ring.fake && ring.known ? "a fake " : "a "}${ring.ct ? `${ring.ct}-carat ` : ""}${ring.name.toLowerCase()}`.replace(
    /^a ([aeiou])/i,
    "an $1",
  );

/** A small table of "Label: value" lines, shown under a notice. */
const labeledRowsTable = (rows) =>
  `<table class="inv-nt">${rows.map(([label, value]) => `<tr><td><b>${label}:</b> ${value}</td></tr>`).join("")}</table>`;

/** Returns a callback that reopens this lover's screen (or Relationships if they're gone). */
const reopenLoverAfter = (lover) => () => {
  screen.classList.add("open");
  const index = state.lovers.indexOf(lover);
  index >= 0 ? openLover(index) : openRelationships();
};

/**
 * Adds dropdowns to the card that is showing, right above its first button.
 * Each dropdown is [element id, label, option texts, index selected at the start].
 */
const addDropdownsToCard = (dropdowns, beforeSelector = ".ev-btn") =>
  ev.querySelector(beforeSelector).insertAdjacentHTML(
    "beforebegin",
    dropdowns
      .map(
        ([id, label, options, selected]) =>
          `<label class="hr-lab">${label}</label><div class="hr-sel"><select id="${id}">${options.map((text, i) => `<option value="${i}"${i === selected ? " selected" : ""}>${text}</option>`).join("")}</select></div>`,
      )
      .join(""),
  );

/** The picked index of a dropdown made with addDropdownsToCard. */
const dropdownValue = (id) => +document.getElementById(id).value;

/** Closes the side menu and shows a notice. */
const closeMenuAndNotify = (title, text) => {
  screen.classList.remove("open");
  notice(title, text, null, true);
};

/** A shuffled copy of a list. */
const shuffledCopy = (list) => {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

/** One bar in a love card. `inverted` makes a high value red instead of green (used for Craziness). */
const loveBar = (label, value, inverted) =>
  `<b>${label}</b><i><u style="width:${Math.max(value, 1)}%;background:${barCol(inverted ? 100 - value : value)}"></u></i>`;

/** The gold Fame bar for celebrities. */
const fameBar = (fame) => `<b>${FL_I18N.L("SETUP_AND_FAME")}</b><i><u style="width:${Math.max(fame, 1)}%;background:#f4c044"></u></i>`;

/** The "Name: ..., Age: ..." table in a love card. */
const loveRows = (rows) =>
  `<table class="prof"><tbody>${rows.map(([label, value]) => `<tr><td><b>${label}:</b> ${value}</td></tr>`).join("")}</tbody></table>`;

/** The centered Name / Gender / Age / Sexuality table on hookup cards. */
const hookupInfoTable = (lover) =>
  `<table><tbody>${[
    [FL_I18N.L("WAR_AND_NAME"), `${lover.first} ${lover.last}`],
    [FL_I18N.L("WAR_AND_GENDER_2"), genderWord(lover)],
    [FL_I18N.L("GAME_HTML_AGE"), loverAge(lover)],
    [FL_I18N.L("WAR_AND_SEXUALITY"), lover.sexuality],
  ]
    .map(([label, value]) => `<tr><td style="text-align:center;padding-left:0"><b>${label}:</b> ${value}</td></tr>`)
    .join("")}</tbody></table>`;

/** "Your Enjoyment" / "Her Enjoyment" bars shown after sex. */
const enjoymentBars = (theirPossessive, mine, theirs) =>
  `<div class="ev-bars nb"><b>${FL_I18N.L("RELATIONSHIPS_AND_YOUR_ENJOYMENT")}</b><i><u style="width:${mine}%;background:${barCol(mine)}"></u></i><b>${FL_I18N.L("RELATIONSHIPS_AND_ENJOYMENT_2", { THEIR_POSSESSIVE: theirPossessive })}</b><i><u style="width:${theirs}%;background:${barCol(theirs)}"></u></i></div>`;

/** Plays the hookup sound (female or male voice, matching the player). Used by other files. */
function hookupSound() {
  new Audio(sndSrc({ src: `sounds/a16_sndHookup${"f" === PG() ? FL_I18N.L("WAR_AND_FEMALE") : FL_I18N.L("WAR_AND_MALE")}.wav` })).play().catch(() => {});
}

// =====================================================================================================
// 15. ATTRACTION: WILL THEY SAY YES?
// =====================================================================================================

/** Looks up a stat in a table like LOOKS_MOD and returns the bonus for it. */
const statBand = (table, statValue) => (table.find(([upTo]) => statValue <= upTo) || table[table.length - 1])[1];

/**
 * What this person cares about most in a partner: "looks", "smarts" or "personality".
 * Picked once at random and remembered on the person.
 */
function romanceValues(person) {
  if (!person.values) {
    const roll = Math.random();
    person.values = roll < 0.45 ? "looks" : roll < 0.7 ? "smarts" : "personality";
  }
  return person.values;
}

/**
 * The chance (0.03 to 0.9) that `person` says yes to the player romantically. Used by other files.
 *  base: the starting chance before looks and smarts are counted.
 *  rel:  the relationship (0-100) if they already know each other. Knowing someone well makes looks
 *        matter less, and a good relationship helps.
 */
function romanceOdds(person = {}, { base = 0.5, rel = null } = {}) {
  const myLooks = state.stats.Looks;
  const mySmarts = state.stats.Smarts;
  const caresAbout = romanceValues(person);

  // how much looks count: a lot for people who care about looks, less when they know you well
  const looksWeight =
    ("looks" === caresAbout ? 1.25 : "smarts" === caresAbout ? 0.6 : 0.8) *
    (1 - 0.5 * (null == rel ? 0 : Math.max(0, Math.min(1, rel / 100))));

  let odds = base + statBand(LOOKS_MOD, myLooks) * looksWeight;
  // being better looking than them helps, being worse looking hurts
  if (null != person.looks) odds += ((myLooks - person.looks) / 400) * looksWeight;
  odds += statBand(SMARTS_MOD, mySmarts) * ("smarts" === caresAbout ? 1 : 0.3);
  // a very smart person who values brains isn't into a very dim player
  if ("smarts" === caresAbout && (person.smarts ?? 50) >= 75 && mySmarts <= 15) odds -= 0.1;
  if (null != rel) odds += (rel - 50) / 250;

  return Math.max(0.03, Math.min(0.9, odds));
}

/** How many people come up in events because of the player's looks (0.3 to 1.5). Used by other files. */
const looksDraw = () => Math.max(0.3, Math.min(1.5, 1 + 2 * statBand(LOOKS_MOD, state.stats.Looks)));

/** Event choices that count as asking someone out, so romanceOdds is used for them. Used by other files. */
const ROMANCE_ASK = /^(Ask \{him\} (out|to the dance)|Give it to \{him\})$/;

/**
 * Whether the player may date someone of this age. Used by other files.
 * Adults date adults. Teens (12-17) date teens within 2 years of their own age.
 */
const canDate = (age) =>
  state.age >= 18 ? age >= 18 : age < 18 && age >= 12 && Math.abs(age - state.age) <= 2;

// =====================================================================================================
// 16. CREATING A NEW LOVER
// =====================================================================================================

/**
 * Makes a brand new person to date. Used by many other files.
 * Options (all optional):
 *  g          "m" or "f" (random if missing)
 *  ages       [youngest, oldest] (default: 4 younger to 6 older than the player)
 *  celeb      true for a rich celebrity
 *  minWorth   the least money they should have (dating app filter)
 *  label      gender label to show instead of Male/Female ("Non-Binary", ...)
 *  sexuality  force a sexuality
 * Teens only get teens within 2 years of the player; adults only get adults.
 */
function makeLover(options = {}) {
  let youngest = options.ages ? options.ages[0] : state.age - 4;
  let oldest = options.ages ? options.ages[1] : state.age + 6;
  if (state.age < 18) {
    youngest = Math.max(youngest, state.age - 2, 12);
    oldest = Math.min(oldest, state.age + 2, 17);
  } else {
    youngest = Math.max(youngest, 18);
  }
  oldest = Math.max(youngest, oldest);

  const gender = options.g || (chance(0.5) ? "m" : "f");
  const age = rint(youngest, oldest);

  let money = options.celeb ? 1e6 * rint(2, 80) : startMoney(Math.max(age, 18));
  if (options.minWorth && money < options.minWorth) money = Math.round(options.minWorth * (1 + 1.5 * Math.random()));

  const job = options.celeb ? pickR(CELEB_JOBS) : age < 18 ? FL_I18N.L("RELATIONSHIPS_AND_STUDENT") : jobFor(age);
  const houseType = pickR(
    money > 15e4 ? HOUSES.filter((h) => h[2] >= 15e4 && h[2] < 2e6) : HOUSES.filter((h) => h[2] < 15e4),
  );
  const house =
    age < 21 && money < 2e4 ? L("RELATIONSHIPS_AND_LIVES_WITH_PARENTS") : `${houseType[1]} at ${rint(100, 4999)} ${pickR(HOUSE_STREETS)}`;

  // the order of these fields matters: each random pick happens in this order
  return {
    first: uname(gender),
    last: any(LAST),
    g: gender,
    gLabel: options.label || gender,
    ageOffset: age - state.age,
    look: randomLook(gender, age),
    rel: rint(40, 70),
    sexuality:
      options.sexuality ||
      (gender === PG() ? (chance(0.7) ? FL_I18N.L("WAR_AND_GAY") : FL_I18N.L("WAR_AND_BISEXUAL")) : chance(0.85) ? FL_I18N.L("WAR_AND_STRAIGHT") : FL_I18N.L("WAR_AND_BISEXUAL")),
    job: job,
    house: house,
    celeb: !!options.celeb,
    looks: options.celeb ? rint(70, 100) : rint(5, 100),
    smarts: rint(5, 100),
    crazy: rint(0, 100),
    money: money,
    prof: {
      money: money,
      relig: rint(0, 100),
      gen: rint(0, 100),
      edu: eduFor(age),
      job: job,
      marital: FL_I18N.L("RELATIONSHIPS_AND_SINGLE"),
    },
  };
}

// =====================================================================================================
// 17. STARTING AND ENDING A RELATIONSHIP
// =====================================================================================================

/** Moves a lover to the exes list. Used by many other files. */
function toEx(lover) {
  const index = state.lovers.indexOf(lover);
  if (index >= 0) state.lovers.splice(index, 1);
  lover.rel = 0;
  lover.main = false;
  lover.exAt = state.age;
  if (!state.exes.includes(lover)) state.exes.push(lover);
}

/**
 * Starts dating someone. Used by many other files.
 * Unless the "infinite lovers" mod is on, the player breaks up with every unmarried lover first.
 * Returns extra text for the notice ("You broke up with X to be with Y."), or "".
 */
function addLover(lover) {
  let brokeUpText = "";
  const dumped = mods.infiniteLovers ? [] : state.lovers.filter((other) => !other.married);
  if (dumped.length) {
    dumped.forEach(toEx);
    dumped.forEach((other) => say(L("RELATIONSHIPS_AND_I_BROKE_UP_WITH", { FIRST: other.first, LAST: other.last })));
    brokeUpText = `<br><br>${FL_I18N.L("RELATIONSHIPS_AND_YOU_BROKE_UP_WITH_TO", { JOIN: dumped.map((other) => other.first).join(" and "), FIRST: lover.first })}`;
  }

  // a friend you start dating stops being listed as a friend
  const friendIndex = state.friends.findIndex((f) => f.first === lover.first && f.last === lover.last);
  if (friendIndex >= 0) state.friends.splice(friendIndex, 1);

  lover.main = !state.lovers.some((other) => other.main);
  lover.since ??= state.age;
  state.lovers.push(lover);
  return brokeUpText;
}

// =====================================================================================================
// 18. LOVE CARDS
// =====================================================================================================

/**
 * Opens the "Love" popup with a person's face and name at the top, followed by `bodyHtml`.
 * Returns a function that closes the popup.
 */
function loveCard(person, bodyHtml) {
  ev.innerHTML =
    `<div class="jm-x" id="propX" style="left:-14px;top:-14px">${CARD_X}</div>\n` +
    `<div class="ev-tag" style="margin-top:12px"><canvas class="ev-av" width="250" height="250"></canvas><span class="who">${person.first} ${person.last}</span><span class="kind">${FL_I18N.L("RELATIONSHIPS_AND_LOVE")}</span></div>` +
    bodyHtml;
  ev.querySelector(".ev-av").replaceWith(npcFace(person.look, person.g, loverAge(person), "happy", "ev-av"));
  ev.style.overflow = "visible";
  const close = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  document.getElementById("propX").onclick = close;
  evWrap.classList.add("open");
  return close;
}

/** The bars every love card shows: Looks, Smarts, Money, Craziness. */
const loveStatBars = (lover) =>
  `${loveBar(FL_I18N.L("LIFE_EVENTS_LOOKS"), lover.looks)}${loveBar(FL_I18N.L("LIFE_EVENTS_SMARTS"), lover.smarts)}${loveBar(FL_I18N.L("RELATIONSHIPS_AND_MONEY_2"), moneyPct(lover.money))}${loveBar(FL_I18N.L("RELATIONSHIPS_AND_CRAZINESS"), lover.crazy, "o")}`;

/**
 * Shows someone who wants to date the player, with "Start dating" / "Reject" buttons.
 * `lead` is the sentence at the top ("A woman you met at the gym has asked you on a date.").
 * Used by other files.
 */
function loveInterest(lover, lead) {
  const herHim = herOf(lover);
  const close = loveCard(
    lover,
    `<h4><img src="love/date.png"><span>${FL_I18N.L("HEALTH_AND_LOVE_INTEREST")}</span></h4><div class="lead">${lead}</div>
` +
      loveRows([
        [FL_I18N.L("WAR_AND_NAME"), `${lover.first} ${lover.last}`],
        [FL_I18N.L("WAR_AND_GENDER_2"), genderWord(lover)],
        [FL_I18N.L("GAME_HTML_AGE"), loverAge(lover)],
        [FL_I18N.L("WAR_AND_SEXUALITY"), lover.sexuality],
        [FL_I18N.L("GAME_HTML_OCCUPATION"), lover.job],
        [FL_I18N.L("RELATIONSHIPS_AND_HOUSE"), lover.house],
      ]) +
      `\n<div class="ev-bars">${loveStatBars(lover)}</div>\n` +
      `<button class="jm-apply ev-btn" id="lvYes">${FL_I18N.L("RELATIONSHIPS_AND_START_DATING", { HER_HIM: herHim })}</button><button class="jm-apply ev-btn" id="lvNo">${FL_I18N.L("RELATIONSHIPS_AND_REJECT", { HER_HIM: herHim })}</button>`,
  );

  document.getElementById("lvYes").onclick = () => {
    close();
    screen.classList.remove("open");
    const startDating = () => {
      const brokeUpText = addLover(lover);
      fx({ Happiness: +rint(5, 10) }, "");
      say(L("RELATIONSHIPS_AND_I_STARTED_DATING", { FIRST: lover.first, LAST: lover.last }));
      notice(L("RELATIONSHIPS_AND_LOVE_IS_IN_THE_AIR"), L("RELATIONSHIPS_AND_YOU_ARE_NOW_DATING", { FIRST: lover.first, LAST: lover.last, BROKE_UP_TEXT: brokeUpText }), null, true);
    };
    // first-date.js adds a first date mini game before the relationship starts
    if (window.firstDate) return firstDate(lover, startDating, null);
    startDating();
  };

  document.getElementById("lvNo").onclick = () => {
    close();
    screen.classList.remove("open");
    say(FL_I18N.L("RELATIONSHIPS_AND_I_REJECTED", { FIRST: lover.first, LAST: lover.last }));
    notice(L("RELATIONSHIPS_AND_NOT_MY_TYPE"), L("RELATIONSHIPS_AND_YOU_REJECTED", { FIRST: lover.first }), null, true);
  };
}

// =====================================================================================================
// 19. THE LOVE MENU
// =====================================================================================================

/** Gender of the next person the player meets: who they have crushes on, or random. */
const pickDateGender = () => crushGender() || (chance(0.5) ? "m" : "f");

/** Activities > Love. In the 1800s this shows the old-fashioned version instead. Used by other files. */
function openLove() {
  if (isOldEra()) return openLove1800();
  sTitle.textContent = FL_I18N.L("RELATIONSHIPS_AND_LOVE_2");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openActivities;

  // Date needs age 14, everything else 18
  const row = (id, title, subtitle, disabled) => {
    disabled = disabled || state.age < ("date" === id ? 14 : 18);
    return `<div class="row${disabled ? " dis" : ""}" data-lv="${id}"><img src="love/${id}.png"><div class="t"><b>${title}</b><span>${subtitle}</span></div>${disabled ? "" : DOTS}</div>`;
  };
  sList.innerHTML =
    row("celeb", L("RELATIONSHIPS_AND_CELEBRITY_DATING_APP"), L("RELATIONSHIPS_AND_DATE_THE_CELEBRITY_OF_YOUR")) +
    row("date", FL_I18N.L("RELATIONSHIPS_AND_DATE"), L("RELATIONSHIPS_AND_FIND_A_DATE")) +
    row("app", L("RELATIONSHIPS_AND_DATING_APP"), L("RELATIONSHIPS_AND_FIND_LOVE_ON_THE_DATING")) +
    row("gay", L("RELATIONSHIPS_AND_GAY_DATING_APP"), L("RELATIONSHIPS_AND_FIND_YOUR_IDEAL_LGBTQ_LOVER")) +
    row("hookup", L("WAR_AND_HOOK_UP"), L("RELATIONSHIPS_AND_FIND_A_ONE_NIGHT_STAND")) +
    row("bride", L("RELATIONSHIPS_AND_MAIL_ORDER_BRIDE"), L("RELATIONSHIPS_AND_ORDER_THE_BRIDE_OF_YOUR"), LOVE_OFF.has("bride")) +
    row("threesome", FL_I18N.L("RELATIONSHIPS_AND_THREESOME"), L("RELATIONSHIPS_AND_SETUP_A_THREESOME"), true);
  sList.scrollTop = 0;

  sList.querySelectorAll("[data-lv]").forEach((rowEl) => {
    rowEl.onclick = () => {
      const choice = rowEl.dataset.lv;
      if (LOVE_OFF.has(choice)) {
        return notice(FL_I18N.L("JOBS_AND_ERROR"), L("RELATIONSHIPS_AND_IS_NOT_AVAILABLE_RIGHT_NOW", { TEXT_CONTENT: rowEl.querySelector("b").textContent }), null, true);
      }
      if (rowEl.classList.contains("dis")) return;
      const minAge = "date" !== choice ? 18 : 14;
      if (state.age < minAge) return notice(L("JOBS_AND_TOO_YOUNG"), L("RELATIONSHIPS_AND_YOU_MUST_BE_AT_LEAST", { MIN_AGE: minAge }), null, true);

      if ("date" === choice) return findADate();
      if ("app" === choice) return openDatingApp();
      if ("gay" === choice) return openGayDatingApp();
      if ("celeb" === choice) return celebApp();
      if ("hookup" === choice) return findAHookup();
      if ("bride" === choice) return orderMailOrderBride();
    };
  });
}

/** Love > Date: someone you met somewhere asks you out (or nobody is interested). */
function findADate() {
  const lover = makeLover({ g: pickDateGender(), ages: [Math.max(14, state.age - 5), state.age + 6] });
  if (chance(romanceOdds(lover, { base: 0.75 }))) {
    const isMinor = loverAge(lover) < 18;
    const who = "f" === lover.g ? (isMinor ? "girl" : "woman") : isMinor ? "boy" : "man";
    return loveInterest(lover, L("RELATIONSHIPS_AND_A_YOU_MET_HAS_ASKED", { WHO: who, PICK_R: pickR(LOVE_PLACES) }));
  }
  screen.classList.remove("open");
  say(L("RELATIONSHIPS_AND_I_WENT_LOOKING_FOR_A"));
  notice(L("RELATIONSHIPS_AND_NO_LUCK"), L("RELATIONSHIPS_AND_YOU_WENT_LOOKING_FOR_A"), null, true);
}

/**
 * The card for the paid dating apps: pick an age range (and one more filter), pay, and go.
 *  second: [label, option texts] for the second dropdown, or nothing.
 *  onGo(ageRange, secondIndex) runs after the player paid.
 */
function appCard({ icon, title, lead, cost, second, onGo }) {
  const dropdown = (id, label, options) =>
    `<label class="hr-lab">${label}</label><div class="hr-sel"><select id="${id}">${options.map((text, i) => `<option value="${i}"${"20-29" === text ? " selected" : ""}>${text}</option>`).join("")}</select></div>`;

  ev.innerHTML =
    `<div class="jm-x" id="propX" style="left:-14px;top:-14px">${CARD_X}</div><div class="jm-tag" style="margin-top:12px">${FL_I18N.L("RELATIONSHIPS_AND_LOVE")}</div>
` +
    `<h4><img src="${icon}"><span>${title}</span></h4><div class="lead">${lead}</div>\n` +
    `<table><tbody><tr><td style="text-align:center;padding-left:0"><b>${FL_I18N.L("RELATIONSHIPS_AND_COST")}</b> ${usd(cost)}</td></tr></tbody></table>
` +
    dropdown(
      "lvAge",
      L("RELATIONSHIPS_AND_PICK_YOUR_DESIRED_AGE"),
      AGE_BANDS.map((band) => band[0]),
    ) +
    (second ? dropdown("lvTwo", second[0], second[1]) : "") +
    `
<button class="jm-apply ev-btn" id="lvGo">${FL_I18N.L("JOBS_AND_LET_S_TRY_IT")}</button>`;
  ev.style.overflow = "visible";

  const close = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  document.getElementById("propX").onclick = close;
  document.getElementById("lvGo").onclick = () => {
    const ageBand = AGE_BANDS[+document.getElementById("lvAge").value];
    const secondIndex = second ? +document.getElementById("lvTwo").value : 0;
    close();
    if (state.money < cost) {
      screen.classList.remove("open");
      return notice(L("JOBS_AND_NOT_ENOUGH"), L("RELATIONSHIPS_AND_YOU_NEED_TO_USE_THE", { USD: usd(cost), TO_LOWER_CASE: title.toLowerCase() }), null, true);
    }
    state.money -= cost;
    renderStats();
    onGo([ageBand[1], ageBand[2]], secondIndex);
  };
  evWrap.classList.add("open");
}

/** Love > Dating App: pick an age range and a minimum net worth. */
function openDatingApp() {
  appCard({
    icon: "love/app.png",
    title: L("RELATIONSHIPS_AND_DATING_APP"),
    lead: L("RELATIONSHIPS_AND_USE_THE_DATING_APP_TO"),
    cost: 100,
    second: [L("RELATIONSHIPS_AND_PICK_YOUR_DESIRED_NET_WORTH"), WORTH.map((w) => w[0])],
    onGo: (ages, worthIndex) => {
      const lover = makeLover({ g: pickDateGender(), ages: ages, minWorth: WORTH[worthIndex][1] });
      if (!chance(romanceOdds(lover, { base: 0.85 }))) {
        screen.classList.remove("open");
        say(L("RELATIONSHIPS_AND_I_PAID_FOR_THE_DATING"));
        return notice(L("RELATIONSHIPS_AND_NO_MATCHES"), L("RELATIONSHIPS_AND_NOBODY_ON_THE_DATING_APP"), null, true);
      }
      loveInterest(lover, L("RELATIONSHIPS_AND_THE_DATING_APP_MATCHED_YOU", { VALUE: "f" === lover.g ? "woman" : "man", FIRST: lover.first, LAST: lover.last }));
    },
  });
}

/** Love > Gay Dating App: pick an age range and a gender identity. */
function openGayDatingApp() {
  appCard({
    icon: "love/gay.png",
    title: L("RELATIONSHIPS_AND_GAY_DATING_APP"),
    lead: L("RELATIONSHIPS_AND_USE_THE_GAY_DATING_APP"),
    cost: 100,
    second: [L("RELATIONSHIPS_AND_PICK_YOUR_DESIRED_GENDER"), APP_GENDERS.map((g) => g[0])],
    onGo: (ages, genderIndex) => {
      const [label, bodyGender] = APP_GENDERS[genderIndex];
      const lover = makeLover({
        g: bodyGender || (chance(0.5) ? "m" : "f"),
        label: label,
        ages: ages,
        sexuality: pickR([FL_I18N.L("WAR_AND_GAY"), FL_I18N.L("RELATIONSHIPS_AND_LESBIAN"), FL_I18N.L("WAR_AND_BISEXUAL"), FL_I18N.L("RELATIONSHIPS_AND_PANSEXUAL"), FL_I18N.L("RELATIONSHIPS_AND_QUEER")]),
      });
      if (!chance(romanceOdds(lover, { base: 0.85 }))) {
        screen.classList.remove("open");
        say(L("RELATIONSHIPS_AND_I_PAID_FOR_THE_GAY"));
        return notice(L("RELATIONSHIPS_AND_NO_MATCHES"), L("RELATIONSHIPS_AND_NOBODY_ON_THE_GAY_DATING"), null, true);
      }
      loveInterest(lover, L("RELATIONSHIPS_AND_THE_GAY_DATING_APP_MATCHED", { FIRST: lover.first, LAST: lover.last }));
    },
  });
}

/** Love > Hook Up: a one night stand with a stranger (the player has no partner to cheat on here). */
function findAHookup() {
  const stranger = makeLover({ g: pickDateGender(), ages: [18, Math.max(25, state.age + 8)] });
  const close = loveCard(
    stranger,
    `<h4><img src="love/hookup.png"><span>${FL_I18N.L("WAR_AND_HOOK_UP")}</span></h4>
` +
      `<div class="lead">${FL_I18N.L("RELATIONSHIPS_AND_YOU_HAVE_AN_OPPORTUNITY_TO", { VALUE: loverAge(stranger) < 30 ? "young " : "", VALUE_2: "f" === stranger.g ? "woman" : "man", FIRST: stranger.first, LAST: stranger.last })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}</div>
` +
      hookupInfoTable(stranger) +
      `\n<div class="ev-bars">${loveBar(FL_I18N.L("LIFE_EVENTS_LOOKS"), stranger.looks)}</div>\n` +
      `<button class="jm-apply ev-btn" data-h="1">${FL_I18N.L("RELATIONSHIPS_AND_GET_AT_IT")}</button><button class="jm-apply ev-btn" data-h="0">${FL_I18N.L("RELATIONSHIPS_AND_NO_I_M_NOT_INTO")}</button>
` +
      `<div class="ev-surprise"><img src="emoji/1f3b2.png"><span>${FL_I18N.L("RELATIONSHIPS_AND_SURPRISE_ME")}</span></div>`,
  );
  const answer = (yes) => {
    close();
    if (!yes) {
      screen.classList.remove("open");
      say(L("RELATIONSHIPS_AND_I_TURNED_DOWN_A_ONE", { FIRST: stranger.first }));
      return notice(L("WAR_AND_MAYBE_NEXT_TIME"), L("RELATIONSHIPS_AND_YOU_TURNED_DOWN", { FIRST: stranger.first }), null, true);
    }
    setTimeout(() => safeSexCard(stranger), 80);
  };
  ev.querySelectorAll("[data-h]").forEach((button) => (button.onclick = () => answer("1" === button.dataset.h)));
  ev.querySelector(".ev-surprise").onclick = () => answer(chance(0.5));
}

/** Love > Mail-Order Bride (switched off in LOVE_OFF right now). */
function orderMailOrderBride() {
  const cost = 25e3;
  return socSelCard({
    tag: FL_I18N.L("RELATIONSHIPS_AND_LOVE"),
    icon: "love/bride.png",
    title: L("RELATIONSHIPS_AND_MAIL_ORDER_BRIDE"),
    lead: L("RELATIONSHIPS_AND_ORDER_THE_BRIDE_OF_YOUR_2"),
    rows: [[FL_I18N.L("JOBS_AND_COST"), usd(cost)]],
    label: L("RELATIONSHIPS_AND_PICK_HER_HOME_COUNTRY"),
    opts: BRIDE_LANDS,
    btn: L("RELATIONSHIPS_AND_ORDER_HER"),
    onGo: (countryIndex) => {
      if (state.money < cost) return notice(L("JOBS_AND_NOT_ENOUGH"), L("RELATIONSHIPS_AND_YOU_NEED_TO_ORDER_A", { USD: usd(cost) }), null, true);
      state.money -= cost;
      renderStats();
      const bride = makeLover({ g: "f", ages: [20, 35] });
      bride.bride = true;
      bride.rel = rint(20, 50);
      const brokeUpText = addLover(bride);
      say(L("RELATIONSHIPS_AND_I_PAID_FOR_A_MAIL", { USD: usd(cost), FIRST: bride.first, BRIDE_LANDS: BRIDE_LANDS[countryIndex] }));
      notice(
        L("RELATIONSHIPS_AND_SPECIAL_DELIVERY"),
        L("RELATIONSHIPS_AND_YOUR_MAIL_ORDER_BRIDE_HAS", { FIRST: bride.first, LAST: bride.last, BRIDE_LANDS: BRIDE_LANDS[countryIndex], BROKE_UP_TEXT: brokeUpText }),
        null,
        true,
      );
    },
  });
}

/** The 1800s Love menu: go courting, a matchmaker, or a lonely hearts notice in the newspaper. */
function openLove1800() {
  sTitle.textContent = FL_I18N.L("RELATIONSHIPS_AND_LOVE_2");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openActivities;

  const matchmakerCost = eraCash(5);
  const newspaperCost = eraCash(0.5);
  const row = (id, icon, title, subtitle, minAge) => {
    const disabled = state.age < minAge;
    return `<div class="row${disabled ? " dis" : ""}" data-lv="${id}"><img src="${icon}"><div class="t"><b>${title}</b><span>${subtitle}</span></div>${disabled ? "" : DOTS}</div>`;
  };
  sList.innerHTML =
    row("court", "love/date.png", L("RELATIONSHIPS_AND_GO_COURTING"), L("RELATIONSHIPS_AND_CALL_ON_A_SWEETHEART_AND"), 14) +
    row("match", "freelife/apple/1f48c.png", L("RELATIONSHIPS_AND_VISIT_THE_MATCHMAKER"), L("RELATIONSHIPS_AND_PAY_FOR_A_RESPECTABLE_INTRODUCTION", { USD: usd(matchmakerCost) }), 16) +
    row("ad", "emoji/1f4f0.png", L("RELATIONSHIPS_AND_LONELY_HEARTS_NOTICE"), L("RELATIONSHIPS_AND_PLACE_A_NOTICE_IN_THE", { USD: usd(newspaperCost) }), 18);
  sList.scrollTop = 0;

  sList.querySelectorAll("[data-lv]").forEach((rowEl) => {
    rowEl.onclick = () => {
      if (rowEl.classList.contains("dis")) return;
      const choice = rowEl.dataset.lv;
      if ("court" === choice) return eraCourt();

      const usingMatchmaker = "match" === choice;
      const cost = usingMatchmaker ? matchmakerCost : newspaperCost;
      if (state.money < cost) return notice(L("MY_JOB_NOT_ENOUGH_MONEY"), L("RELATIONSHIPS_AND_THAT_COSTS", { USD: usd(cost) }), null, true);
      state.money = cents(state.money - cost);
      renderStats();

      const lover = makeLover({ g: pickDateGender(), ages: [Math.max(16, state.age - 6), state.age + 8] });
      if (!chance(romanceOdds(lover, { base: usingMatchmaker ? 0.85 : 0.6 }))) {
        screen.classList.remove("open");
        const text = usingMatchmaker
          ? L("RELATIONSHIPS_AND_THE_MATCHMAKER_COULD_NOT_FIND")
          : L("RELATIONSHIPS_AND_NOBODY_ANSWERED_MY_NOTICE_IN");
        say(text);
        return notice(L("RELATIONSHIPS_AND_NO_LUCK"), text, null, true);
      }
      loveInterest(
        lover,
        usingMatchmaker
          ? L("RELATIONSHIPS_AND_THE_MATCHMAKER_INTRODUCED_YOU_TO", { VALUE: "f" === lover.g ? L("RELATIONSHIPS_AND_YOUNG_LADY") : "gentleman", FIRST: lover.first, LAST: lover.last })
          : L("RELATIONSHIPS_AND_ANSWERED_YOUR_LONELY_HEARTS_NOTICE", { FIRST: lover.first, LAST: lover.last }),
      );
    };
  });
  screen.classList.add("open");
}

// ---- Celebrity dating app ---------------------------------------------------------------------------

/** A random net worth inside [min, max]. Mostly near the bottom; older celebrities tend to be richer. */
const celebWorth = ([min, max], age) => {
  const roll = Math.random() ** 2.4;
  const ageFactor = Math.min(1.6, 0.6 + age / 60);
  return 1e3 * Math.round(Math.min(max, min * (max / min) ** roll * ageFactor) / 1e3);
};

/** Big money written short: "$1.2M", "$3B". Used by other files. */
const fmtWorth = (amount) =>
  amount >= 1e9
    ? `${cur()}${(amount / 1e9).toFixed(1).replace(/\.0$/, "")}B`
    : amount >= 1e6
      ? `${cur()}${(amount / 1e6).toFixed(1).replace(/\.0$/, "")}M`
      : usd(amount);

/** Love > Celebrity Dating App: pick age, gender and type of celebrity. */
function celebApp() {
  if (state.age < 18) return notice(L("JOBS_AND_TOO_YOUNG"), L("RELATIONSHIPS_AND_YOU_MUST_BE_AT_LEAST_2"), null, true);

  // royals only exist in countries with a royal family
  const types = CELEB_TYPES.filter((type) => "Royal" !== type[0] || ROYAL_LANDS.includes(state.country));
  const dropdown = (id, label, options) =>
    `<label class="hr-lab">${label}</label><div class="hr-sel"><select id="${id}">${options.map((text, i) => `<option value="${i}">${text}</option>`).join("")}</select></div>`;

  ev.innerHTML =
    `<div class="jm-x" id="propX" style="left:-14px;top:-14px">${CARD_X}</div><div class="jm-tag" style="margin-top:12px">${FL_I18N.L("RELATIONSHIPS_AND_LOVE")}</div>
` +
    `<h4><img src="love/celeb.png"><span>${FL_I18N.L("RELATIONSHIPS_AND_CELEBRITY_DATING_APP")}</span></h4><div class="lead">${FL_I18N.L("RELATIONSHIPS_AND_USE_THE_CELEBRITY_DATING_APP")}</div>
` +
    `<table><tbody><tr><td style="text-align:center;padding-left:0"><b>${FL_I18N.L("RELATIONSHIPS_AND_COST")}</b> ${usd(CELEB_FEE)}</td></tr></tbody></table>
` +
    dropdown(
      "ceAge",
      L("RELATIONSHIPS_AND_PICK_YOUR_DESIRED_AGE"),
      AGE_BANDS.map((band) => band[0]),
    ) +
    dropdown("ceG", L("RELATIONSHIPS_AND_PICK_YOUR_DESIRED_GENDER"), [FL_I18N.L("WAR_AND_MALE"), FL_I18N.L("WAR_AND_FEMALE")]) +
    "\n" +
    dropdown(
      "ceT",
      L("RELATIONSHIPS_AND_PICK_YOUR_DESIRED_CELEBRITY_TYPE"),
      types.map((type) => type[0]),
    ) +
    `
<button class="jm-apply ev-btn" id="ceGo">${FL_I18N.L("JOBS_AND_LET_S_TRY_IT")}</button>`;
  // start on the opposite gender and on Musician
  document.getElementById("ceG").value = "m" === PG() ? 1 : 0;
  document.getElementById("ceT").value = types.findIndex((type) => "Musician" === type[0]);
  ev.style.overflow = "visible";

  const close = () => {
    cDropClose();
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  document.getElementById("propX").onclick = close;
  document.getElementById("ceGo").onclick = () => {
    const ageBand = AGE_BANDS[+document.getElementById("ceAge").value];
    const gender = ["m", "f"][+document.getElementById("ceG").value];
    const type = types[+document.getElementById("ceT").value];
    close();
    if (state.money < CELEB_FEE) {
      screen.classList.remove("open");
      return notice(L("JOBS_AND_NOT_ENOUGH"), L("RELATIONSHIPS_AND_YOU_NEED_TO_USE_THE_2", { USD: usd(CELEB_FEE) }), null, true);
    }
    state.money -= CELEB_FEE;
    renderStats();
    if (chance(0.1)) {
      screen.classList.remove("open");
      say(L("RELATIONSHIPS_AND_I_PAID_FOR_THE_CELEBRITY", { USD: usd(CELEB_FEE) }));
      return notice(L("RELATIONSHIPS_AND_NO_MATCHES"), L("RELATIONSHIPS_AND_NO_CELEBRITIES_MATCHED_WITH_YOU"), null, true);
    }
    celebMatch(makeCeleb(type, gender, [ageBand[1], ageBand[2]]));
  };
  evWrap.classList.add("open");
}

/** Makes a celebrity of one of the CELEB_TYPES rows. */
function makeCeleb(celebType, gender, ages) {
  const [typeName, jobTitles, detailLabel, details, worthRange] = celebType;
  const lover = makeLover({ g: gender, ages: ages });
  const age = loverAge(lover);
  const job = jobTitles["f" === gender ? 1 : 0];
  const detail = "Royal" === typeName ? `${job} of ${COUNTRIES[state.country][0]}` : pickR(details);
  const money = celebWorth(worthRange, age);
  const fame = "Royal" === typeName ? rint(60, 100) : Math.round(5 + 95 * Math.random() ** 1.6);

  Object.assign(lover, {
    job: job,
    money: money,
    looks: rint("Model" === typeName ? 75 : 35, 100),
    celebDate: { type: typeName, genreLabel: detailLabel, genre: detail, fame: fame, since: null },
    celeb: { career: job, level: fame, fans: Math.round(fame ** 2.6 * rint(50, 400)) },
  });
  lover.prof.money = money;
  lover.prof.job = job;
  return lover;
}

/** Shows the celebrity the app picked. "Go on a date" may start a relationship or get you ghosted. */
function celebMatch(celeb) {
  const info = celeb.celebDate;
  const jobWords = `${celeb.job
    .replace(/^Famous /, "")
    .replace(/^Pro /, "professional ")
    .toLowerCase()}`;
  const close = loveCard(
    celeb,
    `<h4><img src="love/celeb.png"><span>${FL_I18N.L("RELATIONSHIPS_AND_MATCH")}</span></h4>
` +
      `<div class="lead">${FL_I18N.L("RELATIONSHIPS_AND_THE_CELEBRITY_DATING_APP_HAS", { VALUE: "Royal" === info.type ? `a royal ${jobWords}` : `a famous ${jobWords}`, FIRST: celeb.first, LAST: celeb.last })}</div>
` +
      loveRows([
        [FL_I18N.L("GAME_HTML_AGE"), loverAge(celeb)],
        [FL_I18N.L("WAR_AND_GENDER_2"), genderWord(celeb)],
        [FL_I18N.L("WAR_AND_SEXUALITY"), celeb.sexuality],
        [FL_I18N.L("GAME_HTML_OCCUPATION"), celeb.job],
        [info.genreLabel, info.genre],
      ]) +
      `\n<div class="ev-bars">${loveStatBars(celeb)}${fameBar(info.fame)}</div>\n` +
      `<button class="jm-apply ev-btn" id="ceDate">${FL_I18N.L("RELATIONSHIPS_AND_GO_ON_A_DATE")}</button><button class="jm-apply ev-btn" id="ceAgain">${FL_I18N.L("RELATIONSHIPS_AND_NO_TRY_AGAIN")}</button>`,
  );

  document.getElementById("ceAgain").onclick = () => {
    close();
    setTimeout(celebApp, 80);
  };

  document.getElementById("ceDate").onclick = () => {
    close();
    screen.classList.remove("open");
    // being famous yourself helps; very famous people and royals are harder to get
    const myFame = state.art && state.art.fameOn ? state.art.fame : 0;
    const odds =
      romanceOdds(celeb, { base: 0.55 }) + myFame / 200 - info.fame / 500 - ("Royal" === info.type ? 0.1 : 0);
    if (!chance(Math.max(0.15, Math.min(0.9, odds)))) {
      fx({ Happiness: -rint(2, 6) }, "");
      say(
        L("RELATIONSHIPS_AND_I_WENT_ON_A_DATE", { FIRST: celeb.first, LAST: celeb.last, JOB_WORDS: jobWords, TO_LOWER_CASE: sheOf(celeb).toLowerCase() }),
      );
      return notice(FL_I18N.L("RELATIONSHIPS_AND_GHOSTED"), L("RELATIONSHIPS_AND_NEVER_CALLED_YOU_BACK_AFTER", { FIRST: celeb.first, LAST: celeb.last }), null, true);
    }
    const brokeUpText = addLover(celeb);
    info.since = state.age;
    fx({ Happiness: +rint(6, 12) }, "");
    say(L("RELATIONSHIPS_AND_I_STARTED_DATING_A_FAMOUS", { FIRST: celeb.first, LAST: celeb.last, JOB_WORDS: jobWords }));
    const isRoyal = "Royal" === info.type;
    notice(
      L("RELATIONSHIPS_AND_NO_PICTURES_PLEASE"),
      L("RELATIONSHIPS_AND_YOU_ARE_NOW_DATING_A", { FIRST: celeb.first, LAST: celeb.last, VALUE: isRoyal ? "royal" : "famous", JOB_WORDS: isRoyal ? jobWords : info.type.toLowerCase(), BROKE_UP_TEXT: brokeUpText }),
      null,
      true,
    );
  };
}

// =====================================================================================================
// 20. FRIENDS WHO BECOME MORE THAN FRIENDS
// =====================================================================================================

/** Gives a friend a sexuality if they don't have one yet, and says if they could be into the player. */
function friendCouldBeInterested(friend) {
  friend.sexuality ??= chance(0.85) ? FL_I18N.L("WAR_AND_STRAIGHT") : pickR([FL_I18N.L("WAR_AND_GAY"), FL_I18N.L("WAR_AND_BISEXUAL")]);
  return "Straight" === friend.sexuality ? friend.g !== PG() : "Gay" !== friend.sexuality || friend.g === PG();
}

/**
 * Tries to hook up with someone you know (a friend, a coworker, ...). Used by other files.
 *  person      the friend object (needs first, last, g, rel, look)
 *  name        their full name for sentences
 *  role        what they are to you ("friend", "coworker", ...)
 *  age         their age
 *  onSuccess   optional, runs when they say yes
 */
function hookUpWith(person, name, role, age, onSuccess) {
  const interested = friendCouldBeInterested(person);
  const sheHe = "f" === person.g ? "she" : "he";
  screen.classList.remove("open");

  if (!(interested && person.rel >= 30 && chance(romanceOdds(person, { base: 0.5, rel: person.rel })))) {
    person.rel = clamp(person.rel - rint(5, 12));
    renderStats();
    say(L("RELATIONSHIPS_AND_I_TRIED_TO_HOOK_UP", { ROLE: role, NAME: name, SHE_HE: sheHe }));
    return notice(FL_I18N.L("LIFE_EVENTS_REJECTED"), L("RELATIONSHIPS_AND_TURNED_YOU_DOWN_THINGS_ARE", { NAME: name }), null, true);
  }

  person.rel = clamp(person.rel + rint(3, 8));
  if (onSuccess) onSuccess();
  const myPartner = state.lovers.find((lover) => lover.main);
  safeSexCard(
    {
      first: person.first,
      last: person.last,
      g: person.g,
      look: person.look,
      ageOffset: age - state.age,
      sexuality: person.sexuality,
      looks: person.looks,
    },
    myPartner,
  );
}

/** Asks a friend out. Three no's and they stop being your friend. Used by other files. */
function askOutFriend(friend) {
  const name = `${friend.first} ${friend.last}`;
  const age = friendAge(friend);
  const sheHe = "f" === friend.g ? "she" : "he";
  const SheHe = "f" === friend.g ? FL_I18N.L("LIFE_EVENTS_SHE") : "He";
  const interested = friendCouldBeInterested(friend);
  screen.classList.remove("open");

  if (interested && friend.rel >= 40 && chance(romanceOdds(friend, { base: 0.55, rel: friend.rel }))) {
    // they said yes: turn the friend into a lover (keeping their name, face and age)
    const lover = makeLover({ g: friend.g, ages: [age, age] });
    Object.assign(lover, {
      first: friend.first,
      last: friend.last,
      look: friend.look,
      ageOffset: age - state.age,
      rel: Math.max(60, friend.rel),
      sexuality: friend.sexuality,
    });
    frEnd(friend);
    const brokeUpText = addLover(lover);
    state.stats.Happiness = clamp(state.stats.Happiness + rint(5, 10));
    renderStats();
    say(L("RELATIONSHIPS_AND_I_ASKED_OUT_MY_FRIEND", { NAME: name, SHE_HE: sheHe }));
    return notice(
      L("RELATIONSHIPS_AND_LOVE_IS_IN_THE_AIR"),
      L("RELATIONSHIPS_AND_YOU_ASKED_OUT_YOUR_FRIEND", { NAME: name, SHE_HE: sheHe, BROKE_UP_TEXT: brokeUpText }),
      null,
      true,
    );
  }

  friend.dateNo = (friend.dateNo || 0) + 1;
  friend.rel = clamp(friend.rel - rint(5, 12));
  if (friend.dateNo >= 3) {
    frEnd(friend);
    renderStats();
    say(L("RELATIONSHIPS_AND_I_KEPT_ASKING_MY_FRIEND", { NAME: name, SHE_HE: sheHe }));
    return notice(
      FL_I18N.L("RELATIONSHIPS_AND_UNFRIENDED"),
      L("RELATIONSHIPS_AND_YOU_KEPT_ASKING_OUT_EVEN", { NAME: name, SHE_HE: sheHe, SHE_HE_2: SheHe }),
      null,
      true,
    );
  }
  renderStats();
  say(L("RELATIONSHIPS_AND_I_ASKED_OUT_MY_FRIEND_2", { NAME: name, SHE_HE: sheHe }));
  notice(
    FL_I18N.L("LIFE_EVENTS_REJECTED"),
    2 === friend.dateNo ? L("RELATIONSHIPS_AND_SAID_NO_AGAIN_AND_TOLD", { NAME: name }) : L("RELATIONSHIPS_AND_SAID_ONLY_SEES_YOU_AS", { NAME: name, SHE_HE: sheHe }),
    null,
    true,
  );
}

// =====================================================================================================
// 21. ONE NIGHT STANDS
// =====================================================================================================

/**
 * A one night stand offer (from the nightlife menu). `place` is optional ("the club").
 * If the player has a partner, saying yes is cheating on them.
 */
function hookupCard(stranger, place) {
  const myPartner = state.lovers.find((lover) => lover.main);
  const herHim = "f" === stranger.g ? "her" : "him";
  const girlGuy = "f" === stranger.g ? "girl" : "guy";
  const atPlace = place ? ` at ${place}` : "";

  let noButton = L("RELATIONSHIPS_AND_NO_I_M_NOT_INTO");
  if (myPartner) {
    const myRole =
      "Lover" === loverTitle(myPartner)
        ? "partner"
        : "m" === PG()
          ? state.spouse === myPartner
            ? "husband"
            : "boyfriend"
          : state.spouse === myPartner
            ? "wife"
            : "girlfriend";
    noButton = FL_I18N.L("RELATIONSHIPS_AND_NO_I_M_A_FAITHFUL") + myRole;
  }

  const close = loveCard(
    stranger,
    `<h4><img src="night/hookup.png"><span>${FL_I18N.L("WAR_AND_HOOK_UP")}</span></h4>
` +
      `<div class="lead">${FL_I18N.L("RELATIONSHIPS_AND_HAVE_AN_OPPORTUNITY_TO_HAVE", { L: myPartner ? L("RELATIONSHIPS_AND_EVEN_THOUGH_YOU_HAVE_A", { TO_LOWER_CASE: loverTitle(myPartner).toLowerCase() }) : "You", GIRL_GUY: girlGuy, FIRST: stranger.first, LAST: stranger.last, AT_PLACE: atPlace })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}</div>
` +
      hookupInfoTable(stranger) +
      `\n<div class="ev-bars">${loveBar(FL_I18N.L("LIFE_EVENTS_LOOKS"), stranger.looks)}</div>\n` +
      `<button class="jm-apply ev-btn" data-h="1">${FL_I18N.L("RELATIONSHIPS_AND_SLEEP_WITH", { HER_HIM: herHim })}</button><button class="jm-apply ev-btn" data-h="0">${noButton}</button>
` +
      `<div class="ev-surprise"><img src="emoji/1f3b2.png"><span>${FL_I18N.L("RELATIONSHIPS_AND_SURPRISE_ME")}</span></div>`,
  );
  const answer = (yes) => {
    close();
    if (!yes) {
      screen.classList.remove("open");
      say(L("RELATIONSHIPS_AND_I_TURNED_DOWN_A_ONE_2", { FIRST: stranger.first, AT_PLACE: atPlace }));
      return notice(L("WAR_AND_MAYBE_NEXT_TIME"), L("RELATIONSHIPS_AND_YOU_TURNED_DOWN", { FIRST: stranger.first }), null, true);
    }
    setTimeout(() => safeSexCard(stranger, myPartner), 80);
  };
  ev.querySelectorAll("[data-h]").forEach((button) => (button.onclick = () => answer("1" === button.dataset.h)));
  ev.querySelector(".ev-surprise").onclick = () => answer(chance(0.5));
}

/** "Use a condom?" before a one night stand. `cheatingOn` is the player's partner, if any. Used by other files. */
function safeSexCard(stranger, cheatingOn) {
  jCard({
    tag: FL_I18N.L("RELATIONSHIPS_AND_LOVE"),
    person: { name: `${stranger.first} ${stranger.last}`, look: stranger.look, g: stranger.g, age: loverAge(stranger), mood: "happy" },
    iconSrc: "night/safesex.png",
    title: L("RELATIONSHIPS_AND_SAFE_SEX"),
    lead: `${FL_I18N.L("RELATIONSHIPS_AND_THINGS_ARE_GETTING_HOT_WITH", { FIRST: stranger.first, LAST: stranger.last })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
    surprise: true,
    choices: [
      [L("RELATIONSHIPS_AND_USE_A_CONDOM"), () => hookupResult(stranger, true, cheatingOn)],
      [L("RELATIONSHIPS_AND_DON_T_USE_A_CONDOM"), () => hookupResult(stranger, false, cheatingOn)],
    ],
  });
}

/** What happens after a one night stand: happiness, STDs, getting caught, and maybe a pregnancy. */
function hookupResult(stranger, usedCondom, cheatingOn) {
  screen.classList.remove("open");
  const SheHe = "f" === stranger.g ? FL_I18N.L("LIFE_EVENTS_SHE") : "He";
  const sheHe = SheHe.toLowerCase();
  const HerHis = "f" === stranger.g ? FL_I18N.L("WAR_AND_HER") : FL_I18N.L("WAR_AND_HIS");
  const myEnjoyment = rint(45, 100);
  const theirEnjoyment = rint(5, 100);
  fx({ Happiness: +rint(4, 9) }, "");
  state.notVirgin = true;
  hookupSound();

  const morningAfter = any([
    L("RELATIONSHIPS_AND_TELLS_YOU_WILL_CALL_YOU", { SHE_HE: SheHe, SHE_HE_2: sheHe }),
    L("RELATIONSHIPS_AND_SNUCK_OUT_BEFORE_YOU_WOKE", { SHE_HE: SheHe }),
    L("RELATIONSHIPS_AND_GAVE_YOU_NUMBER_BUT_IT", { SHE_HE: SheHe, VALUE: "f" === stranger.g ? "her" : "his" }),
    L("RELATIONSHIPS_AND_CALLED_YOU_A_CAB_AND", { SHE_HE: SheHe }),
    L("RELATIONSHIPS_AND_SAID_YOU_SHOULD_DO_IT", { SHE_HE: SheHe }),
  ]);
  say(L("RELATIONSHIPS_AND_I_HAD_A_ONE_NIGHT", { FIRST: stranger.first, LAST: stranger.last, VALUE: usedCondom ? "" : FL_I18N.L("RELATIONSHIPS_AND_AND_WE_DIDN_T_USE") }));
  catchSTDs(usedCondom);
  // 1 in 4 chance your partner finds out
  if (cheatingOn && chance(0.25)) queuePopup(() => caughtCheating(cheatingOn, stranger));
  notice(
    L("RELATIONSHIPS_AND_OH_YEAH"),
    `${FL_I18N.L("RELATIONSHIPS_AND_YOU_HAD_A_ONE_NIGHT", { FIRST: stranger.first, LAST: stranger.last })}<br><br>${morningAfter}`,
    null,
    true,
    enjoymentBars(HerHis, myEnjoyment, theirEnjoyment),
  );

  // pregnancy: only possible between a man and a woman
  if (stranger.g === BIO()) return;
  const fertility = state.attrs && null != state.attrs.Fertility ? state.attrs.Fertility : 50;
  if (!chance(Math.min(0.85, (usedCondom ? 0.04 : 0.4) * Math.max(0.2, fertility / 50)))) return;
  const babyParent = { first: stranger.first, last: stranger.last, g: stranger.g, look: stranger.look };
  if ("f" === BIO()) {
    // the player is pregnant: let them decide
    queuePopup(() => pregnancyCard(babyParent, { fling: true, cheatingOn: cheatingOn }));
  } else {
    // the stranger is pregnant: they decide (70% keep it), and the player learns next year
    (state.babies ||= []).push({ due: state.age + 1, keep: chance(0.7), other: babyParent });
  }
}

// =====================================================================================================
// 22. THE PARTNER SCREEN
// =====================================================================================================

/**
 * Relationships > your lover. Shows their profile, the usual relationship actions, Date, Break Up,
 * and the marriage actions (propose, wedding, divorce, birth control, make love).
 * `index` is their position in state.lovers. Used by other files.
 */
function openLover(index) {
  const lover = state.lovers[index];
  if (!lover) return openRelationships();
  const herHim = herOf(lover);
  const title = loverTitle(lover);
  const refresh = () => openLover(state.lovers.indexOf(lover));

  sTitle.textContent = title.toUpperCase();
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openRelationships;
  sList.innerHTML =
    `<div class="row sm" data-prof="1"><i class="lvc"></i><div class="t"><b>${lover.first} ${lover.last} <em>(Age ${loverAge(lover)})</em></b>${relBar(lover.rel)}</div>${DOTS}</div>` +
    `<div class="row sm" data-a="edit"><img src="rel/edit.png"><div class="t"><b>${FL_I18N.L("WAR_AND_EDIT")}</b><span>${FL_I18N.L("RELATIONSHIPS_AND_EDIT", { HER_HIM: herHim })}</span></div>${GOD_SEAL}</div>` +
    `<div class="sec">${FL_I18N.L("GAME_HTML_ACTIVITIES")}</div>` +
    relActRows(herHim, [
      ["date", "love/date.png", FL_I18N.L("RELATIONSHIPS_AND_DATE"), L("RELATIONSHIPS_AND_GO_ON_A_DATE_WITH", { HER_HIM: herHim })],
      ["breakup", "love/exes.png", L("RELATIONSHIPS_AND_BREAK_UP"), L("RELATIONSHIPS_AND_BREAK_UP_WITH", { HER_HIM: herHim })],
    ]);
  sList.querySelector("i.lvc").replaceWith(npcFace(lover.look, lover.g, loverAge(lover), moodOf(lover.rel), "face"));
  sList.scrollTop = 0;
  sList.querySelector("[data-prof]").onclick = () =>
    lover.celebDate ? celebProfile(lover, title) : profileCard(lover, loverAge(lover), `${lover.first} ${lover.last}`, title);

  bindRelActs(lover, { role: title, name: `${lover.first} ${lover.last}`, g: lover.g, age: loverAge(lover) }, refresh, {
    edit: () => godEdit(lover, { role: title, age: loverAge(lover), g: lover.g }, refresh),
    date: () => goOnDateNight(lover, title),
    breakup: () =>
      iosConfirm(FL_I18N.L("JOBS_AND_CONFIRM"), L("RELATIONSHIPS_AND_ARE_YOU_SURE_YOU_WANT_8", { FIRST: lover.first }), () => {
        toEx(lover);
        fx({ Happiness: -rint(2, 8) }, "");
        say(L("RELATIONSHIPS_AND_I_BROKE_UP_WITH", { FIRST: lover.first, LAST: lover.last }));
        screen.classList.remove("open");
        notice(FL_I18N.L("RELATIONSHIPS_AND_HEARTBREAK"), L("RELATIONSHIPS_AND_YOU_BROKE_UP_WITH", { FIRST: lover.first }), null, true);
      }),
  });

  addMarriageActions(lover);
}

/** Partner screen > Date. */
function goOnDateNight(lover, title) {
  const place = pickR(DATE_NIGHT_PLACES);
  lover.rel = clamp(lover.rel + relGain(lover, 8, 16));
  lover.seenAt = state.age;
  fx({ Happiness: +rint(3, 7) }, "");
  say(L("RELATIONSHIPS_AND_I_TOOK_MY_ON_A", { TO_LOWER_CASE: title.toLowerCase(), FIRST: lover.first, PLACE: place }));
  screen.classList.remove("open");
  notice(L("RELATIONSHIPS_AND_DATE_NIGHT"), L("RELATIONSHIPS_AND_YOU_TOOK_ON_A_DATE", { FIRST: lover.first, PLACE: place }), null, true);
}

/**
 * Adds the marriage rows to the partner screen that openLover just drew:
 *  married  -> Divorce (instead of Break Up)
 *  engaged  -> Wedding, Elope, Call Off Engagement
 *  dating   -> Propose (main partner only)
 *  adults   -> Birth Control (opposite sex only) and Make Love
 * Each row is slotted into the Activities list in alphabetical order.
 */
function addMarriageActions(lover) {
  const p = pronounsOf(lover);
  const rows = []; // [id, icon, title, subtitle, action]

  if (lover.married) {
    const breakUpRow = sList.querySelector('[data-a="breakup"]');
    if (breakUpRow) breakUpRow.remove();
    rows.push(["divorce", ICON_BROKEN_HEART, FL_I18N.L("RELATIONSHIPS_AND_DIVORCE"), FL_I18N.L("RELATIONSHIPS_AND_DIVORCE_2", { HIM: p.him }), () => divorceSpouse(lover)]);
  } else if (lover.bride) {
    rows.push(
      ["wedding", ICON_WEDDING, FL_I18N.L("SPEND_EVENTS_WEDDING"), L("RELATIONSHIPS_AND_PLAN_YOUR_WEDDING"), () => weddingCard(lover)],
      ["elope", "love/bride.png", FL_I18N.L("RELATIONSHIPS_AND_ELOPE"), L("RELATIONSHIPS_AND_ELOPE_WITH", { HIM: p.him }), () => elope(lover)],
      ["calloff", "love/exes.png", L("RELATIONSHIPS_AND_CALL_OFF_ENGAGEMENT"), L("RELATIONSHIPS_AND_CALL_OFF_THE_ENGAGEMENT"), () => callOffEngagement(lover)],
    );
  } else if (lover.main) {
    rows.push(["propose", ICON_RING, FL_I18N.L("MILEV_RESCUESWIMMERS_PROPOSE"), L("RELATIONSHIPS_AND_PROPOSE_TO", { HIM: p.him }), () => proposeCard(lover)]);
  }

  const bothAdults = (lover.main || lover.married) && state.age >= 18 && loverAge(lover) >= 18;
  if (bothAdults && lover.g !== BIO()) {
    rows.push(["bc", ICON_PILL, L("RELATIONSHIPS_AND_BIRTH_CONTROL"), L("RELATIONSHIPS_AND_DISCUSS_BIRTH_CONTROL"), () => birthControlCard(lover)]);
  }
  if (bothAdults) {
    rows.push(["makelove", ICON_HEART, L("RELATIONSHIPS_AND_MAKE_LOVE"), L("RELATIONSHIPS_AND_MAKE_LOVE_TO", { HIM: p.him }), () => makeLoveCard(lover)]);
  }

  rows.forEach(([id, icon, title, subtitle, action]) => {
    const html = `<div class="row sm" data-mg="${id}"><img src="${icon}"><div class="t"><b>${title}</b><span>${subtitle}</span></div>${DOTS}</div>`;
    // the action rows below the last section heading (not the profile row, not Edit)
    const lastHeading = [...sList.querySelectorAll(".sec")].pop();
    const actionRows = [...sList.querySelectorAll(".row.sm[data-a], .row.sm.dis, .row.sm[data-mg]")].filter(
      (rowEl) =>
        !rowEl.querySelector("[data-prof]") &&
        "edit" !== rowEl.dataset.a &&
        (!lastHeading || lastHeading.compareDocumentPosition(rowEl) & Node.DOCUMENT_POSITION_FOLLOWING),
    );
    const firstAfter = actionRows.find((rowEl) => (rowEl.querySelector("b") || {}).textContent > title);
    if (firstAfter) firstAfter.insertAdjacentHTML("beforebegin", html);
    else (actionRows[actionRows.length - 1] || sList.lastElementChild).insertAdjacentHTML("afterend", html);

    sList.querySelector(`[data-mg="${id}"]`).onclick = () => {
      play("choice");
      action();
    };
  });
}

// =====================================================================================================
// 23. PROPOSAL
// =====================================================================================================

/** Partner screen > Propose: pick a ring you own (or none) and a setting. */
function proposeCard(lover) {
  const p = pronounsOf(lover);
  const title = loverTitle(lover).toLowerCase();
  if (state.age < 18 || loverAge(lover) < 18) {
    return notice(FL_I18N.L("RELATIONSHIPS_AND_PROPOSAL"), L("RELATIONSHIPS_AND_YOU_BOTH_NEED_TO_BE"), null, true);
  }
  const myRings = (state.jewelry || []).filter((item) => "ring" === (item.noun || "ring"));
  const settings = shuffledCopy(PROPOSAL_SETTINGS).slice(0, 11);

  jCard({
    tag: loverTitle(lover),
    person: cardPerson(lover),
    iconSrc: ICON_RING,
    title: FL_I18N.L("RELATIONSHIPS_AND_PROPOSAL"),
    close: true,
    lead: L("RELATIONSHIPS_AND_PROPOSE_TO_YOUR_TODAY", { TITLE: title, FIRST: lover.first }),
    choices: [
      [
        L("RELATIONSHIPS_AND_PROPOSE_TO", { HIM: p.him }),
        // ring dropdown: 0 is "None", so ring n is myRings[n - 1]
        () => answerProposal(lover, myRings[dropdownValue("mgRing") - 1] || null, settings[dropdownValue("mgSet")]),
      ],
      [
        L("RELATIONSHIPS_AND_GO_RING_SHOPPING_FIRST"),
        () => {
          screen.classList.add("open");
          JEWELRY.openJeweler(false);
        },
      ],
    ],
  });
  addDropdownsToCard([
    ["mgRing", L("RELATIONSHIPS_AND_PICK_YOUR_RING"), [FL_I18N.L("JOBS_NONE"), ...myRings.map(ringLabel)], 0],
    ["mgSet", L("RELATIONSHIPS_AND_PICK_YOUR_SETTING"), settings.map((s) => s[0]), 0],
  ]);
}

/**
 * Do they say yes? It depends on:
 *  - the relationship, the setting, and the ring (no ring hurts; an expensive ring helps a lot;
 *    a fake ring may be spotted)
 *  - how long you've been together, how often they've said no before, and how crazy they are
 */
function answerProposal(lover, ring, setting) {
  const p = pronounsOf(lover);
  const title = loverTitle(lover).toLowerCase();
  const [, settingBonus, settingWords] = setting;

  let odds = lover.rel >= 90 ? 0.9 : lover.rel >= 70 ? 0.72 : lover.rel >= 40 ? 0.45 : 0.15;
  let spottedFake = false;
  odds += settingBonus;
  if (ring) {
    odds += Math.min(0.5, Math.max(0, 0.12 * Math.log10(Math.max(1, (ring.claim || 0) / localPrice(500)))));
    if (ring.fake && chance(ring.known ? 0.4 : 0.2)) {
      spottedFake = true;
      odds -= 0.35;
    }
  } else {
    odds -= 0.2;
  }
  odds += Math.min(0.1, 0.03 * Math.max(0, state.age - (lover.since ?? state.age)));
  odds -= 0.07 * (lover.rejected || 0);
  odds += (((lover.crazy ?? 50) - 50) / 500) * (chance(0.5) ? 1 : -1);
  // a really expensive real ring is almost a sure yes
  const ringValue = (ring && !spottedFake && ring.claim) || 0;
  if (ringValue >= localPrice(1e6)) odds = Math.max(odds, 0.9);
  else if (ringValue >= localPrice(1e5)) odds = Math.max(odds, 0.75);

  const saidYes = chance(Math.max(0.03, Math.min(0.97, odds)));
  const how = ring ? `with ${ringInSentence(ring)} ${settingWords}` : L("RELATIONSHIPS_AND_WITHOUT_A_RING", { SETTING_WORDS: settingWords });
  say(L("RELATIONSHIPS_AND_I_PROPOSED_TO", { FIRST: lover.first, HOW: how }));

  if (saidYes) {
    lover.bride = true;
    lover.rel = clamp(lover.rel + rint(5, 12));
    lover.engagedAt = state.age;
    fx({ Happiness: +rint(6, 12) }, "");
    if (ring) {
      // the ring now belongs to them
      const index = state.jewelry.indexOf(ring);
      if (index >= 0) state.jewelry.splice(index, 1);
      lover.ring = ring;
    }
    say(L("RELATIONSHIPS_AND_ACCEPTED_MY_MARRIAGE_PROPOSAL", { FIRST: lover.first }));
    screen.classList.remove("open");
    return notice(
      L("RELATIONSHIPS_AND_SAID_YES", { HE: p.He }),
      `${FL_I18N.L("RELATIONSHIPS_AND_YOU_PROPOSED_TO_YOUR", { TITLE: title, FIRST: lover.first, HOW: how })}<br><br>${FL_I18N.L("RELATIONSHIPS_AND_ACCEPTED_YOUR_MARRIAGE_PROPOSAL", { HE: p.He })}`,
      null,
      true,
    );
  }

  lover.rejected = (lover.rejected || 0) + 1;
  lover.rel = clamp(lover.rel - rint(5, 15));
  fx({ Happiness: -rint(4, 9) }, "");
  say(L("RELATIONSHIPS_AND_REJECTED_MY_MARRIAGE_PROPOSAL", { FIRST: lover.first }));
  const dumpedMe = lover.rel < 20 && chance(0.35);
  if (dumpedMe) {
    toEx(lover);
    say(L("RELATIONSHIPS_AND_BROKE_UP_WITH_ME", { FIRST: lover.first }));
  }
  closeMenuAndNotify(
    FL_I18N.L("RELATIONSHIPS_AND_OUCH"),
    `${FL_I18N.L("RELATIONSHIPS_AND_YOU_PROPOSED_TO_YOUR", { TITLE: title, FIRST: lover.first, HOW: how })}<br><br>${FL_I18N.L("RELATIONSHIPS_AND_REJECTED_YOUR_MARRIAGE_PROPOSAL", { HE: p.He, VALUE: spottedFake ? `<br><br>${FL_I18N.L("RELATIONSHIPS_AND_COULD_TELL_THE_RING_WAS", { HE: p.He })}` : "", VALUE_2: dumpedMe ? `<br><br>${FL_I18N.L("RELATIONSHIPS_AND_BROKE_UP_WITH_YOU", { HE: p.He })}` : "" })}`,
  );
}

/** Partner screen > Call Off Engagement. */
function callOffEngagement(lover) {
  iosConfirm(FL_I18N.L("JOBS_AND_CONFIRM"), L("RELATIONSHIPS_AND_ARE_YOU_SURE_YOU_WANT_9", { FIRST: lover.first }), () => {
    lover.bride = false;
    lover.rel = clamp(lover.rel - rint(10, 25));
    fx({ Happiness: -rint(2, 6) }, "");
    say(L("RELATIONSHIPS_AND_I_CALLED_OFF_MY_ENGAGEMENT", { FIRST: lover.first }));
    notice(L("RELATIONSHIPS_AND_ENGAGEMENT_OFF"), L("RELATIONSHIPS_AND_YOU_CALLED_OFF_YOUR_ENGAGEMENT", { FIRST: lover.first }), reopenLoverAfter(lover), true);
  });
}

// =====================================================================================================
// 24. WEDDING, ELOPING, PRENUP, AND SHARING MONEY
// =====================================================================================================

/**
 * The venues and honeymoons on offer this year (6 venues, "No honeymoon" + 9 trips), with prices.
 * Saved on the lover so the list doesn't change until the next birthday.
 */
function weddingOptionsFor(lover) {
  if (lover.wedOpts && lover.wedOpts.age === state.age) return lover.wedOpts;
  const withPrice = ([name, basePrice]) => [name, localPrice(Math.round(basePrice * (0.8 + 0.4 * Math.random())))];
  const venues = shuffledCopy(WEDDING_VENUES).slice(0, 6).map(withPrice);
  const honeymoons = [[L("RELATIONSHIPS_AND_NO_HONEYMOON"), 0], ...shuffledCopy(HONEYMOON_SPOTS).slice(0, 9).map(withPrice)];
  return (lover.wedOpts = { age: state.age, venues: venues, moons: honeymoons });
}

/**
 * Partner screen > Wedding: pick a venue and a honeymoon.
 * `picked` = { v: venue index, m: honeymoon index } to reopen the card with the same choices.
 */
function weddingCard(lover, picked = {}) {
  const title = loverTitle(lover).toLowerCase();
  const options = weddingOptionsFor(lover);
  if (state.age < 18 || loverAge(lover) < 18) {
    return notice(FL_I18N.L("SPEND_EVENTS_WEDDING"), L("RELATIONSHIPS_AND_YOU_BOTH_NEED_TO_BE_2"), null, true);
  }
  jCard({
    tag: loverTitle(lover),
    person: cardPerson(lover),
    iconSrc: ICON_WEDDING,
    title: L("RELATIONSHIPS_AND_WEDDING_PLANNING"),
    close: true,
    lead: `${FL_I18N.L("RELATIONSHIPS_AND_PLAN_YOUR_WEDDING_TO_YOUR", { TITLE: title, FIRST: lover.first })}<br><br>${FL_I18N.L("RELATIONSHIPS_AND_WHAT_WILL_YOU_CHOOSE")}`,
    choices: [
      [
        L("RELATIONSHIPS_AND_SELECT_PLAN"),
        () => setTimeout(() => confirmWeddingPlan(lover, dropdownValue("mgVenue"), dropdownValue("mgMoon")), 50),
      ],
    ],
  });
  addDropdownsToCard([
    ["mgVenue", L("RELATIONSHIPS_AND_PICK_YOUR_VENUE"), options.venues.map((v) => v[0]), picked.v ?? 0],
    ["mgMoon", L("RELATIONSHIPS_AND_PICK_YOUR_HONEYMOON"), options.moons.map((m) => m[0]), picked.m ?? 1],
  ]);
}

/** Shows the total cost of the chosen plan: Do it / Edit the plan / Actually, never mind. */
function confirmWeddingPlan(lover, venueIndex, honeymoonIndex) {
  const p = pronounsOf(lover);
  const options = weddingOptionsFor(lover);
  const [venue, venuePrice] = options.venues[venueIndex];
  const [honeymoon, honeymoonPrice] = options.moons[honeymoonIndex];
  const total = venuePrice + honeymoonPrice;
  const editPlan = () => weddingCard(lover, { v: venueIndex, m: honeymoonIndex });

  jCard({
    tag: loverTitle(lover),
    person: cardPerson(lover),
    iconSrc: ICON_WEDDING,
    title: FL_I18N.L("SPEND_EVENTS_WEDDING"),
    close: true,
    lead: L("RELATIONSHIPS_AND_YOU_HAVE_CHOSEN_TO_MARRY", { FIRST: lover.first, LAST: lover.last, ARTICLE_FOR: articleFor(venue), TO_LOWER_CASE: venue.toLowerCase(), VALUE: honeymoonPrice ? FL_I18N.L("RELATIONSHIPS_AND_AND_TAKE_TO_FOR_YOUR", { HIM: p.him, SHORT_PLACE_NAME: shortPlaceName(honeymoon) }) : FL_I18N.L("RELATIONSHIPS_AND_AND_SKIP_THE_HONEYMOON") }),
    rows: [[FL_I18N.L("JOBS_AND_COST"), usd(total)]],
    choices: [
      [
        L("MILEV_RANGERS_DO_IT"),
        () => {
          if (state.money < total) {
            return notice(L("MY_JOB_NOT_ENOUGH_MONEY"), L("RELATIONSHIPS_AND_YOU_CAN_T_AFFORD_THIS", { USD: usd(total) }), editPlan, true);
          }
          setTimeout(
            () =>
              prenupStep(lover, (signed) =>
                holdWedding(lover, { venue: venue, moon: honeymoonPrice ? honeymoon : null, cost: total }, signed),
              ),
            50,
          );
        },
      ],
      [L("RELATIONSHIPS_AND_EDIT_THE_PLAN"), () => setTimeout(editPlan, 50)],
      [L("RELATIONSHIPS_AND_ACTUALLY_NEVER_MIND"), () => {}],
    ],
  });
}

/** Partner screen > Elope: a free courthouse wedding, if they agree to skip the big day. */
function elope(lover) {
  const p = pronounsOf(lover);
  if (state.age < 18 || loverAge(lover) < 18) {
    return notice(FL_I18N.L("RELATIONSHIPS_AND_ELOPE"), L("RELATIONSHIPS_AND_YOU_BOTH_NEED_TO_BE_2"), null, true);
  }
  const odds = Math.max(0.1, Math.min(0.85, 0.3 + lover.rel / 250 - Math.abs((lover.crazy ?? 50) - 50) / 500));
  if (!chance(odds)) {
    lover.rel = clamp(lover.rel - rint(3, 8));
    say(L("RELATIONSHIPS_AND_I_ASKED_TO_ELOPE_BUT", { FIRST: lover.first, HE: p.he }));
    return closeMenuAndNotify(
      L("RELATIONSHIPS_AND_NOT_LIKE_THIS"),
      `${FL_I18N.L("RELATIONSHIPS_AND_YOUR_REFUSED_TO_ELOPE_WITH", { TO_LOWER_CASE: loverTitle(lover).toLowerCase(), FIRST: lover.first })}<br><br>${FL_I18N.L("RELATIONSHIPS_AND_WANTS_A_REAL_WEDDING", { HE: p.He })}`,
    );
  }
  prenupStep(lover, (signed) => holdWedding(lover, { venue: FL_I18N.L("RELATIONSHIPS_AND_COURTHOUSE"), moon: null, cost: 0, eloped: true }, signed));
}

/**
 * The prenup question before the wedding. Calls `next(prenupSigned)` if the wedding is still on.
 *  - If they are much richer than you, they usually ask YOU to sign (refusing may cancel the wedding).
 *  - Otherwise you decide whether to ask THEM (they may refuse, and might even call it off).
 */
function prenupStep(lover, next) {
  const p = pronounsOf(lover);
  const title = loverTitle(lover).toLowerCase();
  const myWorth = Math.round(myTotalNetWorth());
  const theirWorth = Math.round(lover.money || 0);
  const worthRows = [
    [L("RELATIONSHIPS_AND_YOUR_NET_WORTH"), usd(myWorth)],
    [L("RELATIONSHIPS_AND_NET_WORTH", { HIS: p.His }), usd(theirWorth)],
  ];

  if (theirWorth > Math.max(3 * myWorth, localPrice(5e4)) && chance(0.75)) {
    return jCard({
      tag: loverTitle(lover),
      person: cardPerson(lover),
      iconSrc: ICON_PRENUP,
      title: FL_I18N.L("RELATIONSHIPS_AND_PRENUP"),
      surprise: true,
      rows: worthRows,
      lead: `${FL_I18N.L("RELATIONSHIPS_AND_YOUR_WANTS_YOU_TO_SIGN", { TITLE: title, FIRST: lover.first, HIM: p.him })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      choices: [
        [
          L("RELATIONSHIPS_AND_SIGN_THE_PRENUP"),
          () => {
            say(L("RELATIONSHIPS_AND_I_SIGNED_A_PRENUPTIAL_AGREEMENT", { FIRST: lover.first }));
            next(true);
          },
        ],
        [
          L("RELATIONSHIPS_AND_REFUSE_TO_SIGN"),
          () => {
            if (chance(0.5)) {
              say(L("RELATIONSHIPS_AND_I_REFUSED_TO_SIGN_S", { FIRST: lover.first, HE: p.he }));
              lover.rel = clamp(lover.rel - rint(8, 15));
              return closeMenuAndNotify(
                L("RELATIONSHIPS_AND_WEDDING_OFF"),
                L("RELATIONSHIPS_AND_YOU_REFUSED_TO_SIGN_THE", { TITLE: title, FIRST: lover.first }),
              );
            }
            say(L("RELATIONSHIPS_AND_I_REFUSED_TO_SIGN_S_2", { FIRST: lover.first }));
            next(false);
          },
        ],
      ],
    });
  }

  jCard({
    tag: loverTitle(lover),
    person: cardPerson(lover),
    iconSrc: ICON_PRENUP,
    title: FL_I18N.L("RELATIONSHIPS_AND_PRENUP"),
    surprise: true,
    rows: worthRows,
    lead: `${FL_I18N.L("RELATIONSHIPS_AND_YOU_RE_THINKING_ABOUT_WHETHER", { TITLE: title, FIRST: lover.first, HIM: p.him })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
    choices: [
      [
        L("RELATIONSHIPS_AND_MAKE_SIGN_A_PRENUP", { HIM: p.him }),
        () => {
          // they refuse more if you're much richer, less if they love you a lot
          const refuseOdds =
            0.25 +
            (myWorth > 5 * theirWorth ? 0.1 : 0) -
            (lover.rel >= 85 ? 0.12 : 0) +
            ((lover.willpower ?? 50) - 50) / 250 +
            ((lover.crazy ?? 50) - 50) / 400;
          if (chance(Math.max(0.05, Math.min(0.8, refuseOdds)))) {
            lover.rel = clamp(lover.rel - rint(5, 12));
            say(L("RELATIONSHIPS_AND_REFUSED_TO_SIGN_A_PRENUPTIAL", { FIRST: lover.first }));
            const calledOff = chance(0.25);
            if (calledOff) {
              lover.bride = false;
              say(L("RELATIONSHIPS_AND_CALLED_OFF_OUR_ENGAGEMENT", { FIRST: lover.first }));
            }
            return closeMenuAndNotify(
              L("RELATIONSHIPS_AND_NEVER_MIND_THEN"),
              L("RELATIONSHIPS_AND_YOUR_REFUSED_TO_SIGN_A", { TITLE: title, FIRST: lover.first, VALUE: calledOff ? `<br><br>${FL_I18N.L("RELATIONSHIPS_AND_CALLED_OFF_THE_ENGAGEMENT", { HE: p.He })}` : "" }),
            );
          }
          lover.rel = clamp(lover.rel - rint(0, 4));
          say(L("RELATIONSHIPS_AND_SIGNED_A_PRENUPTIAL_AGREEMENT", { FIRST: lover.first }));
          next(true);
        },
      ],
      [L("RELATIONSHIPS_AND_WE_DON_T_NEED_A"), () => next(false)],
    ],
  });
}

/** The wedding itself. plan = { venue, moon (honeymoon or null), cost, eloped }. */
function holdWedding(lover, plan, prenupSigned) {
  const p = pronounsOf(lover);
  if (plan.cost) {
    if (state.money < plan.cost) return closeMenuAndNotify(L("MY_JOB_NOT_ENOUGH_MONEY"), L("RELATIONSHIPS_AND_YOU_CAN_T_AFFORD_THIS_2"));
    state.money -= plan.cost;
    renderStats();
  }

  lover.bride = false;
  lover.married = true;
  lover.wasMarried = true;
  lover.main = true;
  state.spouse = lover;

  const myWorth = Math.round(myTotalNetWorth());
  const theyBrought = poolFinances(lover);
  // remembered for the divorce settlement
  lover.marriage = {
    age: state.age,
    prenup: !!prenupSigned,
    mine: myWorth,
    theirs: theyBrought.total,
    brought: theyBrought,
    settled: false,
  };
  lover.rel = clamp(lover.rel + rint(5, 12));
  fx({ Happiness: +rint(8, 15) }, "");

  const where = `${articleFor(plan.venue)} ${plan.venue.toLowerCase()}`;
  say(plan.eloped ? L("RELATIONSHIPS_AND_I_ELOPED_WITH", { FIRST: lover.first, LAST: lover.last }) : L("RELATIONSHIPS_AND_I_MARRIED_AT", { FIRST: lover.first, LAST: lover.last, WHERE: where }));
  if (plan.moon) say(L("RELATIONSHIPS_AND_WE_WENT_TO_FOR_OUR", { SHORT_PLACE_NAME: shortPlaceName(plan.moon) }));
  screen.classList.remove("open");
  renderStats();
  notice(
    L("RELATIONSHIPS_AND_JUST_MARRIED"),
    plan.eloped
      ? L("RELATIONSHIPS_AND_YOU_ELOPED_WITH", { FIRST: lover.first, LAST: lover.last })
      : L("RELATIONSHIPS_AND_YOU_MARRIED_AT", { FIRST: lover.first, LAST: lover.last, WHERE: where, VALUE: plan.moon ? `<br><br>${FL_I18N.L("RELATIONSHIPS_AND_YOU_TOOK_TO_FOR_YOUR", { HIM: p.him, SHORT_PLACE_NAME: shortPlaceName(plan.moon) })}` : "" }),
    null,
    true,
  );
}

/**
 * When you marry, your spouse moves in and brings everything they own:
 * their cash goes into your money, their home becomes one of your properties, and they often bring a car.
 * Returns what they brought, so a divorce can give it back.
 */
function poolFinances(spouse) {
  const homeKit = window.HOME_KIT;
  const brought = { cash: Math.round(spouse.money || 0), props: [], cars: [], house: spouse.house, total: 0 };
  state.money += brought.cash;
  spouse.money = 0;

  if (homeKit && spouse.house && !/parents/i.test(spouse.house)) {
    const houseName = spouse.house.split(" at ")[0];
    const houseType =
      homeKit.HOUSES().find((h) => h[1] === houseName) || homeKit.HOUSES().find((h) => h[2] < 15e4);
    if (houseType) {
      const home = homeKit.makeListing(houseType, false);
      home.addr = spouse.house.split(" at ")[1] || home.addr;
      home.yearsLeft = 0;
      home.fromSpouse = true;
      state.props.push(home);
      brought.props.push(home);
    }
  }

  if (homeKit && loverAge(spouse) >= 18 && (brought.cash > localPrice(4e3) || brought.props.length) && chance(0.8)) {
    const car = homeKit.giftCar(
      Math.max(localPrice(3e3), Math.min(0.4 * brought.cash + localPrice(8e3), localPrice(4e5))),
    );
    if (car) {
      car.loanYears = 0;
      car.fromSpouse = true;
      state.cars.push(car);
      brought.cars.push(car);
    }
  }

  spouse.house = L("RELATIONSHIPS_AND_LIVES_WITH_YOU");
  brought.total =
    brought.cash +
    brought.props.reduce((sum, home) => sum + homeKit.propValue(home), 0) +
    brought.cars.reduce((sum, car) => sum + homeKit.carValue(car), 0);
  if (brought.cash) say(L("RELATIONSHIPS_AND_AND_I_COMBINED_OUR_FINANCES", { FIRST: spouse.first }));
  return brought;
}

/**
 * On divorce, your spouse takes back what they brought into the marriage (their home, their car,
 * and their cash, as much as you still have). Returns { took: [descriptions], short: cash you
 * couldn't pay back, cash: cash paid back }.
 */
function unpoolFinances(spouse) {
  const brought = spouse.marriage && spouse.marriage.brought;
  const took = [];
  if (!brought) return { took: took, short: 0, cash: 0 };

  brought.props.forEach((home) => {
    const index = state.props.indexOf(home);
    if (index >= 0) {
      state.props.splice(index, 1);
      took.push(`the ${home.name.toLowerCase()}`);
    }
  });
  brought.cars.forEach((car) => {
    const index = state.cars.indexOf(car);
    if (index >= 0) {
      state.cars.splice(index, 1);
      took.push("the " + (car.make ? `${car.make} ${car.model}` : "car"));
    }
  });
  const cashBack = Math.min(state.money, brought.cash);
  state.money -= cashBack;
  if (cashBack) took.push(usd(cashBack));
  spouse.money = (spouse.money || 0) + cashBack;
  spouse.house = brought.house || L("RELATIONSHIPS_AND_LIVES_WITH_PARENTS");
  return { took: took, short: brought.cash - cashBack, cash: cashBack };
}

// =====================================================================================================
// 25. DIVORCE
// =====================================================================================================

/**
 * Splits everything and ends the marriage. Returns what happened (for the notice), or null if this
 * marriage was already settled.
 *  - Without a prenup, everything is split 50/50.
 *  - With a prenup, each keeps what they had before, and only what was gained since is split.
 *  - If you owe money, it comes from your cash, then investments, then your properties (sold).
 */
function settleDivorce(spouse) {
  const marriage = spouse.marriage || { prenup: false, mine: 0, theirs: 0 };
  if (marriage.settled) return null;

  const returned = marriage.brought ? unpoolFinances(spouse) : { took: [], short: 0, cash: 0 };
  const theirMoney = Math.round(spouse.money || 0);
  const myWorth = Math.round(myTotalNetWorth());
  const theirOwnMoney = theirMoney - returned.cash;
  const together = myWorth - returned.short + theirOwnMoney;

  let myFairShare;
  if (marriage.brought) {
    const keptBeforeMarriage = Math.min(marriage.mine, myWorth - returned.short);
    myFairShare = marriage.prenup ? keptBeforeMarriage + (together - keptBeforeMarriage) / 2 : together / 2;
  } else {
    myFairShare = marriage.prenup ? marriage.mine + (together - marriage.mine - marriage.theirs) / 2 : together / 2;
  }

  let iOwe = Math.round(myWorth - myFairShare);
  let paid = 0;
  let received = 0;
  const propertiesLost = [];
  if (iOwe > 0) {
    let stillOwed = iOwe;
    const fromCash = Math.min(state.money, stillOwed);
    state.money -= fromCash;
    stillOwed -= fromCash;
    paid += fromCash;
    if (stillOwed > 0 && window.INVEST && INVEST.takeValue) {
      const fromInvestments = INVEST.takeValue(stillOwed);
      stillOwed -= fromInvestments;
      paid += fromInvestments;
    }
    // most expensive properties go first; any extra from the sale comes back to you
    for (const home of [...state.props].sort((a, b) => b.price - a.price)) {
      if (stillOwed <= 0) break;
      const saleValue = Math.round(home.price * (0.8 + home.cond / 250));
      state.props.splice(state.props.indexOf(home), 1);
      propertiesLost.push(home.name.toLowerCase());
      if (saleValue > stillOwed) state.money += saleValue - stillOwed;
      paid += Math.min(saleValue, stillOwed);
      stillOwed -= saleValue;
    }
  } else {
    received = Math.min(-iOwe, theirOwnMoney);
    state.money += received;
  }

  spouse.money = Math.max(0, Math.round(theirMoney + paid - received));
  marriage.settled = true;
  spouse.married = false;
  spouse.bride = false;
  state.spouse = null;
  toEx(spouse);
  renderStats();
  return { paid: Math.round(paid), got: received, gave: propertiesLost, took: returned.took, prenup: marriage.prenup };
}

/** The rows under a divorce notice: what they took back, what you paid or got, prenup, properties lost. */
const divorceSummaryRows = (result, p) => [
  ...(result.took && result.took.length ? [[L("RELATIONSHIPS_AND_TOOK_BACK", { HE: p.He }), result.took.join(", ")]] : []),
  [result.got ? L("RELATIONSHIPS_AND_YOU_RECEIVED") : L("RELATIONSHIPS_AND_YOU_PAID"), usd(result.got || result.paid)],
  [FL_I18N.L("RELATIONSHIPS_AND_PRENUP"), result.prenup ? FL_I18N.L("WAR_AND_YES") : L("WAR_AND_NO")],
  ...(result.gave.length ? [[FL_I18N.L("RELATIONSHIPS_AND_GOT", { HE: p.He }), FL_I18N.L("RELATIONSHIPS_AND_YOUR", { JOIN: result.gave.join(", ") })]] : []),
];

/** One diary line about the money side of a divorce. */
const divorceMoneyLine = (spouse, result) =>
  result.got
    ? L("RELATIONSHIPS_AND_I_RECEIVED_IN_THE_DIVORCE", { USD: usd(result.got) })
    : result.paid
      ? L("RELATIONSHIPS_AND_I_PAID_IN_THE_DIVORCE", { FIRST: spouse.first, USD: usd(result.paid) })
      : L("RELATIONSHIPS_AND_NEITHER_OF_US_OWED_THE");

/** Partner screen > Divorce (the player asks for it). */
function divorceSpouse(spouse) {
  const p = pronounsOf(spouse);
  const title = loverTitle(spouse).toLowerCase();
  iosConfirm(FL_I18N.L("JOBS_AND_CONFIRM"), L("RELATIONSHIPS_AND_ARE_YOU_SURE_YOU_WANT_10", { FIRST: spouse.first }), () => {
    const result = settleDivorce(spouse);
    if (!result) return;
    fx({ Happiness: -rint(4, 10) }, "");
    say(L("RELATIONSHIPS_AND_I_DIVORCED_MY", { TITLE: title, FIRST: spouse.first }));
    say(divorceMoneyLine(spouse, result));
    screen.classList.remove("open");
    notice(FL_I18N.L("RELATIONSHIPS_AND_DIVORCED"), L("RELATIONSHIPS_AND_YOU_DIVORCED_YOUR", { TITLE: title, FIRST: spouse.first }), null, true, labeledRowsTable(divorceSummaryRows(result, p)));
  });
}

/** The yearly chance (0 to 0.75) that your spouse asks for a divorce. */
function divorceRisk(spouse) {
  let percent = spouse.rel < 20 ? 30 : spouse.rel < 40 ? 12 : spouse.rel < 60 ? 3 : 0;
  if (spouse.discoveredCheating) percent += 20;
  if (spouse.unresolvedArgument) percent += 8;
  if ((spouse.unhappyYears || 0) >= 3) percent += 10;
  if (spouse.rel > 85) percent -= 10;
  return Math.max(0, Math.min(75, percent)) / 100;
}

/** Your spouse wants a divorce. You can accept, or beg them to stay. Used by other files. */
function spouseAsksForDivorce(spouse) {
  const p = pronounsOf(spouse);
  const title = loverTitle(spouse).toLowerCase();
  const yearsMarried = state.age - (spouse.marriage ? spouse.marriage.age : state.age);
  const reason = spouse.discoveredCheating
    ? L("RELATIONSHIPS_AND_CAN_T_GET_PAST_YOUR", { HE: p.He })
    : (spouse.unhappyYears || 0) >= 3
      ? L("RELATIONSHIPS_AND_SAYS_HASN_T_BEEN_HAPPY", { HE: p.He, HE_2: p.he })
      : any([
          L("RELATIONSHIPS_AND_SAYS_THE_MARRIAGE_HAS_BECOME", { HE: p.He }),
          L("RELATIONSHIPS_AND_SAYS_YOU_TWO_HAVE_GROWN", { HE: p.He }),
          L("RELATIONSHIPS_AND_SAYS_NEEDS_A_FRESH_START", { HE: p.He, HE_2: p.he }),
        ]);
  const acceptDivorce = () => {
    const result = settleDivorce(spouse);
    if (!result) return;
    fx({ Happiness: -rint(6, 12) }, "");
    say(L("RELATIONSHIPS_AND_MY_DIVORCED_ME", { TITLE: title, FIRST: spouse.first }));
    say(divorceMoneyLine(spouse, result));
    notice(FL_I18N.L("RELATIONSHIPS_AND_DIVORCED"), L("RELATIONSHIPS_AND_YOUR_DIVORCED_YOU", { TITLE: title, FIRST: spouse.first }), null, true, labeledRowsTable(divorceSummaryRows(result, p)));
  };

  jCard({
    tag: loverTitle(spouse),
    person: cardPerson(spouse, "sad"),
    iconSrc: ICON_BROKEN_HEART,
    title: FL_I18N.L("RELATIONSHIPS_AND_DIVORCE"),
    surprise: true,
    lead: `${FL_I18N.L("RELATIONSHIPS_AND_YOUR_HAS_DECIDED_TO_DIVORCE", { TITLE: title, FIRST: spouse.first, YEARS_MARRIED: yearsMarried, VALUE: 1 === yearsMarried ? "" : "s" })}<br><br>${reason}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
    choices: [
      [L("MILEV_GENERAL_ACCEPT_IT"), acceptDivorce],
      [
        L("RELATIONSHIPS_AND_BEG_TO_STAY", { HIM: p.him }),
        () => {
          if (chance(Math.min(0.6, 0.2 + spouse.rel / 250))) {
            spouse.rel = clamp(spouse.rel + rint(5, 12));
            spouse.unhappyYears = 0;
            say(L("RELATIONSHIPS_AND_I_BEGGED_NOT_TO_DIVORCE", { FIRST: spouse.first, HE: p.he }));
            return notice(L("MILEV_RANGERS_SECOND_CHANCE"), L("RELATIONSHIPS_AND_AGREED_TO_GIVE_YOUR_MARRIAGE", { FIRST: spouse.first }), null, true);
          }
          acceptDivorce();
        },
      ],
    ],
  });
}

/**
 * Ends things with a lover after a fight: a divorce if married, a breakup otherwise.
 *  reason      extra sentence for the notice when THEY leave ("He can't forgive you for cheating.")
 *  iEndedIt    true if the player is the one leaving
 */
function splitUp(lover, reason, iEndedIt) {
  const p = pronounsOf(lover);
  const title = loverTitle(lover).toLowerCase();
  const extra = reason ? `<br><br>${reason}` : "";

  if (lover.married) {
    const result = settleDivorce(lover);
    if (!result) return;
    say(iEndedIt ? L("RELATIONSHIPS_AND_I_DIVORCED_MY", { TITLE: title, FIRST: lover.first }) : L("RELATIONSHIPS_AND_MY_DIVORCED_ME", { TITLE: title, FIRST: lover.first }));
    return notice(
      FL_I18N.L("RELATIONSHIPS_AND_DIVORCED"),
      iEndedIt ? L("RELATIONSHIPS_AND_YOU_DIVORCED_YOUR", { TITLE: title, FIRST: lover.first }) : L("RELATIONSHIPS_AND_YOUR_DIVORCED_YOU_2", { TITLE: title, FIRST: lover.first, EXTRA: extra }),
      null,
      true,
      labeledRowsTable(divorceSummaryRows(result, p)),
    );
  }

  toEx(lover);
  say(iEndedIt ? L("RELATIONSHIPS_AND_I_BROKE_UP_WITH_MY", { TITLE: title, FIRST: lover.first }) : L("RELATIONSHIPS_AND_MY_BROKE_UP_WITH_ME", { TITLE: title, FIRST: lover.first }));
  notice(
    FL_I18N.L("RELATIONSHIPS_AND_HEARTBREAK"),
    iEndedIt ? L("RELATIONSHIPS_AND_YOU_BROKE_UP_WITH_YOUR", { TITLE: title, FIRST: lover.first }) : L("RELATIONSHIPS_AND_YOUR_BROKE_UP_WITH_YOU", { TITLE: title, FIRST: lover.first, EXTRA: extra }),
    null,
    true,
  );
}

// =====================================================================================================
// 26. BIRTH CONTROL, MAKING LOVE, AND PREGNANCY
// =====================================================================================================

/** Whether a female partner is on birth control. Decided at random the first time (80%, 45% if married). */
const partnerOnBirthControl = (lover) => {
  if (null == lover.bc) lover.bc = chance(lover.married ? 0.45 : 0.8);
  return lover.bc;
};

/** Whether birth control stops a pregnancy with this lover (the woman of the two is on it). */
const birthControlInUse = (lover) =>
  "f" === BIO() ? !!state.bc : "f" === lover.g && partnerOnBirthControl(lover);

/**
 * Partner screen > Birth Control.
 *  - A female player starts or stops taking it herself.
 *  - A male player asks his partner to start or stop. Asking her to stop very early in the
 *    relationship (less than 2 years, not engaged) makes her angry and may end things.
 */
function birthControlCard(lover) {
  const p = pronounsOf(lover);
  const title = loverTitle(lover).toLowerCase();
  const backToLover = reopenLoverAfter(lover);
  const yearsTogether = state.age - (lover.since ?? state.age - 2);

  if ("f" === BIO()) {
    const onIt = !!state.bc;
    return jCard({
      tag: loverTitle(lover),
      person: cardPerson(lover),
      iconSrc: ICON_PILL,
      title: L("RELATIONSHIPS_AND_BIRTH_CONTROL"),
      close: backToLover,
      lead: L("RELATIONSHIPS_AND_YOU_ARE_CURRENTLY_ON_BIRTH", { VALUE: onIt ? "" : "not " }),
      choices: [
        [
          onIt ? L("RELATIONSHIPS_AND_STOP_TAKING_BIRTH_CONTROL") : L("RELATIONSHIPS_AND_START_TAKING_BIRTH_CONTROL"),
          () => {
            state.bc = !onIt;
            say(onIt ? L("RELATIONSHIPS_AND_I_STOPPED_TAKING_BIRTH_CONTROL") : L("RELATIONSHIPS_AND_I_STARTED_TAKING_BIRTH_CONTROL"));
            notice(
              L("RELATIONSHIPS_AND_BIRTH_CONTROL"),
              onIt ? L("RELATIONSHIPS_AND_YOU_STOPPED_TAKING_BIRTH_CONTROL") : L("RELATIONSHIPS_AND_YOU_STARTED_TAKING_BIRTH_CONTROL"),
              backToLover,
              true,
            );
          },
        ],
      ],
    });
  }

  if ("f" !== lover.g) {
    return notice(L("RELATIONSHIPS_AND_BIRTH_CONTROL"), L("RELATIONSHIPS_AND_NEITHER_YOU_NOR_YOUR_CAN", { TITLE: title, FIRST: lover.first }), null, true);
  }

  const sheIsOnIt = partnerOnBirthControl(lover);
  const askHerToStop = () => {
    if (!lover.married && !lover.bride && yearsTogether < 2) {
      // way too early in the relationship
      lover.rel = clamp(lover.rel - rint(10, 20));
      say(
        L("RELATIONSHIPS_AND_I_ASKED_MY_TO_STOP", { TITLE: title, FIRST: lover.first, HE: p.He }),
      );
      if (lover.rel < 20 && chance(0.4)) {
        toEx(lover);
        say(L("RELATIONSHIPS_AND_BROKE_UP_WITH_ME", { FIRST: lover.first }));
        return notice(
          L("RELATIONSHIPS_AND_WAY_TOO_SOON"),
          L("RELATIONSHIPS_AND_WAS_SO_FREAKED_OUT_THAT", { FIRST: lover.first, HIM: p.him, HE: p.he }),
          null,
          true,
        );
      }
      return notice(
        L("RELATIONSHIPS_AND_WAY_TOO_SOON"),
        L("RELATIONSHIPS_AND_GOT_MAD_THAT_YOU_ASKED", { FIRST: lover.first, HIM: p.him }),
        backToLover,
        true,
      );
    }
    if (chance(Math.min(0.9, lover.rel / 100 + (lover.married ? 0.3 : 0.1)))) {
      lover.bc = false;
      lover.rel = clamp(lover.rel + rint(1, 4));
      say(L("RELATIONSHIPS_AND_MY_AGREED_TO_STOP_TAKING", { TITLE: title, FIRST: lover.first }));
      return notice(L("RELATIONSHIPS_AND_BABY_FEVER"), L("RELATIONSHIPS_AND_AGREED_TO_STOP_TAKING_BIRTH", { FIRST: lover.first }), backToLover, true);
    }
    lover.rel = clamp(lover.rel - rint(3, 8));
    say(L("RELATIONSHIPS_AND_I_ASKED_MY_TO_STOP_2", { TITLE: title, FIRST: lover.first, HE: p.he }));
    notice(L("RELATIONSHIPS_AND_NOT_READY"), L("RELATIONSHIPS_AND_ISN_T_READY_TO_STOP", { FIRST: lover.first }), backToLover, true);
  };
  const askHerToStart = () => {
    if (chance(0.75)) {
      lover.bc = true;
      say(L("RELATIONSHIPS_AND_MY_AGREED_TO_GO_ON", { TITLE: title, FIRST: lover.first }));
      return notice(FL_I18N.L("RELATIONSHIPS_AND_PROTECTED"), L("RELATIONSHIPS_AND_AGREED_TO_GO_ON_BIRTH", { FIRST: lover.first }), backToLover, true);
    }
    lover.rel = clamp(lover.rel - rint(2, 6));
    say(L("RELATIONSHIPS_AND_I_ASKED_MY_TO_GO", { TITLE: title, FIRST: lover.first, HE: p.he }));
    notice(L("RELATIONSHIPS_AND_NOT_HAPPENING"), L("RELATIONSHIPS_AND_REFUSED_TO_GO_ON_BIRTH", { FIRST: lover.first }), backToLover, true);
  };

  jCard({
    tag: loverTitle(lover),
    person: cardPerson(lover),
    iconSrc: ICON_PILL,
    title: L("RELATIONSHIPS_AND_BIRTH_CONTROL"),
    close: backToLover,
    lead: L("RELATIONSHIPS_AND_YOUR_IS_CURRENTLY_ON_BIRTH", { TITLE: title, FIRST: lover.first, VALUE: sheIsOnIt ? "" : "not " }),
    choices: [
      [
        sheIsOnIt ? L("RELATIONSHIPS_AND_ASK_TO_STOP_TAKING_BIRTH", { HIM: p.him }) : L("RELATIONSHIPS_AND_ASK_TO_GO_ON_BIRTH", { HIM: p.him }),
        () => {
          screen.classList.remove("open");
          sheIsOnIt ? askHerToStop() : askHerToStart();
        },
      ],
    ],
  });
}

/**
 * The chance of a pregnancy each time you make love (0 to 0.7).
 * Zero for same-sex couples, when a baby is already on the way, when birth control is in use,
 * or when the one who'd carry the baby is under 16 or over 45.
 * Otherwise 30% without protection (3% with), changed by fertility and dropping with age.
 */
function pregnancyOdds(lover, usedProtection) {
  if (lover.g === BIO() || (state.babies || []).length || birthControlInUse(lover)) return 0;
  const iCarryTheBaby = "f" === BIO();
  const motherAge = iCarryTheBaby ? state.age : loverAge(lover);
  if (motherAge < 16 || motherAge > 45) return 0;
  const fertility = iCarryTheBaby
    ? state.attrs && null != state.attrs.Fertility
      ? state.attrs.Fertility
      : 50
    : (lover.fertility ??= rint(20, 100));
  const ageFactor = motherAge <= 30 ? 1 : motherAge <= 35 ? 0.8 : motherAge <= 40 ? 0.5 : 0.2;
  return Math.min(0.7, (usedProtection ? 0.03 : 0.3) * Math.max(0.2, fertility / 50) * ageFactor);
}

/** Partner screen > Make Love: asks whether to use protection. */
function makeLoveCard(lover) {
  const title = loverTitle(lover).toLowerCase();
  if (state.age < 18 || loverAge(lover) < 18) return notice(L("RELATIONSHIPS_AND_MAKE_LOVE"), L("RELATIONSHIPS_AND_YOU_BOTH_NEED_TO_BE_3"), null, true);
  jCard({
    tag: loverTitle(lover),
    person: cardPerson(lover),
    iconSrc: ICON_HEART,
    title: L("RELATIONSHIPS_AND_MAKE_LOVE"),
    surprise: true,
    close: true,
    lead: `${FL_I18N.L("RELATIONSHIPS_AND_THINGS_ARE_HEATING_UP_WITH", { TITLE: title, FIRST: lover.first })}<br><br>${FL_I18N.L("RELATIONSHIPS_AND_WILL_YOU_USE_PROTECTION")}`,
    choices: [
      [L("RELATIONSHIPS_AND_USE_PROTECTION"), () => makeLove(lover, true)],
      [L("RELATIONSHIPS_AND_DON_T_USE_PROTECTION"), () => makeLove(lover, false)],
    ],
  });
}

/**
 * Making love with your partner: relationship and happiness go up (the relationship only by 1 if you
 * already did it this year), the first time is "Rite of passage", and there's a chance of a pregnancy.
 */
function makeLove(lover, usedProtection) {
  const p = pronounsOf(lover);
  const title = loverTitle(lover).toLowerCase();
  const isFirstTime =
    !state.notVirgin &&
    !(state.lovers || []).some((other) => other.intimate) &&
    !(state.exes || []).some((other) => other.intimate);
  const myEnjoyment = rint(20, 100);
  const theirEnjoyment = rint(20, 100);

  lover.intimate = true;
  state.notVirgin = true;
  lover.rel = clamp(lover.rel + (lover.lovedAt === state.age ? 1 : rint(3, 8)));
  lover.lovedAt = state.age;
  fx({ Happiness: +rint(3, 8) }, "");
  hookupSound();
  screen.classList.remove("open");
  say(
    isFirstTime
      ? L("RELATIONSHIPS_AND_I_LOST_MY_VIRGINITY_TO", { TITLE: title, FIRST: lover.first })
      : L("RELATIONSHIPS_AND_I_MADE_LOVE_TO_MY", { TITLE: title, FIRST: lover.first, VALUE: usedProtection ? "" : FL_I18N.L("RELATIONSHIPS_AND_WITHOUT_PROTECTION") }),
  );

  const gotPregnant = chance(pregnancyOdds(lover, usedProtection));
  notice(
    isFirstTime ? L("RELATIONSHIPS_AND_RITE_OF_PASSAGE") : any([FL_I18N.L("RELATIONSHIPS_AND_STEAMY"), L("RELATIONSHIPS_AND_HOT_STUFF"), L("RELATIONSHIPS_AND_SPARKS_FLEW")]),
    isFirstTime ? L("RELATIONSHIPS_AND_YOU_LOST_YOUR_VIRGINITY_TO", { TITLE: title, FIRST: lover.first }) : L("RELATIONSHIPS_AND_YOU_MADE_LOVE_TO_YOUR", { TITLE: title, FIRST: lover.first }),
    gotPregnant ? () => queuePopup(() => pregnancyCard(lover, { partner: lover })) : reopenLoverAfter(lover),
    true,
    enjoymentBars(p.His, myEnjoyment, theirEnjoyment),
  );
}

/** The player's current spouse or main partner, other than `notThisOne`. */
const currentPartnerOtherThan = (notThisOne) =>
  (state.spouse && !state.spouse.dead && state.spouse.married ? state.spouse : null) ||
  (state.lovers || []).find(
    (lover) =>
      lover.main &&
      lover !== notThisOne &&
      !(notThisOne && lover.first === notThisOne.first && lover.last === notThisOne.last),
  );

/**
 * Someone is pregnant. `other` is the other parent. Options:
 *  partner  the other parent is your partner (changes the wording)
 *  fling    it was a one night stand (if the player has a partner, the baby isn't theirs)
 * A male player decides with his partner; a female player decides herself.
 * A kept baby goes into state.babies and is born next year (see "Every year").
 */
function pregnancyCard(other, options = {}) {
  const iAmPregnant = "f" === BIO();
  const p = pronounsOf(other);
  const expectBaby = (keep, role, extra = {}) =>
    (state.babies ||= []).push({
      due: state.age + 1,
      keep: keep,
      role: role,
      other: { first: other.first, last: other.last, g: other.g, look: other.look },
      ...extra,
    });

  if (!iAmPregnant) {
    // a male player: his partner is pregnant
    const title = loverTitle(other).toLowerCase();
    say(L("RELATIONSHIPS_AND_MY_IS_PREGNANT_WITH_MY", { TITLE: title, FIRST: other.first }));
    return jCard({
      tag: FL_I18N.L("RELATIONSHIPS_AND_FERTILITY"),
      iconSrc: ICON_PREGNANT,
      title: FL_I18N.L("RELATIONSHIPS_AND_PREGNANCY"),
      surprise: true,
      lead: `${FL_I18N.L("RELATIONSHIPS_AND_YOUR_IS_PREGNANT_WITH_YOUR", { TITLE: title, FIRST: other.first })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      choices: [
        [
          L("RELATIONSHIPS_AND_KEEP_THE_BABY"),
          () => {
            expectBaby(true, title);
            other.rel = clamp(other.rel + rint(3, 8));
            say(L("RELATIONSHIPS_AND_WE_DECIDED_TO_KEEP_THE"));
          },
        ],
        [
          L("RELATIONSHIPS_AND_DON_T_KEEP_THE_BABY"),
          () => {
            // 40% of the time she keeps it anyway, and is much more upset
            const sheAgrees = chance(0.6);
            other.rel = clamp(other.rel - rint(sheAgrees ? 2 : 10, sheAgrees ? 8 : 20));
            if (!sheAgrees) {
              expectBaby(true, title);
              say(L("RELATIONSHIPS_AND_I_ASKED_NOT_TO_KEEP", { FIRST: other.first, HE: p.he }));
              return notice(L("RELATIONSHIPS_AND_HER_CHOICE"), L("RELATIONSHIPS_AND_DECIDED_TO_KEEP_THE_BABY", { FIRST: other.first }), null, true);
            }
            say(L("RELATIONSHIPS_AND_WE_DECIDED_NOT_TO_KEEP"));
          },
        ],
      ],
    });
  }

  const partner = options.fling ? currentPartnerOtherThan(other) : null;
  if (partner) {
    // a female player is pregnant from a fling while she has a partner
    const partnerPronouns = pronounsOf(partner);
    const partnerTitle = loverTitle(partner).toLowerCase();
    const resemblance = rint(5, 100); // how much the baby looks like the fling: the more, the likelier it's noticed
    say(L("RELATIONSHIPS_AND_I_FOUND_OUT_I_M", { PARTNER_TITLE: partnerTitle }));
    return jCard({
      tag: FL_I18N.L("RELATIONSHIPS_AND_FERTILITY"),
      iconSrc: ICON_PREGNANT,
      title: FL_I18N.L("RELATIONSHIPS_AND_PREGNANCY"),
      surprise: true,
      bars: [[L("RELATIONSHIPS_AND_FLING_S_SIMILARNESS"), resemblance]],
      lead: `${FL_I18N.L("RELATIONSHIPS_AND_YOU_ARE_PREGNANT_BUT_IT", { PARTNER_TITLE: partnerTitle })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
      choices: [
        [
          L("RELATIONSHIPS_AND_CONFESS_EVERYTHING"),
          () => {
            say(L("RELATIONSHIPS_AND_I_CONFESSED_TO_MY_THAT", { PARTNER_TITLE: partnerTitle, FIRST: partner.first, HIS: partnerPronouns.his }));
            setTimeout(() => partnerHearsConfession(partner, other, expectBaby), 60);
          },
        ],
        [
          L("RELATIONSHIPS_AND_DON_T_KEEP_THE_BABY"),
          () => {
            say(L("RELATIONSHIPS_AND_I_DECIDED_NOT_TO_KEEP"));
          },
        ],
        [
          L("RELATIONSHIPS_AND_LL_NEVER_FIND_OUT", { HE: partnerPronouns.He }),
          () => {
            // the partner may find out when the baby is born (see "Every year")
            expectBaby(true, partnerTitle, { secretFrom: partner.first, sim: resemblance });
            say(L("RELATIONSHIPS_AND_I_DECIDED_TO_KEEP_THE", { PARTNER_TITLE: partnerTitle }));
          },
        ],
      ],
    });
  }

  // a female player is pregnant: no partner to hide it from
  say(
    options.partner
      ? L("RELATIONSHIPS_AND_I_FOUND_OUT_I_M_2", { TO_LOWER_CASE: loverTitle(other).toLowerCase(), FIRST: other.first })
      : L("RELATIONSHIPS_AND_I_FOUND_OUT_I_M_3", { FIRST: other.first }),
  );
  jCard({
    tag: FL_I18N.L("RELATIONSHIPS_AND_FERTILITY"),
    iconSrc: ICON_PREGNANT,
    title: FL_I18N.L("RELATIONSHIPS_AND_PREGNANCY"),
    surprise: true,
    lead: options.partner
      ? `${FL_I18N.L("RELATIONSHIPS_AND_YOU_ARE_PREGNANT_WITH_YOUR", { TO_LOWER_CASE: loverTitle(other).toLowerCase(), FIRST: other.first })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`
      : `${FL_I18N.L("RELATIONSHIPS_AND_YOU_ARE_PREGNANT_WITH_S", { FIRST: other.first })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
    choices: [
      [
        L("RELATIONSHIPS_AND_KEEP_THE_BABY"),
        () => {
          expectBaby(true, options.partner ? loverTitle(other).toLowerCase() : "fling");
          say(L("RELATIONSHIPS_AND_I_DECIDED_TO_KEEP_THE_2"));
        },
      ],
      [L("RELATIONSHIPS_AND_DON_T_KEEP_THE_BABY"), () => say(L("RELATIONSHIPS_AND_I_DECIDED_NOT_TO_KEEP"))],
      [
        L("RELATIONSHIPS_AND_PUT_IT_UP_FOR_ADOPTION"),
        () => {
          expectBaby(false, "fling", { adopt: true });
          say(L("RELATIONSHIPS_AND_I_DECIDED_TO_PUT_THE"));
        },
      ],
    ],
  });
}

/**
 * After confessing a fling's baby: half the time your partner stays and offers to raise it,
 * otherwise they leave you.
 */
function partnerHearsConfession(partner, fling, expectBaby) {
  const p = pronounsOf(partner);
  const title = loverTitle(partner).toLowerCase();
  partner.rel = 0;
  partner.discoveredCheating = true;
  partner.unresolvedArgument = true;

  if (chance(0.5)) {
    return jCard({
      tag: loverTitle(partner),
      person: cardPerson(partner, "angry"),
      iconSrc: ICON_ANGRY,
      title: FL_I18N.L("FIGHT_EVENTS_ARGUMENT"),
      surprise: true,
      lead: `${FL_I18N.L("RELATIONSHIPS_AND_YOUR_IS_ARGUING_WITH_YOU", { TITLE: title, FIRST: partner.first, HIM: p.him })}<br><br>${FL_I18N.L("RELATIONSHIPS_AND_SAYS_THAT_STILL_LOVES_YOU", { HE: p.He, HE_2: p.he, HIS: p.his })}`,
      choices: [
        [L("RELATIONSHIPS_AND_DON_T_KEEP_THE_BABY"), () => say(L("RELATIONSHIPS_AND_I_DECIDED_NOT_TO_KEEP"))],
        [
          FL_I18N.L("RELATIONSHIPS_AND_THANK", { HIM: p.him }),
          () => {
            expectBaby(true, title, { other: { first: partner.first, last: partner.last, g: partner.g, look: partner.look } });
            partner.rel = rint(5, 15);
            say(L("RELATIONSHIPS_AND_MY_AGREED_TO_RAISE_THE", { TITLE: title, FIRST: partner.first, HIS: p.his }));
          },
        ],
      ],
    });
  }

  splitUp(partner, L("RELATIONSHIPS_AND_CAN_T_FORGIVE_YOU_FOR", { HE: p.He }));
  expectBaby(true, "fling", { other: { first: fling.first, last: fling.last, g: fling.g, look: fling.look } });
}

// =====================================================================================================
// 27. CHEATING
// =====================================================================================================

/** Your partner found out you cheated (with `withWho`, if known). Their relationship drops to 0. */
function caughtCheating(lover, withWho) {
  if (!state.lovers.includes(lover) && state.spouse !== lover) return;
  const p = pronounsOf(lover);
  const title = loverTitle(lover).toLowerCase();
  lover.rel = 0;
  lover.discoveredCheating = true;
  lover.unresolvedArgument = true;
  say(L("RELATIONSHIPS_AND_MY_FOUND_OUT_I_CHEATED", { TITLE: title, FIRST: lover.first, HIM: p.him }));

  jCard({
    tag: loverTitle(lover),
    person: cardPerson(lover, "angry"),
    iconSrc: ICON_ANGRY,
    title: FL_I18N.L("FIGHT_EVENTS_ARGUMENT"),
    surprise: true,
    lead: `${FL_I18N.L("RELATIONSHIPS_AND_YOUR_FOUND_OUT_YOU_CHEATED", { TITLE: title, FIRST: lover.first, HIM: p.him, VALUE: withWho ? ` with ${withWho.first}` : "" })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
    choices: [
      [
        FL_I18N.L("FIGHT_EVENTS_APOLOGIZE"),
        () => {
          say(L("RELATIONSHIPS_AND_I_APOLOGIZED_TO_MY_FOR", { TITLE: title, FIRST: lover.first }));
          notice(L("JOBS_AND_NOT_ENOUGH"), L("RELATIONSHIPS_AND_SAID_SORRY_ISN_T_GOING", { FIRST: lover.first }), null, true);
        },
      ],
      [
        L("MILEV_RANGERS_DENY_IT"),
        () => {
          say(L("RELATIONSHIPS_AND_I_DENIED_CHEATING_ON_MY", { TITLE: title, FIRST: lover.first }));
          notice(FL_I18N.L("RELATIONSHIPS_AND_LIAR"), L("RELATIONSHIPS_AND_DOESN_T_BELIEVE_A_WORD", { FIRST: lover.first }), null, true);
        },
      ],
      [
        FL_I18N.L("RELATIONSHIPS_AND_BLAME", { HIM: p.him }),
        () => {
          say(L("RELATIONSHIPS_AND_I_BLAMED_MY_FOR_MY", { TITLE: title, FIRST: lover.first }));
          notice(FL_I18N.L("RELATIONSHIPS_AND_WOW"), L("RELATIONSHIPS_AND_CAN_T_BELIEVE_YOU_D", { FIRST: lover.first, HIM: p.him }), null, true);
        },
      ],
      [
        lover.married ? L("RELATIONSHIPS_AND_ASK_FOR_A_DIVORCE") : L("RELATIONSHIPS_AND_BREAK_UP_WITH_2", { HIM: p.him }),
        () => (lover.married ? divorceSpouse(lover) : splitUp(lover, null, true)),
      ],
    ],
  });
}

// =====================================================================================================
// 28. BABIES BEING BORN
// =====================================================================================================

/** "You suffered a miscarriage" (or your partner did). `baby` is an entry from state.babies. */
function miscarriageCard(baby) {
  const iWasPregnant = "f" === BIO();
  const otherName = baby.other.first;
  say(iWasPregnant ? L("RELATIONSHIPS_AND_I_SUFFERED_A_MISCARRIAGE_AND") : L("RELATIONSHIPS_AND_MY_SUFFERED_A_MISCARRIAGE", { ROLE: baby.role || "partner", OTHER_NAME: otherName }));
  fx({ Happiness: -rint(10, 20) }, "");
  jCard({
    tag: FL_I18N.L("KID_EVENTS_BABY"),
    iconSrc: "love2/miscarriage.png",
    title: FL_I18N.L("RELATIONSHIPS_AND_MISCARRIAGE"),
    ok: () => {},
    lead: iWasPregnant
      ? L("RELATIONSHIPS_AND_YOU_SUFFERED_A_FIRST_TRIMESTER")
      : L("RELATIONSHIPS_AND_YOUR_SUFFERED_A_FIRST_TRIMESTER", { ROLE: baby.role || "partner", OTHER_NAME: otherName }),
  });
}

/**
 * The baby's skin color, somewhere between the two parents' colors ("#rrggbb").
 * Similar parents give a random mix. Different parents usually give something in the middle,
 * sometimes close to one parent. Returns null if neither color is known.
 */
function mixSkin(colorA, colorB) {
  const toRgb = (hex) => (/^#[0-9a-f]{6}$/i.test(hex || "") ? [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) : null);
  const rgbA = toRgb(colorA);
  const rgbB = toRgb(colorB);
  if (!rgbA || !rgbB) return rgbA ? colorA : rgbB ? colorB : null;

  const brightness = (rgb) => 0.3 * rgb[0] + 0.59 * rgb[1] + 0.11 * rgb[2];
  const [darker, lighter] = brightness(rgbA) <= brightness(rgbB) ? [rgbA, rgbB] : [rgbB, rgbA];
  // 0 = the darker parent's color, 1 = the lighter parent's color
  const blend = (amount) =>
    "#" +
    darker
      .map((channel, i) =>
        Math.round(channel + (lighter[i] - channel) * amount)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("");

  if (Math.abs(brightness(rgbA) - brightness(rgbB)) < 18) return blend(Math.random());
  const roll = Math.random();
  return blend(roll < 0.35 ? rint(0, 15) / 100 : roll < 0.85 ? 0.3 + 0.4 * Math.random() : 0.85 + rint(0, 15) / 100);
}

/** A baby is born: the player names it, and it joins the family. `baby` is an entry from state.babies. */
function babyCard(baby) {
  const gender = chance(0.5) ? "m" : "f";
  const look = randomLook(gender, 0);
  const girlBoy = "f" === gender ? "girl" : "boy";
  const herHim = "f" === gender ? "her" : "him";
  const iGaveBirth = "f" === BIO();
  const lastNameChoices = [...new Set([SURNAME, baby.other.last])];

  // mix the skin color of both parents
  const otherParentLook =
    baby.other.look ||
    (
      [state.spouse, ...(state.lovers || []), ...(state.exes || [])].find(
        (person) => person && person.first === baby.other.first && person.last === baby.other.last,
      ) || {}
    ).look;
  const skin = mixSkin(state.look.skin, otherParentLook && otherParentLook.skin);
  if (skin) look.skin = skin;

  const whoGaveBirth = baby.surrogate
    ? L("RELATIONSHIPS_AND_YOUR_SURROGATE_JUST_GAVE_BIRTH", { FIRST: baby.surrogate.first, GIRL_BOY: girlBoy })
    : iGaveBirth
      ? L("RELATIONSHIPS_AND_YOU_JUST_GAVE_BIRTH_TO", { GIRL_BOY: girlBoy })
      : L("RELATIONSHIPS_AND_YOUR_JUST_GAVE_BIRTH_TO", { ROLE: baby.role || "fling", FIRST: baby.other.first, GIRL_BOY: girlBoy });

  ev.classList.remove("death18");
  ev.innerHTML =
    `<div class="jcw"><div class="ev-tag" style="margin-top:12px"><i class="bav"></i><span class="who"></span><span class="kind">${FL_I18N.L("KID_EVENTS_BABY")}</span></div>
` +
    `<h4><img src="night/${"f" === gender ? "girl" : "boy"}.png" alt=""><span>${FL_I18N.L("RELATIONSHIPS_AND_BABY", { VALUE: "f" === gender ? FL_I18N.L("RELATIONSHIPS_AND_GIRL") : FL_I18N.L("RELATIONSHIPS_AND_BOY") })}</span></h4>
` +
    `<div class="lead">${whoGaveBirth}<br><br>${FL_I18N.L("RELATIONSHIPS_AND_WHAT_WILL_YOU_NAME", { HER_HIM: herHim })}</div>
` +
    `<label class="hr-lab">${FL_I18N.L("RELATIONSHIPS_AND_NAME")}</label><input class="pet-name-in" id="bbName" maxlength="20" value="${uname(gender)}"><div class="bb-rand" id="bbRand">${FL_I18N.L("RELATIONSHIPS_AND_PICK_RANDOM")}</div>
` +
    `<label class="hr-lab" style="margin-top:14px">${FL_I18N.L("RELATIONSHIPS_AND_LAST_NAME")}</label><div class="hr-sel"><select id="bbLast">${lastNameChoices.map((name) => `<option>${name}</option>`).join("")}</select></div>
` +
    `<button class="jm-apply ev-btn" id="bbGo">${FL_I18N.L("RELATIONSHIPS_AND_SELECT_NAME")}</button></div>`;
  ev.querySelector(".bav").replaceWith(npcFace(look, gender, 0, "happy", "ev-av"));

  document.getElementById("bbRand").onclick = () => {
    document.getElementById("bbName").value = uname(gender);
  };

  document.getElementById("bbGo").onclick = () => {
    const first =
      (document.getElementById("bbName").value || "")
        .replace(/[<>"&]/g, "")
        .trim()
        .slice(0, 20) || uname(gender);
    const last = document.getElementById("bbLast").value;
    evWrap.classList.remove("open");

    const child = {
      kind: "child",
      g: gender,
      first: first,
      last: last,
      ageOffset: -state.age,
      look: look,
      rel: rint(85, 100),
      otherParent: `${baby.other.first} ${baby.other.last}`,
      smarts: rint(10, 100),
      looks: rint(10, 100),
    };
    state.family.push(child);
    play("baby");
    const motherFather = "f" === PG() ? "mother" : "father";
    say(L("RELATIONSHIPS_AND_I_BECAME_THE_OF_A", { MOTHER_FATHER: motherFather, GIRL_BOY: girlBoy, FIRST: first, LAST: last }));

    // a royal who has a child outside marriage gets criticized
    const royal = state.royal;
    const married = state.spouse && !state.spouse.dead;
    const afterNotice =
      !royal || royal.abdicated || married
        ? null
        : () =>
            queuePopup(() =>
              royalOutrage(
                L("RELATIONSHIPS_AND_THE_PUBLIC_IS_CRITICIZING_YOU", { FIRST: first, VALUE: state.spouse && state.spouse.dead ? FL_I18N.L("RELATIONSHIPS_AND_SO_SOON_AFTER_THE_DEATH") : "" }),
                "baby",
              ),
            );
    notice(
      `${first} ${last}`,
      L("RELATIONSHIPS_AND_YOU_ARE_THE_OF_A", { MOTHER_FATHER: motherFather, GIRL_BOY: girlBoy, FIRST: first, LAST: last }),
      afterNotice,
      true,
      `<div class="ev-bars nb"><b>${FL_I18N.L("LIFE_EVENTS_SMARTS")}</b><i><u style="width:${child.smarts}%;background:${barCol(child.smarts)}"></u></i><b>${FL_I18N.L("LIFE_EVENTS_LOOKS")}</b><i><u style="width:${child.looks}%;background:${barCol(child.looks)}"></u></i></div>`,
    );
  };
  evWrap.classList.add("open");
}

/** What happens to one baby that is due this year. */
function deliverBaby(baby) {
  if (baby.adopt) {
    return say(
      "f" === BIO()
        ? L("RELATIONSHIPS_AND_I_GAVE_BIRTH_AND_PUT")
        : L("RELATIONSHIPS_AND_MY_GAVE_BIRTH_AND_WE", { ROLE: baby.role, FIRST: baby.other.first }),
    );
  }
  if (baby.surrogate && chance(0.15)) {
    // the surrogate runs off with the baby
    return queuePopup(() => {
      const surrogate = baby.surrogate;
      say(L("RELATIONSHIPS_AND_MY_SURROGATE_GAVE_BIRTH_AND", { FIRST: surrogate.first, LAST: surrogate.last }));
      fx({ Happiness: -rint(15, 25) }, "");
      addSuit({
        name: `${surrogate.first} ${surrogate.last}`,
        who: FL_I18N.L("RELATIONSHIPS_AND_SURROGATE"),
        reason: L("RELATIONSHIPS_AND_RUNNING_OFF_WITH_YOUR_BABY"),
        strength: 0.62,
        scale: localPrice(1e3 * rint(100, 400)),
      });
      notice(
        L("RELATIONSHIPS_AND_GONE"),
        `${FL_I18N.L("RELATIONSHIPS_AND_YOUR_SURROGATE_GAVE_BIRTH_AND", { FIRST: surrogate.first, LAST: surrogate.last })}<br><br>${FL_I18N.L("RELATIONSHIPS_AND_NOBODY_KNOWS_WHERE_SHE_WENT")}`,
        null,
        true,
      );
    });
  }
  if (baby.keep) {
    if (chance(0.08)) return queuePopup(() => miscarriageCard(baby));
    return queuePopup(() => babyCard(baby));
  }
  say(L("RELATIONSHIPS_AND_MY_FLING_TOLD_ME_WAS", { FIRST: baby.other.first, VALUE: "f" === baby.other.g ? "she" : "he" }));
}

// =====================================================================================================
// 29. EXES AND THE CELEBRITY PROFILE
// =====================================================================================================

/** Relationships > Exes. Used by other files. */
function openExes() {
  sTitle.textContent = FL_I18N.L("RELATIONSHIPS_AND_EXES_2");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openRelationships;
  sList.innerHTML = state.exes
    .map(
      (ex, i) =>
        `<div class="row sm" data-ex="${i}"><i class="exf" data-exi="${i}"></i><div class="t"><b>${ex.first} ${ex.last} <em>(${exTitle(ex)})</em></b>${relBar(0)}</div>${DOTS}</div>`,
    )
    .join("");
  sList.querySelectorAll("i.exf").forEach((placeholder) => {
    const ex = state.exes[+placeholder.dataset.exi];
    placeholder.replaceWith(npcFace(ex.look, ex.g, loverAge(ex), "sad", "face"));
  });
  sList.scrollTop = 0;
  sList.querySelectorAll("[data-ex]").forEach((rowEl) => {
    rowEl.onclick = () => {
      if (window.FL_OPEN_EX && packOn("game-features-v2")) return window.FL_OPEN_EX(+rowEl.dataset.ex); // [Game Features v2 pack]
      const ex = state.exes[+rowEl.dataset.ex];
      profileCard(ex, loverAge(ex), `${ex.first} ${ex.last}`, exTitle(ex));
    };
  });
}

/** The profile popup for a celebrity you're dating (with net worth and fame). */
function celebProfile(celeb, relationshipTitle) {
  const info = celeb.celebDate;
  const yearsTogether = state.age - (info.since ?? state.age);
  const close = loveCard(
    celeb,
    `<h4><img src="love/date.png"><span>${FL_I18N.L("WAR_AND_PROFILE")}</span></h4>
` +
      loveRows([
        [FL_I18N.L("WAR_AND_RELATIONSHIP"), relationshipTitle],
        [FL_I18N.L("GAME_HTML_AGE"), loverAge(celeb)],
        [L("RELATIONSHIPS_AND_YEARS_TOGETHER"), yearsTogether < 1 ? "&lt;1" : yearsTogether],
        [L("RELATIONSHIPS_AND_NET_WORTH_2"), fmtWorth(celeb.money)],
        [FL_I18N.L("GAME_HTML_OCCUPATION"), celeb.job],
        [info.genreLabel, info.genre],
      ]) +
      `\n<div class="ev-bars">${loveBar(FL_I18N.L("WAR_AND_RELATIONSHIP"), celeb.rel)}${loveBar(FL_I18N.L("LIFE_EVENTS_LOOKS"), celeb.looks)}${loveBar(FL_I18N.L("LIFE_EVENTS_SMARTS"), celeb.smarts)}${loveBar(FL_I18N.L("RELATIONSHIPS_AND_CRAZINESS"), celeb.crazy, "o")}${fameBar(info.fame)}</div>`,
  );
  ev.querySelector(".ev-tag .kind").textContent = "";
  return close;
}

// =====================================================================================================
// 30. MARRIAGE PRESSURE
// =====================================================================================================

/** Fills in {n}, {y}, {e}, {spouse} and the pronouns in a nag line. */
const fillNagLine = (text, lover, yearsTogether, yearsEngaged) => {
  const p = pronounsOf(lover);
  return text.replace(/\{(\w+)\}/g, (placeholder, key) =>
    "n" === key
      ? lover.first
      : "y" === key
        ? yearsTogether
        : "e" === key
          ? yearsEngaged
          : "spouse" === key
            ? "f" === lover.g
              ? "wife"
              : "husband"
            : (p[key] ?? placeholder),
  );
};

/**
 * Your partner asks when you're getting married (or, if engaged, when the wedding is).
 * Every two nags they get more annoyed, and a fed-up partner may leave if you keep saying no.
 */
function marriageNagCard(lover) {
  if (state.dead || !state.lovers.includes(lover) || lover.married) return;
  const yearsTogether = Math.max(1, state.age - (lover.since ?? state.age));
  const yearsEngaged = Math.max(1, state.age - (lover.engagedAt ?? state.age));
  const engaged = !!lover.bride;
  const annoyance = Math.min(2, Math.floor((lover.nags || 0) / 2)); // 0 calm, 1 impatient, 2 fed up
  const lines = engaged ? NAG_LINES_ENGAGED : NAG_LINES_DATING;
  const linesAtThisLevel = lines.filter((line) => line[0] === annoyance);
  const [, line] = pickR(linesAtThisLevel.length ? linesAtThisLevel : lines);
  const title = loverTitle(lover).toLowerCase();
  const p = pronounsOf(lover);
  const fill = (text) => fillNagLine(text, lover, yearsTogether, yearsEngaged);

  lover.nags = (lover.nags || 0) + 1;
  lover.nagAt = state.age;

  const reactionNotice = (noticeTitle, text) =>
    setTimeout(
      () =>
        notice(
          noticeTitle,
          fill(text),
          null,
          true,
          `<div class="ev-bars nb"><b>${FL_I18N.L("WAR_AND_RELATIONSHIP")}</b><i><u style="width:${Math.max(1, lover.rel)}%;background:${barCol(lover.rel)}"></u></i></div>`,
        ),
      60,
    );
  const theyLeave = (happinessHit, diaryLine, noticeTitle, buildText) => {
    toEx(lover);
    fx({ Happiness: -happinessHit }, "");
    say(diaryLine);
    setTimeout(() => notice(noticeTitle, buildText(), null, true), 60);
  };

  jCard({
    tag: loverTitle(lover),
    person: cardPerson(lover, annoyance ? "angry" : "happy"),
    iconSrc: engaged ? ICON_WEDDING : ICON_RING,
    title: engaged ? L("RELATIONSHIPS_AND_WHEN_S_THE_WEDDING") : L("RELATIONSHIPS_AND_MARRY_ME"),
    surprise: true,
    lead: `${fill(line)}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
    bars: [[FL_I18N.L("WAR_AND_RELATIONSHIP"), lover.rel]],
    choices: [
      [
        engaged ? L("RELATIONSHIPS_AND_PLAN_THE_WEDDING") : L("RELATIONSHIPS_AND_PROPOSE_TO", { HIM: p.him }),
        () => {
          lover.nags = 0;
          lover.rel = clamp(lover.rel + rint(2, 5));
          setTimeout(() => (engaged ? weddingCard(lover) : proposeCard(lover)), 80);
        },
      ],
      [
        L("RELATIONSHIPS_AND_SOON_I_PROMISE"),
        () => {
          lover.rel = clamp(lover.rel - rint(0, 2 + 3 * annoyance));
          say(L("RELATIONSHIPS_AND_MY_ASKED_ABOUT_GETTING_MARRIED", { TITLE: title, FIRST: lover.first }));
          reactionNotice(FL_I18N.L("RELATIONSHIPS_AND_SOON"), pickR(NAG_REPLIES_SOON));
        },
      ],
      [
        L("RELATIONSHIPS_AND_I_M_NOT_READY"),
        () => {
          lover.rel = clamp(lover.rel - rint(4, 8) - 4 * annoyance);
          lover.nags++;
          if (2 === annoyance && chance(0.25 + (100 - lover.rel) / 300)) {
            return theyLeave(rint(10, 18), L("RELATIONSHIPS_AND_LEFT_ME_BECAUSE_I_WOULDN", { FIRST: lover.first, HIM: p.him }), FL_I18N.L("RELATIONSHIPS_AND_ULTIMATUM"), () =>
              L("RELATIONSHIPS_AND_SAID_WON_T_WAIT_ANY", { FIRST: lover.first, HE: p.he, HE_2: p.He }),
            );
          }
          say(L("RELATIONSHIPS_AND_MY_WANTED_TO_GET_MARRIED", { TITLE: title, FIRST: lover.first }));
          reactionNotice(L("RELATIONSHIPS_AND_NOT_READY"), pickR(NAG_REPLIES_NOT_READY));
        },
      ],
      [
        engaged ? L("RELATIONSHIPS_AND_CALL_OFF_THE_ENGAGEMENT") : L("RELATIONSHIPS_AND_I_NEVER_WANT_TO_GET"),
        () => {
          lover.rel = clamp(lover.rel - rint(15, 30));
          if (engaged) {
            lover.bride = false;
            lover.engagedAt = null;
          }
          if (lover.rel < 25 || chance(0.4)) {
            return theyLeave(rint(8, 15), L("RELATIONSHIPS_AND_I_TOLD_I_NEVER_WANT", { FIRST: lover.first, HE: p.He }), FL_I18N.L("RELATIONSHIPS_AND_OVER"), () =>
              `${fill(pickR(NAG_REPLIES_NEVER))}<br><br>${FL_I18N.L("RELATIONSHIPS_AND_BROKE_UP_WITH_YOU_2", { FIRST: lover.first })}`,
            );
          }
          say(L("RELATIONSHIPS_AND_I_TOLD_I_NEVER_WANT_2", { FIRST: lover.first }));
          reactionNotice(L("RELATIONSHIPS_AND_HONESTY_HURTS"), pickR(NAG_REPLIES_NEVER));
        },
      ],
    ],
  });
}

// =====================================================================================================
// 31. EVERY YEAR (AGE UP)
// =====================================================================================================
// These run each time the player taps "Age up", in this order.

/** Why your partner is breaking up with you (shown in the breakup event). */
function breakupReason(lover) {
  const SheHe = sheOf(lover);
  if (state.prison) return L("RELATIONSHIPS_AND_SAYS_CAN_T_WAIT_AROUND", { SHE_HE: SheHe, VALUE: "f" === lover.g ? "she" : "he" });
  if (lover.discoveredCheating) return L("RELATIONSHIPS_AND_CAN_T_GET_OVER_YOU", { SHE_HE: SheHe });
  if ((lover.neglectYears || 0) >= 2) return L("RELATIONSHIPS_AND_SAYS_IT_S_BECAUSE_YOU", { SHE_HE: SheHe });
  return FL_I18N.L("RELATIONSHIPS_AND_SAYS", { SHE_HE: SheHe, PICK_R: pickR(BREAKUP_EXCUSES(lover)) });
}

/**
 * The yearly chance that an unmarried lover breaks up with you. Below 40 relationship it starts
 * to climb (100% at 5 or less). Craziness, neglect, unresolved fights and cheating add to it,
 * and being in prison adds 14% even to happy couples.
 */
function breakupRisk(lover) {
  const rel = clamp(lover.rel);
  let risk = rel <= 5 ? 1 : rel < 10 ? 0.85 : rel < 20 ? 0.6 : rel < 30 ? 0.25 : rel < 40 ? 0.06 : 0;
  if (risk) {
    risk += (clamp(lover.crazy ?? 50) / 100) * 0.05;
    risk += 0.02 * Math.min(lover.neglectYears || 0, 4);
    if (lover.unresolvedArgument) risk += 0.05;
    if (lover.discoveredCheating) risk += 0.15;
  }
  if (state.prison) risk += 0.14;
  return Math.min(rel <= 5 ? 1 : 0.9, risk);
}

state.exes = [];

// 1) A teen and an adult can't keep dating: when one of you turns 18 and the gap is over 2 years, it ends.
document.getElementById("ageBtn").addEventListener("click", () => {
  if (state.dead) return;
  for (const lover of [...(state.lovers || [])]) {
    const age = loverAge(lover);
    if (state.age < 18 != age < 18 && Math.abs(age - state.age) > 2) {
      toEx(lover);
      say(L("RELATIONSHIPS_AND_AND_I_BROKE_UP", { FIRST: lover.first, LAST: lover.last }));
    }
  }
});

// 2) Celebrity lovers: their money changes a little each year, and being seen with them may make you famous.
document.getElementById("ageBtn").addEventListener("click", () => {
  if (state.dead) return;
  const celebs = (state.lovers || []).filter((lover) => lover.celebDate);
  celebs.forEach((celeb) => {
    celeb.money = Math.max(0, Math.round(celeb.money * (0.97 + 0.15 * Math.random())));
    celeb.prof.money = celeb.money;
  });
  if (!celebs.length || !state.art || state.art.fameOn) return;

  const datingRoyal = celebs.some((celeb) => "Royal" === celeb.celebDate.type);
  const topFame = Math.max(...celebs.map((celeb) => celeb.celebDate.fame));
  if (!chance(datingRoyal ? 0.5 : 0.1 + topFame / 400)) return;

  state.art.fameOn = true;
  state.art.fame = Math.max(state.art.fame, rint(8, 20));
  state.socialite = true;
  renderStats();
  const mostFamous = celebs.find((celeb) => celeb.celebDate.fame === topFame);
  say(L("RELATIONSHIPS_AND_I_BECAME_A_FAMOUS_SOCIALITE", { FIRST: mostFamous.first, LAST: mostFamous.last }));
  setTimeout(
    () =>
      notice(
        L("RELATIONSHIPS_AND_FAMOUS_SOCIALITE"),
        L("RELATIONSHIPS_AND_BEING_SEEN_WITH_HAS_MADE", { FIRST: mostFamous.first, LAST: mostFamous.last }),
      ),
    600,
  );
});

// 3) Babies that are due are born (or adopted out, lost, or taken by the surrogate).
document.getElementById("ageBtn").addEventListener("click", () => {
  if (state.dead || !state.babies || !state.babies.length) return;
  const dueNow = state.babies.filter((baby) => baby.due <= state.age);
  state.babies = state.babies.filter((baby) => baby.due > state.age);
  dueNow.forEach(deliverBaby);
});

// 4) Relationships fade unless you spend time together (a date this year or last keeps them steady),
//    and an unmarried lover may break up with you.
document.getElementById("ageBtn").addEventListener("click", () => {
  if (state.dead) return;
  [...state.lovers].forEach((lover) => {
    lover.neglectYears = lover.rel <= (lover.lastRel ?? lover.rel) ? (lover.neglectYears || 0) + 1 : 0;
    lover.rel = clamp(lover.rel - (lover.seenAt >= state.age - 1 ? rint(0, 2) : rint(3, 8)));
    lover.lastRel = lover.rel;
    lover.willpower ??= rint(0, 100);
  });
  const leaving = [...state.lovers]
    .filter((lover) => !lover.married)
    .sort((a, b) => b.main - a.main)
    .find((lover) => chance(breakupRisk(lover)));
  if (leaving) queuePopup(() => breakupEvent(leaving, breakupReason(leaving)));
});

// 5) A baby you kept secret from your partner is born: they may notice it isn't theirs.
//    (Registered in the capture phase so it runs before the other Age up handlers.)
document.getElementById("ageBtn").addEventListener(
  "click",
  () => {
    if (state.dead) return;
    (state.babies || [])
      .filter((baby) => baby.secretFrom && baby.due <= state.age && !baby.checked)
      .forEach((baby) => {
        baby.checked = true;
        const partner =
          state.lovers.find((lover) => lover.first === baby.secretFrom) ||
          (state.spouse && state.spouse.first === baby.secretFrom ? state.spouse : null);
        // the more the baby looks like the fling, the likelier they notice
        if (partner && chance(0.7 * (1 - baby.sim / 100))) queuePopup(() => caughtCheating(partner, baby.other));
      });
  },
  true,
);

// 6) Marriage: a working spouse earns money, unhappiness adds up, and your spouse may ask for a divorce.
document.getElementById("ageBtn").addEventListener("click", () => {
  if (state.dead) return;
  const spouse = state.spouse;
  if (!spouse || spouse.dead || !spouse.married) return;
  const income = spouse.job && !/Unemployed|Student/.test(spouse.job) ? localPrice(1e3 * rint(3, 20)) : 0;
  if (spouse.marriage && spouse.marriage.brought) {
    // shared finances: their income goes into your money
    state.money += income;
    renderStats();
  } else {
    spouse.money = Math.max(0, Math.round((spouse.money || 0) * (0.11 * Math.random() - 0.03 + 1) + income));
  }
  spouse.unhappyYears = spouse.rel < 40 ? (spouse.unhappyYears || 0) + 1 : 0;
  if (!state.prison && chance(divorceRisk(spouse))) {
    queuePopup(() => {
      if (state.spouse === spouse && !state.dead) spouseAsksForDivorce(spouse);
    });
  }
});

// 7) From age 20, after 2 years together (or 2 years engaged), your partner may start asking about marriage.
document.getElementById("ageBtn").addEventListener("click", () => {
  if (state.dead || state.prison || state.age < 20) return;
  const lover = mainLover();
  if (!lover || lover.married || state.spouse === lover || loverAge(lover) < 20 || lover.nagAt === state.age) return;
  const yearsTogether = state.age - (lover.since ?? state.age);
  const yearsEngaged = lover.bride ? state.age - (lover.engagedAt ?? state.age) : 0;
  const tooSoon = lover.bride ? yearsEngaged < 2 : yearsTogether < 2;
  if (!tooSoon && chance(Math.min(0.7, 0.3 + 0.08 * (lover.nags || 0)))) queueRoll(() => marriageNagCard(lover));
});

// =====================================================================================================
// 32. WHAT OTHER FILES CAN CALL
// =====================================================================================================

/** Asked when buying a house while married: does your spouse want it? Buying without asking makes them furious. */
function askSpouseAboutHouse(house, buy) {
  const spouse = state.spouse;
  const p = pronounsOf(spouse);
  const title = loverTitle(spouse).toLowerCase();
  const houseName = house.name.toLowerCase();
  const furious = () =>
    queuePopup(() => {
      spouse.rel = clamp(spouse.rel - rint(12, 25));
      spouse.unresolvedArgument = true;
      say(L("RELATIONSHIPS_AND_MY_SCREAMED_AT_ME_FOR", { TITLE: title, FIRST: spouse.first, HIS: p.his }));
      jCard({
        tag: loverTitle(spouse),
        person: cardPerson(spouse, "angry"),
        iconSrc: ICON_ANGRY,
        title: FL_I18N.L("RELATIONSHIPS_AND_FURIOUS"),
        surprise: true,
        lead: `${FL_I18N.L("RELATIONSHIPS_AND_YOUR_IS_SCREAMING_AT_YOU", { TITLE: title, FIRST: spouse.first, HOUSE_NAME: houseName, ADDR: house.addr, HIM: p.him })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        choices: [
          [
            FL_I18N.L("FIGHT_EVENTS_APOLOGIZE"),
            () => {
              if (chance(0.5)) {
                spouse.rel = clamp(spouse.rel + rint(2, 6));
                spouse.unresolvedArgument = false;
              }
              say(L("RELATIONSHIPS_AND_I_APOLOGIZED_TO", { FIRST: spouse.first }));
            },
          ],
          [
            L("FIGHT_EVENTS_SCREAM_BACK"),
            () => {
              spouse.rel = clamp(spouse.rel - rint(4, 10));
              say(L("RELATIONSHIPS_AND_I_SCREAMED_BACK_AT", { FIRST: spouse.first }));
            },
          ],
          [L("MILEV_GREENBERETS_WALK_AWAY"), () => say(L("RELATIONSHIPS_AND_I_WALKED_AWAY_FROM", { FIRST: spouse.first }))],
        ],
      });
    });

  jCard({
    tag: loverTitle(spouse),
    person: cardPerson(spouse),
    iconSrc: `houses/${house.sprite}.png`,
    title: L("RELATIONSHIPS_AND_NEW_HOME"),
    close: true,
    lead: `${FL_I18N.L("RELATIONSHIPS_AND_YOU_RE_ABOUT_TO_BUY", { BR: house.br, BA: house.ba, HOUSE_NAME: houseName, ADDR: house.addr, USD: usd(house.price) })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
    choices: [
      [
        L("RELATIONSHIPS_AND_ASK_IF_YOUR_WANTS_THE", { TITLE: title }),
        () =>
          setTimeout(() => {
            // they like it less if it's run down or haunted
            const likesIt = chance(
              Math.max(
                0.15,
                Math.min(0.9, 0.3 + spouse.rel / 180 - (house.cond < 40 ? 0.15 : 0) - (/haunted/i.test(house.name) ? 0.25 : 0)),
              ),
            );
            say(L("RELATIONSHIPS_AND_I_ASKED_IF_WANTED_THE", { FIRST: spouse.first, HE: p.he, HOUSE_NAME: houseName }));
            if (likesIt) {
              return jCard({
                tag: loverTitle(spouse),
                person: cardPerson(spouse, "happy"),
                iconSrc: `houses/${house.sprite}.png`,
                title: L("RELATIONSHIPS_AND_DREAM_HOME"),
                close: true,
                lead: L("RELATIONSHIPS_AND_YOUR_LOVES_THE", { TITLE: title, FIRST: spouse.first, HOUSE_NAME: houseName }),
                choices: [
                  [
                    L("MILEV_GREENBERETS_BUY_IT"),
                    () => {
                      spouse.rel = clamp(spouse.rel + rint(2, 5));
                      buy();
                    },
                  ],
                ],
              });
            }
            jCard({
              tag: loverTitle(spouse),
              person: cardPerson(spouse, "sad"),
              iconSrc: `houses/${house.sprite}.png`,
              title: L("RELATIONSHIPS_AND_NOT_FOR_US"),
              close: true,
              lead: `${FL_I18N.L("RELATIONSHIPS_AND_YOUR_DOESN_T_WANT_TO", { TITLE: title, FIRST: spouse.first, HOUSE_NAME: houseName })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
              choices: [
                [L("RELATIONSHIPS_AND_RESPECT_WISHES", { HIS: p.his }), () => say(L("RELATIONSHIPS_AND_I_DIDN_T_BUY_THE", { HOUSE_NAME: houseName, FIRST: spouse.first }))],
                [L("RELATIONSHIPS_AND_BUY_IT_ANYWAY"), () => buy(furious)],
              ],
            });
          }, 50),
      ],
      [L("RELATIONSHIPS_AND_DON_T_ASK", { HIM: p.him }), () => buy(furious)],
    ],
  });
}

window.MARRIAGE = {
  proposeCard: proposeCard,
  weddingCard: weddingCard,
  elope: elope,
  prenupStep: prenupStep,
  divorce: divorceSpouse,
  settle: settleDivorce,
  theyDivorce: spouseAsksForDivorce,
  divorceRisk: divorceRisk,
  askHouse: askSpouseAboutHouse,
  pool: poolFinances,
  unpool: unpoolFinances,
};

window.LOVE = {
  makeLove: makeLoveCard,
  pregnancyCard: pregnancyCard,
  caughtCheating: caughtCheating,
  pregnancyOdds: pregnancyOdds,
  onBC: birthControlInUse,
  birthControl: birthControlCard,
};

window.MARRIAGE_NAG = { ASK: NAG_LINES_DATING, ENGAGED: NAG_LINES_ENGAGED, nagCard: marriageNagCard };
