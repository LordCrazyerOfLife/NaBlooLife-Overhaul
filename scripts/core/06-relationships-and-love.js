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
  [["stepparent", "exstepparent"], "Stepparents"],
  [["sibling"], "Siblings"],
  [["halfsibling"], "Half-Siblings"],
  [["stepsibling", "exstepsibling"], "Stepsiblings"],
  [["nibling"], "Nieces & Nephews"],
  [["grandparent"], "Grandparents"],
  [["auntuncle"], "Aunts & Uncles"],
  [["cousin", "cousinkid"], "Cousins"],
  [["child"], "Children"],
];

/** Opens Relationships: parents, relatives, lovers, pets, friends, and "Spend Time With All". */
function openRelationships() {
  syncProfile();
  sTitle.textContent = "RELATIONSHIPS";
  sSub.style.display = "none";
  sBack.innerHTML = X_ICON;
  sBack.onclick = () => screen.classList.remove("open");

  const famousClass = (person) => (person.celeb && ftOn() ? " ft-famous" : "");

  // the old (non-"flui") layout shows a locked "Commune" row at the top
  const specialSection = document.querySelector(".phone").classList.contains("flui")
    ? ""
    : '<div class="sec">Special</div>\n       <div class="row sm dis"><img src="emoji/1f56f-fe0f.png"><div class="t"><b>Commune</b><span>Start a cult</span></div></div>';

  const parentRow = (parent, index) => {
    if (parent.dead) return deadRow(`${parent.first} ${SURNAME}`, parent.role, parent);
    const hasCustody = state.pm && state.pm.custody === parent.role && state.age < 18;
    const inPrison = parent.jail && parent.jail.until > state.age;
    return `<div class="row sm${famousClass(parent)}" data-p="${index}"><i class="face" data-face="${index}"></i><div class="t"><b>${relName(parent, SURNAME)} <em>(${parent.role}${hasCustody ? ", Custody" : ""}${inPrison ? ", In prison" : ""})</em>${ftStar(parent)}</b>${relBar(parent.rel)}</div>${CHEV}</div>`;
  };
  const parentsSection = '<div class="sec">Parents</div>' + state.parents.map(parentRow).join("");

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
  const exesRow = `<div class="row" data-exes="1"><img src="love/exes.png"><div class="t"><b>Exes</b><span>View your exes</span></div>${CHEV}</div>`;
  const loveSection =
    state.lovers.length || state.exes.length
      ? '<div class="sec">Love</div>' +
        [...state.lovers]
          .sort((a, b) => b.main - a.main)
          .map(loverRow)
          .join("") +
        (state.exes.length ? exesRow : "")
      : "";

  // pets-plus.js can add extra rows to the Pets section
  const extraPetRows = window.petExtraRows ? window.petExtraRows() : "";
  const petRow = (pet, index) =>
    `<div class="row sm" data-pet="${index}"><img src="${petSprite(pet)}"><div class="t"><b>${pet.name} <em>(${"family" === pet.owner ? "Family " : ""}${pet.breed})</em></b>${relBar(pet.rel)}</div>${CHEV}</div>`;
  const petsSection =
    state.pets.length || extraPetRows ? '<div class="sec">Pets</div>' + state.pets.map(petRow).join("") + extraPetRows : "";

  const friendRow = (friend, index) =>
    `<div class="row sm" data-fr="${index}"><i class="ffc" data-ff="${index}"></i><div class="t"><b>${friend.first} ${friend.last} <em>(${friend.best ? "Best Friend" : "Friend"}${friend.away ? ", moved away" : ""})</em></b>${relBar(friend.rel)}</div>${CHEV}</div>`;
  const friendsSection = state.friends.length ? '<div class="sec">Friends</div>' + state.friends.map(friendRow).join("") : "";

  const spendAllButton =
    state.age >= 13
      ? '<div class="shopbtn" id="spendAll"><img src="emoji/1f570-fe0f.png" alt="" style="width:44px;height:44px"><span>Spend Time With All...</span></div>'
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
    ...state.friends.filter((friend) => !livesAbroad(friend)).map((friend) => [friend, `your friend, ${friend.first}`]),
  ];

  jCard({
    tag: "Family",
    iconSrc: "emoji/1f570-fe0f.png",
    title: "Spend Time",
    lead: "Spend time with each of your relationships!",
    rows: [["Relationships", everyone.length]],
    close: true,
    choices: [
      [
        "Spend time with them",
        () => {
          screen.classList.remove("open");
          if (!everyone.length) {
            return notice("Nobody around", "You don't have anyone to spend time with right now.", null, true);
          }
          if (state.spentAllAt === state.age) {
            return notice("Already done", "You already spent time with everyone this year.", null, true);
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
          if (came.length) say(`I spent time with ${inDiary(came)}.`);
          if (refused.length) say(`${capitalized(inDiary(refused))} refused to spend time with me.`);
          notice(
            came.length ? "Time well spent" : "Nobody showed up",
            (came.length ? `You spent time with ${joinPeople(came)}.` : "") +
              (refused.length
                ? `${came.length ? "<br><br>" : ""}${capitalized(joinPeople(refused))} refused to spend time with you.`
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
  `<div class="row sm" data-prof="1">${faceHtml}<div class="t"><b>${name} <em>(Age ${age})</em></b>${relBar(rel)}</div>${DOTS}</div>\n       <div class="row sm" data-a="edit"><img src="rel/edit.png"><div class="t"><b>Edit</b><span>Edit ${herHim}</span></div>${GOD_SEAL}</div>\n       <div class="sec">Activities</div>`;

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
        ["cut", "love/exes.png", "Cut Ties", `Stop having anything to do with ${herHim}`],
        ...(state.age >= 12 && canDate(age) ? [["askout", "occ/cw-askout.png", "Ask Out", `Ask ${herHim} out`]] : []),
        ...(bothAdults ? [["hookup", "occ/cw-hookup.png", "Hook Up", `Hook up with ${herHim}`]] : []),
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
      iosConfirm("Confirm", `Are you sure you want to cut ties with ${relative.first}?`, () => {
        state.family.splice(state.family.indexOf(relative), 1);
        say(`I cut ties with my ${label}, ${relative.first}.`);
        openRelationships();
      }),
  });
}

/** Ask a step-sibling out. If they say yes they stop being family and become your lover. */
function askOutStepSibling(relative, label, fullName, sheHe, age) {
  relative.sexuality ??= chance(0.85) ? "Straight" : pickR(["Gay", "Bisexual"]);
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
    say(`I asked out my ${label}, ${fullName}, and ${sheHe} said yes!`);
    return notice(
      "Love is in the air",
      `You asked out your ${label}, ${fullName}, and ${sheHe} said yes! You are now dating.${brokeUpText}`,
      null,
      true,
    );
  }

  relative.rel = clamp(relative.rel - rint(6, 14));
  renderStats();
  say(`I asked out my ${label}, ${fullName}, but ${sheHe} said no.`);
  notice("Awkward", `${fullName} said no. Family dinners are going to be weird for a while.`, null, true);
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
  const SheHe = "m" === child.g ? "He" : "She";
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
    activities = scratch.innerHTML + row("reconnect", "night/reconnect.png", "Reconnect", `Try to reconnect with ${herHim}`, true);
  } else {
    activities =
      (age < 18
        ? row("abandon", "night/abandon.png", "Abandon", `Abandon ${herHim}`, true) +
          row("adoptout", "night/adoptout.png", "Adopt Out", `Put ${herHim} up for adoption`, age < 18)
        : "") +
      row("doctor", "night/doctor.png", "Doctor", `Take ${herHim} to the doctor`, true) +
      (age >= 4
        ? relActRows(herHim)
        : row("recruit", "rel/recruit.png", "Recruit", `Recruit ${herHim} for your cult`, false) +
          row("spy", "rel/spy.png", "Spy", `Spy on ${herHim}`, false));
  }

  sList.innerHTML =
    `<div class="row sm" data-prof="1"><i class="fmc" data-fm="${index}"></i><div class="t"><b>${child.first} ${child.last} <em>(Age ${age})</em></b>${relBar(child.rel)}</div>${DOTS}</div>` +
    row("edit", "rel/edit.png", "Edit", `Edit ${herHim}`, true, GOD_SEAL) +
    '<div class="sec">Activities</div>' +
    activities +
    (age < 4 && !child.abandoned ? row("switch", "night/switch.png", "Switch Lives", `Play as ${herHim}`, true) : "");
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
      iosConfirm("Confirm", `Are you sure you want to abandon your ${label}, ${child.first}?`, () => {
        child.abandoned = true;
        child.rel = 0;
        say(`I abandoned my ${label}, ${child.first}.`);
        closeAndNotify("Adios", `You abandoned your ${label}, ${child.first}.`);
      }),
    adoptout: () =>
      iosConfirm("Confirm", `Are you sure you want to put your ${label}, ${child.first}, up for adoption?`, () => {
        child.adoptedOut = true;
        state.family.splice(state.family.indexOf(child), 1);
        say(`I put my ${label}, ${child.first}, up for adoption.`);
        closeAndNotify("Goodbye", `You put your ${label}, ${child.first}, up for adoption.`);
      }),
    doctor: () => {
      const earInfection = chance(0.15);
      if (earInfection) state.stats.Happiness = clamp(state.stats.Happiness - 2);
      say(`I took my ${label}, ${child.first}, to the doctor.`);
      closeAndNotify(
        "Checkup",
        earInfection
          ? `The doctor found a mild ear infection and prescribed ${child.first} some antibiotics.`
          : `The doctor says your ${label}, ${child.first}, is perfectly healthy!`,
      );
    },
    // older children are a bit more willing to forgive (30% to 60%)
    reconnect: () => {
      if (chance(0.3 + Math.min(0.3, age / 60))) {
        child.abandoned = false;
        child.rel = rint(15, 35);
        say(`I reconnected with my ${label}, ${child.first}.`);
        return closeAndNotify(
          "Reunited",
          `You reconnected with your ${label}, ${child.first}. ${SheHe}'s willing to give you another chance.`,
        );
      }
      say(`I tried to reconnect with my ${label}, ${child.first}, but ${chHe(child)} wants nothing to do with me.`);
      closeAndNotify("Rejected", `Your ${label}, ${child.first}, wants nothing to do with you.`);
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

  sTitle.textContent = "FRIEND";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openRelationships;
  const bothAdults = state.age >= 18 && age >= 18;
  sList.innerHTML =
    profileAndEditRows(`<i class="ffc" data-ff="${index}"></i>`, fullName, age, friend.rel, herHim) +
    relActRows(herHim, [
      ["end", "love/exes.png", "End Friendship", `Stop being friends with ${herHim}`],
      ...(state.age >= 12 && canDate(age) ? [["askout", "occ/cw-askout.png", "Ask Out", `Ask ${herHim} out`]] : []),
      ...(bothAdults ? [["hookup", "occ/cw-hookup.png", "Hook Up", `Hook up with ${herHim}`]] : []),
    ]);
  fillFriendFaces();
  sList.querySelector("[data-prof]").onclick = () => profileCard(friend, friendAge(friend), fullName, "Friend");

  bindRelActs(friend, { role: "Friend", name: fullName, g: friend.g, age: friendAge(friend) }, reopen, {
    edit: () => godEdit(friend, { role: "Friend", age: friendAge(friend), g: friend.g }, reopen),
    hookup: () => hookUpWith(friend, fullName, "friend", friendAge(friend)),
    askout: () => askOutFriend(friend),
    end: () =>
      iosConfirm("Confirm", `Are you sure you want to end your friendship with ${friend.first}?`, () => {
        state.friends.splice(state.friends.indexOf(friend), 1);
        say(`I ended my friendship with ${friend.first}.`);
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
    ["askmoney", "rel/askmoney.png", "Ask for Money", `Ask ${herHim} for money`, 1],
    ["compliment", "rel/compliment.png", "Compliment", `Pay ${herHim} a compliment`, 1],
    ["talk", "rel/talk.png", "Conversation", `Have a conversation with ${herHim}`, 1],
    ["deal", "rel/deal.png", "Deal", `Sell something to ${herHim}`, 1],
    ["gift", "rel/gift.png", "Gift", `Give ${herHim} a gift`, 1],
    ["givemoney", "rel/givemoney.png", "Give Money", `Give ${herHim} some money`, 1],
    ["insult", "rel/insult.png", "Insult", `Insult ${herHim}`, 1],
    ["movie", "rel/movie.png", "Movie Theater", `Go to the movies with ${herHim}`, 1],
    ["recruit", "rel/recruit.png", "Recruit", `Recruit ${herHim} for your cult`, 0],
    ["time", "rel/time.png", "Spend Time", `Spend time with ${herHim}`, 1],
    ["spy", "rel/spy.png", "Spy", `Spy on ${herHim}`, 0],
    ["switch", "night/switch.png", "Switch Lives", `Play as ${herHim}`, 1],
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
    window.FL_SEND_GMAIL && packOn("game-features-v2") ? row("gmail", "Gmail", `Send an email to ${herHim}`, true, "gmail") : "";

  sList.innerHTML =
    profileAndEditRows(`<i class="face" data-face="${index}"></i>`, relName(parent, SURNAME), age, parent.rel, herHim) +
    row("askmoney", "Ask for Money", `Ask ${herHim} for money`, true, "askmoney") +
    row("compliment", "Compliment", `Pay ${herHim} a compliment`, true, "compliment") +
    row("talk", "Conversation", `Have a conversation with ${herHim}`, true, "talk") +
    row("deal", "Deal", `Sell something to ${herHim}`, true, "deal") +
    row("gift", "Gift", `Give ${herHim} a gift`, true, "gift") +
    row("givemoney", "Give Money", `Give ${herHim} some money`, true, "givemoney") +
    gmailRow +
    row("insult", "Insult", `Insult ${herHim}`, true, "insult") +
    row("movie", "Movie Theater", `Go to the movies with ${herHim}`, true, "movie") +
    row("recruit", "Recruit", `Recruit ${herHim} for your cult`, false) +
    row("time", "Spend Time", `Spend time with ${herHim}`, true, "time") +
    row("spy", "Spy", `Spy on ${herHim}`, false) +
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
  "A Homemade Flamethrower",
  "A Portable Speaker",
  "A Stolen Library Book",
  "A Jar Of Nutmeg",
  "A Reusable Water Bottle",
  "Some Used Gym Socks",
  "A Signed Baseball",
  "A Lava Lamp",
  "A Broken Toaster",
  "A Pet Rock",
  "A Vintage Lunchbox",
  "A Knockoff Rolex",
  "A Bag Of Marbles",
  "A Haunted Doll",
];

/** Gifts: [name, price]. Pricier gifts are appreciated more. */
const GIFT_ITEMS = [
  ["Can opener", 5],
  ["Poker set", 36],
  ["Box of mismatched socks", 3],
  ["Vase of orchids", 45],
  ["Bouquet of tulips", 36],
  ["Scented candles", 15],
  ["Coffee mug", 8],
  ["Box of chocolates", 20],
  ["Bottle of wine", 30],
  ["Silk tie", 40],
  ["Leather wallet", 60],
  ["Gold watch", 450],
];

/** What's playing at the movie theater: [title, genre]. */
const MOVIES = [
  ["My Budding Flower", "Indie"],
  ["Explosion Street 4", "Action"],
  ["The Last Laugh", "Comedy"],
  ["Whispers in the Attic", "Horror"],
  ["Love in Lisbon", "Romance"],
  ["Galaxy Raiders", "Sci-Fi"],
  ["The Quiet Orchard", "Drama"],
  ["Pocket Dragons", "Animation"],
  ["Case Closed", "Thriller"],
];

/** What a Conversation can be about. */
const TALK_TOPICS = [
  "the secret ribbons on BitLife",
  "the weather",
  "politics",
  "your future",
  "the good old days",
  "sports",
  "their work",
  "a TV show",
  "family drama",
  "the news",
];

/** "You called your father ___!" */
const INSULTS = ["a chump", "a loser", "a buffoon", "a dingbat", "a nincompoop", "a dork", "lazy", "ugly", "stupid"];

/** "You called your father ___." */
const COMPLIMENTS = ["money", "smart", "beautiful", "hilarious", "a great cook", "kind", "stylish", "wise"];

/** Spend Time activities: [to ask them, what you did]. */
const PARK_PLACES = [
  ["go to the park", "went to the park"],
  ["go for a walk", "went for a walk"],
  ["get ice cream", "got ice cream"],
  ["go fishing", "went fishing"],
  ["go bowling", "went bowling"],
  ["play mini golf", "played mini golf"],
  ["go to the beach", "went to the beach"],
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
      "Too far away",
      `Your ${info.role.toLowerCase()} lives in ${countryName}. You'll have to travel there to ${"movie" === action ? "go to the movies with" : "spend time with"} ${"f" === info.g ? "her" : "him"}.`,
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
    Her: "f" === info.g ? "Her" : "His",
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
  iosConfirm("Confirm", `Are you sure you want to ask your ${role} for money?`, () => {
    // asks this year before this one (the counter resets every year)
    person.moneyAsks = person.moneyAsks && person.moneyAsks.age === state.age ? person.moneyAsks : { age: state.age, n: 0 };
    const earlierAsks = person.moneyAsks.n++;
    const wealth = moneyPct(profile.money);
    const generosity = profile.gen ?? 50;
    const She = capFirst(she);

    if (earlierAsks >= 4 && !chance(0.08)) {
      person.rel = clamp(person.rel - rint(5, 10));
      say(`My ${role} told me to stop treating ${her} like an ATM.`);
      return actionNotice(
        "Stop Begging!",
        `Your ${role} is getting annoyed by how frequently you ask ${her} for money!<br><br>${She} told you to stop treating ${her} like an ATM.`,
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
      // a random excuse (or none). Note: the "0" a first ask leaves in the list also means no excuse.
      const excuse =
        pickR(
          [
            profile.money < 1e3 && ` ${She} said ${she} can't afford it right now.`,
            state.age >= 18 && ` ${She} told you to go find a job.`,
            person.rel < 30 && ` ${She}'s still upset with you.`,
            earlierAsks && ` ${She} said ${she} already gave you money recently.`,
            "",
          ].filter((reason) => false !== reason),
        ) || "";
      say(`I asked my ${role} for money, but ${she} refused.`);
      return actionNotice("No Money!", `You asked your ${role} for some money, but ${she} refused to give you anything.${excuse}`, null, true);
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
    say(`My ${role} gave me ${usd(amount)}.`);
    actionNotice("Money!", `You asked your ${role} for some money and ${she} gave you ${usd(amount)}!`, null, true);
  });
}

/** Compliment: always works. */
function complimentPerson({ person, role, Her }) {
  const compliment = pickR(COMPLIMENTS);
  const appreciation = clamp(rint(25, 95));
  person.rel = clamp(person.rel + relGain(person, 3, 7));
  say(`I called my ${role} ${compliment}.`);
  return actionNotice("Big fan", `You called your ${role} ${compliment}.`, null, true, actionBar(`${Her} Appreciation`, appreciation));
}

/** Conversation: they may refuse. If you mostly agree (over 35) the relationship goes up. */
function talkToPerson({ person, role, she }) {
  if (refusesToHangOut(person)) {
    say(`I tried to talk to my ${role}, but ${she} ignored me.`);
    return actionNotice("Denied", `Your ${role} didn't want to talk to you.`, null, true);
  }
  const agreement = clamp(rint(20, 100));
  person.rel = clamp(person.rel + (agreement > 35 ? relGain(person, 4, 9) : rint(-2, 1)));
  const topic = pickR(TALK_TOPICS);
  say(`My ${role} and I had a chat about ${topic}.`);
  return actionNotice("Let's talk", `You and your ${role} had a chat about ${topic}.`, null, true, actionBar("Agreement", agreement));
}

/** Spend Time: they may refuse. Also helps a depressed player feel better. */
function spendTimeWithPerson({ person, role, she, Her }) {
  if (refusesToHangOut(person)) {
    const askedTo = pickR(PARK_PLACES)[0];
    say(`I asked my ${role} to ${askedTo}, but ${she} refused.`);
    return actionNotice("Denied", `You asked your ${role} to ${askedTo} but ${she} refused.`, null, true);
  }
  const [, whatWeDid] = pickR(PARK_PLACES);
  const myEnjoyment = rint(30, 100);
  const theirEnjoyment = rint(20, 100);
  person.rel = clamp(person.rel + relGain(person, 6, 14));
  // family time helps a depressed player; "still down" means it didn't help this time
  const depression = depressedFamilyTime();
  const stillDown = "still down" === depression;
  fx({ Happiness: stillDown ? 0 : depression ? +rint(6, 12) : +rint(1, 4) }, "");
  say(`My ${role} and I ${whatWeDid}.${stillDown ? " I still felt down afterwards." : depression ? " It really lifted my spirits." : ""}`);
  return actionNotice(
    "Quality time",
    `You and your ${role} ${whatWeDid}.${stillDown ? " It was nice, but you're still feeling down." : depression ? " It really lifted your spirits." : ""}`,
    null,
    true,
    actionBars([
      ["Your Enjoyment", stillDown ? Math.min(myEnjoyment, 25) : myEnjoyment],
      [`${Her} Enjoyment`, theirEnjoyment],
    ]),
  );
}

/** Insult: the relationship drops, and 5% of the time it turns into a fight they may report to the police. */
function insultPerson({ person, info, role, her }) {
  return iosConfirm("Confirm", `Are you sure you want to insult your ${role}?`, () => {
    const insult = pickR(INSULTS);
    person.rel = clamp(person.rel - rint(5, 12));
    say(`I called my ${role} ${insult}.`);
    actionNotice("Stay classy", `You called your ${role} ${insult}!`, null, true);
    if (chance(0.05)) {
      const hit = any(KID_HITS); // "slapped", "punched", ...
      say(`Things got heated and I ${hit} my ${role}.`);
      return queuePopup(() =>
        notice(
          "Things got heated",
          `After you called your ${role} ${insult}, things got heated and you ${hit} ${her}!`,
          () => {
            if (!chance(0.6)) return info.onInsult && info.onInsult();
            say(`My ${role} called the cops on me.`);
            notice("What a snitch", `Your ${role} called the cops on you!`, () => arrest("assault"), true);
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
    `<h4><img src="rel/deal.png"><span>Deal</span></h4><div class="lead">Sell your ${role} something today!</div>\n        <label class="hr-lab">Pick an item:</label><div class="hr-sel"><select id="dealSel">${DEAL_ITEMS.map((item, i) => `<option value="${i}">${item}</option>`).join("")}</select></div>\n        <button class="jm-apply ev-btn" id="dealGo">Make ${her} an offer</button>`,
  );
  document.getElementById("dealGo").onclick = () => {
    const item = DEAL_ITEMS[+document.getElementById("dealSel").value];
    iosConfirm("Confirm", `Are you sure you want to try to sell something to your ${role}?`, () => {
      close();
      if (person.rel < 25 && chance(0.6)) {
        say(`I tried to sell ${item.toLowerCase()} to my ${role}, but ${she} wasn't interested.`);
        return actionNotice("No sale", `Your ${role} wasn't interested in buying ${item.toLowerCase()}.`, null, true);
      }
      const price = rint(5, 120);
      const dealing = clamp(Math.round(price / 1.4));
      state.money += price;
      profile.money = Math.max(0, profile.money - price);
      chaChing();
      say(`I sold ${item.toLowerCase()} to my ${role} for ${usd(price)}.`);
      actionNotice("The family discount", `You sold ${item.toLowerCase()} to your ${role} for ${usd(price)}.`, null, true, actionBar("Dealing", dealing));
    });
  };
}

/** Gift: pick one and pay for it. Pricier gifts are appreciated more (with some luck). */
function giveGiftTo(ctx) {
  const { person, role, her, Her } = ctx;
  const close = actionCard(
    ctx,
    `<h4><img src="rel/gift.png"><span>Gift</span></h4><div class="lead">Give your ${role} a gift today!</div>\n        <label class="hr-lab">Pick your gift:</label><div class="hr-sel"><select id="giftSel">${GIFT_ITEMS.map(([name, price], i) => `<option value="${i}">${name} (${usd(price)})</option>`).join("")}</select></div>\n        <button class="jm-apply ev-btn" id="giftGo">Give it to ${her}</button>`,
  );
  document.getElementById("giftGo").onclick = () => {
    const [gift, price] = GIFT_ITEMS[+document.getElementById("giftSel").value];
    close();
    if (state.money < price) return actionNotice("Not enough", `You need ${usd(price)} for that gift.`, null, true);
    state.money -= price;
    const appreciation = clamp(Math.round(10 + 4 * Math.sqrt(price) + rint(-10, 20)));
    person.rel = clamp(person.rel + Math.max(2, Math.round(appreciation / 6)));
    say(`I gave my ${role} a ${gift.toLowerCase()}.`);
    actionNotice("Should I gift wrap it?", `You gave your ${role} a ${gift.toLowerCase()}.`, null, true, actionBar(`${Her} Appreciation`, appreciation));
  };
}

/** Give Money: a slider up to $10,000 (or everything with the "unlimited give" mod). */
function giveMoneyTo(ctx) {
  const { person, role, her, Her, profile } = ctx;
  const maxAmount = Math.max(1, mods.unlimitedGive ? state.money : Math.min(state.money, 1e4));
  if (state.money < 1) return actionNotice("Not enough", "You don't have any money to give.", null, true);
  const close = actionCard(
    ctx,
    `<h4><img src="rel/givemoney.png"><span>Give Money</span></h4><div class="lead">Give your ${role} some money today!</div>\n        <table><tbody><tr><td style="text-align:center;padding-left:0"><b>Bank Balance:</b> ${usd(state.money)}</td></tr></tbody></table>\n        <div class="gm-row"><span class="hr-lab" style="margin:0">Amount</span><b id="gmAmt">${usd(maxAmount)}</b></div>\n        <input type="range" class="gm-range" id="gmRange" min="1" max="${maxAmount}" value="${maxAmount}">\n        <button class="jm-apply ev-btn" id="gmGo">Give it to ${her}</button>`,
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
    say(`I gave my ${role} ${usd(amount)}.`);
    actionNotice("Generous", `You gave your ${role} ${usd(amount)}.`, null, true, actionBar(`${Her} Appreciation`, appreciation));
  };
}

/** Movie Theater: a random movie. They may refuse; if they enjoy it (over 40) the relationship goes up more. */
function goToMoviesWith(ctx) {
  const { person, role, her, she, Her } = ctx;
  const [movie, genre] = pickR(MOVIES);
  const close = actionCard(
    ctx,
    `<h4><img src="rel/movie.png"><span>Movie Theater</span></h4><div class="lead">Take your ${role} to the theater today!</div>\n        <table><tbody><tr><td style="text-align:center;padding-left:0"><b>Movie:</b> ${movie}</td></tr><tr><td style="text-align:center;padding-left:0"><b>Genre:</b> ${genre}</td></tr></tbody></table>\n        <button class="jm-apply ev-btn" id="mvGo">Take ${her} to the theater</button>`,
  );
  document.getElementById("mvGo").onclick = () => {
    close();
    screen.classList.remove("open");
    if (refusesToHangOut(person)) {
      say(`I asked my ${role} to see a movie, but ${she} refused.`);
      return actionNotice("Denied", `You asked your ${role} to see a movie but ${she} refused.`, null, true);
    }
    const myEnjoyment = rint(10, 100);
    const theirEnjoyment = rint(5, 100);
    person.rel = clamp(person.rel + (theirEnjoyment > 40 ? relGain(person, 5, 12) : rint(1, 4)));
    fx({ Happiness: +rint(2, 6) }, "");
    say(`I took my ${role} to the theater to see '${movie}'.`);
    actionNotice(
      "Bravo",
      `You took your ${role} to the theater to see '${movie}'.`,
      null,
      true,
      actionBars([
        ["Your Enjoyment", myEnjoyment],
        [`${Her} Enjoyment`, theirEnjoyment],
      ]),
    );
    achSeen.has("Moviegoer") || showAchievement("Moviegoer", "Go to a movie");
  };
}

// =====================================================================================================
// 13. WORD LISTS AND TUNING NUMBERS
// =====================================================================================================

const LOVE_PLACES = [
  "at the gym",
  "at a coffee shop",
  "at the grocery store",
  "at a party",
  "at the park",
  "on the bus",
  "at the library",
  "at a concert",
  "at the beach",
  "at a bar",
  "at the mall",
  "at work",
  "at a wedding",
  "in line at the bank",
];

/** Jobs a random celebrity lover can have (used by makeLover with { celeb: true }). */
const CELEB_JOBS = [
  "Movie Star",
  "Pop Star",
  "Rapper",
  "Pro Athlete",
  "Supermodel",
  "TV Host",
  "Influencer",
  "Rock Star",
  "Comedian",
  "Reality TV Star",
];

/** Countries the player can pick for a mail-order bride. */
const BRIDE_LANDS = [
  "Russia",
  "Ukraine",
  "the Philippines",
  "Thailand",
  "Colombia",
  "Brazil",
  "Vietnam",
  "Moldova",
  "Peru",
  "Belarus",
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
  ["It doesn't matter", 0],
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
  ["Male", "m"],
  ["Female", "f"],
  ["Genderqueer", null],
  ["Non-Binary", null],
  ["Transgender Female", "f"],
  ["Transgender Male", "m"],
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
    "Athlete",
    ["Pro Athlete", "Pro Athlete"],
    "Sport",
    ["Basketball", "Football", "Soccer", "Baseball", "Hockey", "Tennis", "Golf", "Boxing", "MMA"],
    [2e6, 5e8],
  ],
  [
    "Actor",
    ["Famous Actor", "Famous Actress"],
    "Genre",
    ["Action", "Comedy", "Drama", "Horror", "Musical", "Romance", "Sci-Fi", "Thriller", "Western", "Fantasy"],
    [1e6, 2e9],
  ],
  [
    "Musician",
    ["Famous Musician", "Famous Musician"],
    "Genre",
    ["Pop", "Rock", "Hip Hop", "Country", "R&B", "Jazz", "EDM", "Classical", "Latin", "K-Pop"],
    [1e6, 4e9],
  ],
  ["Model", ["Supermodel", "Supermodel"], "Specialty", ["Runway", "Fashion", "Swimsuit", "Fitness", "Commercial"], [1e5, 1e8]],
  [
    "Influencer",
    ["Famous Influencer", "Famous Influencer"],
    "Niche",
    ["Beauty", "Gaming", "Lifestyle", "Fitness", "Comedy", "Travel", "Food"],
    [1e5, 25e7],
  ],
  ["CEO", ["CEO", "CEO"], "Industry", ["Tech", "Retail", "Energy", "Finance", "Fashion", "Media", "Automotive"], [1e6, 3e9]],
  ["Royal", ["Prince", "Princess"], "Title", null, [5e6, 5e9]],
];

/** Love menu options that are switched off. Tapping one shows "... is not available right now." */
const LOVE_OFF = new Set(["bride"]);

/** Where you can propose: [name, bonus to the chance of a yes, words used in the story]. */
const PROPOSAL_SETTINGS = [
  ["Rose Garden", 0.1, "in a rose garden"],
  ["Fancy Resort", 0.1, "at a fancy resort"],
  ["Beach at Sunset", 0.1, "on the beach at sunset"],
  ["Eiffel Tower", 0.12, "at the Eiffel Tower"],
  ["Ski Lodge", 0.06, "at a ski lodge"],
  ["Vineyard", 0.08, "at a vineyard"],
  ["Hot Air Balloon", 0.1, "in a hot air balloon"],
  ["Haunted Mansion", 0, "in a haunted mansion"],
  ["Roller Coaster", 0, "on a roller coaster"],
  ["Cricket Match", -0.02, "at a cricket match"],
  ["Cattle Farm", -0.04, "on a cattle farm"],
  ["Hot Tub", -0.06, "in a hot tub"],
  ["Supermarket", -0.1, "at the supermarket"],
  ["Swingers Club", -0.15, "at a swingers club"],
  ["Marijuana Farm", -0.12, "on a marijuana farm"],
  ["Fast Food Restaurant", -0.1, "at a fast food restaurant"],
  ["Funeral", -0.25, "at a funeral"],
  ["Gas Station", -0.12, "at a gas station"],
  ["Dentist's Office", -0.1, "at the dentist's office"],
  ["Bowling Alley", -0.04, "at a bowling alley"],
];

/** Wedding venues: [name, base price before local prices and a ±20% wobble]. */
const WEDDING_VENUES = [
  ["Barn", 2500],
  ["Winery", 9e3],
  ["Country Club", 16e3],
  ["Vineyard", 11e3],
  ["Church", 5e3],
  ["Beach", 7e3],
  ["Courthouse", 200],
  ["Castle", 55e3],
  ["Backyard", 1200],
  ["Cruise Ship", 3e4],
  ["Hotel Ballroom", 2e4],
  ["Mountaintop", 8e3],
];

/** Honeymoon spots: [name, base price]. Only the part before the comma is used in sentences. */
const HONEYMOON_SPOTS = [
  ["Mecca, Saudi Arabia", 1300],
  ["Pyramids of Egypt", 2200],
  ["Beirut, Lebanon", 1800],
  ["Middelfart, Denmark", 2400],
  ["Bermuda", 4500],
  ["Burning Man Festival, Nevada", 2e3],
  ["Taj Mahal, India", 2600],
  ["Sahara Desert", 1700],
  ["Copenhagen, Denmark", 3200],
  ["Gobi Desert, China", 2100],
  ["Paris, France", 5200],
  ["Bali, Indonesia", 4e3],
  ["Maldives", 9e3],
  ["Hawaii", 5500],
  ["Tokyo, Japan", 6e3],
  ["Las Vegas, Nevada", 2500],
  ["Rome, Italy", 4800],
  ["Cancún, Mexico", 3e3],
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
  "you two have grown apart",
  "it's time to see other people",
  "the spark just isn't there anymore",
  "your habits drive " + herOf(lover) + " crazy",
  "you use way too many hashtags",
  "you chew too loudly",
  "you never laugh at " + ("f" === lover.g ? "her" : "his") + " jokes",
  "you snore like a chainsaw",
  "you talk about yourself too much",
  "you're too clingy",
  "your taste in music is terrible",
  "you take too many selfies",
];

/** Where a date night can happen. */
const DATE_NIGHT_PLACES = [
  "a fancy restaurant",
  "the movies",
  "a picnic in the park",
  "a karaoke bar",
  "the beach",
  "a bowling alley",
  "a comedy club",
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
const genderWord = (lover) => ({ m: "Male", f: "Female" })[lover.gLabel] || lover.gLabel;

/** "her" or "him". Used by other files. */
const herOf = (person) => ("f" === person.g ? "her" : "him");

/** "She" or "He". Used by other files. */
const sheOf = (person) => ("f" === person.g ? "She" : "He");

/** Every pronoun form for a person, for building sentences. */
const pronounsOf = (person) =>
  "f" === person.g
    ? { he: "she", He: "She", him: "her", his: "her", His: "Her" }
    : { he: "he", He: "He", him: "him", his: "his", His: "His" };

/**
 * What the player calls this lover: Husband/Wife, Fiancé/Fiancée, Boyfriend/Girlfriend, or Lover
 * (a lover who isn't the main partner). Used by many other files.
 */
const loverTitle = (lover) => {
  const isMale = "m" === lover.g;
  if (lover.married) return isMale ? "Husband" : "Wife";
  if (!lover.main) return "Lover";
  if (lover.bride) return isMale ? "Fiancé" : "Fiancée";
  return "f" === lover.g ? "Girlfriend" : "Boyfriend";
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
const ringLabel = (ring) => `${ring.fake && ring.known ? "Fake " : ""}${ring.name}${ring.ct ? ` (${ring.ct}ct)` : ""}`;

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
const fameBar = (fame) => `<b>Fame</b><i><u style="width:${Math.max(fame, 1)}%;background:#f4c044"></u></i>`;

/** The "Name: ..., Age: ..." table in a love card. */
const loveRows = (rows) =>
  `<table class="prof"><tbody>${rows.map(([label, value]) => `<tr><td><b>${label}:</b> ${value}</td></tr>`).join("")}</tbody></table>`;

/** The centered Name / Gender / Age / Sexuality table on hookup cards. */
const hookupInfoTable = (lover) =>
  `<table><tbody>${[
    ["Name", `${lover.first} ${lover.last}`],
    ["Gender", genderWord(lover)],
    ["Age", loverAge(lover)],
    ["Sexuality", lover.sexuality],
  ]
    .map(([label, value]) => `<tr><td style="text-align:center;padding-left:0"><b>${label}:</b> ${value}</td></tr>`)
    .join("")}</tbody></table>`;

/** "Your Enjoyment" / "Her Enjoyment" bars shown after sex. */
const enjoymentBars = (theirPossessive, mine, theirs) =>
  `<div class="ev-bars nb"><b>Your Enjoyment</b><i><u style="width:${mine}%;background:${barCol(mine)}"></u></i><b>${theirPossessive} Enjoyment</b><i><u style="width:${theirs}%;background:${barCol(theirs)}"></u></i></div>`;

/** Plays the hookup sound (female or male voice, matching the player). Used by other files. */
function hookupSound() {
  new Audio(sndSrc({ src: `sounds/a16_sndHookup${"f" === PG() ? "Female" : "Male"}.wav` })).play().catch(() => {});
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

  const job = options.celeb ? pickR(CELEB_JOBS) : age < 18 ? "Student" : jobFor(age);
  const houseType = pickR(
    money > 15e4 ? HOUSES.filter((h) => h[2] >= 15e4 && h[2] < 2e6) : HOUSES.filter((h) => h[2] < 15e4),
  );
  const house =
    age < 21 && money < 2e4 ? "Lives with parents" : `${houseType[1]} at ${rint(100, 4999)} ${pickR(HOUSE_STREETS)}`;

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
      (gender === PG() ? (chance(0.7) ? "Gay" : "Bisexual") : chance(0.85) ? "Straight" : "Bisexual"),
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
      marital: "Single",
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
    dumped.forEach((other) => say(`I broke up with ${other.first} ${other.last}.`));
    brokeUpText = `<br><br>You broke up with ${dumped.map((other) => other.first).join(" and ")} to be with ${lover.first}.`;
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
    `<div class="ev-tag" style="margin-top:12px"><canvas class="ev-av" width="250" height="250"></canvas><span class="who">${person.first} ${person.last}</span><span class="kind">Love</span></div>` +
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
  `${loveBar("Looks", lover.looks)}${loveBar("Smarts", lover.smarts)}${loveBar("Money", moneyPct(lover.money))}${loveBar("Craziness", lover.crazy, "o")}`;

/**
 * Shows someone who wants to date the player, with "Start dating" / "Reject" buttons.
 * `lead` is the sentence at the top ("A woman you met at the gym has asked you on a date.").
 * Used by other files.
 */
function loveInterest(lover, lead) {
  const herHim = herOf(lover);
  const close = loveCard(
    lover,
    `<h4><img src="love/date.png"><span>Love Interest</span></h4><div class="lead">${lead}</div>\n` +
      loveRows([
        ["Name", `${lover.first} ${lover.last}`],
        ["Gender", genderWord(lover)],
        ["Age", loverAge(lover)],
        ["Sexuality", lover.sexuality],
        ["Occupation", lover.job],
        ["House", lover.house],
      ]) +
      `\n<div class="ev-bars">${loveStatBars(lover)}</div>\n` +
      `<button class="jm-apply ev-btn" id="lvYes">Start dating ${herHim}</button><button class="jm-apply ev-btn" id="lvNo">Reject ${herHim}</button>`,
  );

  document.getElementById("lvYes").onclick = () => {
    close();
    screen.classList.remove("open");
    const startDating = () => {
      const brokeUpText = addLover(lover);
      fx({ Happiness: +rint(5, 10) }, "");
      say(`I started dating ${lover.first} ${lover.last}.`);
      notice("Love is in the air", `You are now dating ${lover.first} ${lover.last}!${brokeUpText}`, null, true);
    };
    // first-date.js adds a first date mini game before the relationship starts
    if (window.firstDate) return firstDate(lover, startDating, null);
    startDating();
  };

  document.getElementById("lvNo").onclick = () => {
    close();
    screen.classList.remove("open");
    say(`I rejected ${lover.first} ${lover.last}.`);
    notice("Not my type", `You rejected ${lover.first}.`, null, true);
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
  sTitle.textContent = "LOVE";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openActivities;

  // Date needs age 14, everything else 18
  const row = (id, title, subtitle, disabled) => {
    disabled = disabled || state.age < ("date" === id ? 14 : 18);
    return `<div class="row${disabled ? " dis" : ""}" data-lv="${id}"><img src="love/${id}.png"><div class="t"><b>${title}</b><span>${subtitle}</span></div>${disabled ? "" : DOTS}</div>`;
  };
  sList.innerHTML =
    row("celeb", "Celebrity Dating App", "Date the celebrity of your dreams") +
    row("date", "Date", "Find a date") +
    row("app", "Dating App", "Find love on the dating app") +
    row("gay", "Gay Dating App", "Find your ideal LGBTQ lover") +
    row("hookup", "Hook Up", "Find a one night stand") +
    row("bride", "Mail-Order Bride", "Order the bride of your dreams", LOVE_OFF.has("bride")) +
    row("threesome", "Threesome", "Setup a threesome", true);
  sList.scrollTop = 0;

  sList.querySelectorAll("[data-lv]").forEach((rowEl) => {
    rowEl.onclick = () => {
      const choice = rowEl.dataset.lv;
      if (LOVE_OFF.has(choice)) {
        return notice("Error", `${rowEl.querySelector("b").textContent} is not available right now.`, null, true);
      }
      if (rowEl.classList.contains("dis")) return;
      const minAge = "date" !== choice ? 18 : 14;
      if (state.age < minAge) return notice("Too Young", `You must be at least ${minAge} for that.`, null, true);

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
    return loveInterest(lover, `A ${who} you met ${pickR(LOVE_PLACES)} has asked you on a date.`);
  }
  screen.classList.remove("open");
  say("I went looking for a date, but nobody was interested.");
  notice("No luck", "You went looking for a date, but nobody was interested.", null, true);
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
    `<div class="jm-x" id="propX" style="left:-14px;top:-14px">${CARD_X}</div><div class="jm-tag" style="margin-top:12px">Love</div>\n` +
    `<h4><img src="${icon}"><span>${title}</span></h4><div class="lead">${lead}</div>\n` +
    `<table><tbody><tr><td style="text-align:center;padding-left:0"><b>Cost:</b> ${usd(cost)}</td></tr></tbody></table>\n` +
    dropdown(
      "lvAge",
      "Pick your desired age:",
      AGE_BANDS.map((band) => band[0]),
    ) +
    (second ? dropdown("lvTwo", second[0], second[1]) : "") +
    `\n<button class="jm-apply ev-btn" id="lvGo">Let's try it</button>`;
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
      return notice("Not enough", `You need ${usd(cost)} to use the ${title.toLowerCase()}.`, null, true);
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
    title: "Dating App",
    lead: "Use the dating app to find the lover of your dreams today!",
    cost: 100,
    second: ["Pick your desired net worth:", WORTH.map((w) => w[0])],
    onGo: (ages, worthIndex) => {
      const lover = makeLover({ g: pickDateGender(), ages: ages, minWorth: WORTH[worthIndex][1] });
      if (!chance(romanceOdds(lover, { base: 0.85 }))) {
        screen.classList.remove("open");
        say("I paid for the dating app, but nobody swiped right on me.");
        return notice("No matches", "Nobody on the dating app swiped right on you.", null, true);
      }
      loveInterest(lover, `The dating app matched you with a ${"f" === lover.g ? "woman" : "man"} named ${lover.first} ${lover.last}.`);
    },
  });
}

/** Love > Gay Dating App: pick an age range and a gender identity. */
function openGayDatingApp() {
  appCard({
    icon: "love/gay.png",
    title: "Gay Dating App",
    lead: "Use the gay dating app to find the lover of your dreams today!",
    cost: 100,
    second: ["Pick your desired gender:", APP_GENDERS.map((g) => g[0])],
    onGo: (ages, genderIndex) => {
      const [label, bodyGender] = APP_GENDERS[genderIndex];
      const lover = makeLover({
        g: bodyGender || (chance(0.5) ? "m" : "f"),
        label: label,
        ages: ages,
        sexuality: pickR(["Gay", "Lesbian", "Bisexual", "Pansexual", "Queer"]),
      });
      if (!chance(romanceOdds(lover, { base: 0.85 }))) {
        screen.classList.remove("open");
        say("I paid for the gay dating app, but I got no matches.");
        return notice("No matches", "Nobody on the gay dating app matched with you.", null, true);
      }
      loveInterest(lover, `The gay dating app matched you with ${lover.first} ${lover.last}.`);
    },
  });
}

/** Love > Hook Up: a one night stand with a stranger (the player has no partner to cheat on here). */
function findAHookup() {
  const stranger = makeLover({ g: pickDateGender(), ages: [18, Math.max(25, state.age + 8)] });
  const close = loveCard(
    stranger,
    `<h4><img src="love/hookup.png"><span>Hook Up</span></h4>\n` +
      `<div class="lead">You have an opportunity to have a one night stand with a ${loverAge(stranger) < 30 ? "young " : ""}${"f" === stranger.g ? "woman" : "man"} named ${stranger.first} ${stranger.last}.<br><br>What will you do?</div>\n` +
      hookupInfoTable(stranger) +
      `\n<div class="ev-bars">${loveBar("Looks", stranger.looks)}</div>\n` +
      `<button class="jm-apply ev-btn" data-h="1">Get at it</button><button class="jm-apply ev-btn" data-h="0">No, I'm not into that</button>\n` +
      `<div class="ev-surprise"><img src="emoji/1f3b2.png"><span>Surprise me!</span></div>`,
  );
  const answer = (yes) => {
    close();
    if (!yes) {
      screen.classList.remove("open");
      say(`I turned down a one night stand with ${stranger.first}.`);
      return notice("Maybe next time", `You turned down ${stranger.first}.`, null, true);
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
    tag: "Love",
    icon: "love/bride.png",
    title: "Mail-Order Bride",
    lead: "Order the bride of your dreams today!",
    rows: [["Cost", usd(cost)]],
    label: "Pick her home country:",
    opts: BRIDE_LANDS,
    btn: "Order her",
    onGo: (countryIndex) => {
      if (state.money < cost) return notice("Not enough", `You need ${usd(cost)} to order a bride.`, null, true);
      state.money -= cost;
      renderStats();
      const bride = makeLover({ g: "f", ages: [20, 35] });
      bride.bride = true;
      bride.rel = rint(20, 50);
      const brokeUpText = addLover(bride);
      say(`I paid ${usd(cost)} for a mail-order bride named ${bride.first} from ${BRIDE_LANDS[countryIndex]}.`);
      notice(
        "Special delivery",
        `Your mail-order bride, ${bride.first} ${bride.last}, has arrived from ${BRIDE_LANDS[countryIndex]}!${brokeUpText}`,
        null,
        true,
      );
    },
  });
}

/** The 1800s Love menu: go courting, a matchmaker, or a lonely hearts notice in the newspaper. */
function openLove1800() {
  sTitle.textContent = "LOVE";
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
    row("court", "love/date.png", "Go Courting", "Call on a sweetheart and walk out together", 14) +
    row("match", "freelife/apple/1f48c.png", "Visit the Matchmaker", `Pay ${usd(matchmakerCost)} for a respectable introduction`, 16) +
    row("ad", "emoji/1f4f0.png", "Lonely Hearts Notice", `Place a ${usd(newspaperCost)} notice in the newspaper`, 18);
  sList.scrollTop = 0;

  sList.querySelectorAll("[data-lv]").forEach((rowEl) => {
    rowEl.onclick = () => {
      if (rowEl.classList.contains("dis")) return;
      const choice = rowEl.dataset.lv;
      if ("court" === choice) return eraCourt();

      const usingMatchmaker = "match" === choice;
      const cost = usingMatchmaker ? matchmakerCost : newspaperCost;
      if (state.money < cost) return notice("Not enough money", `That costs ${usd(cost)}.`, null, true);
      state.money = cents(state.money - cost);
      renderStats();

      const lover = makeLover({ g: pickDateGender(), ages: [Math.max(16, state.age - 6), state.age + 8] });
      if (!chance(romanceOdds(lover, { base: usingMatchmaker ? 0.85 : 0.6 }))) {
        screen.classList.remove("open");
        const text = usingMatchmaker
          ? "The matchmaker could not find anyone willing to meet me."
          : "Nobody answered my notice in the newspaper.";
        say(text);
        return notice("No luck", text, null, true);
      }
      loveInterest(
        lover,
        usingMatchmaker
          ? `The matchmaker introduced you to a ${"f" === lover.g ? "young lady" : "gentleman"} named ${lover.first} ${lover.last}.`
          : `${lover.first} ${lover.last} answered your lonely hearts notice with a letter.`,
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
  if (state.age < 18) return notice("Too Young", "You must be at least 18 to use the celebrity dating app.", null, true);

  // royals only exist in countries with a royal family
  const types = CELEB_TYPES.filter((type) => "Royal" !== type[0] || ROYAL_LANDS.includes(state.country));
  const dropdown = (id, label, options) =>
    `<label class="hr-lab">${label}</label><div class="hr-sel"><select id="${id}">${options.map((text, i) => `<option value="${i}">${text}</option>`).join("")}</select></div>`;

  ev.innerHTML =
    `<div class="jm-x" id="propX" style="left:-14px;top:-14px">${CARD_X}</div><div class="jm-tag" style="margin-top:12px">Love</div>\n` +
    `<h4><img src="love/celeb.png"><span>Celebrity Dating App</span></h4><div class="lead">Use the celebrity dating app to find the celebrity lover of your dreams today!</div>\n` +
    `<table><tbody><tr><td style="text-align:center;padding-left:0"><b>Cost:</b> ${usd(CELEB_FEE)}</td></tr></tbody></table>\n` +
    dropdown(
      "ceAge",
      "Pick your desired age:",
      AGE_BANDS.map((band) => band[0]),
    ) +
    dropdown("ceG", "Pick your desired gender:", ["Male", "Female"]) +
    "\n" +
    dropdown(
      "ceT",
      "Pick your desired celebrity type:",
      types.map((type) => type[0]),
    ) +
    `\n<button class="jm-apply ev-btn" id="ceGo">Let's try it</button>`;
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
      return notice("Not enough", `You need ${usd(CELEB_FEE)} to use the celebrity dating app.`, null, true);
    }
    state.money -= CELEB_FEE;
    renderStats();
    if (chance(0.1)) {
      screen.classList.remove("open");
      say(`I paid ${usd(CELEB_FEE)} for the celebrity dating app, but nobody matched with me.`);
      return notice("No matches", "No celebrities matched with you this time.", null, true);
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
    `<h4><img src="love/celeb.png"><span>Match</span></h4>\n` +
      `<div class="lead">The celebrity dating app has paired you with ${"Royal" === info.type ? `a royal ${jobWords}` : `a famous ${jobWords}`} named ${celeb.first} ${celeb.last}.</div>\n` +
      loveRows([
        ["Age", loverAge(celeb)],
        ["Gender", genderWord(celeb)],
        ["Sexuality", celeb.sexuality],
        ["Occupation", celeb.job],
        [info.genreLabel, info.genre],
      ]) +
      `\n<div class="ev-bars">${loveStatBars(celeb)}${fameBar(info.fame)}</div>\n` +
      `<button class="jm-apply ev-btn" id="ceDate">Go on a date</button><button class="jm-apply ev-btn" id="ceAgain">No, try again</button>`,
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
        `I went on a date with ${celeb.first} ${celeb.last}, a famous ${jobWords}, but ${sheOf(celeb).toLowerCase()} ghosted me afterwards.`,
      );
      return notice("Ghosted", `${celeb.first} ${celeb.last} never called you back after your date.`, null, true);
    }
    const brokeUpText = addLover(celeb);
    info.since = state.age;
    fx({ Happiness: +rint(6, 12) }, "");
    say(`I started dating ${celeb.first} ${celeb.last}, a famous ${jobWords}.`);
    const isRoyal = "Royal" === info.type;
    notice(
      "No pictures, please",
      `You are now dating ${celeb.first} ${celeb.last}, a ${isRoyal ? "royal" : "famous"} ${isRoyal ? jobWords : info.type.toLowerCase()}.${brokeUpText}`,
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
  friend.sexuality ??= chance(0.85) ? "Straight" : pickR(["Gay", "Bisexual"]);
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
    say(`I tried to hook up with my ${role}, ${name}, but ${sheHe} said no.`);
    return notice("Rejected", `${name} turned you down. Things are a little awkward between you now.`, null, true);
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
  const SheHe = "f" === friend.g ? "She" : "He";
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
    say(`I asked out my friend ${name}, and ${sheHe} said yes!`);
    return notice(
      "Love is in the air",
      `You asked out your friend ${name}, and ${sheHe} said yes! You are now dating.${brokeUpText}`,
      null,
      true,
    );
  }

  friend.dateNo = (friend.dateNo || 0) + 1;
  friend.rel = clamp(friend.rel - rint(5, 12));
  if (friend.dateNo >= 3) {
    frEnd(friend);
    renderStats();
    say(`I kept asking my friend ${name} out, so ${sheHe} ended our friendship.`);
    return notice(
      "Unfriended",
      `You kept asking ${name} out even after ${sheHe} said no. ${SheHe} doesn't want to be friends anymore.`,
      null,
      true,
    );
  }
  renderStats();
  say(`I asked out my friend ${name}, but ${sheHe} said no.`);
  notice(
    "Rejected",
    2 === friend.dateNo ? `${name} said no again and told you to stop asking.` : `${name} said ${sheHe} only sees you as a friend.`,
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

  let noButton = "No, I'm not into that";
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
    noButton = "No, I'm a faithful " + myRole;
  }

  const close = loveCard(
    stranger,
    `<h4><img src="night/hookup.png"><span>Hook Up</span></h4>\n` +
      `<div class="lead">${myPartner ? `Even though you have a ${loverTitle(myPartner).toLowerCase()}, you` : "You"} have an opportunity to have a one night stand with a ${girlGuy} named ${stranger.first} ${stranger.last}${atPlace}.<br><br>What will you do?</div>\n` +
      hookupInfoTable(stranger) +
      `\n<div class="ev-bars">${loveBar("Looks", stranger.looks)}</div>\n` +
      `<button class="jm-apply ev-btn" data-h="1">Sleep with ${herHim}</button><button class="jm-apply ev-btn" data-h="0">${noButton}</button>\n` +
      `<div class="ev-surprise"><img src="emoji/1f3b2.png"><span>Surprise me!</span></div>`,
  );
  const answer = (yes) => {
    close();
    if (!yes) {
      screen.classList.remove("open");
      say(`I turned down a one night stand with ${stranger.first}${atPlace}.`);
      return notice("Maybe next time", `You turned down ${stranger.first}.`, null, true);
    }
    setTimeout(() => safeSexCard(stranger, myPartner), 80);
  };
  ev.querySelectorAll("[data-h]").forEach((button) => (button.onclick = () => answer("1" === button.dataset.h)));
  ev.querySelector(".ev-surprise").onclick = () => answer(chance(0.5));
}

/** "Use a condom?" before a one night stand. `cheatingOn` is the player's partner, if any. Used by other files. */
function safeSexCard(stranger, cheatingOn) {
  jCard({
    tag: "Love",
    person: { name: `${stranger.first} ${stranger.last}`, look: stranger.look, g: stranger.g, age: loverAge(stranger), mood: "happy" },
    iconSrc: "night/safesex.png",
    title: "Safe Sex",
    lead: `Things are getting hot with ${stranger.first} ${stranger.last} and you're thinking about safe sex.<br><br>What will you do?`,
    surprise: true,
    choices: [
      ["Use a condom", () => hookupResult(stranger, true, cheatingOn)],
      ["Don't use a condom", () => hookupResult(stranger, false, cheatingOn)],
    ],
  });
}

/** What happens after a one night stand: happiness, STDs, getting caught, and maybe a pregnancy. */
function hookupResult(stranger, usedCondom, cheatingOn) {
  screen.classList.remove("open");
  const SheHe = "f" === stranger.g ? "She" : "He";
  const sheHe = SheHe.toLowerCase();
  const HerHis = "f" === stranger.g ? "Her" : "His";
  const myEnjoyment = rint(45, 100);
  const theirEnjoyment = rint(5, 100);
  fx({ Happiness: +rint(4, 9) }, "");
  state.notVirgin = true;
  hookupSound();

  const morningAfter = any([
    `${SheHe} tells you ${sheHe} will call you, but never does.`,
    `${SheHe} snuck out before you woke up.`,
    `${SheHe} gave you ${"f" === stranger.g ? "her" : "his"} number, but it turned out to be fake.`,
    `${SheHe} called you a cab and said it was fun.`,
    `${SheHe} said you should do it again sometime.`,
  ]);
  say(`I had a one night stand with ${stranger.first} ${stranger.last}${usedCondom ? "" : " and we didn't use protection"}.`);
  catchSTDs(usedCondom);
  // 1 in 4 chance your partner finds out
  if (cheatingOn && chance(0.25)) queuePopup(() => caughtCheating(cheatingOn, stranger));
  notice(
    "Oh yeah",
    `You had a one night stand with ${stranger.first} ${stranger.last}.<br><br>${morningAfter}`,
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
    `<div class="row sm" data-a="edit"><img src="rel/edit.png"><div class="t"><b>Edit</b><span>Edit ${herHim}</span></div>${GOD_SEAL}</div>` +
    `<div class="sec">Activities</div>` +
    relActRows(herHim, [
      ["date", "love/date.png", "Date", `Go on a date with ${herHim}`],
      ["breakup", "love/exes.png", "Break Up", `Break up with ${herHim}`],
    ]);
  sList.querySelector("i.lvc").replaceWith(npcFace(lover.look, lover.g, loverAge(lover), moodOf(lover.rel), "face"));
  sList.scrollTop = 0;
  sList.querySelector("[data-prof]").onclick = () =>
    lover.celebDate ? celebProfile(lover, title) : profileCard(lover, loverAge(lover), `${lover.first} ${lover.last}`, title);

  bindRelActs(lover, { role: title, name: `${lover.first} ${lover.last}`, g: lover.g, age: loverAge(lover) }, refresh, {
    edit: () => godEdit(lover, { role: title, age: loverAge(lover), g: lover.g }, refresh),
    date: () => goOnDateNight(lover, title),
    breakup: () =>
      iosConfirm("Confirm", `Are you sure you want to break up with ${lover.first}?`, () => {
        toEx(lover);
        fx({ Happiness: -rint(2, 8) }, "");
        say(`I broke up with ${lover.first} ${lover.last}.`);
        screen.classList.remove("open");
        notice("Heartbreak", `You broke up with ${lover.first}.`, null, true);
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
  say(`I took my ${title.toLowerCase()}, ${lover.first}, on a date to ${place}.`);
  screen.classList.remove("open");
  notice("Date night", `You took ${lover.first} on a date to ${place}.`, null, true);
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
    rows.push(["divorce", ICON_BROKEN_HEART, "Divorce", `Divorce ${p.him}`, () => divorceSpouse(lover)]);
  } else if (lover.bride) {
    rows.push(
      ["wedding", ICON_WEDDING, "Wedding", "Plan your wedding", () => weddingCard(lover)],
      ["elope", "love/bride.png", "Elope", `Elope with ${p.him}`, () => elope(lover)],
      ["calloff", "love/exes.png", "Call Off Engagement", "Call off the engagement", () => callOffEngagement(lover)],
    );
  } else if (lover.main) {
    rows.push(["propose", ICON_RING, "Propose", `Propose to ${p.him}`, () => proposeCard(lover)]);
  }

  const bothAdults = (lover.main || lover.married) && state.age >= 18 && loverAge(lover) >= 18;
  if (bothAdults && lover.g !== BIO()) {
    rows.push(["bc", ICON_PILL, "Birth Control", "Discuss birth control", () => birthControlCard(lover)]);
  }
  if (bothAdults) {
    rows.push(["makelove", ICON_HEART, "Make Love", `Make love to ${p.him}`, () => makeLoveCard(lover)]);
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
    return notice("Proposal", "You both need to be at least 18 to get engaged.", null, true);
  }
  const myRings = (state.jewelry || []).filter((item) => "ring" === (item.noun || "ring"));
  const settings = shuffledCopy(PROPOSAL_SETTINGS).slice(0, 11);

  jCard({
    tag: loverTitle(lover),
    person: cardPerson(lover),
    iconSrc: ICON_RING,
    title: "Proposal",
    close: true,
    lead: `Propose to your ${title}, ${lover.first}, today!`,
    choices: [
      [
        `Propose to ${p.him}`,
        // ring dropdown: 0 is "None", so ring n is myRings[n - 1]
        () => answerProposal(lover, myRings[dropdownValue("mgRing") - 1] || null, settings[dropdownValue("mgSet")]),
      ],
      [
        "Go ring shopping first",
        () => {
          screen.classList.add("open");
          JEWELRY.openJeweler(false);
        },
      ],
    ],
  });
  addDropdownsToCard([
    ["mgRing", "Pick your ring:", ["None", ...myRings.map(ringLabel)], 0],
    ["mgSet", "Pick your setting:", settings.map((s) => s[0]), 0],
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
  const how = ring ? `with ${ringInSentence(ring)} ${settingWords}` : `without a ring ${settingWords}`;
  say(`I proposed to ${lover.first} ${how}.`);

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
    say(`${lover.first} accepted my marriage proposal!`);
    screen.classList.remove("open");
    return notice(
      `${p.He} said yes`,
      `You proposed to your ${title}, ${lover.first}, ${how}.<br><br>${p.He} accepted your marriage proposal!`,
      null,
      true,
    );
  }

  lover.rejected = (lover.rejected || 0) + 1;
  lover.rel = clamp(lover.rel - rint(5, 15));
  fx({ Happiness: -rint(4, 9) }, "");
  say(`${lover.first} rejected my marriage proposal!`);
  const dumpedMe = lover.rel < 20 && chance(0.35);
  if (dumpedMe) {
    toEx(lover);
    say(`${lover.first} broke up with me.`);
  }
  closeMenuAndNotify(
    "Ouch",
    `You proposed to your ${title}, ${lover.first}, ${how}.<br><br>${p.He} rejected your marriage proposal!${spottedFake ? `<br><br>${p.He} could tell the ring was fake.` : ""}${dumpedMe ? `<br><br>${p.He} broke up with you.` : ""}`,
  );
}

/** Partner screen > Call Off Engagement. */
function callOffEngagement(lover) {
  iosConfirm("Confirm", `Are you sure you want to call off your engagement to ${lover.first}?`, () => {
    lover.bride = false;
    lover.rel = clamp(lover.rel - rint(10, 25));
    fx({ Happiness: -rint(2, 6) }, "");
    say(`I called off my engagement to ${lover.first}.`);
    notice("Engagement off", `You called off your engagement to ${lover.first}.`, reopenLoverAfter(lover), true);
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
  const honeymoons = [["No honeymoon", 0], ...shuffledCopy(HONEYMOON_SPOTS).slice(0, 9).map(withPrice)];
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
    return notice("Wedding", "You both need to be at least 18 to get married.", null, true);
  }
  jCard({
    tag: loverTitle(lover),
    person: cardPerson(lover),
    iconSrc: ICON_WEDDING,
    title: "Wedding Planning",
    close: true,
    lead: `Plan your wedding to your ${title}, ${lover.first}, today!<br><br>What will you choose?`,
    choices: [
      [
        "Select plan",
        () => setTimeout(() => confirmWeddingPlan(lover, dropdownValue("mgVenue"), dropdownValue("mgMoon")), 50),
      ],
    ],
  });
  addDropdownsToCard([
    ["mgVenue", "Pick your venue:", options.venues.map((v) => v[0]), picked.v ?? 0],
    ["mgMoon", "Pick your honeymoon:", options.moons.map((m) => m[0]), picked.m ?? 1],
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
    title: "Wedding",
    close: true,
    lead: `You have chosen to marry ${lover.first} ${lover.last} at ${articleFor(venue)} ${venue.toLowerCase()}${honeymoonPrice ? ` and take ${p.him} to ${shortPlaceName(honeymoon)} for your honeymoon` : " and skip the honeymoon"}.`,
    rows: [["Cost", usd(total)]],
    choices: [
      [
        "Do it",
        () => {
          if (state.money < total) {
            return notice("Not enough money", `You can't afford this wedding. It costs ${usd(total)}.`, editPlan, true);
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
      ["Edit the plan", () => setTimeout(editPlan, 50)],
      ["Actually, never mind", () => {}],
    ],
  });
}

/** Partner screen > Elope: a free courthouse wedding, if they agree to skip the big day. */
function elope(lover) {
  const p = pronounsOf(lover);
  if (state.age < 18 || loverAge(lover) < 18) {
    return notice("Elope", "You both need to be at least 18 to get married.", null, true);
  }
  const odds = Math.max(0.1, Math.min(0.85, 0.3 + lover.rel / 250 - Math.abs((lover.crazy ?? 50) - 50) / 500));
  if (!chance(odds)) {
    lover.rel = clamp(lover.rel - rint(3, 8));
    say(`I asked ${lover.first} to elope, but ${p.he} wants a real wedding.`);
    return closeMenuAndNotify(
      "Not like this",
      `Your ${loverTitle(lover).toLowerCase()}, ${lover.first}, refused to elope with you.<br><br>${p.He} wants a real wedding.`,
    );
  }
  prenupStep(lover, (signed) => holdWedding(lover, { venue: "Courthouse", moon: null, cost: 0, eloped: true }, signed));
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
    ["Your Net Worth", usd(myWorth)],
    [`${p.His} Net Worth`, usd(theirWorth)],
  ];

  if (theirWorth > Math.max(3 * myWorth, localPrice(5e4)) && chance(0.75)) {
    return jCard({
      tag: loverTitle(lover),
      person: cardPerson(lover),
      iconSrc: ICON_PRENUP,
      title: "Prenup",
      surprise: true,
      rows: worthRows,
      lead: `Your ${title}, ${lover.first}, wants you to sign a prenuptial agreement before marrying ${p.him}.<br><br>What will you do?`,
      choices: [
        [
          "Sign the prenup",
          () => {
            say(`I signed a prenuptial agreement before marrying ${lover.first}.`);
            next(true);
          },
        ],
        [
          "Refuse to sign",
          () => {
            if (chance(0.5)) {
              say(`I refused to sign ${lover.first}'s prenup, so ${p.he} called off the wedding.`);
              lover.rel = clamp(lover.rel - rint(8, 15));
              return closeMenuAndNotify(
                "Wedding off",
                `You refused to sign the prenup, so your ${title}, ${lover.first}, called off the wedding!`,
              );
            }
            say(`I refused to sign ${lover.first}'s prenup.`);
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
    title: "Prenup",
    surprise: true,
    rows: worthRows,
    lead: `You're thinking about whether you should make your ${title}, ${lover.first}, sign a prenuptial agreement before marrying ${p.him}.<br><br>What will you do?`,
    choices: [
      [
        `Make ${p.him} sign a prenup`,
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
            say(`${lover.first} refused to sign a prenuptial agreement.`);
            const calledOff = chance(0.25);
            if (calledOff) {
              lover.bride = false;
              say(`${lover.first} called off our engagement.`);
            }
            return closeMenuAndNotify(
              "Never mind then",
              `Your ${title}, ${lover.first}, refused to sign a prenuptial agreement!${calledOff ? `<br><br>${p.He} called off the engagement.` : ""}`,
            );
          }
          lover.rel = clamp(lover.rel - rint(0, 4));
          say(`${lover.first} signed a prenuptial agreement.`);
          next(true);
        },
      ],
      ["We don't need a prenup", () => next(false)],
    ],
  });
}

/** The wedding itself. plan = { venue, moon (honeymoon or null), cost, eloped }. */
function holdWedding(lover, plan, prenupSigned) {
  const p = pronounsOf(lover);
  if (plan.cost) {
    if (state.money < plan.cost) return closeMenuAndNotify("Not enough money", "You can't afford this wedding anymore.");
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
  say(plan.eloped ? `I eloped with ${lover.first} ${lover.last}.` : `I married ${lover.first} ${lover.last} at ${where}.`);
  if (plan.moon) say(`We went to ${shortPlaceName(plan.moon)} for our honeymoon.`);
  screen.classList.remove("open");
  renderStats();
  notice(
    "Just married",
    plan.eloped
      ? `You eloped with ${lover.first} ${lover.last}!`
      : `You married ${lover.first} ${lover.last} at ${where}!${plan.moon ? `<br><br>You took ${p.him} to ${shortPlaceName(plan.moon)} for your honeymoon.` : ""}`,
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

  spouse.house = "Lives with you";
  brought.total =
    brought.cash +
    brought.props.reduce((sum, home) => sum + homeKit.propValue(home), 0) +
    brought.cars.reduce((sum, car) => sum + homeKit.carValue(car), 0);
  if (brought.cash) say(`${spouse.first} and I combined our finances.`);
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
  spouse.house = brought.house || "Lives with parents";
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
  ...(result.took && result.took.length ? [[`${p.He} Took Back`, result.took.join(", ")]] : []),
  [result.got ? "You Received" : "You Paid", usd(result.got || result.paid)],
  ["Prenup", result.prenup ? "Yes" : "No"],
  ...(result.gave.length ? [[`${p.He} Got`, `Your ${result.gave.join(", ")}`]] : []),
];

/** One diary line about the money side of a divorce. */
const divorceMoneyLine = (spouse, result) =>
  result.got
    ? `I received ${usd(result.got)} in the divorce settlement.`
    : result.paid
      ? `I paid ${spouse.first} ${usd(result.paid)} in the divorce settlement.`
      : "Neither of us owed the other anything in the divorce.";

/** Partner screen > Divorce (the player asks for it). */
function divorceSpouse(spouse) {
  const p = pronounsOf(spouse);
  const title = loverTitle(spouse).toLowerCase();
  iosConfirm("Confirm", `Are you sure you want to divorce ${spouse.first}?`, () => {
    const result = settleDivorce(spouse);
    if (!result) return;
    fx({ Happiness: -rint(4, 10) }, "");
    say(`I divorced my ${title}, ${spouse.first}.`);
    say(divorceMoneyLine(spouse, result));
    screen.classList.remove("open");
    notice("Divorced", `You divorced your ${title}, ${spouse.first}.`, null, true, labeledRowsTable(divorceSummaryRows(result, p)));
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
    ? `${p.He} can't get past your cheating.`
    : (spouse.unhappyYears || 0) >= 3
      ? `${p.He} says ${p.he} hasn't been happy in years.`
      : any([
          `${p.He} says the marriage has become unbearable.`,
          `${p.He} says you two have grown apart.`,
          `${p.He} says ${p.he} needs a fresh start.`,
        ]);
  const acceptDivorce = () => {
    const result = settleDivorce(spouse);
    if (!result) return;
    fx({ Happiness: -rint(6, 12) }, "");
    say(`My ${title}, ${spouse.first}, divorced me.`);
    say(divorceMoneyLine(spouse, result));
    notice("Divorced", `Your ${title}, ${spouse.first}, divorced you.`, null, true, labeledRowsTable(divorceSummaryRows(result, p)));
  };

  jCard({
    tag: loverTitle(spouse),
    person: cardPerson(spouse, "sad"),
    iconSrc: ICON_BROKEN_HEART,
    title: "Divorce",
    surprise: true,
    lead: `Your ${title}, ${spouse.first}, has decided to divorce you after ${yearsMarried} year${1 === yearsMarried ? "" : "s"} of marriage.<br><br>${reason}<br><br>What will you do?`,
    choices: [
      ["Accept it", acceptDivorce],
      [
        `Beg ${p.him} to stay`,
        () => {
          if (chance(Math.min(0.6, 0.2 + spouse.rel / 250))) {
            spouse.rel = clamp(spouse.rel + rint(5, 12));
            spouse.unhappyYears = 0;
            say(`I begged ${spouse.first} not to divorce me, and ${p.he} agreed to stay.`);
            return notice("Second chance", `${spouse.first} agreed to give your marriage another chance.`, null, true);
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
    say(iEndedIt ? `I divorced my ${title}, ${lover.first}.` : `My ${title}, ${lover.first}, divorced me.`);
    return notice(
      "Divorced",
      iEndedIt ? `You divorced your ${title}, ${lover.first}.` : `Your ${title}, ${lover.first}, divorced you.${extra}`,
      null,
      true,
      labeledRowsTable(divorceSummaryRows(result, p)),
    );
  }

  toEx(lover);
  say(iEndedIt ? `I broke up with my ${title}, ${lover.first}.` : `My ${title}, ${lover.first}, broke up with me.`);
  notice(
    "Heartbreak",
    iEndedIt ? `You broke up with your ${title}, ${lover.first}.` : `Your ${title}, ${lover.first}, broke up with you.${extra}`,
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
      title: "Birth Control",
      close: backToLover,
      lead: `You are ${onIt ? "" : "not "}currently on birth control.`,
      choices: [
        [
          onIt ? "Stop taking birth control" : "Start taking birth control",
          () => {
            state.bc = !onIt;
            say(onIt ? "I stopped taking birth control." : "I started taking birth control.");
            notice(
              "Birth Control",
              onIt ? "You stopped taking birth control. You're no longer protected." : "You started taking birth control.",
              backToLover,
              true,
            );
          },
        ],
      ],
    });
  }

  if ("f" !== lover.g) {
    return notice("Birth Control", `Neither you nor your ${title}, ${lover.first}, can get pregnant.`, null, true);
  }

  const sheIsOnIt = partnerOnBirthControl(lover);
  const askHerToStop = () => {
    if (!lover.married && !lover.bride && yearsTogether < 2) {
      // way too early in the relationship
      lover.rel = clamp(lover.rel - rint(10, 20));
      say(
        `I asked my ${title}, ${lover.first}, to stop taking birth control. ${p.He} got mad that I asked so early in our relationship.`,
      );
      if (lover.rel < 20 && chance(0.4)) {
        toEx(lover);
        say(`${lover.first} broke up with me.`);
        return notice(
          "Way too soon",
          `${lover.first} was so freaked out that you asked ${p.him} to stop taking birth control this early that ${p.he} broke up with you!`,
          null,
          true,
        );
      }
      return notice(
        "Way too soon",
        `${lover.first} got mad that you asked ${p.him} to stop taking birth control so early in your relationship.`,
        backToLover,
        true,
      );
    }
    if (chance(Math.min(0.9, lover.rel / 100 + (lover.married ? 0.3 : 0.1)))) {
      lover.bc = false;
      lover.rel = clamp(lover.rel + rint(1, 4));
      say(`My ${title}, ${lover.first}, agreed to stop taking birth control.`);
      return notice("Baby fever", `${lover.first} agreed to stop taking birth control.`, backToLover, true);
    }
    lover.rel = clamp(lover.rel - rint(3, 8));
    say(`I asked my ${title}, ${lover.first}, to stop taking birth control, but ${p.he} isn't ready.`);
    notice("Not ready", `${lover.first} isn't ready to stop taking birth control.`, backToLover, true);
  };
  const askHerToStart = () => {
    if (chance(0.75)) {
      lover.bc = true;
      say(`My ${title}, ${lover.first}, agreed to go on birth control.`);
      return notice("Protected", `${lover.first} agreed to go on birth control.`, backToLover, true);
    }
    lover.rel = clamp(lover.rel - rint(2, 6));
    say(`I asked my ${title}, ${lover.first}, to go on birth control, but ${p.he} refused.`);
    notice("Not happening", `${lover.first} refused to go on birth control.`, backToLover, true);
  };

  jCard({
    tag: loverTitle(lover),
    person: cardPerson(lover),
    iconSrc: ICON_PILL,
    title: "Birth Control",
    close: backToLover,
    lead: `Your ${title}, ${lover.first}, is ${sheIsOnIt ? "" : "not "}currently on birth control.`,
    choices: [
      [
        sheIsOnIt ? `Ask ${p.him} to stop taking birth control` : `Ask ${p.him} to go on birth control`,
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
  if (state.age < 18 || loverAge(lover) < 18) return notice("Make Love", "You both need to be at least 18.", null, true);
  jCard({
    tag: loverTitle(lover),
    person: cardPerson(lover),
    iconSrc: ICON_HEART,
    title: "Make Love",
    surprise: true,
    close: true,
    lead: `Things are heating up with your ${title}, ${lover.first}.<br><br>Will you use protection?`,
    choices: [
      ["Use protection", () => makeLove(lover, true)],
      ["Don't use protection", () => makeLove(lover, false)],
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
      ? `I lost my virginity to my ${title}, ${lover.first}.`
      : `I made love to my ${title}, ${lover.first}${usedProtection ? "" : " without protection"}.`,
  );

  const gotPregnant = chance(pregnancyOdds(lover, usedProtection));
  notice(
    isFirstTime ? "Rite of passage" : any(["Steamy", "Hot stuff", "Sparks flew"]),
    isFirstTime ? `You lost your virginity to your ${title}, ${lover.first}.` : `You made love to your ${title}, ${lover.first}.`,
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
    say(`My ${title}, ${other.first}, is pregnant with my baby!`);
    return jCard({
      tag: "Fertility",
      iconSrc: ICON_PREGNANT,
      title: "Pregnancy",
      surprise: true,
      lead: `Your ${title}, ${other.first}, is pregnant with your baby!<br><br>What will you do?`,
      choices: [
        [
          "Keep the baby",
          () => {
            expectBaby(true, title);
            other.rel = clamp(other.rel + rint(3, 8));
            say("We decided to keep the baby.");
          },
        ],
        [
          "Don't keep the baby",
          () => {
            // 40% of the time she keeps it anyway, and is much more upset
            const sheAgrees = chance(0.6);
            other.rel = clamp(other.rel - rint(sheAgrees ? 2 : 10, sheAgrees ? 8 : 20));
            if (!sheAgrees) {
              expectBaby(true, title);
              say(`I asked ${other.first} not to keep the baby, but ${p.he} decided to keep it anyway.`);
              return notice("Her choice", `${other.first} decided to keep the baby anyway.`, null, true);
            }
            say("We decided not to keep the baby.");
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
    say(`I found out I'm pregnant, but it's not my ${partnerTitle}'s baby.`);
    return jCard({
      tag: "Fertility",
      iconSrc: ICON_PREGNANT,
      title: "Pregnancy",
      surprise: true,
      bars: [["Fling's similarness", resemblance]],
      lead: `You are pregnant...but it's not your ${partnerTitle}'s baby!<br><br>What will you do?`,
      choices: [
        [
          "Confess everything",
          () => {
            say(`I confessed to my ${partnerTitle}, ${partner.first}, that the baby isn't ${partnerPronouns.his}.`);
            setTimeout(() => partnerHearsConfession(partner, other, expectBaby), 60);
          },
        ],
        [
          "Don't keep the baby",
          () => {
            say("I decided not to keep the baby.");
          },
        ],
        [
          `${partnerPronouns.He}'ll never find out`,
          () => {
            // the partner may find out when the baby is born (see "Every year")
            expectBaby(true, partnerTitle, { secretFrom: partner.first, sim: resemblance });
            say(`I decided to keep the baby and never tell my ${partnerTitle}.`);
          },
        ],
      ],
    });
  }

  // a female player is pregnant: no partner to hide it from
  say(
    options.partner
      ? `I found out I'm pregnant with my ${loverTitle(other).toLowerCase()}, ${other.first}'s baby!`
      : `I found out I'm pregnant with ${other.first}'s baby!`,
  );
  jCard({
    tag: "Fertility",
    iconSrc: ICON_PREGNANT,
    title: "Pregnancy",
    surprise: true,
    lead: options.partner
      ? `You are pregnant with your ${loverTitle(other).toLowerCase()}, ${other.first}'s baby!<br><br>What will you do?`
      : `You are pregnant with ${other.first}'s baby!<br><br>What will you do?`,
    choices: [
      [
        "Keep the baby",
        () => {
          expectBaby(true, options.partner ? loverTitle(other).toLowerCase() : "fling");
          say("I decided to keep the baby.");
        },
      ],
      ["Don't keep the baby", () => say("I decided not to keep the baby.")],
      [
        "Put it up for adoption",
        () => {
          expectBaby(false, "fling", { adopt: true });
          say("I decided to put the baby up for adoption.");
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
      title: "Argument",
      surprise: true,
      lead: `Your ${title}, ${partner.first}, is arguing with you because you cheated on ${p.him}.<br><br>${p.He} says that ${p.he} still loves you and wants to raise the baby as ${p.his} own.`,
      choices: [
        ["Don't keep the baby", () => say("I decided not to keep the baby.")],
        [
          `Thank ${p.him}`,
          () => {
            expectBaby(true, title, { other: { first: partner.first, last: partner.last, g: partner.g, look: partner.look } });
            partner.rel = rint(5, 15);
            say(`My ${title}, ${partner.first}, agreed to raise the baby as ${p.his} own.`);
          },
        ],
      ],
    });
  }

  splitUp(partner, `${p.He} can't forgive you for cheating.`);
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
  say(`My ${title}, ${lover.first}, found out I cheated on ${p.him}.`);

  jCard({
    tag: loverTitle(lover),
    person: cardPerson(lover, "angry"),
    iconSrc: ICON_ANGRY,
    title: "Argument",
    surprise: true,
    lead: `Your ${title}, ${lover.first}, found out you cheated on ${p.him}${withWho ? ` with ${withWho.first}` : ""}!<br><br>What will you do?`,
    choices: [
      [
        "Apologize",
        () => {
          say(`I apologized to my ${title}, ${lover.first}, for cheating.`);
          notice("Not enough", `${lover.first} said sorry isn't going to fix this.`, null, true);
        },
      ],
      [
        "Deny it",
        () => {
          say(`I denied cheating on my ${title}, ${lover.first}.`);
          notice("Liar", `${lover.first} doesn't believe a word you say.`, null, true);
        },
      ],
      [
        `Blame ${p.him}`,
        () => {
          say(`I blamed my ${title}, ${lover.first}, for my cheating.`);
          notice("Wow", `${lover.first} can't believe you'd blame ${p.him} for this.`, null, true);
        },
      ],
      [
        lover.married ? "Ask for a divorce" : `Break up with ${p.him}`,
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
  say(iWasPregnant ? "I suffered a miscarriage and lost the baby." : `My ${baby.role || "partner"}, ${otherName}, suffered a miscarriage.`);
  fx({ Happiness: -rint(10, 20) }, "");
  jCard({
    tag: "Baby",
    iconSrc: "love2/miscarriage.png",
    title: "Miscarriage",
    ok: () => {},
    lead: iWasPregnant
      ? "You suffered a first-trimester miscarriage and lost the baby!"
      : `Your ${baby.role || "partner"}, ${otherName}, suffered a first-trimester miscarriage and lost the baby!`,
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
    ? `Your surrogate, ${baby.surrogate.first}, just gave birth to your baby ${girlBoy}!`
    : iGaveBirth
      ? `You just gave birth to a baby ${girlBoy}!`
      : `Your ${baby.role || "fling"}, ${baby.other.first}, just gave birth to a baby ${girlBoy}!`;

  ev.classList.remove("death18");
  ev.innerHTML =
    `<div class="jcw"><div class="ev-tag" style="margin-top:12px"><i class="bav"></i><span class="who"></span><span class="kind">Baby</span></div>\n` +
    `<h4><img src="night/${"f" === gender ? "girl" : "boy"}.png" alt=""><span>Baby ${"f" === gender ? "Girl" : "Boy"}</span></h4>\n` +
    `<div class="lead">${whoGaveBirth}<br><br>What will you name ${herHim}?</div>\n` +
    `<label class="hr-lab">Name:</label><input class="pet-name-in" id="bbName" maxlength="20" value="${uname(gender)}"><div class="bb-rand" id="bbRand">Pick Random</div>\n` +
    `<label class="hr-lab" style="margin-top:14px">Last Name:</label><div class="hr-sel"><select id="bbLast">${lastNameChoices.map((name) => `<option>${name}</option>`).join("")}</select></div>\n` +
    `<button class="jm-apply ev-btn" id="bbGo">Select name</button></div>`;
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
    say(`I became the ${motherFather} of a baby ${girlBoy} named ${first} ${last}.`);

    // a royal who has a child outside marriage gets criticized
    const royal = state.royal;
    const married = state.spouse && !state.spouse.dead;
    const afterNotice =
      !royal || royal.abdicated || married
        ? null
        : () =>
            queuePopup(() =>
              royalOutrage(
                `The public is criticizing you for having a child, ${first}, outside of marriage${state.spouse && state.spouse.dead ? " so soon after the death of your spouse" : ""}.`,
                "baby",
              ),
            );
    notice(
      `${first} ${last}`,
      `You are the ${motherFather} of a baby ${girlBoy} named ${first} ${last}.`,
      afterNotice,
      true,
      `<div class="ev-bars nb"><b>Smarts</b><i><u style="width:${child.smarts}%;background:${barCol(child.smarts)}"></u></i><b>Looks</b><i><u style="width:${child.looks}%;background:${barCol(child.looks)}"></u></i></div>`,
    );
  };
  evWrap.classList.add("open");
}

/** What happens to one baby that is due this year. */
function deliverBaby(baby) {
  if (baby.adopt) {
    return say(
      "f" === BIO()
        ? "I gave birth and put the baby up for adoption."
        : `My ${baby.role}, ${baby.other.first}, gave birth, and we put the baby up for adoption.`,
    );
  }
  if (baby.surrogate && chance(0.15)) {
    // the surrogate runs off with the baby
    return queuePopup(() => {
      const surrogate = baby.surrogate;
      say(`My surrogate, ${surrogate.first} ${surrogate.last}, gave birth and ran off with my baby!`);
      fx({ Happiness: -rint(15, 25) }, "");
      addSuit({
        name: `${surrogate.first} ${surrogate.last}`,
        who: "Surrogate",
        reason: "running off with your baby",
        strength: 0.62,
        scale: localPrice(1e3 * rint(100, 400)),
      });
      notice(
        "Gone!",
        `Your surrogate, ${surrogate.first} ${surrogate.last}, gave birth and ran off with your baby!<br><br>Nobody knows where she went.`,
        null,
        true,
      );
    });
  }
  if (baby.keep) {
    if (chance(0.08)) return queuePopup(() => miscarriageCard(baby));
    return queuePopup(() => babyCard(baby));
  }
  say(`My fling, ${baby.other.first}, told me ${"f" === baby.other.g ? "she" : "he"} was pregnant, but decided not to keep the baby.`);
}

// =====================================================================================================
// 29. EXES AND THE CELEBRITY PROFILE
// =====================================================================================================

/** Relationships > Exes. Used by other files. */
function openExes() {
  sTitle.textContent = "EXES";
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
    `<h4><img src="love/date.png"><span>Profile</span></h4>\n` +
      loveRows([
        ["Relationship", relationshipTitle],
        ["Age", loverAge(celeb)],
        ["Years Together", yearsTogether < 1 ? "&lt;1" : yearsTogether],
        ["Net Worth", fmtWorth(celeb.money)],
        ["Occupation", celeb.job],
        [info.genreLabel, info.genre],
      ]) +
      `\n<div class="ev-bars">${loveBar("Relationship", celeb.rel)}${loveBar("Looks", celeb.looks)}${loveBar("Smarts", celeb.smarts)}${loveBar("Craziness", celeb.crazy, "o")}${fameBar(info.fame)}</div>`,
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
          `<div class="ev-bars nb"><b>Relationship</b><i><u style="width:${Math.max(1, lover.rel)}%;background:${barCol(lover.rel)}"></u></i></div>`,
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
    title: engaged ? "When's the Wedding?" : "Marry Me?",
    surprise: true,
    lead: `${fill(line)}<br><br>What will you do?`,
    bars: [["Relationship", lover.rel]],
    choices: [
      [
        engaged ? "Plan the wedding" : `Propose to ${p.him}`,
        () => {
          lover.nags = 0;
          lover.rel = clamp(lover.rel + rint(2, 5));
          setTimeout(() => (engaged ? weddingCard(lover) : proposeCard(lover)), 80);
        },
      ],
      [
        "Soon, I promise",
        () => {
          lover.rel = clamp(lover.rel - rint(0, 2 + 3 * annoyance));
          say(`My ${title}, ${lover.first}, asked about getting married. I promised it'd be soon.`);
          reactionNotice("Soon", pickR(NAG_REPLIES_SOON));
        },
      ],
      [
        "I'm not ready",
        () => {
          lover.rel = clamp(lover.rel - rint(4, 8) - 4 * annoyance);
          lover.nags++;
          if (2 === annoyance && chance(0.25 + (100 - lover.rel) / 300)) {
            return theyLeave(rint(10, 18), `${lover.first} left me because I wouldn't marry ${p.him}.`, "Ultimatum", () =>
              `${lover.first} said ${p.he} won't wait any longer. ${p.He} broke up with you.`,
            );
          }
          say(`My ${title}, ${lover.first}, wanted to get married. I said I'm not ready.`);
          reactionNotice("Not ready", pickR(NAG_REPLIES_NOT_READY));
        },
      ],
      [
        engaged ? "Call off the engagement" : "I never want to get married",
        () => {
          lover.rel = clamp(lover.rel - rint(15, 30));
          if (engaged) {
            lover.bride = false;
            lover.engagedAt = null;
          }
          if (lover.rel < 25 || chance(0.4)) {
            return theyLeave(rint(8, 15), `I told ${lover.first} I never want to get married. ${p.He} left me.`, "Over", () =>
              `${fill(pickR(NAG_REPLIES_NEVER))}<br><br>${lover.first} broke up with you.`,
            );
          }
          say(`I told ${lover.first} I never want to get married.`);
          reactionNotice("Honesty hurts", pickR(NAG_REPLIES_NEVER));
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
  if (state.prison) return `${SheHe} says ${"f" === lover.g ? "she" : "he"} can't wait around for someone in prison.`;
  if (lover.discoveredCheating) return `${SheHe} can't get over you cheating.`;
  if ((lover.neglectYears || 0) >= 2) return `${SheHe} says it's because you never spend time together anymore.`;
  return `${SheHe} says ${pickR(BREAKUP_EXCUSES(lover))}.`;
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
      say(`${lover.first} ${lover.last} and I broke up.`);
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
  say(`I became a famous socialite thanks to my relationship with ${mostFamous.first} ${mostFamous.last}.`);
  setTimeout(
    () =>
      notice(
        "Famous Socialite",
        `Being seen with ${mostFamous.first} ${mostFamous.last} has made you famous! You're now a famous socialite.`,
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
      say(`My ${title}, ${spouse.first}, screamed at me for buying a house without ${p.his} blessing.`);
      jCard({
        tag: loverTitle(spouse),
        person: cardPerson(spouse, "angry"),
        iconSrc: ICON_ANGRY,
        title: "Furious",
        surprise: true,
        lead: `Your ${title}, ${spouse.first}, is screaming at you for buying the ${houseName} at ${house.addr} without asking ${p.him} first!<br><br>What will you do?`,
        choices: [
          [
            "Apologize",
            () => {
              if (chance(0.5)) {
                spouse.rel = clamp(spouse.rel + rint(2, 6));
                spouse.unresolvedArgument = false;
              }
              say(`I apologized to ${spouse.first}.`);
            },
          ],
          [
            "Scream back",
            () => {
              spouse.rel = clamp(spouse.rel - rint(4, 10));
              say(`I screamed back at ${spouse.first}.`);
            },
          ],
          ["Walk away", () => say(`I walked away from ${spouse.first}.`)],
        ],
      });
    });

  jCard({
    tag: loverTitle(spouse),
    person: cardPerson(spouse),
    iconSrc: `houses/${house.sprite}.png`,
    title: "New Home",
    close: true,
    lead: `You're about to buy the ${house.br}br/${house.ba}ba ${houseName} at ${house.addr} for ${usd(house.price)}.<br><br>What will you do?`,
    choices: [
      [
        `Ask if your ${title} wants the house`,
        () =>
          setTimeout(() => {
            // they like it less if it's run down or haunted
            const likesIt = chance(
              Math.max(
                0.15,
                Math.min(0.9, 0.3 + spouse.rel / 180 - (house.cond < 40 ? 0.15 : 0) - (/haunted/i.test(house.name) ? 0.25 : 0)),
              ),
            );
            say(`I asked ${spouse.first} if ${p.he} wanted the ${houseName}.`);
            if (likesIt) {
              return jCard({
                tag: loverTitle(spouse),
                person: cardPerson(spouse, "happy"),
                iconSrc: `houses/${house.sprite}.png`,
                title: "Dream Home",
                close: true,
                lead: `Your ${title}, ${spouse.first}, loves the ${houseName}!`,
                choices: [
                  [
                    "Buy it",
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
              title: "Not for Us",
              close: true,
              lead: `Your ${title}, ${spouse.first}, doesn't want to live in the ${houseName}.<br><br>What will you do?`,
              choices: [
                [`Respect ${p.his} wishes`, () => say(`I didn't buy the ${houseName} because ${spouse.first} didn't want it.`)],
                ["Buy it anyway", () => buy(furious)],
              ],
            });
          }, 50),
      ],
      [`Don't ask ${p.him}`, () => buy(furious)],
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
