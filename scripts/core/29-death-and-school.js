// Death, school life and the school screens of NaBlooLife: the death screen, school screens and their
// actions, notices, the popup queue, parent arguments, gang tattoos, skipping school, detention, bullies,
// exams, clubs and field trips.
//
// HOW IT FITS IN: a plain <script> loaded with the other core files, in order. Top-level names are
// used by other files, so they are not renamed. Player text is kept exactly as written (translations).
//
// CONTENTS
//  1. DEATH SCREEN (line 33)
//  2. SCHOOL LEVELS AND NEW SCHOOLS (line 221)
//  3. SCHOOL SCREEN AND ACTIONS (line 338)
//  4. NOTICES (line 601)
//  5. CHAT TOPICS AND THE SCHOOL CARD (line 644)
//  6. CLASSMATES AND FACULTY (line 695)
//  7. SCHOOL PEOPLE (line 750)
//  8. PROFILE SCREEN (line 1029)
//  9. POPUP QUEUE (line 1186)
//  10. EDUCATION CARD AND PARENT ARGUMENTS (line 1267)
//  11. GANG TATTOOS (line 1370)
//  12. DETENTION AND TROUBLE (line 1625)
//  13. SKIPPING SCHOOL (line 1736)
//  14. SKIP EVENT PICKING (line 1967)
//  15. SKIP EVENT LIST (line 2039)
//  16. SKIP FALLOUT: BAD GRADES, DETENTION AND PUNISHMENT (line 3651)
//  17. BULLIES (line 4530)
//  18. EXAMS (line 4774)
//  19. FIGHTS AND ANTICS (line 4880)
//  20. CLUBS (line 5034)
//  21. ENCOURAGEMENT AND FIELD TRIPS (line 5223)
//  22. EDUCATION POPUP (line 5410)

// =================================================================================================
// 1. DEATH SCREEN
// =================================================================================================
// Ends the life: writes the death line, plays the sound and shows the grave screen.
function die(cause) {
  state.dead = true;
  state.deathCause = cause;
  setTimeout(() => saveLife(), 2000);
  evWrap.classList.remove("open");
  const year = state.birthYear + state.age;
  const playerName = document.getElementById("pname").textContent;
  log.lastElementChild.insertAdjacentHTML(
    "beforeend",
    `<p>${cause === "surrender" ? L("DEATH_AND_I_SURRENDERED") : L("DEATH_AND_I_DIED_FROM", { CAUSE: cause })}</p>`,
  );
  log.scrollTop = log.scrollHeight;
  if ((!!state.job && !!MIL_RANKS[state.job.c]) || !!state.veteran) {
    new Audio("sounds/a16_sndBugleDeath.wav").play().catch(() => {});
  } else {
    play("death");
  }
  document.querySelector(".phone").classList.add("died");
  const occTab = document.querySelector('.tab[data-tab="Occupation"]');
  if (occTab) {
    occTab.dataset.mode = "dead";
    const icon = occTab.querySelector(".ic");
    icon.classList.add("img");
    icon.innerHTML = '<img src="ui/toolbarDeathButton.png" alt="">';
    occTab.querySelector("span").textContent = FL_I18N.L("CRIME_AND_DEATH");
  }
  document.getElementById("ageBtn").onclick = () => startNewLife();
  const blood = document.getElementById("blood");
  blood.classList.add("drop");
  setTimeout(() => {
    const stats = state.stats;
    const firstName = playerName.split(" ")[0];
    const [country, capital] = COUNTRIES[state.country];
    const place = state.city || capital;
    const work = state.job
      ? state.job.t
      : state.age >= 65
        ? FL_I18N.L("FAMILY_EVENTS_RETIRED")
        : state.age >= 18
          ? FL_I18N.L("FAMILY_EVENTS_UNEMPLOYED")
          : FL_I18N.L("RELATIONSHIPS_AND_STUDENT");
    const ageLabel =
      state.age < 6
        ? FL_I18N.L("JOBS_NONE")
        : state.age < 18
          ? L("DEATH_AND_PRIMARY_SCHOOL")
          : stats.Smarts >= 70
            ? FL_I18N.L("JOBS_UNIVERSITY")
            : L("HOUSING_CARS_SECONDARY_SCHOOL");
    const [moneyWord, moneyFace] =
      state.money >= 1000000
        ? [FL_I18N.L("DEATH_AND_WEALTHY"), "face-dollar"]
        : state.age >= 95
          ? [FL_I18N.L("FAMILY_TREE_ANCIENT"), "face-halo"]
          : stats.Smarts >= 80
            ? [FL_I18N.L("DEATH_AND_BRILLIANT"), "face-nerd"]
            : stats.Looks >= 85
              ? [FL_I18N.L("DEATH_AND_GORGEOUS"), "face-cool"]
              : stats.Happiness < 25
                ? [FL_I18N.L("DEATH_AND_MISERABLE"), "face-crying"]
                : stats.Health < 20
                  ? [FL_I18N.L("DEATH_AND_SICKLY"), "face-sick"]
                  : state.age < 30
                    ? [FL_I18N.L("DEATH_AND_TRAGIC"), "face-sobbing"]
                    : stats.Happiness >= 75
                      ? [FL_I18N.L("DEATH_AND_CHEERFUL"), "face-xd"]
                      : [FL_I18N.L("DEATH_AND_ORDINARY"), "face-nothing"];
    const pronouns =
      PG() === "f"
        ? {
            he: "she",
            his: "her",
            He: FL_I18N.L("LIFE_EVENTS_SHE"),
            His: FL_I18N.L("WAR_AND_HER"),
          }
        : {
            he: "he",
            his: "his",
            He: "He",
            His: FL_I18N.L("WAR_AND_HIS"),
          };
    const causeText =
      cause === "old age"
        ? L("DEATH_AND_DIED_PEACEFULLY_IN_SLEEP", { HIS: pronouns.his })
        : cause === "surrender"
          ? "surrendered"
          : L("DEATH_AND_DIED_FROM", { CAUSE: cause });
    const parent = any(
      state.parents || [
        {
          role: FL_I18N.L("KID_SOCIAL_MOTHER"),
        },
      ],
    );
    const praise =
      stats.Smarts >= 70
        ? L("DEATH_AND_A_SHARP_MIND_WAS_ALWAYS", { FIRST_NAME: firstName })
        : stats.Looks >= 80
          ? L("DEATH_AND_TURNED_HEADS_EVERYWHERE_WENT_AND", { FIRST_NAME: firstName, HE: pronouns.he })
          : stats.Happiness < 30
            ? L("DEATH_AND_NEVER_QUITE_FOUND_HAPPINESS_FRIENDS", { FIRST_NAME: firstName, HE: pronouns.he, HIS: pronouns.his })
            : state.money >= 100000
              ? L("DEATH_AND_WORKED_HARD_AND_LEFT_BEHIND", { FIRST_NAME: firstName })
              : L("DEATH_AND_LIVED_A_SIMPLE_LIFE_AND", { FIRST_NAME: firstName });
    const famous = !!state.art && !!state.art.fameOn && !!(state.art.fame >= 25);
    const royal = state.royal && !state.royal.abdicated ? state.royal : null;
    deathWrap.innerHTML = `
        <div class="grave">${famous ? '<img class="sash" src="ui/sash-famous.png" alt="Famous">' : ""}
          <div class="txt">
            <h2>${(royal ? `${royWord(royal.rank, PG())} ${firstName}` : playerName).toUpperCase()}</h2>
            <h3>${FL_I18N.L("DEATH_AND_AGED", { AGE: state.age, VALUE: state.age === 1 ? FL_I18N.L("DEATH_AND_YEAR") : FL_I18N.L("DEATH_AND_YEARS") })}</h3>
            <ul>
              <li><b>${FL_I18N.L("HOUSING_CARS_NET_WORTH")}</b> ${cur()}${state.money.toLocaleString("en-US")}</li>
              <li><b>${FL_I18N.L("DEATH_AND_RESIDENCE")}</b> ${place === country ? place : `${place}, ${country}`}</li>
              <li><b>${FL_I18N.L("HOUSING_CARS_OCCUPATION")}</b> ${royal ? royal.title : work}</li>
              <li><b>${FL_I18N.L("HOUSING_CARS_EDUCATION")}</b> ${ageLabel}</li>
              <li><b>${FL_I18N.L("DEATH_AND_LIVED")}</b> ${state.birthYear} – ${year}</li>
            </ul>
            <p>${FL_I18N.L("DEATH_AND_AT_THE_AGE_OF", { PLAYER_NAME: playerName, CAUSE_TEXT: causeText, AGE: state.age, VALUE: royal ? (PG() === "f" ? "Her" : "His") + FL_I18N.L("DEATH_AND_ROYAL_SERVICES_WERE_ATTENDED_BY") : state.age < 60 ? L("DEATH_AND_WAS_DEVASTATED", { HIS: pronouns.His, TO_LOWER_CASE: parent.role.toLowerCase() }) : L("DEATH_AND_IS_SURVIVED_BY_MEMORIES", { HE: pronouns.He, HIS: pronouns.his }) })}</p>
            <p>${praise}</p>
          </div>
          <div class="grass"></div>
        </div>
        <button class="continue" id="newLife">${FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE")}</button>`;
    const children = (state.family || []).filter((kid) => kid.kind === "child" && !kid.dead);
    document.getElementById("newLife").onclick = () => {
      if (children.length) {
        play("choice");
        deathWrap.innerHTML = `<div class="heir-pick"><h2><img src="emoji/2620-fe0f.png" alt="">${playerName}</h2><p>${FL_I18N.L("DEATH_AND_CONTINUE_AS_ONE_OF_YOUR")}</p>
          ${children.map((child, index) => `<button class="heir-btn ${child.g === "f" ? "g" : "b"}" data-k="${index}"><i class="face"></i>${FL_I18N.L("DEATH_AND_CONTINUE_AS", { FIRST: child.first })} <small>(${Math.max(0, relAge(child))})</small></button>`).join("")}
          <button class="heir-btn n" data-new>${FL_I18N.L("MENUS_AND_START_A_NEW_LIFE")}</button></div>`;
        deathWrap.querySelectorAll("[data-k]").forEach((button) => {
          const heir = children[+button.dataset.k];
          button
            .querySelector(".face")
            .replaceWith(npcFace(heir.look, heir.g, Math.max(0, relAge(heir)), "sad", "face"));
          button.onclick = () => {
            play("choice");
            continueAsHeir(heir);
          };
        });
        deathWrap.querySelector("[data-new]").onclick = () => startNewLife();
        return;
      }
      return startNewLife();
    };
    blood.classList.add("fade");
    deathWrap.classList.add("open");
  }, 1900);
}
document.addEventListener(
  "pointerdown",
  (event) => {
    const target = event.target.closest(
      "#ageBtn, .ev-btn, .jm-apply, #nlm .nl-btn, .pk-btn, .continue, .tab:not(.locked), .row:not(.dis), .menu-btn, #sBack, .nl-back, .jm-x, .pray, .community, .ev-surprise, .act-surrender",
    );
    if (target) {
      target.classList.add("press");
      clearTimeout(target._pt);
      target._pt = setTimeout(() => target.classList.remove("press"), 170);
    }
  },
  true,
);
ageBtnEl.addEventListener(
  "click",
  (event) => {
    if (state.dead) {
      event.stopImmediatePropagation();
    }
  },
  true,
);
ageBtnEl.addEventListener("click", () => {
  state.zeroHp = state.stats.Health <= 0 ? (state.zeroHp || 0) + 1 : 0;
  if (!state.dead && chance(deathChance(state.age, state.stats.Health))) {
    die(causeOfDeath(state.age, state.stats.Health));
  }
});
SND.baby = new Audio("sounds/a16_sndBaby.wav");
if (PICK) {
  addEventListener(
    "DOMContentLoaded",
    () =>
      new Audio(sndSrc(SND.baby)).play().catch(() =>
        document.addEventListener(
          "pointerdown",
          () => {
            if (state.age === 0) {
              play("baby");
            }
          },
          {
            once: true,
          },
        ),
      ),
    {
      once: true,
    },
  );
}

// =================================================================================================
// 2. SCHOOL LEVELS AND NEW SCHOOLS
// =================================================================================================
// School stages by age (min and max age); levelFor() picks the one for the player's age.
const SCHOOL_LEVELS = [
  {
    min: 6,
    max: 10,
    name: L("HOUSING_CARS_ELEMENTARY_SCHOOL"),
    ico: "elementary-school",
  },
  {
    min: 11,
    max: 13,
    name: L("KID_EVENTS_MIDDLE_SCHOOL"),
    ico: "middle-school",
    logo: "ms-us",
  },
  {
    min: 14,
    max: 17,
    name: L("JOBS_HIGH_SCHOOL"),
    ico: "high-school",
    logo: "hs-us",
  },
];
const levelFor = (age) => SCHOOL_LEVELS.find((level) => age >= level.min && age <= level.max);
const barCol = (value) => (value >= 31 ? "#2fa03b" : value >= 13 ? "#f5841f" : "#b3261e");
const sBar = (label, value) =>
  `<div class="rel">${label} <i><u style="width:${Math.max(value, 2)}%;background:${barCol(value)}"></u></i></div>`;
const SCHOOL_WORDS = [
  FL_I18N.L("CARS_LINCOLN"),
  FL_I18N.L("JOBS_AND_WASHINGTON"),
  FL_I18N.L("DEATH_AND_JEFFERSON"),
  FL_I18N.L("DEATH_AND_ROOSEVELT"),
  FL_I18N.L("DEATH_AND_RIVERSIDE"),
  L("DEATH_AND_OAK_GROVE"),
  L("DEATH_AND_MAPLE_RIDGE"),
  L("DEATH_AND_CEDAR_HILL"),
  FL_I18N.L("DEATH_AND_LAKEVIEW"),
  FL_I18N.L("DEATH_AND_HILLCREST"),
  FL_I18N.L("DEATH_AND_WESTWOOD"),
  FL_I18N.L("DEATH_AND_PINECREST"),
  FL_I18N.L("DEATH_AND_FAIRVIEW"),
  FL_I18N.L("DEATH_AND_SUNNYDALE"),
  FL_I18N.L("DEATH_AND_BROOKSIDE"),
  FL_I18N.L("DEATH_AND_KENNEDY"),
  FL_I18N.L("DEATH_AND_FRANKLIN"),
  FL_I18N.L("DEATH_AND_MADISON"),
  FL_I18N.L("DEATH_AND_HIGHLAND"),
  L("DEATH_AND_VALLEY_VIEW"),
  FL_I18N.L("DEATH_AND_EASTWOOD"),
  L("DEATH_AND_WILLOW_CREEK"),
];
function schoolPerson(age, gender) {
  return {
    first: uname((gender = gender || (Math.random() < 0.5 ? "m" : "f"))),
    last: any(LAST),
    g: gender,
    ageOffset: age - state.age,
    look: randomLook(gender, age),
    rel: rint(5, 60),
  };
}
function newSchool(type) {
  const level = levelFor(state.age);
  if (!level) {
    return null;
  }
  const kind = PG() === "f" ? "All-Girls" : "All-Boys";
  type =
    type === "All-Boys" || type === "All-Girls"
      ? kind
      : type || (chance(0.2) ? (chance(0.5) ? kind : FL_I18N.L("JOBS_PRIVATE")) : FL_I18N.L("DEATH_AND_PUBLIC"));
  const schoolWord = chance(0.5) ? any(SCHOOL_WORDS) : any(LAST);
  const honorific = (gender, last) => `${gender === "m" ? "Mr." : chance(0.5) ? FL_I18N.L("DEATH_AND_MRS") : "Ms."} ${last}`;
  const makeStaff = (role, gender = Math.random() < 0.5 ? "m" : "f") => {
    const staff = schoolPerson(rint(26, 64), gender);
    return {
      ...staff,
      role: role,
      rel: rint(45, 95),
      title: role === "Principal" && chance(0.5) ? `Dr. ${staff.last}` : honorific(gender, staff.last),
    };
  };
  const school = {
    name: `${schoolWord} ${level.name}`,
    type: type,
    level: level.name,
    ico: level.ico,
    logo: level.logo,
    grades: state.school ? state.school.grades : clamp(Math.round(state.stats.Smarts * 0.5 + rint(10, 40))),
    popularity: rint(10, 50),
    studied: 0,
    faculty: [
      makeStaff(FL_I18N.L("JOBS_TEACHER")),
      makeStaff(L("DEATH_AND_PE_TEACHER")),
      makeStaff(level.name === "High School" ? L("DEATH_AND_SCIENCE_TEACHER") : L("AVATAR_AND_MUSIC_TEACHER")),
      makeStaff(FL_I18N.L("JOBS_PRINCIPAL")),
    ],
    classmates: Array.from(
      {
        length: rint(10, 14),
      },
      () => schoolPerson(state.age, type === "All-Boys" ? "m" : type === "All-Girls" ? "f" : null),
    ),
  };
  setTimeout(
    () =>
      [...school.faculty, ...school.classmates].forEach((person) =>
        npcFace(person.look, person.g, personAge(person), moodOf(person.rel)),
      ),
    50,
  );
  return school;
}

// =================================================================================================
// 3. SCHOOL SCREEN AND ACTIONS
// =================================================================================================
const yearsLeft = () => levelFor(state.age).max - state.age + 1;
const schoolTitle = (school) => `${school.type === "Public" ? FL_I18N.L("DEATH_AND_PUBLIC") : school.type} ${school.level}`;
function openSchool() {
  const school = state.school;
  if (!school) {
    return openOccupation();
  }
  if (school.college) {
    return openCollege();
  }
  syncProfile();
  sTitle.textContent = FL_I18N.L("DEATH_AND_SCHOOL");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = () => screen.classList.remove("open");
  const row = (key, img, title, body, extra) =>
    `<div class="row" data-s="${key}"><img src="school/${img}.png"><div class="t"><b>${title}</b>${body}</div>${extra}</div>`;
  const otherKind = school.type === "Public" ? "private" : "public";
  sList.innerHTML =
    row("info", school.logo || school.ico, schoolTitle(school), sBar(FL_I18N.L("JOBS_AND_GRADES"), school.grades), DOTS) +
    (school.club
      ? row(
          "myclub",
          `../xc/${clubBy(school.club.id)[2]}`,
          clubBy(school.club.id)[1],
          `<span>${FL_I18N.L("DEATH_AND_VIEW_YOUR_EXTRACURRICULAR_ACTIVITY")}</span>`,
          DOTS,
        )
      : "") +
    `<div class="sec">${FL_I18N.L("GAME_HTML_ACTIVITIES")}</div>` +
    row("change", "ledger", L("DEATH_AND_CHANGE_SCHOOLS"), `<span>${FL_I18N.L("DEATH_AND_ASK_TO_GO_TO_SCHOOL", { OTHER_KIND: otherKind })}</span>`, DOTS) +
    (/High School|Middle School/.test(school.level)
      ? row("clubs", "../xc/soccer", FL_I18N.L("GAME_HTML_ACTIVITIES"), `<span>${FL_I18N.L("DEATH_AND_JOIN_AN_EXTRACURRICULAR_ACTIVITY")}</span>`, CHEV)
      : "") +
    (state.job
      ? row(
          "myjob",
          `../${(state.job.icon || jobIcon(state.job)).replace(/\.png$/, "")}`,
          state.job.t,
          sBar(FL_I18N.L("JOBS_AND_PERFORMANCE"), state.job.perf ?? 50),
          CHEV,
        )
      : state.age >= (isOldEra() ? 7 : 14)
        ? row(
            "parttime",
            "../occ/parttime",
            isOldEra() ? L("DEATH_AND_PART_TIME_WORK") : L("AVATAR_AND_PART_TIME_JOBS"),
            `<span>${isOldEra() ? L("DEATH_AND_EARN_A_FEW_PENNIES_AFTER") : L("AVATAR_AND_BROWSE_HOURLY_JOB_LISTINGS")}</span>`,
            CHEV,
          )
        : "") +
    (state.age >= 12
      ? row("gigs", "../occ/freelance", L("AVATAR_AND_FREELANCE_GIGS"), `<span>${FL_I18N.L("AVATAR_AND_MAKE_SOME_QUICK_MONEY")}</span>`, CHEV)
      : "") +
    row("class", "pencil", FL_I18N.L("KID_EVENTS_CLASS"), sBar(FL_I18N.L("WAR_AND_POPULARITY"), school.popularity), CHEV) +
    row("drop", "hand-waving", L("DEATH_AND_DROP_OUT"), `<span>${FL_I18N.L("DEATH_AND_DROP_OUT_OF", { TO_LOWER_CASE: school.level.toLowerCase() })}</span>`, DOTS) +
    row("faculty", "woman-teacher", FL_I18N.L("DEATH_AND_FACULTY"), `<span>${FL_I18N.L("DEATH_AND_INTERACT_WITH_YOUR_TEACHERS")}</span>`, CHEV) +
    row("nurse", "woman-doctor", FL_I18N.L("JOBS_NURSE"), `<span>${FL_I18N.L("DEATH_AND_VISIT_THE_SCHOOL_NURSE")}</span>`, DOTS) +
    row("skip", "../edu/skip", L("DEATH_AND_SKIP_SCHOOL"), `<span>${FL_I18N.L("DEATH_AND_SKIP_CLASS_AND_DO_SOMETHING")}</span>`, DOTS) +
    row("study", "books", L("DEATH_AND_STUDY_HARDER"), `<span>${FL_I18N.L("WAR_AND_PUT_IN_SOME_EXTRA_EFFORT")}</span>`, DOTS) +
    (mods.painting
      ? `<div class="row" data-s="paint"><img src="art/ui-palette.png"><div class="t"><b>${FL_I18N.L("AVATAR_AND_PAINTING")}</b><span>${FL_I18N.L("AVATAR_AND_PAINT_EXHIBIT_AND_SELL_YOUR")}</span></div>${CHEV}</div>`
      : "");
  sList
    .querySelectorAll("[data-s]")
    .forEach((button) => (button.onclick = () => schoolAction(button.dataset.s)));
  sList.scrollTop = 0;
  screen.classList.add("open");
}
const say = (text) => {
  log.lastElementChild.insertAdjacentHTML("beforeend", `<p>${text}</p>`);
  log.scrollTop = log.scrollHeight;
};
function schoolAction(action) {
  const school = state.school;
  if (action === "info") {
    return schoolCard();
  }
  if (action === "clubs") {
    return openClubs();
  }
  if (action === "parttime") {
    play("choice");
    openJobs("parttime");
    sBack.onclick = openSchool;
    return;
  }
  if (action === "gigs") {
    play("choice");
    openJobs("freelance");
    sBack.onclick = openSchool;
    return;
  }
  if (action === "myjob") {
    play("choice");
    openJobScreen();
    sBack.onclick = openSchool;
    return;
  }
  if (action === "myclub") {
    if (school.club) {
      return myClubCard();
    } else {
      return openSchool();
    }
  }
  if (action === "class") {
    return openClass();
  }
  if (action === "faculty") {
    return openFaculty();
  }
  if (action === "paint") {
    play("choice");
    return openPainting(openSchool);
  }
  if (action === "study") {
    const levelName = school.level.toLowerCase();
    if (!school.studied) {
      school.studied = 1;
      school.grades = clamp(school.grades + rint(3, 9));
      state.stats.Smarts = clamp(state.stats.Smarts + rint(1, 3));
      say(L("DEATH_AND_I_BEGAN_STUDYING_HARDER_FOR", { LEVEL_NAME: levelName }));
      renderStats();
    }
    screen.classList.remove("open");
    notice(L("DEATH_AND_NOSE_IN_THE_BOOKS"), L("DEATH_AND_YOU_BEGAN_STUDYING_HARDER_FOR", { LEVEL_NAME: levelName }), null, true);
    return;
  }
  if (action === "skip") {
    return skipSchool();
  }
  if (action === "nurse") {
    const lowHealth = state.stats.Health < 70;
    if (lowHealth) {
      state.stats.Health = clamp(state.stats.Health + rint(3, 8));
    }
    say(
      lowHealth
        ? L("DEATH_AND_I_VISITED_THE_SCHOOL_NURSE")
        : L("DEATH_AND_I_VISITED_THE_SCHOOL_NURSE_2"),
    );
    renderStats();
    return show(
      L("DEATH_AND_SCHOOL_NURSE"),
      lowHealth
        ? L("DEATH_AND_THE_NURSE_GAVE_YOU_A")
        : L("DEATH_AND_THE_NURSE_CHECKED_YOU_OUT"),
    );
  }
  if (action === "drop") {
    if (state.age < 16) {
      return show(
        L("DEATH_AND_DROP_OUT"),
        L("DEATH_AND_YOUR_PARENTS_WOULD_NEVER_LET", { TO_LOWER_CASE: school.level.toLowerCase() }),
      );
    } else {
      say(L("DEATH_AND_I_DROPPED_OUT_OF", { TO_LOWER_CASE: school.level.toLowerCase() }));
      state.school = null;
      state.droppedOut = true;
      updateDockTab();
      renderAvatar();
      screen.classList.remove("open");
      return show(L("DEATH_AND_DROPPED_OUT"), L("DEATH_AND_YOU_DROPPED_OUT_OF", { NAME: school.name }));
    }
  } else if (action === "change") {
    return changeSchoolCard();
  } else {
    return undefined;
  }
}
function changeSchoolCard() {
  const school = state.school;
  const otherType = school.type === "Public" ? FL_I18N.L("JOBS_PRIVATE") : FL_I18N.L("DEATH_AND_PUBLIC");
  const parent = any(aliveParents());
  const parentWord = parent ? (parent.role === "Mother" ? "mother" : "father") : "guardian";
  const next = newSchool(otherType);
  ev.innerHTML = `
      <div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>
      <div class="jm-tag" style="margin-top:12px">${FL_I18N.L("JOBS_SCHOOL")}</div>
      <h4><img src="emoji/1f514.png"><span>${FL_I18N.L("DEATH_AND_SCHOOL_2", { OTHER_TYPE: otherType })}</span></h4>
      <div class="lead">${FL_I18N.L("DEATH_AND_ASK_YOUR_IF_YOU_CAN", { PARENT_WORD: parentWord, TO_LOWER_CASE: otherType.toLowerCase() })}</div>
      <table><tbody><tr><td><b>${FL_I18N.L("DEATH_AND_CURRENT_SCHOOL")}</b> ${school.name}</td></tr><tr><td><b>${FL_I18N.L("DEATH_AND_SCHOOL_3", { OTHER_TYPE: otherType })}</b> ${next.name}</td></tr></tbody></table>
      <button class="jm-apply ev-btn" id="csGo">${FL_I18N.L("MILEV_RANGERS_DO_IT")}</button>`;
  ev.style.overflow = "visible";
  const close = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  document.getElementById("propX").onclick = close;
  document.getElementById("csGo").onclick = () => {
    close();
    const pronoun = parent && parent.gender === "f" ? "she" : "he";
    const city = state.city || (COUNTRIES[state.country] || [])[1] || "town";
    if (parent && chance(0.55)) {
      next.grades = school.grades;
      state.school = next;
      if (school.club) {
        if (!schoolClubs(next).includes(school.club.id)) {
          next.clubs.push(school.club.id);
        }
        next.club = {
          ...school.club,
          captain: false,
        };
      }
      say(L("DEATH_AND_I_ASKED_MY_IF_I", { PARENT_WORD: parentWord, PRONOUN: pronoun }));
      say(L("DEATH_AND_I_STARTED_ATTENDING", { NAME: next.name }));
      notice(
        otherType === "Public" ? L("DEATH_AND_NO_MORE_UNIFORMS") : L("DEATH_AND_FANCY_NEW_SCHOOL"),
        L("DEATH_AND_YOUR_AGREED_TO_SWITCH_YOU", { PARENT_WORD: parentWord, NAME: next.name, TO_LOWER_CASE: otherType.toLowerCase(), CITY: city }),
      );
    } else {
      say(L("DEATH_AND_I_ASKED_MY_IF_I_2", { PARENT_WORD: parentWord, PRONOUN: pronoun }));
      notice(L("MY_JOB_REQUEST_DENIED"), L("DEATH_AND_YOUR_REFUSED_TO_LET_YOU", { PARENT_WORD: parentWord, NAME: next.name }));
    }
    openSchool();
  };
  evWrap.classList.add("open");
}

// =================================================================================================
// 4. NOTICES
// =================================================================================================
// Shows a popup card; waits while another card or screen is open. `after` runs when it is clicked.
function notice(title, message, after, quiet, extra = "") {
  if (
    (runPopupQueue.auto || !/1800s|invented/i.test(`${title} ${message}`)) &&
    isModernText(`${title} ${message}`)
  ) {
    return after && setTimeout(after, 0);
  }
  if (
    (!quiet && (evWrap.classList.contains("open") || jmWrap.classList.contains("open"))) ||
    document.querySelector(".notice-wrap")
  ) {
    setTimeout(() => notice(title, message, after, quiet, extra), 300);
    return;
  }
  if (state.dead) {
    return;
  }
  const box = document.createElement("div");
  box.className = "notice-wrap";
  box.innerHTML = `<div class="notice"><h4>${title}</h4><p>${message}</p>${extra}</div>`;
  play("feedbackIn");
  if (phoneEl.classList.contains("flui") && /ev-bars/.test(extra)) {
    setTimeout(() => play("age"), 140);
  }
  box.onclick = () => {
    play("feedbackOut");
    box.remove();
    if (after) {
      after();
    }
  };
  document.querySelector(".phone").append(box);
  setTimeout(() => {
    if (box.isConnected) {
      box.insertAdjacentHTML("beforeend", `<div class="tap-hint">${FL_I18N.L("DEATH_AND_TAP_ANYWHERE_TO_CONTINUE")}</div>`);
    }
  }, 5000);
}

// =================================================================================================
// 5. CHAT TOPICS AND THE SCHOOL CARD
// =================================================================================================
const CHAT_TOPICS = [
  L("RELATIONSHIPS_AND_THE_WEATHER"),
  L("LIFE_AND_VIDEO_GAMES"),
  L("DEATH_AND_THEIR_WEEKEND"),
  L("RELATIONSHIPS_AND_A_TV_SHOW"),
  L("DEATH_AND_THEIR_PETS"),
  "sports",
  "music",
  "food",
  "school",
  L("DEATH_AND_A_FUNNY_VIDEO"),
  L("DEATH_AND_THEIR_FAMILY"),
  L("RELATIONSHIPS_AND_THE_NEWS"),
  "a movie",
  L("DEATH_AND_THEIR_DREAMS"),
  "aliens",
  L("DEATH_AND_THE_MEANING_OF_LIFE"),
  L("DEATH_AND_THEIR_FAVORITE_SNACK"),
];
function chatNotice(name) {
  notice(FL_I18N.L("WAR_AND_CONVERSATION"), L("DEATH_AND_YOU_HAD_A_CONVERSATION_WITH", { NAME: name, ANY: any(CHAT_TOPICS) }), null, true);
}
function schoolCard() {
  const school = state.school;
  const line = (label, value) =>
    `<b>${label}</b><i><u style="width:${Math.max(value, 3)}%;background:${barCol(value)}"></u></i>`;
  const college = school.college;
  const leftYears = college ? Math.max(1, Math.ceil(school.years - (state.age - school.start))) : yearsLeft();
  const rows = [
    [FL_I18N.L("JOBS_SCHOOL"), school.name],
    ...(college && school.major ? [[FL_I18N.L("JOBS_MAJOR"), school.major]] : []),
    [FL_I18N.L("MINING_AND_TYPE"), school.type],
    [FL_I18N.L("DEATH_AND_LEVEL"), school.level],
    [L("BANKING_AND_YEARS_LEFT"), leftYears],
  ];
  ev.classList.remove("death18");
  ev.innerHTML = `<div class="jcw">
      <div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>
      <div class="ev-tag" style="margin-top:12px"><canvas class="ev-av" width="250" height="250"></canvas><span class="who">${document.getElementById("pname").textContent}</span><span class="kind">${FL_I18N.L("JOBS_AND_YOU")}</span></div>
      <h4><img src="${college ? `edu/${EDU_PROGS[school.prog].ico}` : `school/${school.logo || school.ico}`}.png"><span>${school.level}</span></h4>
      <table class="jc jc-left"><tbody>${rows.map(([label, value]) => `<tr><td><b>${label}:</b> ${value}</td></tr>`).join("")}</tbody></table>
      <div class="ev-bars">${line(FL_I18N.L("JOBS_AND_GRADES"), school.grades)}${line(FL_I18N.L("WAR_AND_POPULARITY"), school.popularity)}${college ? `<b>${FL_I18N.L("JOBS_AND_STRESS")}</b><i><u style="width:${Math.max(school.stress, 3)}%;background:${school.stress > 60 ? "#b3261e" : "#2fa03b"}"></u></i>` : ""}</div></div>`;
  ev.querySelector("canvas.ev-av")
    .getContext("2d")
    .drawImage(document.querySelector(".phone > .profile canvas.avatar"), 0, 0);
  ev.style.overflow = "visible";
  document.getElementById("propX").onclick = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  evWrap.classList.add("open");
}

// =================================================================================================
// 6. CLASSMATES AND FACULTY
// =================================================================================================
const personAge = (person) => Math.max(0, state.age + person.ageOffset);
function personRows(people, attr) {
  return people
    .map(
      (p, id) =>
        `<div class="row" data-${attr}="${id}"><i class="spf" data-k="${attr}" data-i="${id}"></i><div class="t"><b>${p.title || p.first + " " + p.last}${p.role ? ` <em>(${p.role})</em>` : ""}</b>${sBar(FL_I18N.L("WAR_AND_RELATIONSHIP"), p.rel)}</div>${CHEV}</div>`,
    )
    .join("");
}
function fillSchoolFaces() {
  sList.querySelectorAll("i.spf").forEach((el) => {
    const school = state.school;
    const list = el.dataset.k === "fac" ? school.faculty : school.classmates;
    const person = el.dataset.i === "t" ? school.faculty[0] : list[+el.dataset.i];
    el.replaceWith(npcFace(person.look, person.g, personAge(person), moodOf(person.rel), "face"));
  });
}
function openClass() {
  const school = state.school;
  const headTeacher = school.faculty[0];
  sTitle.textContent = FL_I18N.L("DEATH_AND_CLASS");
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openSchool;
  const sorted = school.classmates
    .map((person, index) => [person, index])
    .sort((left, right) => left[0].first.localeCompare(right[0].first));
  sList.innerHTML = `<div class="row" data-tch="1"><i class="spf" data-k="fac" data-i="t"></i><div class="t"><b>${headTeacher.title} <em>(${headTeacher.role || FL_I18N.L("JOBS_TEACHER")})</em></b>${sBar(FL_I18N.L("WAR_AND_RELATIONSHIP"), headTeacher.rel)}</div>${CHEV}</div>${sorted.map(([person, index]) => `<div class="row" data-cm="${index}"><i class="spf" data-k="cm" data-i="${index}"></i><div class="t"><b>${person.first} ${person.last}</b>${sBar(FL_I18N.L("WAR_AND_RELATIONSHIP"), person.rel)}</div>${CHEV}</div>`).join("")}`;
  fillSchoolFaces();
  sList.querySelector("[data-tch]").onclick = () => openSchoolPerson("fac", 0, openClass);
  sList
    .querySelectorAll("[data-cm]")
    .forEach((button) => (button.onclick = () => openSchoolPerson("cm", +button.dataset.cm, openClass)));
  sList.scrollTop = 0;
}
function openFaculty() {
  const school = state.school;
  sTitle.textContent = FL_I18N.L("DEATH_AND_FACULTY_2");
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openSchool;
  sList.innerHTML = school.faculty
    .map(
      (teacher, index) =>
        `<div class="row" data-fac="${index}"><i class="spf" data-k="fac" data-i="${index}"></i><div class="t"><b>${teacher.title} <em>(${teacher.role})</em></b>${sBar(FL_I18N.L("WAR_AND_RELATIONSHIP"), teacher.rel)}</div>${CHEV}</div>`,
    )
    .join("");
  fillSchoolFaces();
  sList
    .querySelectorAll("[data-fac]")
    .forEach((button) => (button.onclick = () => openSchoolPerson("fac", +button.dataset.fac, openFaculty)));
  sList.scrollTop = 0;
}

// =================================================================================================
// 7. SCHOOL PEOPLE
// =================================================================================================
function openSchoolPerson(kind, list, back) {
  const school = state.school;
  const person = (kind === "fac" ? school.faculty : school.classmates)[list];
  const objPronoun = person.g === "m" ? "him" : "her";
  const name = person.title || `${person.first} ${person.last}`;
  const isFaculty = kind === "fac";
  sTitle.textContent = isFaculty ? person.role.toUpperCase() : FL_I18N.L("DEATH_AND_CLASSMATE");
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = back;
  const hasLover = state.lovers.some((lover) => lover.first === person.first && lover.last === person.last);
  const options =
    !isFaculty &&
    state.age >= 13 &&
    state.age <= 17 &&
    personAge(person) >= 13 &&
    personAge(person) <= 17 &&
    !hasLover;
  const roleLabel = isFaculty ? person.role : FL_I18N.L("SALON_SURGERY_CLASSMATE");
  const hookOpts = isFaculty && school.college && state.age >= 18 && personAge(person) >= 18;
  person.looks ??= rint(5, 100);
  person.strict ??= rint(5, 100);
  person.pop ??= rint(5, 100);
  person.smarts ??= rint(5, 100);
  person.sexuality ??= chance(0.85) ? FL_I18N.L("WAR_AND_STRAIGHT") : pickR([FL_I18N.L("WAR_AND_GAY"), FL_I18N.L("WAR_AND_BISEXUAL")]);
  const actOpts = isFaculty
    ? [
        ["actup", L("DEATH_AND_ACT_UP"), L("DEATH_AND_ACT_UP_IN_CLASS", { VALUE: person.g === "m" ? "his" : "her" })],
        ["befriend", FL_I18N.L("WAR_AND_BEFRIEND"), FL_I18N.L("DEATH_AND_BEFRIEND", { OBJ_PRONOUN: objPronoun })],
        ["compliment", FL_I18N.L("COWORKER_EVENTS_COMPLIMENT"), L("DEATH_AND_PAY_A_COMPLIMENT", { OBJ_PRONOUN: objPronoun })],
        ["disrespect", FL_I18N.L("DEATH_AND_DISRESPECT"), FL_I18N.L("DEATH_AND_DISRESPECT_2", { OBJ_PRONOUN: objPronoun })],
        ["gift", FL_I18N.L("WAR_AND_GIFT"), L("DEATH_AND_GIVE_A_GIFT", { OBJ_PRONOUN: objPronoun })],
        ...(hookOpts ? [["hookup", L("WAR_AND_HOOK_UP"), L("DEATH_AND_HOOK_UP_WITH", { OBJ_PRONOUN: objPronoun })]] : []),
        ["insult", FL_I18N.L("WAR_AND_INSULT"), FL_I18N.L("CRIME_AND_INSULT", { OBJ_PRONOUN: objPronoun })],
        ["spy", FL_I18N.L("RELATIONSHIPS_AND_SPY"), L("DEATH_AND_SPY_ON", { OBJ_PRONOUN: objPronoun }), false],
        ["suckup", L("DEATH_AND_SUCK_UP"), L("DEATH_AND_SUCK_UP_TO", { OBJ_PRONOUN: objPronoun })],
      ]
    : [
        ...(options ? [["askout", L("WAR_AND_ASK_OUT"), L("DEATH_AND_ASK_OUT", { OBJ_PRONOUN: objPronoun })]] : []),
        ["befriend", FL_I18N.L("WAR_AND_BEFRIEND"), FL_I18N.L("DEATH_AND_BEFRIEND", { OBJ_PRONOUN: objPronoun })],
        ["compliment", FL_I18N.L("COWORKER_EVENTS_COMPLIMENT"), L("DEATH_AND_PAY_A_COMPLIMENT", { OBJ_PRONOUN: objPronoun })],
        ["talk", FL_I18N.L("WAR_AND_CONVERSATION"), L("DEATH_AND_HAVE_A_CONVERSATION_WITH", { OBJ_PRONOUN: objPronoun })],
        ["deal", FL_I18N.L("WAR_AND_DEAL"), L("DEATH_AND_SELL_SOMETHING_TO", { OBJ_PRONOUN: objPronoun })],
        ["flirt", FL_I18N.L("DEATH_AND_FLIRT"), L("DEATH_AND_FLIRT_WITH", { OBJ_PRONOUN: objPronoun })],
        ["gift", FL_I18N.L("WAR_AND_GIFT"), L("DEATH_AND_GIVE_A_GIFT", { OBJ_PRONOUN: objPronoun })],
        ["insult", FL_I18N.L("WAR_AND_INSULT"), FL_I18N.L("CRIME_AND_INSULT", { OBJ_PRONOUN: objPronoun })],
        ["mess", FL_I18N.L("DEATH_AND_MESS"), L("CRIME_AND_MESS_WITH", { OBJ_PRONOUN: objPronoun })],
        ["spy", FL_I18N.L("RELATIONSHIPS_AND_SPY"), L("DEATH_AND_SPY_ON", { OBJ_PRONOUN: objPronoun }), false],
      ];
  sList.innerHTML = `<div class="row" data-a="prof"><i class="spf" data-k="${kind}" data-i="${list}"></i><div class="t"><b>${name}${isFaculty ? ` <em>(${person.role})</em>` : ""}</b>${sBar(FL_I18N.L("WAR_AND_RELATIONSHIP"), person.rel)}</div>${DOTS}</div>
       <div class="row sm" data-a="edit"><img src="school/ui-edit.png"><div class="t"><b>${FL_I18N.L("WAR_AND_EDIT")}</b><span>${FL_I18N.L("DEATH_AND_EDIT", { OBJ_PRONOUN: objPronoun })}</span></div>${GOD_SEAL}</div>
       <div class="sec">${FL_I18N.L("GAME_HTML_ACTIVITIES")}</div>${actOpts.map(([key, label, text, enabled]) => ((optKey, optLabel, optText, optOn = true) => `<div class="row sm${optOn ? "" : " dis"}" ${optOn ? `data-a="${optKey}"` : ""}><img src="${optKey === "hookup" ? "occ/cw-hookup.png" : optKey === "askout" ? "emoji/2764-fe0f.png" : `school/ui-${optKey}.png`}"><div class="t"><b>${optLabel}</b><span>${optText}</span></div>${optOn ? DOTS : ""}</div>`)(key, label, text, enabled)).join("")}`;
  fillSchoolFaces();
  const personInfo = {
    role: roleLabel,
    name: name,
    g: person.g,
    age: personAge(person),
    onInsult: isFaculty ? () => teacherDetention(person, name) : null,
  };
  const popup = (title, text, after) => {
    screen.classList.remove("open");
    renderStats();
    notice(title, text, null, true, after);
  };
  sList.querySelectorAll("[data-a]").forEach(
    (row) =>
      (row.onclick = () => {
        const action = row.dataset.a;
        if (action === "edit") {
          return godEdit(
            person,
            {
              role: roleLabel,
              age: personAge(person),
              g: person.g,
            },
            () => openSchoolPerson(kind, list, back),
          );
        }
        if (action === "hookup") {
          return hookUpWith(person, name, person.role.toLowerCase(), personAge(person), () => {
            if (chance(0.4)) {
              school.grades = clamp(school.grades + rint(3, 8));
            }
          });
        }
        if (action === "prof") {
          const closeIcon =
            '<svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg>';
          const addRow = (label, value) =>
            `<tr><td style="text-align:center;padding-left:0"><b>${label}:</b> ${value}</td></tr>`;
          const addBar = (label, value) =>
            `<b>${label}</b><i><u style="width:${Math.max(value, 1)}%;background:${barCol(value)}"></u></i>`;
          ev.innerHTML = `<div class="jm-x" id="propX" style="left:-14px;top:-14px">${closeIcon}</div>
          <div class="ev-tag" style="margin-top:12px"><canvas class="ev-av" width="250" height="250"></canvas><span class="who">${name}</span><span class="kind">${roleLabel}</span></div>
          <h4><img src="act/profile.png"><span>${FL_I18N.L("WAR_AND_PROFILE")}</span></h4>
          <table><tbody>${addRow(FL_I18N.L("WAR_AND_NAME"), `${person.first} ${person.last}`)}${isFaculty ? addRow(FL_I18N.L("GAME_HTML_JOB"), person.role) : ""}${addRow(FL_I18N.L("WAR_AND_GENDER_2"), person.g === "m" ? FL_I18N.L("WAR_AND_MALE") : FL_I18N.L("WAR_AND_FEMALE"))}${addRow(FL_I18N.L("GAME_HTML_AGE"), personAge(person))}${personAge(person) >= 13 ? addRow(FL_I18N.L("WAR_AND_SEXUALITY"), person.sexuality) : ""}</tbody></table>
          <div class="ev-bars">${addBar(FL_I18N.L("WAR_AND_RELATIONSHIP"), person.rel)}${addBar(FL_I18N.L("LIFE_EVENTS_LOOKS"), person.looks)}${isFaculty ? addBar(FL_I18N.L("DEATH_AND_STRICTNESS"), person.strict) : addBar(FL_I18N.L("LIFE_EVENTS_SMARTS"), person.smarts)}${addBar(FL_I18N.L("WAR_AND_POPULARITY"), person.pop)}</div>`;
          ev.querySelector(".ev-av").replaceWith(
            npcFace(person.look, person.g, personAge(person), moodOf(person.rel), "ev-av"),
          );
          ev.style.overflow = "visible";
          document.getElementById("propX").onclick = () => {
            evWrap.classList.remove("open");
            ev.style.overflow = "";
          };
          return evWrap.classList.add("open");
        }
        if (isFaculty && /Teacher/.test(person.role) && (action === "compliment" || action === "insult")) {
          school.grades = clamp(
            school.grades + (action === "compliment" ? (chance(0.5) ? rint(1, 2) : 0) : -rint(1, 3)),
          );
        }
        if (["compliment", "talk", "deal", "gift", "insult"].includes(action)) {
          return parentAction(
            person,
            action === "talk" ? "talk" : action,
            () => openSchoolPerson(kind, list, back),
            personInfo,
          );
        }
        if (action === "askout") {
          const canFlirt =
            person.sexuality === "Straight"
              ? person.g !== PG()
              : person.sexuality !== "Gay" || person.g === PG();
          const theirAge = personAge(person);
          const subject = person.g === "m" ? "he" : "she";
          if (
            canFlirt &&
            person.rel >= 30 &&
            chance(
              romanceOdds(person, {
                base: 0.55,
                rel: person.rel,
              }),
            )
          ) {
            const newLover = {
              first: person.first,
              last: person.last,
              g: person.g,
              gLabel: person.g,
              ageOffset: theirAge - state.age,
              look: person.look,
              rel: Math.max(60, person.rel),
              sexuality: person.sexuality,
              job: FL_I18N.L("RELATIONSHIPS_AND_STUDENT"),
              house: L("RELATIONSHIPS_AND_LIVES_WITH_PARENTS"),
              celeb: false,
              looks: person.looks,
              smarts: person.smarts ?? rint(5, 100),
              crazy: rint(0, 100),
              money: 0,
              since: state.age,
              prof: {
                money: 0,
                relig: rint(0, 100),
                gen: rint(0, 100),
                edu: eduFor(theirAge),
                job: FL_I18N.L("RELATIONSHIPS_AND_STUDENT"),
                marital: FL_I18N.L("RELATIONSHIPS_AND_SINGLE"),
              },
            };
            person.rel = clamp(person.rel + rint(5, 12));
            school.popularity = clamp(school.popularity + rint(1, 4));
            const added = addLover(newLover);
            state.stats.Happiness = clamp(state.stats.Happiness + rint(5, 10));
            say(L("DEATH_AND_I_ASKED_OUT_MY_CLASSMATE", { NAME: name, SUBJECT: subject }));
            return popup(
              L("HEALTH_AND_CLASS_MATING"),
              `${FL_I18N.L("DEATH_AND_YOU_ASKED_OUT_YOUR_CLASSMATE_2", { NAME: name, SUBJECT: subject })}<br><br>${FL_I18N.L("DEATH_AND_YOU_ARE_NOW_GOING_OUT", { OBJ_PRONOUN: objPronoun, ADDED: added })}`,
            );
          }
          person.rel = clamp(person.rel - rint(5, 12));
          school.popularity = clamp(school.popularity - rint(0, 3));
          state.stats.Happiness = clamp(state.stats.Happiness - rint(2, 5));
          say(L("DEATH_AND_I_ASKED_OUT_MY_CLASSMATE_2", { NAME: name, SUBJECT: subject }));
          return popup(FL_I18N.L("LIFE_EVENTS_REJECTED"), L("DEATH_AND_YOU_ASKED_OUT_YOUR_CLASSMATE", { NAME: name, SUBJECT: subject }));
        }
        if (action === "befriend") {
          if (
            (window.SYNDROME && SYNDROME.shun()) ||
            !(isFaculty
              ? person.rel >= 70 && chance(0.1 + (person.rel - 70) / 300)
              : person.rel >= 40 && chance(0.5 + person.rel / 200))
          ) {
            person.rel = clamp(person.rel - (isFaculty ? rint(5, 10) : 5));
            say(L("DEATH_AND_DIDN_T_WANT_TO_BE", { NAME: name }));
            return popup(
              FL_I18N.L("LIFE_EVENTS_REJECTED"),
              isFaculty
                ? L("DEATH_AND_SAYS_IT_WOULDN_T_BE", { NAME: name, TO_LOWER_CASE: person.role.toLowerCase() })
                : L("WAR_AND_DOESN_T_WANT_TO_BE", { NAME: name }),
            );
          } else {
            person.rel = clamp(person.rel + 10);
            school.popularity = clamp(school.popularity + 3);
            addFriend(
              {
                first: person.first,
                last: person.last,
                g: person.g,
                look: person.look,
                age: personAge(person),
              },
              person.rel,
              "school",
            );
            say(L("WAR_AND_AGREED_TO_BE_MY_FRIEND", { NAME: name }));
            return popup(L("WAR_AND_NEW_FRIEND"), L("DEATH_AND_YOU_ARE_NOW_FRIENDS_WITH", { NAME: name }));
          }
        }
        if (action === "suckup") {
          const score = rint(30, 100);
          person.rel = clamp(person.rel + rint(4, 10));
          school.grades = clamp(school.grades + 1);
          say(L("DEATH_AND_I_SUCKED_UP_TO", { NAME: name }));
          return popup(
            L("DEATH_AND_TEACHER_S_PET"),
            L("DEATH_AND_YOU_SUCKED_UP_TO", { NAME: name }),
            ((label, value) =>
              `<div class="ev-bars nb"><b>${label}</b><i><u style="width:${Math.max(value, 1)}%;background:${barCol(value)}"></u></i></div>`)(
              (person.g === "m" ? FL_I18N.L("WAR_AND_HIS") : FL_I18N.L("WAR_AND_HER")) + FL_I18N.L("DEATH_AND_APPRECIATION"),
              score,
            ),
          );
        }
        if (action === "actup") {
          person.rel = clamp(person.rel - rint(5, 12));
          school.popularity = clamp(school.popularity + rint(2, 6));
          say(L("DEATH_AND_I_ACTED_UP_IN_S", { NAME: name }));
          popup(L("DEATH_AND_CLASS_CLOWN"), L("DEATH_AND_YOU_ACTED_UP_IN_S", { NAME: name }));
          if (chance(0.4)) {
            setTimeout(() => schoolTrouble(1, false, L("DEATH_AND_ACTING_UP_IN_CLASS")), 0);
          }
          return;
        }
        if (action === "disrespect") {
          person.rel = clamp(person.rel - rint(10, 18));
          say(FL_I18N.L("DEATH_AND_I_DISRESPECTED", { NAME: name }));
          popup(FL_I18N.L("FERTILITY_AND_RUDE"), L("DEATH_AND_YOU_DISRESPECTED", { NAME: name }));
          if (chance(0.5)) {
            setTimeout(() => schoolTrouble(1, false, L("DEATH_AND_DISRESPECTING_A_TEACHER")), 0);
          }
          return;
        }
        if (action === "flirt") {
          const flirted = person.rel >= 35 && chance(0.55);
          person.rel = clamp(person.rel + (flirted ? rint(5, 10) : -rint(3, 8)));
          say(
            flirted
              ? L("DEATH_AND_I_FLIRTED_WITH_FLIRTED_BACK", { NAME: name, VALUE: person.g === "m" ? "He" : FL_I18N.L("LIFE_EVENTS_SHE") })
              : L("DEATH_AND_I_FLIRTED_WITH_BUT_IT", { NAME: name }),
          );
          return popup(
            flirted ? FL_I18N.L("CRIME_AND_SMOOTH") : FL_I18N.L("WAR_AND_AWKWARD"),
            flirted
              ? L("DEATH_AND_YOU_FLIRTED_WITH_AND_FLIRTED", { NAME: name, VALUE: person.g === "m" ? "he" : "she" })
              : L("DEATH_AND_YOU_TRIED_TO_FLIRT_WITH", { NAME: name, VALUE: person.g === "m" ? "he" : "she" }),
          );
        }
        if (action === "mess") {
          const gesture = pickR([
            L("DEATH_AND_PULLED_THEIR_CHAIR_OUT"),
            L("DEATH_AND_STUCK_GUM_IN_THEIR_HAIR"),
            L("DEATH_AND_HID_THEIR_BACKPACK"),
            L("DEATH_AND_FLICKED_THEIR_EAR"),
            L("DEATH_AND_STOLE_THEIR_LUNCH"),
          ]);
          person.rel = clamp(person.rel - rint(6, 14));
          school.popularity = clamp(school.popularity + rint(0, 4));
          say(L("DEATH_AND_I_MESSED_WITH_I", { NAME: name, REPLACE: gesture.replace(/their/g, person.g === "m" ? "his" : "her") }));
          return popup(
            FL_I18N.L("WAR_AND_GOTCHA"),
            L("DEATH_AND_YOU_MESSED_WITH_YOU", { NAME: name, REPLACE: gesture.replace(/their/g, person.g === "m" ? "his" : "her") }),
          );
        }
      }),
  );
}

// =================================================================================================
// 8. PROFILE SCREEN
// =================================================================================================
function openProfile() {
  if (overlayOpen()) {
    return;
  }
  const [country, capital] = COUNTRIES[state.country];
  const city = state.city || capital;
  const closeIcon =
    '<svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg>';
  const fullName = document.getElementById("pname").textContent;
  const partner =
    (state.lovers || []).find((lover) => lover.married) ||
    (state.lovers || []).find((current) => current.main);
  const partnerLine = partner
    ? `${partner.married ? L("DEATH_AND_MARRIED_TO") : partner.bride ? L("DEATH_AND_ENGAGED_TO") : FL_I18N.L("DEATH_AND_DATING")} ${partner.first} ${partner.last}`
    : FL_I18N.L("RELATIONSHIPS_AND_SINGLE");
  const schoolLevel = state.school
    ? state.school.level
    : state.age < 6
      ? FL_I18N.L("JOBS_NONE")
      : state.age < 18
        ? L("DEATH_AND_PRIMARY_SCHOOL")
        : state.stats.Smarts >= 70
          ? FL_I18N.L("JOBS_UNIVERSITY")
          : L("JOBS_HIGH_SCHOOL");
  const row = (label, value) => `<tr><td><b>${label}:</b> ${value}</td></tr>`;
  ev.innerHTML = `<div class="jm-x" id="profX">${closeIcon}</div><div style="height:26px"></div>
      <div class="ev-tag"><img class="ev-av" src="emoji/1f476.png"><span class="who">${fullName}</span><span class="kind">${FL_I18N.L("JOBS_AND_YOU")}</span></div>
      <h4>${'<img src="menu/magnifier.png" alt="">'}<span>${FL_I18N.L("WAR_AND_PROFILE")}</span></h4>
      <table class="prof"><tbody>${row(FL_I18N.L("WAR_AND_GENDER_2"), state.genderId && state.genderId !== "Cisgender" ? state.genderId : PG() === "f" ? FL_I18N.L("WAR_AND_FEMALE") : FL_I18N.L("WAR_AND_MALE"))}${row(FL_I18N.L("MENUS_AND_SPECIES"), state.species && state.species !== "human" ? FL_I18N.L("DEATH_AND_HYBRID") : FL_I18N.L("MENUS_AND_HUMAN"))}${row(FL_I18N.L("GAME_HTML_AGE"), state.age)}${state.age >= 13 ? row(FL_I18N.L("WAR_AND_SEXUALITY"), state.sexuality || FL_I18N.L("WAR_AND_STRAIGHT")) + row(L("DEATH_AND_MARITAL_STATUS"), partnerLine) : ""}
        ${row(FL_I18N.L("SPEND_EVENTS_EDUCATION"), schoolLevel)}${row(FL_I18N.L("WEB_AND_LOCATION_2"), city === country ? city : `${city}, ${country}`)}${state.talent && TALENTS[state.talent] ? row(L("MENUS_AND_SPECIAL_TALENT"), TALENTS[state.talent].name) : ""}</tbody></table>
      <div class="ev-bars" style="row-gap:9px;margin-top:22px">${Object.entries(
    {
      ...state.stats,
      ...(state.attrs || {}),
    },
  )
    .map(
      ([label, value]) =>
        `<b style="font-size:15px">${label}</b><i style="height:18px"><u style="width:${Math.max(value, 2)}%;background:${barCol(value)}"></u></i>`,
    )
    .join(
      "",
    )}</div>
      <button class="jm-apply ev-btn" id="profMoney">${FL_I18N.L("DEATH_AND_MY_FINANCES")}</button><button class="jm-apply ev-btn" id="profSocial"${isOldEra() ? ' style="display:none"' : ""}>${FL_I18N.L("DEATH_AND_SOCIAL_MEDIA")}</button>`;
  ev.querySelector(".ev-av").replaceWith(npcFace(state.look, PG(), state.age, "happy", "ev-av"));
  const faceCanvas = ev.querySelector(".prof-face");
  if (faceCanvas) {
    faceCanvas
      .getContext("2d")
      .drawImage(document.querySelector(".phone > .profile canvas.avatar"), 0, 0, 250, 250);
  }
  const close = () => {
    evWrap.classList.remove("open");
  };
  document.getElementById("profX").onclick = () => {
    play("dismiss");
    close();
  };
  document.getElementById("profMoney").onclick = () => {
    close();
    const worth = netWorth();
    const job = state.job;
    notice(
      L("DEATH_AND_MY_FINANCES"),
      L("DEATH_AND_HERE_S_WHERE_YOU_STAND"),
      null,
      true,
      `<table class="nt"><tr><td><b>${FL_I18N.L("RELATIONSHIPS_AND_BANK_BALANCE")}</b> ${usd(state.money)}</td></tr><tr><td><b>${FL_I18N.L("HOUSING_CARS_NET_WORTH")}</b> ${usd(worth)}</td></tr><tr><td><b>${FL_I18N.L("DEATH_AND_INCOME")}</b> ${job ? usd(job.pay) + "/yr" : FL_I18N.L("JOBS_NONE")}</td></tr><tr><td><b>${FL_I18N.L("DEATH_AND_PROPERTIES")}</b> ${state.props.length}</td></tr><tr><td><b>${FL_I18N.L("DEATH_AND_CARS")}</b> ${state.cars.length}</td></tr></table>`,
    );
  };
  document.getElementById("profSocial").onclick = () => {
    close();
    screen.classList.add("open");
    syncProfile();
    openSocial();
  };
  play("choice");
  evWrap.classList.add("open");
}
document.querySelector(".phone > .profile .who").addEventListener("click", (event) => {
  if (event.target.closest(".name")) {
    openProfile();
  }
});
document.querySelector(".phone > .profile .name").style.cursor = "pointer";

// =================================================================================================
// 9. POPUP QUEUE
// =================================================================================================
// Popups waiting to be shown one at a time by runPopupQueue().
const popupQueue = [];
{
  const phone = document.querySelector(".phone");
  phone.addEventListener("scroll", () => {
    if (phone.scrollTop || phone.scrollLeft) {
      phone.scrollTop = 0;
      phone.scrollLeft = 0;
    }
  });
  phone.scrollTop = 0;
}
let queueTimer = null;
let uiChangedAt = 0;
{
  const observer = new MutationObserver(() => {
    uiChangedAt = Date.now();
  });
  [evWrap, jmWrap, toast, screen].forEach(
    (node) =>
      node &&
      observer.observe(node, {
        attributes: true,
        attributeFilter: ["class"],
      }),
  );
}
function queuePopup(popup) {
  popupQueue.push(popup);
  queueTimer ||= setTimeout(runPopupQueue, 400);
}
// Per-age count of popup rolls already queued by queueRoll().
const rollCounts = {};
function queueRoll(show, force) {
  const age = state.age;
  queuePopup(() => {
    if (
      !state.dead &&
      !state.prison &&
      (!!force || !((rollCounts[age] = (rollCounts[age] || 0) + 1), rollCounts[age] > 2))
    ) {
      show();
    }
  });
}
function runPopupQueue() {
  queueTimer = null;
  if (state.dead) {
    popupQueue.length = 0;
    return;
  }
  if (!popupQueue.length) {
    return;
  }
  if (
    document.querySelector(".phone").classList.contains("picking") ||
    document.getElementById("picker") ||
    document.querySelector(".ll-fl") ||
    overlayOpen() ||
    document.getElementById("ios") ||
    Date.now() - uiChangedAt < 450
  ) {
    queueTimer = setTimeout(runPopupQueue, 300);
    return;
  }
  const popup = popupQueue.shift();
  runPopupQueue.auto = true;
  try {
    popup();
  } catch (err) {
    console.error("popup failed", err);
  }
  runPopupQueue.auto = false;
  if (popupQueue.length) {
    queueTimer = setTimeout(runPopupQueue, 300);
  }
}

// =================================================================================================
// 10. EDUCATION CARD AND PARENT ARGUMENTS
// =================================================================================================
function eduCard({ icon: icon, title: title, lead: lead, rows: rows }) {
  ev.innerHTML = `<div class="jm-tag">${FL_I18N.L("SPEND_EVENTS_EDUCATION")}</div>
      <h4><img src="emoji/${icon}.png" alt=""><span>${title}</span></h4>
      <div class="lead">${lead}</div>
      <table><tbody>${rows.map(([label, value]) => `<tr><td style="text-align:center;padding-left:0"><b>${label}:</b> ${value}</td></tr>`).join("")}</tbody></table>
      <button class="jm-apply hr-green ev-btn" id="eduOk">OK</button>`;
  document.getElementById("eduOk").onclick = () => evWrap.classList.remove("open");
  evWrap.classList.add("open");
}
// Parent-trouble ranges: [min, max] points a parent's relationship can drop, by kind of trouble.
const PARENT_HIT = {
  office: [5, 10],
  detention: [3, 8],
  skip: [8, 15],
  suspend: [10, 20],
  expel: [20, 35],
};
function parentArgument(kind) {
  const parents = aliveParents();
  if (!parents.length) {
    return;
  }
  const parent = any(parents);
  const parentWord = parent.role === "Mother" ? "mom" : "dad";
  const female = parent.gender === "f";
  const [lo, hi] = PARENT_HIT[kind] || [3, 8];
  parents.forEach((person) => {
    const drop = rint(lo, hi);
    person.rel = clamp(person.rel - (person === parent ? drop : Math.round(drop / 2)));
  });
  const objPronoun = female ? "her" : "him";
  const subject = female ? "she" : "he";
  const subjectCap = female ? FL_I18N.L("LIFE_EVENTS_SHE") : "He";
  const what = {
    office: L("DEATH_AND_GETTING_SENT_TO_THE_PRINCIPAL"),
    detention: L("DEATH_AND_GETTING_DETENTION"),
    skip: L("DEATH_AND_SKIPPING_SCHOOL"),
    suspend: L("DEATH_AND_GETTING_SUSPENDED_FROM_SCHOOL"),
    expel: L("DEATH_AND_GETTING_EXPELLED_FROM_SCHOOL"),
  }[kind];
  const tale = {
    office: L("DEATH_AND_YOUR_FOUND_OUT_YOU_WERE", { PARENT_WORD: parentWord }),
    detention: L("DEATH_AND_YOUR_FOUND_OUT_YOU_GOT", { PARENT_WORD: parentWord }),
    skip: L("DEATH_AND_THE_SCHOOL_CALLED_YOUR_TO", { PARENT_WORD: parentWord, SUBJECT: subject }),
    suspend: L("DEATH_AND_AFTER_BEING_SUSPENDED_FROM_SCHOOL", { PARENT_WORD: parentWord, SUBJECT: subject }),
    expel: L("DEATH_AND_AFTER_YOU_GOT_EXPELLED_FROM", { PARENT_WORD: parentWord }),
  }[kind];
  queuePopup(() =>
    openEvent({
      kind: parent.role,
      make: () => ({
        who: `${parent.first} ${SURNAME}`,
        av: PICON[parent.role],
        icon: "1f92c",
        title: FL_I18N.L("FIGHT_EVENTS_ARGUMENT"),
        desc: tale + `<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        angry: true,
        feedback: true,
        person: {
          look: parent.look,
          g: parent.gender,
          age: parent.ageAtBirth + state.age,
        },
        bars: [[FL_I18N.L("WAR_AND_RELATIONSHIP"), parent.rel]],
        choices: [
          [
            L("ACCOUNT_SECURITY_APOLOGIZE_TO", { OBJ_PRONOUN: objPronoun }),
            () => {
              if (chance(0.65)) {
                parent.rel = clamp(parent.rel + rint(3, 8));
                return fx(
                  {
                    Happiness: 2,
                  },
                  L("DEATH_AND_I_APOLOGIZED_TO_MY_FOR", { PARENT_WORD: parentWord, WHAT: what, SUBJECT_CAP: subjectCap }),
                );
              }
              parent.rel = clamp(parent.rel - 2);
              return fx(
                {
                  Happiness: -2,
                },
                L("DEATH_AND_I_APOLOGIZED_TO_MY_FOR_2", { PARENT_WORD: parentWord, WHAT: what, SUBJECT: subject }),
              );
            },
          ],
          [
            L("DEATH_AND_ARGUE_BACK_TO", { OBJ_PRONOUN: objPronoun }),
            () => {
              parent.rel = clamp(parent.rel - rint(8, 18));
              return fx(
                {
                  Happiness: -4,
                },
                L("DEATH_AND_I_ARGUED_WITH_MY_AFTER", { PARENT_WORD: parentWord, WHAT: what }),
              );
            },
          ],
        ],
      }),
    }),
  );
}

// =================================================================================================
// 11. GANG TATTOOS
// =================================================================================================
const GANG_INK_RANTS = [
  "Your {M} saw the gang tattoo on your face and screamed so loud the neighbors came outside.",
  'Your {M} took one look at your face and started crying. "Who did this to you?"',
  "Your {M} grabbed your chin, stared at the tattoo, and asked if you have completely lost your mind.",
  "Your {M} says {he} didn't raise you to put gang letters on your face.",
  "Your {M} is yelling that nobody will ever give you a job looking like that.",
  "Your {M} says you look like a mugshot now.",
  'Your {M} demands to know which gang you joined and who your new "friends" are.',
  "Your {M} slammed the front door and told you to explain that tattoo right now.",
  "Your {M} says the whole family is going to be ashamed to be seen with you.",
  "Your {M} is furious that you permanently marked your face for a gang.",
  "Your {M} says {he} is calling the tattoo shop to find out who would ink a kid's face.",
  "Your {M} asked if you want to end up in prison or dead, because that is where gang ink leads.",
  "Your {M} says {he} prayed every night that you would never get mixed up with gangs.",
  "Your {M} threw {his} keys across the room when {he} saw your new face tattoo.",
  "Your {M} says your grandparents would be rolling in their graves.",
  "Your {M} is screaming that the police will stop you on sight now.",
  "Your {M} says {he} can't even look at you right now.",
  "Your {M} asked how you plan to explain that tattoo at a job interview.",
  "Your {M} says {he} worked two jobs so you would never have to live like that.",
  "Your {M} says rival gangs will see that tattoo and come after you.",
  "Your {M} is shaking with anger and says you just ruined your whole future.",
  "Your {M} says {he} doesn't recognize the person standing in front of {him}.",
  "Your {M} is yelling that a face tattoo is not a phase you can grow out of.",
  "Your {M} says everyone at church is going to talk about this.",
  "Your {M} told you that tattoo is a target painted on your face.",
  "Your {M} demands you get it lasered off, no matter what it costs.",
  "Your {M} says you embarrassed {him} in front of the entire neighborhood.",
  "Your {M} asked if this is the thanks {he} gets for everything {he} sacrificed.",
  "Your {M} found out from a neighbor before you even got home, and {he} is livid.",
  "Your {M} says no school, bank or hospital will ever hire you now.",
  "Your {M} is crying in the kitchen and won't stop asking why you did it.",
  "Your {M} says {he} will not have gang business brought into {his} house.",
  "Your {M} says your little cousins look up to you, and now this is what they see.",
  "Your {M} yelled that you got a gang tattoo before you even got a real job.",
  "Your {M} says the tattoo is the stupidest decision anyone in the family has ever made.",
  "Your {M} says {he} is taking your phone so you stop talking to those gang members.",
  "Your {M} is pacing the living room, muttering that {he} failed as a parent.",
  "Your {M} asked whether the gang is going to pay your bills when no one hires you.",
  "Your {M} says {he} saw on the news what happens to kids with gang tattoos.",
  "Your {M} told you to scrub it off, then screamed when {he} realized it is permanent.",
  "Your {M} says people will cross the street when they see you coming now.",
  "Your {M} says {he} is never posting a family photo again.",
  "Your {M} says the military won't take you now, so there goes that plan.",
  "Your {M} asked if you have any idea what those letters on your face mean to people.",
  "Your {M} says {he} is grounding you until you are 40.",
  "Your {M} says you are not leaving the house until you cut ties with the gang.",
  'Your {M} called you "a walking billboard for a gang."',
  "Your {M} says {he} should have kept a closer eye on who you were hanging out with.",
  "Your {M} is yelling that ink on your face lasts longer than any gang loyalty.",
  "Your {M} says the cops will think you are a suspect in every crime in town.",
  "Your {M} says {he} is going to have nightmares about that tattoo.",
  "Your {M} told you that real family doesn't need a tattoo to prove anything.",
  "Your {M} says your face used to look just like {his}, and now look at it.",
  "Your {M} says {he} is too old to be visiting you in prison someday.",
  "Your {M} asked if you got the tattoo just to hurt {him}.",
  "Your {M} says you can forget about borrowing the car ever again.",
  "Your {M} says {he} is telling the whole family exactly what you did.",
  "Your {M} says {he} doesn't want that gang name anywhere near the dinner table.",
];
function oldInkReaction() {
  const parents = aliveParents();
  if (!parents.length) {
    return;
  }
  const parent = parents.find((candidate) => candidate.role === "Mother") || parents[0];
  const female = parent.gender === "f" || parent.role === "Mother";
  const roleWord = parent.role.toLowerCase();
  const subjectCap = female ? FL_I18N.L("LIFE_EVENTS_SHE") : "He";
  const subject = female ? "she" : "he";
  const objPronoun = female ? "her" : "him";
  const line = pickR([
    L("DEATH_AND_WHAT_IN_HEAVEN_S_NAME"),
    L("DEATH_AND_IS_THAT_A_DRAWING_ON"),
    L("DEATH_AND_ONLY_SAILORS_AND_CONVICTS_WEAR"),
    L("DEATH_AND_DID_A_TRAVELING_SIDESHOW_GET"),
    L("DEATH_AND_IS_THAT_SOME_KIND_OF"),
    L("DEATH_AND_LORD_HAVE_MERCY_HAS_THE"),
  ]);
  queuePopup(() =>
    openEvent({
      kind: parent.role,
      make: () => ({
        who: `${parent.first} ${SURNAME}`,
        av: PICON[parent.role],
        icon: "1f633",
        title: L("DEATH_AND_WHAT_IS_THAT"),
        desc: `${FL_I18N.L("DEATH_AND_YOUR_GRABS_YOUR_ARM_AND", { ROLE_WORD: roleWord, FIRST: parent.first })}<br><br>"${line}"<br><br>${FL_I18N.L("DEATH_AND_WHAT_WILL_YOU_TELL", { OBJ_PRONOUN: objPronoun })}`,
        person: {
          look: parent.look,
          g: parent.gender,
          age: parent.ageAtBirth + state.age,
        },
        bars: [[FL_I18N.L("WAR_AND_RELATIONSHIP"), parent.rel]],
        choices: [
          [
            L("DEATH_AND_SAILORS_ALL_HAVE_THEM"),
            () => {
              parent.rel = clamp(parent.rel - rint(2, 6));
              fx(
                {
                  Happiness: 1,
                },
                L("DEATH_AND_I_TOLD_MY_THAT_ALL", { ROLE_WORD: roleWord, SUBJECT_CAP: subjectCap, SUBJECT: subject }),
              );
            },
          ],
          [
            L("DEATH_AND_IT_S_FOR_GOOD_LUCK"),
            () => {
              if (chance(0.5)) {
                parent.rel = clamp(parent.rel + rint(1, 3));
                return fx(
                  {
                    Happiness: 3,
                  },
                  L("DEATH_AND_I_TOLD_MY_MY_TATTOO", { ROLE_WORD: roleWord, SUBJECT_CAP: subjectCap }),
                );
              }
              parent.rel = clamp(parent.rel - rint(4, 8));
              return fx(
                {
                  Happiness: -2,
                },
                L("DEATH_AND_I_TOLD_MY_MY_TATTOO_2", { ROLE_WORD: roleWord, SUBJECT_CAP: subjectCap, OBJ_PRONOUN: objPronoun }),
              );
            },
          ],
          [
            L("DEATH_AND_IT_S_THE_FASHION_NOW"),
            () => {
              parent.rel = clamp(parent.rel - rint(5, 10));
              fx(
                {
                  Happiness: -1,
                },
                L("DEATH_AND_I_TOLD_MY_TATTOOS_WERE", { ROLE_WORD: roleWord, SUBJECT_CAP: subjectCap }),
              );
            },
          ],
          [
            L("DEATH_AND_HIDE_IT_UNDER_YOUR_SLEEVE"),
            () => {
              parent.rel = clamp(parent.rel - rint(1, 4));
              fx(
                {
                  Happiness: -3,
                },
                L("DEATH_AND_I_HID_MY_TATTOO_FROM", { ROLE_WORD: roleWord, SUBJECT_CAP: subjectCap }),
              );
            },
          ],
        ],
      }),
    }),
  );
}
function gangInkArgument() {
  if (isOldEra()) {
    return oldInkReaction();
  }
  const parents = aliveParents();
  if (!parents.length) {
    return;
  }
  const parent = any(parents);
  const parentWord = parent.role === "Mother" ? "mom" : "dad";
  const female = parent.gender === "f";
  const subject = female ? "she" : "he";
  const subjectCap = female ? FL_I18N.L("LIFE_EVENTS_SHE") : "He";
  const objPronoun = female ? "her" : "him";
  const possPronoun = female ? "her" : "his";
  parents.forEach((candidate) => {
    candidate.rel = clamp(candidate.rel - (candidate === parent ? rint(25, 40) : rint(15, 25)));
  });
  state.stats.Happiness = clamp(state.stats.Happiness - rint(10, 20));
  renderStats();
  const text = any(GANG_INK_RANTS)
    .replace(/\{M\}/g, parentWord)
    .replace(/\{He\}/g, subjectCap)
    .replace(/\{he\}/g, subject)
    .replace(/\{him\}/g, objPronoun)
    .replace(/\{his\}/g, possPronoun);
  queuePopup(() =>
    openEvent({
      kind: parent.role,
      make: () => ({
        who: `${parent.first} ${SURNAME}`,
        av: PICON[parent.role],
        icon: "1f92c",
        title: FL_I18N.L("FIGHT_EVENTS_ARGUMENT"),
        desc: text + `<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        angry: true,
        feedback: true,
        person: {
          look: parent.look,
          g: parent.gender,
          age: parent.ageAtBirth + state.age,
        },
        bars: [[FL_I18N.L("WAR_AND_RELATIONSHIP"), parent.rel]],
        choices: [
          [
            L("ACCOUNT_SECURITY_APOLOGIZE_TO", { OBJ_PRONOUN: objPronoun }),
            () => {
              if (chance(0.35)) {
                parent.rel = clamp(parent.rel + rint(2, 6));
                return fx(
                  {
                    Happiness: -2,
                  },
                  L("DEATH_AND_I_APOLOGIZED_TO_MY_FOR_3", { PARENT_WORD: parentWord, SUBJECT_CAP: subjectCap, SUBJECT: subject }),
                );
              }
              parent.rel = clamp(parent.rel - rint(3, 6));
              return fx(
                {
                  Happiness: -4,
                },
                L("DEATH_AND_I_APOLOGIZED_TO_MY_FOR_4", { PARENT_WORD: parentWord, SUBJECT: subject }),
              );
            },
          ],
          [
            L("DEATH_AND_TELL_IT_S_YOUR_LIFE", { OBJ_PRONOUN: objPronoun }),
            () => {
              parent.rel = clamp(parent.rel - rint(10, 18));
              return fx(
                {
                  Happiness: -3,
                },
                L("DEATH_AND_I_TOLD_MY_MY_FACE", { PARENT_WORD: parentWord, SUBJECT_CAP: subjectCap }),
              );
            },
          ],
          [
            L("DEATH_AND_ARGUE_BACK_TO", { OBJ_PRONOUN: objPronoun }),
            () => {
              parent.rel = clamp(parent.rel - rint(15, 25));
              return fx(
                {
                  Happiness: -6,
                },
                L("DEATH_AND_I_SCREAMED_AT_MY_AFTER", { PARENT_WORD: parentWord, SUBJECT: subject }),
              );
            },
          ],
        ],
      }),
    }),
  );
}

// =================================================================================================
// 12. DETENTION AND TROUBLE
// =================================================================================================
// Gives the player trouble at school: severity sets the parent and school consequences.
function schoolTrouble(severity, quiet, why, after) {
  const school = state.school;
  if (!school || !severity) {
    return;
  }
  if (!quiet && !chance(Math.min(0.9, 0.25 + severity * 0.3))) {
    say(L("DEATH_AND_LUCKILY_NOBODY_REPORTED_ME_TO"));
    return;
  }
  const principal = school.faculty.find((candidate) => candidate.role === "Principal");
  if (!principal) {
    return punish(severity, after);
  }
  const subject = principal.g === "f" ? "she" : "he";
  const objPronoun = principal.g === "f" ? "her" : "him";
  const subjectCap = principal.g === "f" ? FL_I18N.L("LIFE_EVENTS_SHE") : "He";
  queuePopup(() =>
    openEvent({
      kind: FL_I18N.L("JOBS_PRINCIPAL"),
      make: () => ({
        who: principal.title,
        av: "1f468",
        icon: "1f62e",
        title: L("SCHOOL_EVENTS_PRINCIPAL_S_OFFICE"),
        desc: `${FL_I18N.L("DEATH_AND_YOU_HAVE_BEEN_SENT_TO", { TITLE: principal.title, WHY: why || "misbehaving" })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        angry: true,
        feedback: true,
        person: {
          look: principal.look,
          g: principal.g,
          age: personAge(principal),
        },
        choices: [
          [
            L("DEATH_AND_ARGUE_WITH", { OBJ_PRONOUN: objPronoun }),
            () => {
              principal.rel = clamp(principal.rel - rint(8, 14));
              setTimeout(() => punish(severity + 1, after), 0);
              return L("DEATH_AND_I_ARGUED_WITH_THE_PRINCIPAL", { TITLE: principal.title });
            },
          ],
          [
            FL_I18N.L("CRIME_AND_INSULT", { OBJ_PRONOUN: objPronoun }),
            () => {
              principal.rel = clamp(principal.rel - rint(15, 25));
              school.trouble = (school.trouble || 0) + severity + 1;
              if (school.trouble >= 6) {
                setTimeout(() => punish(0, after), 0);
                return fx(
                  {
                    Happiness: 2,
                  },
                  L("DEATH_AND_I_INSULTED_THE_PRINCIPAL", { TITLE: principal.title }),
                );
              }
              const count = rint(2, 5);
              school.suspended = true;
              school.grades = clamp(school.grades - 6);
              fx(
                {
                  Happiness: 2,
                },
                "",
              );
              setTimeout(() => parentArgument("suspend"), 0);
              return {
                msg: L("DEATH_AND_I_INSULTED_THE_PRINCIPAL_SUSPENDED", { TITLE: principal.title, SUBJECT_CAP: subjectCap, COUNT: count }),
                title: L("DEATH_AND_DON_T_GOTTA_TELL_ME"),
                text: L("DEATH_AND_THE_PRINCIPAL_SUSPENDED_YOU_FROM", { TITLE: principal.title, TO_LOWER_CASE: NUM_WORDS[count].toLowerCase() }),
              };
            },
            {
              confirm: L("DEATH_AND_ARE_YOU_SURE_YOU_WANT", { TITLE: principal.title }),
            },
          ],
          [
            L("DEATH_AND_APOLOGIZE_FOR_MY_ACTIONS"),
            () => {
              principal.rel = clamp(principal.rel + rint(2, 6));
              if (chance(0.6)) {
                if (after) {
                  setTimeout(() => parentArgument("office"), 0);
                }
                return L("DEATH_AND_I_APOLOGIZED_TO_THE_PRINCIPAL", { TITLE: principal.title, SUBJECT_CAP: subjectCap });
              } else {
                setTimeout(() => punish(severity, after), 0);
                return L("DEATH_AND_I_APOLOGIZED_TO_THE_PRINCIPAL_2", { TITLE: principal.title, SUBJECT: subject });
              }
            },
          ],
        ],
      }),
    }),
  );
}
function gotDetention(reason) {
  const school = state.school;
  if (school && !state.dead) {
    school.trouble = (school.trouble || 0) + 1;
    school.grades = clamp(school.grades - 2);
    if (school.trouble >= 3) {
      return punish(0, true);
    }
    parentArgument(/skip|leaving school/i.test(reason || "") ? "skip" : "detention");
  }
}

// =================================================================================================
// 13. SKIPPING SCHOOL
// =================================================================================================
const SKIP_DOINGS = [
  L("DEATH_AND_GO_TO_THE_MALL"),
  L("DEATH_AND_PLAY_VIDEO_GAMES_ALL_DAY"),
  L("RELATIONSHIPS_AND_GO_TO_THE_BEACH"),
  L("LIFE_AND_SEE_A_MOVIE"),
  L("DEATH_AND_HANG_OUT_AT_THE_PARK"),
  L("RELATIONSHIPS_AND_GO_FISHING"),
  L("DEATH_AND_SLEEP_IN"),
  L("DEATH_AND_GO_TO_THE_ARCADE"),
  L("DEATH_AND_BINGE_WATCH_A_TV_SHOW"),
  L("DEATH_AND_GO_SKATEBOARDING"),
  L("DEATH_AND_GO_TO_THE_ZOO"),
  L("DEATH_AND_EAT_JUNK_FOOD_AT_A"),
  L("DEATH_AND_GO_SWIMMING_AT_THE_LAKE"),
  L("RELATIONSHIPS_AND_GO_BOWLING"),
  L("DEATH_AND_RIDE_YOUR_BIKE_AROUND_TOWN"),
  L("DEATH_AND_GO_TO_A_CONCERT"),
  L("DEATH_AND_PLAY_BASKETBALL_AT_THE_PARK"),
  L("DEATH_AND_GO_THRIFT_SHOPPING"),
  L("DEATH_AND_VISIT_THE_AQUARIUM"),
  L("DEATH_AND_HANG_OUT_AT_A_FRIEND"),
];
function skipSchool() {
  const school = state.school;
  if (!school) {
    return;
  }
  school.skips = (school.skips || 0) + 1;
  if (!school.college) {
    school.absent = (school.absent || 0) + 1;
    if (school.skipYear !== state.age) {
      school.skipYear = state.age;
      school.yearSkips = 0;
      school.skipSeen = [];
    }
    school.yearSkips++;
  }
  const doing = any(SKIP_DOINGS);
  const place = school.college ? "class" : "school";
  const myDoing = doing.replace(/\byour\b/g, "my");
  screen.classList.remove("open");
  if (!school.college) {
    const event = skipEventPick();
    if (event) {
      setTimeout(() => openEvent(event), 120);
      return;
    }
  }
  if (chance(Math.min(0.6, 0.2 + (school.skips - 1) * 0.1))) {
    say(L("DEATH_AND_I_SKIPPED_TO_BUT_I", { PLACE: place, MY_DOING: myDoing }));
    if (school.college) {
      school.grades = clamp(school.grades - rint(4, 9));
      return notice(
        FL_I18N.L("WAR_AND_BUSTED"),
        L("DEATH_AND_YOU_SKIPPED_CLASS_TO_BUT", { DOING: doing }),
        null,
        true,
      );
    } else {
      notice(
        FL_I18N.L("WAR_AND_BUSTED"),
        L("DEATH_AND_YOU_SKIPPED_SCHOOL_TO_BUT", { DOING: doing }),
        () => {
          if (school.skips >= 2 && school.grades < 35) {
            school.trouble = Math.max(school.trouble || 0, 2);
            return punish(1, true);
          }
          const hours = rint(1, 3);
          queuePopup(() =>
            eduCard({
              icon: "23f0",
              title: FL_I18N.L("DEATH_AND_DETENTION"),
              lead: L("DEATH_AND_YOU_GOT_DETENTION_FOR_SKIPPING"),
              rows: [
                [FL_I18N.L("WAR_AND_REASON"), L("DEATH_AND_SKIPPING_SCHOOL_2")],
                [FL_I18N.L("DEATH_AND_LENGTH"), L("DEATH_AND_HOUR_AFTER_SCHOOL", { HOURS: hours, VALUE: hours > 1 ? "s" : "" })],
              ],
            }),
          );
          gotDetention(L("DEATH_AND_SKIPPING_SCHOOL"));
        },
        true,
      );
      return;
    }
  } else {
    fx(
      {
        Happiness: 3,
      },
      "",
    );
    school.grades = clamp(school.grades - rint(0, 3));
    if (school.college) {
      school.stress = clamp(school.stress - rint(5, 12));
    }
    say(L("DEATH_AND_I_SKIPPED_TO", { PLACE: place, MY_DOING: myDoing }));
    return notice(L("DEATH_AND_PLAYING_HOOKY"), L("DEATH_AND_YOU_SKIPPED_TO", { PLACE: place, DOING: doing }), null, true);
  }
}
// Skip-school events; the SK(...) calls below fill this list.
const SKIP_EVENTS = [];
// Builds one skip-school event from icon, title, body, category, check and make(context).
const SK = (icon, title, body, category, check, make) =>
  SKIP_EVENTS.push({
    ico: icon,
    t: title,
    a: body,
    cat: category,
    ok: check,
    make: make,
  });
const skPr = (person) =>
  (person.g || person.gender) === "f"
    ? {
        he: "she",
        him: "her",
        his: "her",
        He: FL_I18N.L("LIFE_EVENTS_SHE"),
      }
    : {
        he: "he",
        him: "him",
        his: "his",
        He: "He",
      };
function skCtx() {
  const school = state.school;
  const parents = aliveParents();
  const parent = parents.length ? any(parents) : null;
  const teacher = school.faculty.find((member) => member.role === "Teacher") || school.faculty[0];
  const principal = school.faculty.find((member) => member.role === "Principal") || teacher;
  const classmate = school.classmates.length ? any(school.classmates) : null;
  const friends = state.friends.filter((buddy) => !buddy.away);
  const friend =
    friends.find((buddy) => buddy.best) ||
    (friends.length ? any(friends) : null) ||
    [...school.classmates].sort((x, y) => y.rel - x.rel)[0] ||
    null;
  const parentLabel = parent ? (parent.role === "Mother" ? "mom" : "dad") : "parent";
  return {
    S: school,
    par: parent,
    tch: teacher,
    prin: principal,
    cm: classmate,
    fr: friend,
    mom: parentLabel,
    parName: parent ? `your ${parentLabel}, ${parent.first}` : L("DEATH_AND_YOUR_GUARDIAN"),
  };
}
const skWho = (person) =>
  person
    ? {
        who: person.title || `${person.first} ${person.last || SURNAME}`,
        av: "1f464",
        person: {
          look: person.look,
          g: person.g || person.gender,
          age:
            person.ageAtBirth != null
              ? person.ageAtBirth + state.age
              : person.ageOffset != null
                ? Math.max(1, state.age + person.ageOffset)
                : person.born != null
                  ? personAge(person)
                  : state.age,
        },
      }
    : {};
const skCaught = (base) => {
  const school = state.school;
  return chance(Math.min(0.95, base + ((school.skips || 1) - 1) * 0.06));
};
const skR = (friend, delta) => {
  if (friend) {
    friend.rel = clamp((friend.rel ?? 50) + delta);
  }
};
const skG = (delta) => {
  const school = state.school;
  if (school) {
    school.grades = clamp(school.grades + delta);
  }
};
const skP = (delta) => {
  const school = state.school;
  if (school) {
    school.popularity = clamp(school.popularity + delta);
  }
};
const skFx = (amount) => fx(amount, "");
const skCash = (amount) => {
  state.money = Math.max(0, state.money + amount);
  renderStats();
};
const skAttend = () => {
  const school = state.school;
  school.absent = Math.max(0, (school.absent || 0) - 1);
  school.skips = Math.max(0, (school.skips || 0) - 1);
};
const skDet = (reason) => {
  const hours = rint(1, 3);
  queuePopup(() =>
    eduCard({
      icon: "23f0",
      title: FL_I18N.L("DEATH_AND_DETENTION"),
      lead: L("DEATH_AND_YOU_GOT_DETENTION_FOR", { REASON: reason }),
      rows: [
        [FL_I18N.L("WAR_AND_REASON"), capFirst(reason)],
        [FL_I18N.L("DEATH_AND_LENGTH"), L("DEATH_AND_HOUR_AFTER_SCHOOL", { HOURS: hours, VALUE: hours > 1 ? "s" : "" })],
      ],
    }),
  );
  gotDetention(reason);
};
const skOffice = (reason) => schoolTrouble(1, true, reason, true);
const skSuspend = () => {
  const school = state.school;
  school.trouble = Math.max(school.trouble || 0, 2);
  school.suspended = false;
  punish(1, true);
};
const skGradRisk = (more) => {
  const school = state.school;
  school.absent = (school.absent || 0) + more;
};

// =================================================================================================
// 14. SKIP EVENT PICKING
// =================================================================================================
function skipEventPick() {
  const school = state.school;
  const skipSeen = school.skipSeen || [];
  const pool = SKIP_EVENTS.filter(
    (entry) =>
      state.age >= entry.a[0] &&
      state.age <= entry.a[1] &&
      !skipSeen.includes(entry.t) &&
      (!entry.ok || entry.ok(school)),
  );
  if (!pool.length) {
    return null;
  }
  const weights = {
    fun: 0.4,
    conf: 0.3,
    disc: 0.2,
    rare: 0.1,
  };
  const cats = Object.keys(weights).filter((c) => pool.some((item) => item.cat === c));
  let roll = Math.random() * cats.reduce((acc, k) => acc + weights[k], 0);
  let cat = cats[0];
  for (const key of cats) {
    if ((roll -= weights[key]) < 0) {
      cat = key;
      break;
    }
  }
  const chosen = any(pool.filter((entry) => entry.cat === cat));
  skipSeen.push(chosen.t);
  school.skipSeen = skipSeen;
  return skEvent(chosen);
}
function skEvent(def) {
  return {
    kind: L("LIFE_AND_SKIPPING_SCHOOL"),
    school: true,
    make() {
      const ctx = skCtx();
      const made = def.make(ctx);
      let picked = null;
      return {
        ...made,
        iconSrc: `skip/${def.ico}.png`,
        icon: "1f3eb",
        title: def.t,
        feedback: true,
        ...(made.who
          ? {}
          : {
              who: def.t,
              av: "1f3eb",
              avSrc: `skip/${def.ico}.png`,
            }),
        choices: made.choices.map(([label, ask]) => [
          label,
          () =>
            ask((choice) => {
              picked = choice;
            }),
        ]),
        get then() {
          return picked;
        },
      };
    },
  };
}

// =================================================================================================
// 15. SKIP EVENT LIST
// =================================================================================================
// True when the player has at least one living parent.
const HAS_PAR = () => aliveParents().length > 0;
SK("school", FL_I18N.L("CRIME_AND_BUSTED"), [8, 18], "disc", null, (principal) => ({
  ...skWho(principal.prin),
  angry: true,
  desc: L("DEATH_AND_YOU_DECIDED_TO_SKIP_SCHOOL", { TITLE: principal.prin.title }),
  choices: [
    [
      L("KID_EVENTS_RUN_AWAY"),
      () => {
        if (skCaught(0.45)) {
          skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
          return L("DEATH_AND_I_TRIED_TO_RUN_FROM", { TITLE: principal.prin.title });
        }
        skFx({
          Happiness: 4,
        });
        return L("DEATH_AND_I_OUTRAN_THE_PRINCIPAL_AND");
      },
    ],
    [
      L("DEATH_AND_PRETEND_YOU_RE_SICK"),
      () => {
        if (chance(0.4)) {
          skFx({
            Happiness: 2,
          });
          return L("DEATH_AND_I_PRETENDED_TO_BE_SICK", { TITLE: principal.prin.title });
        }
        skR(principal.prin, -4);
        skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
        return L("DEATH_AND_DIDN_T_BELIEVE_I_WAS", { TITLE: principal.prin.title });
      },
    ],
    [
      L("MILEV_GENERAL_TELL_THE_TRUTH"),
      () => {
        skR(principal.prin, 3);
        const hours = rint(1, 2);
        queuePopup(() =>
          eduCard({
            icon: "23f0",
            title: FL_I18N.L("DEATH_AND_DETENTION"),
            lead: L("DEATH_AND_YOU_GOT_DETENTION_FOR_SKIPPING"),
            rows: [
              [FL_I18N.L("WAR_AND_REASON"), L("DEATH_AND_SKIPPING_SCHOOL_2")],
              [FL_I18N.L("DEATH_AND_LENGTH"), L("DEATH_AND_HOUR_AFTER_SCHOOL", { HOURS: hours, VALUE: hours > 1 ? "s" : "" })],
            ],
          }),
        );
        const school = state.school;
        school.grades = clamp(school.grades - 1);
        return L("DEATH_AND_I_TOLD_THE_TRUTH_ABOUT", { TITLE: principal.prin.title });
      },
    ],
    [
      L("DEATH_AND_INSULT_THE_PRINCIPAL"),
      () => {
        skR(principal.prin, -20);
        skSuspend();
        return L("DEATH_AND_I_INSULTED_THE_PRINCIPAL_WHEN", { TITLE: principal.prin.title, HE: skPr(principal.prin).he });
      },
    ],
  ],
}));
SK("sick", L("DEATH_AND_FAKE_SICK"), [8, 18], "conf", HAS_PAR, (parent) => ({
  ...skWho(parent.par),
  desc: L("DEATH_AND_YOU_DON_T_FEEL_LIKE", { CAP_FIRST: capFirst(parent.parName) }),
  choices: [
    [
      L("DEATH_AND_PRETEND_TO_VOMIT"),
      () => {
        if (chance(0.5)) {
          skFx({
            Happiness: 4,
          });
          return L("DEATH_AND_I_PRETENDED_TO_THROW_UP", { FIRST: parent.par.first });
        }
        skAttend();
        skR(parent.par, -4);
        return L("DEATH_AND_I_FAKED_THROWING_UP_BUT", { MOM: parent.mom });
      },
    ],
    [
      L("DEATH_AND_FAKE_A_FEVER"),
      () => {
        if (chance(0.4)) {
          skFx({
            Happiness: 4,
          });
          return L("DEATH_AND_I_FAKED_A_FEVER_AND");
        }
        skAttend();
        skR(parent.par, -3);
        return L("DEATH_AND_MY_TOOK_MY_TEMPERATURE_AND", { MOM: parent.mom });
      },
    ],
    [
      L("DEATH_AND_ADMIT_YOU_DON_T_WANT"),
      () => {
        if (chance(0.45)) {
          skR(parent.par, 4);
          skFx({
            Happiness: 5,
          });
          return L("DEATH_AND_I_ADMITTED_I_DIDN_T", { MOM: parent.mom });
        }
        skAttend();
        skR(parent.par, 1);
        return L("DEATH_AND_I_TOLD_MY_I_DIDN", { MOM: parent.mom, HE: skPr(parent.par).He });
      },
    ],
    [
      L("DEATH_AND_SNEAK_OUT_OF_THE_HOUSE"),
      () => {
        if (skCaught(0.55)) {
          skR(parent.par, -10);
          skFx({
            Happiness: -4,
          });
          return L("DEATH_AND_MY_CAUGHT_ME_SNEAKING_OUT", { MOM: parent.mom });
        }
        skFx({
          Happiness: 5,
        });
        return L("DEATH_AND_I_SNUCK_OUT_OF_THE");
      },
    ],
  ],
}));
SK("phone", L("DEATH_AND_THE_ATTENDANCE_CALL"), [8, 18], "conf", HAS_PAR, (who) => ({
  ...skWho(who.par),
  desc: L("DEATH_AND_YOU_SKIPPED_SCHOOL_TODAY_AND", { PAR_NAME: who.parName }),
  choices: [
    [
      L("DEATH_AND_IGNORE_THE_CALL"),
      () => {
        skR(who.par, -10);
        skFx({
          Happiness: 1,
        });
        return L("DEATH_AND_I_IGNORED_MY_S_CALLS", { MOM: who.mom });
      },
    ],
    [
      L("LIFE_AND_MAKE_UP_AN_EXCUSE"),
      () => {
        if (chance(0.4)) {
          return L("DEATH_AND_I_MADE_UP_AN_EXCUSE", { MOM: who.mom });
        }
        skR(who.par, -8);
        skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
        return L("DEATH_AND_MY_DIDN_T_BUY_MY", { MOM: who.mom });
      },
    ],
    [
      FL_I18N.L("KID_EVENTS_CONFESS"),
      () => {
        skR(who.par, -5);
        skFx({
          Happiness: -3,
        });
        return L("DEATH_AND_I_CONFESSED_TO_MY_THAT", { MOM: who.mom, HE: skPr(who.par).He });
      },
    ],
    [
      L("DEATH_AND_BLAME_A_TEACHER"),
      () => {
        if (chance(0.25)) {
          skR(who.tch, -6);
          return L("DEATH_AND_I_BLAMED_MY_TEACHER_AND", { TITLE: who.tch.title, MOM: who.mom });
        }
        skR(who.par, -12);
        skR(who.tch, -8);
        skDet(L("DEATH_AND_LYING_ABOUT_SKIPPING_SCHOOL"));
        return L("DEATH_AND_I_TRIED_TO_BLAME_FOR", { TITLE: who.tch.title });
      },
    ],
  ],
}));
SK("burger", L("DEATH_AND_FAST_FOOD_FREEDOM"), [10, 18], "conf", null, (teacher) => ({
  ...skWho(teacher.tch),
  desc: L("DEATH_AND_AFTER_SKIPPING_SCHOOL_YOU_DECIDE", { TITLE: teacher.tch.title }),
  choices: [
    [
      L("DEATH_AND_HIDE_BEHIND_THE_COUNTER"),
      () => {
        if (skCaught(0.35)) {
          skR(teacher.tch, -6);
          skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
          return L("DEATH_AND_SPOTTED_ME_HIDING_BEHIND_THE", { TITLE: teacher.tch.title });
        }
        skFx({
          Happiness: 3,
        });
        return L("DEATH_AND_I_HID_BEHIND_THE_COUNTER", { TITLE: teacher.tch.title });
      },
    ],
    [
      L("DEATH_AND_PRETEND_YOU_DON_T_RECOGNIZE"),
      () => {
        if (skCaught(0.5)) {
          skR(teacher.tch, -6);
          skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
          return L("DEATH_AND_RECOGNIZED_ME_AND_REPORTED_ME", { TITLE: teacher.tch.title });
        }
        return L("DEATH_AND_I_PRETENDED_NOT_TO_RECOGNIZE", { TITLE: teacher.tch.title });
      },
    ],
    [
      L("DEATH_AND_OFFER_TO_BUY_THEM_FOOD"),
      () => {
        const price = localPrice(12);
        skCash(-Math.min(price, state.money));
        if (chance(0.3)) {
          skR(teacher.tch, 5);
          return L("DEATH_AND_I_BOUGHT_A_BURGER_AND", { TITLE: teacher.tch.title, HE: skPr(teacher.tch).he });
        } else {
          skR(teacher.tch, -8);
          skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
          return L("DEATH_AND_REFUSED_MY_BRIBE_AND_REPORTED", { TITLE: teacher.tch.title });
        }
      },
    ],
    [
      L("DEATH_AND_RUN_OUT_OF_THE_RESTAURANT"),
      () => {
        if (skCaught(0.4)) {
          skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
          return L("DEATH_AND_I_RAN_OUT_OF_THE", { TITLE: teacher.tch.title });
        }
        skFx({
          Happiness: 1,
        });
        return L("DEATH_AND_I_LEFT_MY_BURGER_BEHIND");
      },
    ],
  ],
}));
SK("mall", L("DEATH_AND_MALL_ADVENTURE"), [10, 18], "conf", null, (ctx) => ({
  desc: L("DEATH_AND_YOU_SKIPPED_SCHOOL_TO_SPEND"),
  choices: [
    [
      L("DEATH_AND_SAY_SCHOOL_ENDED_EARLY"),
      () => {
        if (chance(0.5)) {
          skFx({
            Happiness: 4,
          });
          return L("DEATH_AND_I_TOLD_THE_MALL_SECURITY");
        }
        skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
        return L("DEATH_AND_THE_MALL_SECURITY_GUARD_CALLED");
      },
    ],
    [
      L("MILEV_GENERAL_TELL_THE_TRUTH"),
      () => {
        if (chance(0.6)) {
          skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
          return L("DEATH_AND_I_TOLD_THE_MALL_SECURITY_2");
        }
        return L("DEATH_AND_I_TOLD_THE_MALL_SECURITY_3");
      },
    ],
    [
      L("MILEV_GREENBERETS_WALK_AWAY"),
      () => {
        if (chance(0.5)) {
          return L("DEATH_AND_I_WALKED_AWAY_FROM_THE");
        }
        skFx({
          Happiness: -3,
        });
        skP(-2);
        return L("DEATH_AND_MALL_SECURITY_ESCORTED_ME_OUT");
      },
    ],
    [
      L("DEATH_AND_PRETEND_YOU_RE_HOMESCHOOLED"),
      () => {
        if (chance(0.55)) {
          skFx({
            Happiness: 4,
          });
          return L("DEATH_AND_I_TOLD_THE_MALL_SECURITY_4");
        }
        skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
        return L("DEATH_AND_THE_MALL_SECURITY_GUARD_DIDN");
      },
    ],
  ],
}));
SK("game", L("DEATH_AND_GAMING_ALL_DAY"), [8, 18], "conf", HAS_PAR, (parent) => ({
  ...skWho(parent.par),
  desc: L("DEATH_AND_YOU_DECIDED_TO_SKIP_SCHOOL_2", { PAR_NAME: parent.parName }),
  choices: [
    [
      L("DEATH_AND_TURN_OFF_THE_CONSOLE"),
      () => {
        if (skCaught(0.4)) {
          skR(parent.par, -8);
          skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
          return L("DEATH_AND_MY_FELT_THE_WARM_CONSOLE", { MOM: parent.mom });
        }
        skFx({
          Happiness: 4,
        });
        return L("DEATH_AND_I_TURNED_OFF_MY_CONSOLE", { MOM: parent.mom });
      },
    ],
    [
      L("DEATH_AND_HIDE_UNDER_YOUR_BED"),
      () => {
        if (skCaught(0.5)) {
          skR(parent.par, -8);
          skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
          return L("DEATH_AND_MY_FOUND_ME_HIDING_UNDER", { MOM: parent.mom });
        }
        return L("DEATH_AND_I_HID_UNDER_MY_BED", { MOM: parent.mom });
      },
    ],
    [
      L("DEATH_AND_PRETEND_YOU_RE_STUDYING"),
      () => {
        if (chance(0.4)) {
          skR(parent.par, 3);
          return L("DEATH_AND_I_PRETENDED_TO_BE_STUDYING", { MOM: parent.mom });
        }
        skR(parent.par, -10);
        skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
        return L("DEATH_AND_MY_SAW_THE_GAME_ON", { MOM: parent.mom });
      },
    ],
    [
      L("KID_SOCIAL_KEEP_PLAYING"),
      () => {
        skR(parent.par, -15);
        skFx({
          Happiness: 2,
        });
        skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
        return L("DEATH_AND_I_KEPT_PLAYING_VIDEO_GAMES", { MOM: parent.mom, HE: skPr(parent.par).He });
      },
    ],
  ],
}));
SK("police", L("DEATH_AND_TRUANCY_OFFICER"), [8, 18], "disc", null, (ctx) => ({
  who: L("DEATH_AND_TRUANCY_OFFICER"),
  av: "1f46e",
  iconSrc: "skip/police.png",
  desc: L("DEATH_AND_WHILE_WANDERING_AROUND_TOWN_DURING"),
  choices: [
    [
      L("KID_EVENTS_RUN_AWAY"),
      () => {
        if (skCaught(0.5)) {
          skOffice(L("DEATH_AND_RUNNING_FROM_A_TRUANCY_OFFICER"));
          return L("DEATH_AND_THE_TRUANCY_OFFICER_CHASED_ME");
        }
        skFx({
          Happiness: 4,
        });
        return L("DEATH_AND_I_OUTRAN_THE_TRUANCY_OFFICER");
      },
    ],
    [
      L("DEATH_AND_GIVE_A_FAKE_NAME"),
      () => {
        if (chance(0.35)) {
          return L("DEATH_AND_I_GAVE_THE_TRUANCY_OFFICER");
        }
        skSuspend();
        return L("DEATH_AND_THE_TRUANCY_OFFICER_FOUND_OUT");
      },
    ],
    [
      FL_I18N.L("DEATH_AND_COOPERATE"),
      () => {
        skAttend();
        skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
        return L("DEATH_AND_I_COOPERATED_WITH_THE_TRUANCY");
      },
    ],
    [
      L("DEATH_AND_CLAIM_YOU_RE_ON_A"),
      () => {
        if (chance(0.4)) {
          skFx({
            Happiness: 3,
          });
          return L("DEATH_AND_I_TOLD_THE_TRUANCY_OFFICER");
        }
        skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
        return L("DEATH_AND_THE_TRUANCY_OFFICER_CALLED_MY");
      },
    ],
  ],
}));
SK("cool", L("DEATH_AND_THE_COOL_KIDS"), [11, 18], "fun", null, (teacher) => ({
  desc: L("DEATH_AND_A_GROUP_OF_POPULAR_STUDENTS"),
  choices: [
    [
      L("PRISON_EVENTS_JOIN_THEM"),
      () => {
        skP(rint(4, 9));
        skG(-rint(2, 5));
        skFx({
          Happiness: 5,
        });
        if (skCaught(0.3)) {
          skDet(L("LIFE_AND_SKIPPING_CLASS"));
          return L("DEATH_AND_I_SKIPPED_CLASS_WITH_THE");
        } else {
          return L("DEATH_AND_I_SKIPPED_CLASS_TO_HANG");
        }
      },
    ],
    [
      FL_I18N.L("MILEV_GENERAL_REFUSE"),
      () => {
        skAttend();
        skP(-1);
        return L("DEATH_AND_I_TURNED_DOWN_THE_POPULAR");
      },
    ],
    [
      L("KID_EVENTS_TELL_A_TEACHER"),
      () => {
        skAttend();
        skR(teacher.tch, 6);
        skP(-rint(4, 8));
        return L("DEATH_AND_I_TOLD_THAT_THE_POPULAR", { TITLE: teacher.tch.title });
      },
    ],
    [
      L("DEATH_AND_SUGGEST_SOMEWHERE_ELSE"),
      () => {
        skP(rint(3, 7));
        skG(-rint(1, 4));
        skFx({
          Happiness: 4,
        });
        if (skCaught(0.15)) {
          skDet(L("LIFE_AND_SKIPPING_CLASS"));
          return L("DEATH_AND_I_TALKED_THE_POPULAR_KIDS");
        } else {
          return L("DEATH_AND_I_TALKED_THE_POPULAR_KIDS_2");
        }
      },
    ],
  ],
}));
SK("pizza", L("LIFE_AND_PIZZA_PARTY"), [10, 18], "fun", null, (friend) => {
  const friendObj = friend.fr;
  const friendName = friendObj ? friendObj.first : L("MONEY_AND_YOUR_BEST_FRIEND");
  return {
    ...skWho(friendObj),
    desc:
      (friendObj ? L("DEATH_AND_YOUR_BEST_FRIEND", { FRIEND_NAME: friendName }) : L("DEATH_AND_YOUR_BEST_FRIEND_2")) +
      FL_I18N.L("DEATH_AND_SUGGESTS_SKIPPING_SCHOOL_TO_ORDER"),
    choices: [
      [
        L("DEATH_AND_JOIN_THE_PARTY"),
        () => {
          skFx({
            Happiness: 6,
          });
          skR(friendObj, 6);
          skG(-rint(1, 4));
          if (skCaught(0.25)) {
            skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
            return L("DEATH_AND_I_SKIPPED_SCHOOL_FOR_A", { FRIEND_NAME: friendName });
          } else {
            return L("DEATH_AND_I_SKIPPED_SCHOOL_TO_EAT", { FRIEND_NAME: friendName });
          }
        },
      ],
      [
        FL_I18N.L("MILEV_GREENBERETS_DECLINE"),
        () => {
          skAttend();
          skR(friendObj, -2);
          return L("DEATH_AND_I_TURNED_DOWN_S_PIZZA", { FRIEND_NAME: friendName });
        },
      ],
      [
        L("DEATH_AND_INVITE_MORE_FRIENDS"),
        () => {
          skFx({
            Happiness: 9,
          });
          skP(4);
          skR(friendObj, 4);
          skG(-rint(2, 5));
          if (skCaught(0.5)) {
            skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
            return L("DEATH_AND_TOO_MANY_OF_US_SKIPPED", { FRIEND_NAME: friendName });
          } else {
            return L("DEATH_AND_I_INVITED_HALF_THE_CLASS", { FRIEND_NAME: friendName });
          }
        },
      ],
      [
        L("DEATH_AND_TELL_YOUR_FRIEND_IT_S"),
        () => {
          skAttend();
          skR(friendObj, -6);
          return L("DEATH_AND_I_TOLD_THAT_SKIPPING_SCHOOL", { FRIEND_NAME: friendName });
        },
      ],
    ],
  };
});
SK("bus", L("DEATH_AND_MISSED_THE_BUS"), [6, 18], "fun", null, (parent) => ({
  desc: L("DEATH_AND_YOU_MISSED_YOUR_SCHOOL_BUS"),
  choices: [
    [
      L("DEATH_AND_WALK_TO_SCHOOL"),
      () => {
        skAttend();
        skFx({
          Health: 1,
        });
        if (chance(0.5)) {
          skG(-1);
          return L("DEATH_AND_I_WALKED_TO_SCHOOL_AND");
        } else {
          return L("DEATH_AND_I_WALKED_TO_SCHOOL_AND_2");
        }
      },
    ],
    [
      L("DEATH_AND_SKIP_SCHOOL_2"),
      () => {
        skFx({
          Happiness: 4,
        });
        skG(-rint(1, 3));
        return L("DEATH_AND_I_MISSED_THE_BUS_AND");
      },
    ],
    [
      L("DEATH_AND_ASK_YOUR_PARENT_FOR_A"),
      () => {
        skAttend();
        if (parent.par) {
          skR(parent.par, chance(0.6) ? 2 : -3);
        }
        return L("DEATH_AND_MY_DROVE_ME_TO_SCHOOL", { MOM: parent.mom });
      },
    ],
    [
      L("SCHOOL_EVENTS_GO_BACK_TO_SLEEP"),
      () => {
        skFx({
          Happiness: 5,
        });
        skG(-rint(1, 3));
        return L("DEATH_AND_I_MISSED_THE_BUS_SO");
      },
    ],
  ],
}));
SK(
  "angry",
  L("DEATH_AND_ANGRY_PARENT"),
  [8, 18],
  "conf",
  (school) => HAS_PAR() && (school.skips || 0) >= 3,
  (parent) => ({
    ...skWho(parent.par),
    angry: true,
    desc: L("DEATH_AND_DISCOVERS_THAT_YOU_VE_BEEN", { CAP_FIRST: capFirst(parent.parName), HE: skPr(parent.par).He }),
    choices: [
      [
        FL_I18N.L("FIGHT_EVENTS_APOLOGIZE"),
        () => {
          if (chance(0.6)) {
            skR(parent.par, 4);
            return L("DEATH_AND_I_APOLOGIZED_TO_MY_FOR_5", { MOM: parent.mom, HE: skPr(parent.par).he });
          }
          skR(parent.par, -3);
          return L("DEATH_AND_I_APOLOGIZED_TO_MY_BUT", { MOM: parent.mom, HE: skPr(parent.par).he });
        },
      ],
      [
        L("DEATH_AND_LIE_ABOUT_BEING_BULLIED"),
        () => {
          if (chance(0.5)) {
            skR(parent.par, 2);
            skOffice(L("DEATH_AND_A_MEETING_ABOUT_BULLYING"));
            return L("DEATH_AND_I_TOLD_MY_I_D", { MOM: parent.mom, HE: skPr(parent.par).He });
          }
          skR(parent.par, -14);
          return L("DEATH_AND_MY_FOUND_OUT_I_LIED", { MOM: parent.mom });
        },
      ],
      [
        FL_I18N.L("PARENT_EVENTS_ARGUE"),
        () => {
          skR(parent.par, -12);
          skFx({
            Happiness: -4,
          });
          return L("DEATH_AND_I_ARGUED_WITH_MY_ABOUT", { MOM: parent.mom });
        },
      ],
      [
        L("DEATH_AND_PROMISE_TO_IMPROVE"),
        () => {
          skR(parent.par, 2);
          state.school.promise = state.age;
          return L("DEATH_AND_I_PROMISED_MY_I_D", { MOM: parent.mom });
        },
      ],
    ],
  }),
);
SK("books", L("DEATH_AND_SURPRISE_EXAM"), [10, 18], "disc", null, (who) => ({
  ...skWho(who.tch),
  desc: L("DEATH_AND_YOU_SKIPPED_SCHOOL_ON_THE", { TITLE: who.tch.title }),
  choices: [
    [
      L("DEATH_AND_ASK_FOR_A_MAKEUP_EXAM"),
      () => {
        if (chance(0.5)) {
          skG(-1);
          skR(who.tch, 2);
          return L("DEATH_AND_LET_ME_TAKE_A_MAKEUP", { TITLE: who.tch.title });
        }
        skG(-6);
        return L("DEATH_AND_REFUSED_TO_GIVE_ME_A", { TITLE: who.tch.title });
      },
    ],
    [
      L("MILEV_GENERAL_IGNORE_IT"),
      () => {
        skG(-rint(6, 10));
        return L("DEATH_AND_I_GOT_A_ZERO_ON");
      },
    ],
    [
      L("DEATH_AND_ASK_A_FRIEND_FOR_NOTES"),
      () => {
        const friend = who.fr;
        skR(friend, 4);
        skG(-2);
        skFx({
          Smarts: 1,
        });
        if (friend) {
          return L("DEATH_AND_GAVE_ME_NOTES_FROM_THE", { FIRST: friend.first });
        } else {
          return L("DEATH_AND_A_CLASSMATE_GAVE_ME_NOTES");
        }
      },
    ],
    [
      L("DEATH_AND_PRETEND_YOU_WERE_ILL"),
      () => {
        if (chance(0.45)) {
          skG(-1);
          return L("DEATH_AND_I_TOLD_I_WAS_SICK", { TITLE: who.tch.title, HE: skPr(who.tch).he });
        }
        skR(who.tch, -6);
        skG(-6);
        skDet(L("DEATH_AND_LYING_ABOUT_BEING_SICK"));
        return L("DEATH_AND_KNEW_I_WAS_LYING_ABOUT", { TITLE: who.tch.title });
      },
    ],
  ],
}));
SK("movie", L("PARENT_EVENTS_MOVIE_MARATHON"), [10, 18], "conf", null, (principal) => ({
  ...skWho(principal.prin),
  desc: L("DEATH_AND_YOU_SKIPPED_SCHOOL_TO_WATCH", { TITLE: principal.prin.title }),
  choices: [
    [
      L("FAMILY_EVENTS_SNEAK_OUT"),
      () => {
        if (skCaught(0.3)) {
          skOffice(L("DEATH_AND_SKIPPING_SCHOOL"));
          return L("DEATH_AND_SAW_ME_SNEAKING_OUT_OF", { TITLE: principal.prin.title });
        }
        return L("DEATH_AND_I_SNUCK_OUT_OF_THE_2");
      },
    ],
    [
      L("DEATH_AND_REMAIN_SEATED"),
      () => {
        if (skCaught(0.45)) {
          skOffice(L("DEATH_AND_SKIPPING_SCHOOL"));
          return L("DEATH_AND_TURNED_AROUND_AND_SAW_ME", { TITLE: principal.prin.title });
        }
        skFx({
          Happiness: 4,
        });
        return L("DEATH_AND_I_FINISHED_THE_MOVIE_WITHOUT");
      },
    ],
    [
      L("DEATH_AND_HIDE_YOUR_FACE"),
      () => {
        if (skCaught(0.2)) {
          skOffice(L("DEATH_AND_SKIPPING_SCHOOL"));
          return L("DEATH_AND_NOTICED_ME_HIDING_MY_FACE", { TITLE: principal.prin.title });
        }
        skFx({
          Happiness: 3,
        });
        return L("DEATH_AND_I_HID_MY_FACE_THROUGH");
      },
    ],
    [
      L("DEATH_AND_APPROACH_THE_PRINCIPAL"),
      () => {
        skR(principal.prin, chance(0.5) ? 3 : -5);
        skOffice(L("DEATH_AND_SKIPPING_SCHOOL"));
        return L("DEATH_AND_I_WALKED_UP_TO_IN", { TITLE: principal.prin.title });
      },
    ],
  ],
}));
SK("beach", L("KID_EVENTS_BEACH_DAY"), [12, 18], "fun", null, (classmate) => ({
  ...skWho(classmate.cm),
  desc: L("DEATH_AND_INSTEAD_OF_ATTENDING_SCHOOL_YOU", { VALUE: classmate.cm ? `, ${classmate.cm.first},` : "" }),
  choices: [
    [
      L("DEATH_AND_ENJOY_THE_BEACH"),
      () => {
        skFx({
          Happiness: 7,
          Health: 1,
        });
        if (skCaught(0.35)) {
          skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
          return L("DEATH_AND_THE_SCHOOL_SAW_THE_BEACH");
        } else {
          return L("DEATH_AND_I_SPENT_A_DAY_AT");
        }
      },
    ],
    [
      L("DEATH_AND_ASK_THEM_TO_DELETE_THE"),
      () => {
        if (chance(0.6)) {
          skR(classmate.cm, -2);
          return L("DEATH_AND_DELETED_THE_BEACH_PHOTOS", { FIRST: classmate.cm ? classmate.cm.first : L("DEATH_AND_MY_CLASSMATE") });
        }
        skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
        return L("DEATH_AND_THE_BEACH_PHOTOS_WERE_ALREADY");
      },
    ],
    [
      L("DEATH_AND_GO_HOME_IMMEDIATELY"),
      () => {
        if (skCaught(0.15)) {
          skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
          return L("DEATH_AND_I_LEFT_THE_BEACH_BUT");
        }
        return L("DEATH_AND_I_LEFT_THE_BEACH_BEFORE");
      },
    ],
    [
      L("DEATH_AND_POST_YOUR_OWN_PHOTOS"),
      () => {
        skP(rint(4, 8));
        skFx({
          Happiness: 5,
        });
        if (skCaught(0.65)) {
          skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
          return L("DEATH_AND_I_POSTED_MY_OWN_BEACH");
        } else {
          return L("DEATH_AND_I_POSTED_MY_OWN_BEACH_2");
        }
      },
    ],
  ],
}));
SK("house", L("DEATH_AND_HOME_ALONE"), [8, 18], "conf", HAS_PAR, (parent) => ({
  ...skWho(parent.par),
  desc: L("DEATH_AND_YOU_STAYED_HOME_FROM_SCHOOL", { PAR_NAME: parent.parName }),
  choices: [
    [
      L("DEATH_AND_HIDE_IN_A_CLOSET"),
      () => {
        if (skCaught(0.4)) {
          skR(parent.par, -8);
          skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
          return L("DEATH_AND_MY_FOUND_ME_HIDING_IN", { MOM: parent.mom });
        }
        return L("DEATH_AND_I_HID_IN_THE_CLOSET", { MOM: parent.mom });
      },
    ],
    [
      L("DEATH_AND_PRETEND_YOU_RE_ASLEEP"),
      () => {
        if (chance(0.45)) {
          skFx({
            Happiness: 2,
          });
          return L("DEATH_AND_I_PRETENDED_TO_BE_ASLEEP", { MOM: parent.mom });
        }
        skR(parent.par, -6);
        skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
        return L("DEATH_AND_MY_DIDN_T_BELIEVE_I", { MOM: parent.mom });
      },
    ],
    [
      L("DEATH_AND_EXPLAIN_YOURSELF"),
      () => {
        skR(parent.par, -4);
        if (chance(0.5)) {
          return L("DEATH_AND_I_TOLD_MY_I_D_2", { MOM: parent.mom, HE: skPr(parent.par).He });
        } else {
          skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
          return L("DEATH_AND_I_TOLD_MY_I_D_3", { MOM: parent.mom, HE: skPr(parent.par).he });
        }
      },
    ],
    [
      L("DEATH_AND_ESCAPE_THROUGH_ANOTHER_EXIT"),
      () => {
        if (skCaught(0.5)) {
          skR(parent.par, -10);
          skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
          return L("DEATH_AND_MY_CAUGHT_ME_CLIMBING_OUT", { MOM: parent.mom });
        }
        skFx({
          Happiness: 3,
        });
        return L("DEATH_AND_I_CLIMBED_OUT_THE_BACK");
      },
    ],
  ],
}));
SK("money", L("DEATH_AND_MONEY_FOR_LUNCH"), [8, 18], "fun", HAS_PAR, (parent) => {
  const price = localPrice(rint(2, 4) * 5);
  return {
    ...skWho(parent.par),
    desc: `${FL_I18N.L("DEATH_AND_GAVE_YOU_MONEY_FOR_SCHOOL", { CAP_FIRST: capFirst(parent.parName) })}<br><br>${FL_I18N.L("DEATH_AND_LUNCH_MONEY", { USD: usd(price) })}`,
    choices: [
      [
        L("DEATH_AND_KEEP_THE_MONEY"),
        () => {
          skCash(price);
          return L("DEATH_AND_I_KEPT_THE_LUNCH_MONEY", { USD: usd(price) });
        },
      ],
      [
        L("DEATH_AND_BUY_SNACKS"),
        () => {
          skFx({
            Happiness: 4,
            Health: -1,
          });
          return L("DEATH_AND_I_SPENT_MY_LUNCH_MONEY");
        },
      ],
      [
        L("SALON_SURGERY_RETURN_IT"),
        () => {
          skR(parent.par, 6);
          return L("DEATH_AND_I_GAVE_MY_LUNCH_MONEY", { MOM: parent.mom });
        },
      ],
      [
        L("DEATH_AND_SPEND_IT_ON_GAMES"),
        () => {
          skFx({
            Happiness: 5,
          });
          if (chance(0.35)) {
            skR(parent.par, -8);
            return L("DEATH_AND_I_SPENT_MY_LUNCH_MONEY_2", { MOM: parent.mom });
          } else {
            return L("DEATH_AND_I_SPENT_MY_LUNCH_MONEY_3");
          }
        },
      ],
    ],
  };
});
SK("teacher", L("DEATH_AND_TEACHER_ENCOUNTER"), [8, 18], "conf", null, (teacher) => ({
  ...skWho(teacher.tch),
  desc: L("DEATH_AND_YOU_SKIPPED_CLASS_TO_WANDER", { TITLE: teacher.tch.title }),
  choices: [
    [
      L("DEATH_AND_PRETEND_TO_BE_SOMEONE_ELSE"),
      () => {
        if (chance(0.3)) {
          return L("DEATH_AND_I_PRETENDED_TO_BE_SOMEONE", { TITLE: teacher.tch.title });
        }
        skR(teacher.tch, -6);
        skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
        return L("DEATH_AND_RECOGNIZED_ME_RIGHT_AWAY", { TITLE: teacher.tch.title });
      },
    ],
    [
      L("DEATH_AND_EXPLAIN_YOURSELF"),
      () => {
        skR(teacher.tch, 2);
        if (chance(0.5)) {
          return L("DEATH_AND_I_EXPLAINED_MYSELF_TO_WHO", { TITLE: teacher.tch.title });
        } else {
          skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
          return L("DEATH_AND_I_EXPLAINED_MYSELF_TO_BUT", { TITLE: teacher.tch.title });
        }
      },
    ],
    [
      L("KID_EVENTS_RUN_AWAY"),
      () => {
        if (skCaught(0.45)) {
          skR(teacher.tch, -8);
          skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
          return L("DEATH_AND_I_RAN_FROM_BUT_REPORTED", { TITLE: teacher.tch.title, HE: skPr(teacher.tch).he });
        }
        return L("DEATH_AND_I_RAN_AWAY_FROM", { TITLE: teacher.tch.title });
      },
    ],
    [
      L("DEATH_AND_ASK_THEM_NOT_TO_TELL"),
      () => {
        if (chance((teacher.tch.rel ?? 50) / 140)) {
          skR(teacher.tch, -2);
          return L("DEATH_AND_AGREED_NOT_TO_TELL_ANYONE", { TITLE: teacher.tch.title });
        }
        skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
        return L("DEATH_AND_I_BEGGED_NOT_TO_TELL", { TITLE: teacher.tch.title, HE: skPr(teacher.tch).he });
      },
    ],
  ],
}));
SK("lying", L("DEATH_AND_FAKE_DOCTOR_S_NOTE"), [12, 18], "disc", null, (who) => ({
  ...skWho(who.cm),
  desc: L("DEATH_AND_AFTER_SKIPPING_SCHOOL_YOU_REALIZE", { VALUE: who.cm ? `, ${who.cm.first},` : "" }),
  choices: [
    [
      L("DEATH_AND_SUBMIT_THE_FAKE_NOTE"),
      () => {
        if (chance(0.5)) {
          skAttend();
          return L("DEATH_AND_I_HANDED_IN_A_FAKE");
        }
        skSuspend();
        return L("DEATH_AND_THE_ATTENDANCE_OFFICE_SPOTTED_MY");
      },
    ],
    [
      L("DEATH_AND_ADMIT_YOU_SKIPPED"),
      () => {
        skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
        return L("DEATH_AND_I_ADMITTED_TO_THE_ATTENDANCE");
      },
    ],
    [
      L("DEATH_AND_ASK_YOUR_PARENT_FOR_HELP"),
      () => {
        if (who.par && chance(0.4)) {
          skR(who.par, -2);
          skAttend();
          return L("DEATH_AND_MY_WROTE_A_NOTE_EXCUSING", { MOM: who.mom });
        }
        if (who.par) {
          skR(who.par, -8);
        }
        skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
        return L("DEATH_AND_MY_REFUSED_TO_COVER_FOR", { MOM: who.mom });
      },
    ],
    [
      L("DEATH_AND_IGNORE_THE_REQUEST"),
      () => {
        skGradRisk(1);
        skG(-2);
        return L("DEATH_AND_I_IGNORED_THE_ATTENDANCE_OFFICE");
      },
    ],
  ],
}));
SK(
  "dog",
  L("DEATH_AND_WALKING_THE_DOG"),
  [8, 18],
  "fun",
  () => state.pets.some((pet) => pet.species === "Dog" && !pet.dead),
  (parent) => {
    const dog = state.pets.find((pet) => pet.species === "Dog" && !pet.dead);
    return {
      desc: L("DEATH_AND_YOU_DECIDED_TO_SKIP_SCHOOL_3", { NAME: dog.name }),
      choices: [
        [
          L("DEATH_AND_SAY_YOU_RE_ON_VACATION"),
          () => {
            skR(dog, 6);
            if (chance(0.55)) {
              return L("DEATH_AND_I_TOLD_THE_NEIGHBOR_I");
            } else {
              if (parent.par) {
                skR(parent.par, -6);
              }
              return L("DEATH_AND_THE_NEIGHBOR_TOLD_MY_PARENTS");
            }
          },
        ],
        [
          L("MILEV_GENERAL_TELL_THE_TRUTH"),
          () => {
            skR(dog, 6);
            if (chance(0.6)) {
              if (parent.par) {
                skR(parent.par, -7);
              }
              return L("DEATH_AND_THE_NEIGHBOR_TOLD_MY_I", { MOM: parent.mom });
            } else {
              return L("DEATH_AND_I_TOLD_THE_NEIGHBOR_THE");
            }
          },
        ],
        [
          L("DEATH_AND_QUICKLY_LEAVE"),
          () => {
            skR(dog, 4);
            return L("DEATH_AND_I_HURRIED_HOME_WITH", { NAME: dog.name });
          },
        ],
        [
          L("DEATH_AND_ASK_THEM_TO_KEEP_QUIET"),
          () => {
            skR(dog, 6);
            if (chance(0.5)) {
              return L("DEATH_AND_THE_NEIGHBOR_PROMISED_TO_KEEP");
            } else {
              if (parent.par) {
                skR(parent.par, -7);
              }
              return L("DEATH_AND_THE_NEIGHBOR_TOLD_MY_PARENTS_2");
            }
          },
        ],
      ],
    };
  },
);
SK("bike", L("DEATH_AND_BICYCLE_ESCAPE"), [10, 18], "conf", null, (principal) => ({
  ...skWho(principal.prin),
  desc: L("DEATH_AND_YOU_SKIPPED_SCHOOL_AND_WENT", { TITLE: principal.prin.title }),
  choices: [
    [
      L("DEATH_AND_PEDAL_AWAY"),
      () => {
        skFx({
          Health: 1,
        });
        if (skCaught(0.4)) {
          skOffice(L("DEATH_AND_SKIPPING_SCHOOL"));
          return L("DEATH_AND_I_PEDALED_AWAY_BUT_RECOGNIZED", { TITLE: principal.prin.title });
        } else {
          return L("DEATH_AND_I_PEDALED_AWAY_AS_FAST");
        }
      },
    ],
    [
      L("DEATH_AND_TURN_ONTO_ANOTHER_STREET"),
      () => {
        if (skCaught(0.25)) {
          skOffice(L("DEATH_AND_SKIPPING_SCHOOL"));
          return L("DEATH_AND_FOLLOWED_ME_DOWN_THE_SIDE", { TITLE: principal.prin.title });
        }
        return L("DEATH_AND_I_TURNED_DOWN_A_SIDE");
      },
    ],
    [
      L("DEATH_AND_STOP_AND_EXPLAIN"),
      () => {
        skR(principal.prin, 2);
        skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
        return L("DEATH_AND_I_STOPPED_MY_BIKE_AND", { TITLE: principal.prin.title });
      },
    ],
    [
      L("DEATH_AND_WAVE_AT_THE_PRINCIPAL"),
      () => {
        skR(principal.prin, -5);
        skOffice(L("DEATH_AND_SKIPPING_SCHOOL"));
        return L("DEATH_AND_I_WAVED_AT_THE_PRINCIPAL", { TITLE: principal.prin.title });
      },
    ],
  ],
}));
SK("cake", L("DEATH_AND_BIRTHDAY_EXCUSE"), [8, 18], "conf", HAS_PAR, (who) => ({
  ...skWho(who.tch),
  desc: L("DEATH_AND_YOU_SKIPPED_SCHOOL_BECAUSE_YOU", { TITLE: who.tch.title }),
  choices: [
    [
      L("DEATH_AND_CLAIM_YOUR_FAMILY_GAVE_PERMISSION"),
      () => {
        if (chance(0.4)) {
          skFx({
            Happiness: 5,
          });
          return L("DEATH_AND_I_SAID_MY_FAMILY_LET");
        }
        skR(who.par, -6);
        skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
        return L("DEATH_AND_CALLED_MY_WHO_SAID_I", { TITLE: who.tch.title, MOM: who.mom });
      },
    ],
    [
      L("DEATH_AND_ADMIT_YOU_WANTED_THE_DAY"),
      () => {
        if (chance(0.5)) {
          skR(who.par, 2);
          skFx({
            Happiness: 4,
          });
          return L("DEATH_AND_MY_LET_MY_BIRTHDAY_SKIP", { MOM: who.mom });
        }
        skR(who.par, -5);
        skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
        return L("DEATH_AND_MY_WASN_T_HAPPY_I", { MOM: who.mom });
      },
    ],
    [
      L("DEATH_AND_IGNORE_EVERYONE"),
      () => {
        skGradRisk(1);
        skR(who.par, -6);
        skR(who.tch, -4);
        skFx({
          Happiness: 3,
        });
        return L("DEATH_AND_I_IGNORED_EVERYONE_AND_CELEBRATED");
      },
    ],
    [
      L("DEATH_AND_PROMISE_TO_MAKE_UP_MISSED"),
      () => {
        skR(who.tch, 4);
        skG(-1);
        return L("DEATH_AND_I_PROMISED_I_D_MAKE", { TITLE: who.tch.title });
      },
    ],
  ],
}));
SK("sleep", FL_I18N.L("MILEV_GENERAL_OVERSLEPT"), [8, 18], "fun", null, (parent) => ({
  desc: L("DEATH_AND_YOU_ACCIDENTALLY_SLEPT_THROUGH_YOUR"),
  choices: [
    [
      L("DEATH_AND_GO_TO_SCHOOL_LATE"),
      () => {
        skAttend();
        skG(-1);
        return L("DEATH_AND_I_OVERSLEPT_AND_WENT_TO");
      },
    ],
    [
      L("DEATH_AND_SLEEP_ALL_DAY"),
      () => {
        skFx({
          Happiness: 5,
          Health: 1,
        });
        skG(-rint(2, 4));
        return L("DEATH_AND_I_OVERSLEPT_AND_DECIDED_TO");
      },
    ],
    [
      L("DEATH_AND_PRETEND_YOU_RE_SICK"),
      () => {
        if (chance(0.55)) {
          return L("DEATH_AND_I_OVERSLEPT_AND_PRETENDED_TO");
        }
        skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
        return L("DEATH_AND_I_PRETENDED_TO_BE_SICK_2");
      },
    ],
    [
      L("DEATH_AND_ASK_YOUR_PARENT_WHAT_TO"),
      () => {
        skAttend();
        if (parent.par) {
          skR(parent.par, 2);
        }
        if (parent.par) {
          return L("DEATH_AND_MY_DROVE_ME_TO_SCHOOL", { MOM: parent.mom });
        } else {
          return L("DEATH_AND_I_WENT_TO_SCHOOL_LATE");
        }
      },
    ],
  ],
}));
SK(
  "handshake",
  L("DEATH_AND_BEST_FRIEND_S_IDEA"),
  [10, 18],
  "fun",
  () => state.friends.some((buddy) => buddy.best && !buddy.away),
  (ctx) => {
    const friend = state.friends.find((buddy) => buddy.best && !buddy.away);
    const pronouns = skPr(friend);
    return {
      ...skWho(friend),
      desc: L("DEATH_AND_YOUR_BEST_FRIEND_BEGS_YOU", { FIRST: friend.first, HIM: pronouns.him, HE: pronouns.he, HE_2: pronouns.He, HIM_2: pronouns.him }),
      choices: [
        [
          L("DEATH_AND_SKIP_TOGETHER"),
          () => {
            skR(friend, 8);
            skFx({
              Happiness: 5,
            });
            skG(-2);
            if (skCaught(0.3)) {
              skDet(L("LIFE_AND_SKIPPING_CLASS"));
              return L("DEATH_AND_I_SKIPPED_CLASS_WITH_BUT", { FIRST: friend.first });
            } else {
              return L("DEATH_AND_I_SKIPPED_CLASS_WITH_MY", { FIRST: friend.first });
            }
          },
        ],
        [
          L("MILEV_SEALS_REFUSE_POLITELY"),
          () => {
            skAttend();
            skR(friend, -2);
            return L("DEATH_AND_I_POLITELY_TOLD_I_COULDN", { FIRST: friend.first });
          },
        ],
        [
          FL_I18N.L("PARENT_EVENTS_ARGUE"),
          () => {
            skAttend();
            skR(friend, -10);
            return L("DEATH_AND_I_ARGUED_WITH_ABOUT_SKIPPING", { FIRST: friend.first });
          },
        ],
        [
          L("DEATH_AND_SUGGEST_MEETING_AFTER_SCHOOL"),
          () => {
            skAttend();
            skR(friend, 3);
            return L("DEATH_AND_I_CONVINCED_TO_HANG_OUT", { FIRST: friend.first });
          },
        ],
      ],
    };
  },
);
SK("camera", L("DEATH_AND_CAUGHT_ON_CAMERA"), [12, 18], "disc", null, (who) => ({
  ...skWho(who.prin),
  angry: true,
  desc: L("DEATH_AND_YOU_THOUGHT_NOBODY_NOTICED_YOU", { TITLE: who.prin.title }),
  choices: [
    [
      L("MILEV_RAIDERS_ADMIT_IT"),
      () => {
        if (chance(0.4)) {
          skR(who.prin, 2);
          return L("DEATH_AND_I_ADMITTED_IT_AND_LET", { TITLE: who.prin.title });
        }
        skDet(L("DEATH_AND_LEAVING_SCHOOL_EARLY"));
        return L("DEATH_AND_I_ADMITTED_TO_THAT_I", { TITLE: who.prin.title });
      },
    ],
    [
      L("MILEV_RANGERS_DENY_IT"),
      () => {
        skR(who.prin, -10);
        if (chance(0.5)) {
          skSuspend();
          return L("DEATH_AND_I_DENIED_IT_EVEN_THOUGH", { TITLE: who.prin.title });
        } else {
          skDet(L("DEATH_AND_LYING_TO_THE_PRINCIPAL"));
          return L("DEATH_AND_I_DENIED_LEAVING_SCHOOL_BUT");
        }
      },
    ],
    [
      L("DEATH_AND_BLAME_A_MISUNDERSTANDING"),
      () => {
        if (chance(0.4)) {
          return L("DEATH_AND_I_CONVINCED_IT_WAS_ALL", { TITLE: who.prin.title });
        }
        skDet(L("DEATH_AND_LEAVING_SCHOOL_EARLY"));
        return L("DEATH_AND_DIDN_T_BELIEVE_IT_WAS", { TITLE: who.prin.title });
      },
    ],
    [
      FL_I18N.L("FIGHT_EVENTS_APOLOGIZE"),
      () => {
        skR(who.prin, 5);
        skR(who.tch, 3);
        if (chance(0.5)) {
          return L("DEATH_AND_I_APOLOGIZED_TO_WHO_LET", { TITLE: who.prin.title });
        } else {
          skDet(L("DEATH_AND_LEAVING_SCHOOL_EARLY"));
          return L("DEATH_AND_I_APOLOGIZED_TO_BUT_STILL", { TITLE: who.prin.title });
        }
      },
    ],
  ],
}));
SK("siren", L("DEATH_AND_SCHOOL_LOCKDOWN_CONFUSION"), [10, 18], "rare", null, (who) => ({
  desc: L("DEATH_AND_WHILE_SKIPPING_CLASS_OUTSIDE_THE"),
  choices: [
    [
      L("DEATH_AND_FOLLOW_OFFICIAL_SAFETY_INSTRUCTIONS"),
      () => {
        skFx({
          Smarts: 1,
        });
        return L("DEATH_AND_I_FOLLOWED_THE_OFFICIAL_SAFETY");
      },
    ],
    [
      L("DEATH_AND_CONTACT_YOUR_PARENTS"),
      () => {
        if (who.par) {
          skR(who.par, chance(0.5) ? 5 : -4);
          return L("DEATH_AND_I_CALLED_MY_DURING_THE", { MOM: who.mom, HE: skPr(who.par).He });
        }
        return L("DEATH_AND_I_CALLED_HOME_DURING_THE");
      },
    ],
    [
      L("DEATH_AND_CONTACT_THE_SCHOOL_OFFICE"),
      () => {
        skR(who.prin, 3);
        skDet(L("LIFE_AND_SKIPPING_CLASS"));
        return L("DEATH_AND_I_CALLED_THE_SCHOOL_OFFICE");
      },
    ],
    [
      L("DEATH_AND_IGNORE_THE_MESSAGE"),
      () => {
        skR(who.prin, -10);
        skSuspend();
        return L("DEATH_AND_I_IGNORED_THE_SCHOOL_LOCKDOWN");
      },
    ],
  ],
}));
SK("icecream", L("DEATH_AND_ICE_CREAM_BREAK"), [8, 18], "conf", null, (teacher) => ({
  ...skWho(teacher.tch),
  desc: L("DEATH_AND_YOU_SKIPPED_SCHOOL_TO_VISIT", { TITLE: teacher.tch.title }),
  choices: [
    [
      L("DEATH_AND_HIDE_BEHIND_THE_MENU"),
      () => {
        if (skCaught(0.35)) {
          skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
          return L("DEATH_AND_SPOTTED_ME_BEHIND_THE_MENU", { TITLE: teacher.tch.title });
        }
        skFx({
          Happiness: 3,
        });
        return L("DEATH_AND_I_HID_BEHIND_THE_MENU");
      },
    ],
    [
      L("DEATH_AND_LEAVE_IMMEDIATELY"),
      () => {
        if (skCaught(0.3)) {
          skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
          return L("DEATH_AND_SAW_ME_RUNNING_OUT_OF", { TITLE: teacher.tch.title });
        }
        return L("DEATH_AND_I_LEFT_THE_ICE_CREAM");
      },
    ],
    [
      L("DEATH_AND_OFFER_AN_EXPLANATION"),
      () => {
        skR(teacher.tch, 2);
        if (chance(0.4)) {
          return L("DEATH_AND_I_EXPLAINED_MYSELF_TO_WHO_2", { TITLE: teacher.tch.title });
        } else {
          skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
          return L("DEATH_AND_I_EXPLAINED_MYSELF_TO_BUT", { TITLE: teacher.tch.title });
        }
      },
    ],
    [
      L("DEATH_AND_CONTINUE_EATING"),
      () => {
        skFx({
          Happiness: 5,
        });
        if (skCaught(0.6)) {
          skR(teacher.tch, -6);
          skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
          return L("DEATH_AND_I_KEPT_EATING_MY_ICE", { TITLE: teacher.tch.title });
        } else {
          return L("DEATH_AND_I_KEPT_EATING_MY_ICE_2");
        }
      },
    ],
  ],
}));
SK("coaster", L("DEATH_AND_AMUSEMENT_PARK_ESCAPE"), [12, 18], "fun", null, (classmate) => ({
  ...skWho(classmate.cm),
  desc: L("DEATH_AND_YOU_AND_SOME_CLASSMATES_SKIPPED", { VALUE: classmate.cm ? `, ${classmate.cm.first},` : "" }),
  choices: [
    [
      L("DEATH_AND_LET_THEM_UPLOAD_IT"),
      () => {
        skFx({
          Happiness: 6,
        });
        skP(5);
        if (skCaught(0.7)) {
          skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
          return L("DEATH_AND_THE_AMUSEMENT_PARK_PHOTO_WENT");
        } else {
          return L("DEATH_AND_OUR_AMUSEMENT_PARK_PHOTO_GOT");
        }
      },
    ],
    [
      L("DEATH_AND_ASK_THEM_NOT_TO"),
      () => {
        skR(classmate.cm, -2);
        skFx({
          Happiness: 4,
        });
        if (skCaught(0.15)) {
          skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
          return L("DEATH_AND_WE_STILL_GOT_CAUGHT_SKIPPING");
        } else {
          return L("DEATH_AND_I_TALKED_EVERYONE_OUT_OF");
        }
      },
    ],
    [
      L("DEATH_AND_LEAVE_THE_GROUP"),
      () => {
        skR(classmate.cm, -6);
        skP(-2);
        return L("DEATH_AND_I_LEFT_THE_GROUP_AT");
      },
    ],
    [
      L("DEATH_AND_ENJOY_THE_RIDES_ANYWAY"),
      () => {
        skFx({
          Happiness: 8,
        });
        if (skCaught(0.4)) {
          skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
          return L("DEATH_AND_I_RODE_EVERY_RIDE_AT");
        } else {
          return L("DEATH_AND_I_SPENT_THE_DAY_ON");
        }
      },
    ],
  ],
}));
SK(
  "broom",
  L("DEATH_AND_DETENTION_DISASTER"),
  [8, 18],
  "disc",
  (school) => (school.trouble || 0) >= 1,
  (teacher) => ({
    ...skWho(teacher.tch),
    desc: L("DEATH_AND_YOUR_TEACHER_HAS_ASSIGNED_YOU", { TITLE: teacher.tch.title }),
    choices: [
      [
        L("DEATH_AND_ATTEND_DETENTION"),
        () => {
          skR(teacher.tch, 4);
          const school = state.school;
          school.trouble = Math.max(0, (school.trouble || 0) - 1);
          return L("DEATH_AND_I_SERVED_MY_DETENTION");
        },
      ],
      [
        L("DEATH_AND_SKIP_DETENTION"),
        () => {
          skFx({
            Happiness: 4,
          });
          skR(teacher.tch, -8);
          if (skCaught(0.6)) {
            skSuspend();
            return L("DEATH_AND_I_SKIPPED_DETENTION_TO_HANG");
          } else {
            return L("DEATH_AND_I_SKIPPED_DETENTION_AND_NOBODY");
          }
        },
      ],
      [
        L("DEATH_AND_ASK_TO_RESCHEDULE"),
        () => {
          if (chance(0.5)) {
            skR(teacher.tch, 1);
            return L("DEATH_AND_LET_ME_RESCHEDULE_MY_DETENTION", { TITLE: teacher.tch.title });
          }
          skR(teacher.tch, -3);
          return L("DEATH_AND_REFUSED_TO_RESCHEDULE_MY_DETENTION", { TITLE: teacher.tch.title });
        },
      ],
      [
        L("DEATH_AND_REFUSE_PUNISHMENT"),
        () => {
          skR(teacher.tch, -12);
          skOffice(L("DEATH_AND_REFUSING_DETENTION"));
          return L("DEATH_AND_I_TOLD_I_WASN_T", { TITLE: teacher.tch.title });
        },
      ],
    ],
  }),
);
SK("car", L("DEATH_AND_PARENT_DRIVES_PAST"), [10, 18], "conf", HAS_PAR, (parent) => ({
  ...skWho(parent.par),
  desc: L("DEATH_AND_YOU_WERE_WALKING_THROUGH_TOWN", { PAR_NAME: parent.parName }),
  choices: [
    [
      L("DEATH_AND_HIDE_BEHIND_A_BUILDING"),
      () => {
        if (skCaught(0.3)) {
          skR(parent.par, -8);
          return L("DEATH_AND_MY_SAW_ME_DUCK_BEHIND", { MOM: parent.mom });
        }
        return L("DEATH_AND_I_HID_BEHIND_A_BUILDING", { MOM: parent.mom });
      },
    ],
    [
      L("DEATH_AND_ACT_NATURALLY"),
      () => {
        if (skCaught(0.5)) {
          skR(parent.par, -8);
          return L("DEATH_AND_MY_RECOGNIZED_ME_WALKING_AROUND", { MOM: parent.mom });
        }
        return L("DEATH_AND_I_ACTED_NATURAL_AND_MY", { MOM: parent.mom });
      },
    ],
    [
      FL_I18N.L("SCHOOL_EVENTS_RUN"),
      () => {
        if (skCaught(0.6)) {
          skR(parent.par, -10);
          return L("DEATH_AND_MY_SAW_ME_RUNNING_AWAY", { MOM: parent.mom });
        }
        return L("DEATH_AND_I_RAN_BEFORE_MY_COULD", { MOM: parent.mom });
      },
    ],
    [
      L("DEATH_AND_WAVE_HELLO"),
      () => {
        skR(parent.par, -10);
        skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
        return L("DEATH_AND_I_WAVED_AT_MY_WHILE", { MOM: parent.mom });
      },
    ],
  ],
}));
SK(
  "chat",
  L("DEATH_AND_GROUP_CHAT_LEAK"),
  [12, 18],
  "disc",
  (school) => school.classmates.length > 0,
  (classmate) => ({
    ...skWho(classmate.cm),
    desc: L("DEATH_AND_A_CLASSMATE_ACCIDENTALLY_SHARED_SCREENSHOTS", { VALUE: classmate.cm ? `, ${classmate.cm.first},` : "" }),
    choices: [
      [
        L("DEATH_AND_ADMIT_YOUR_INVOLVEMENT"),
        () => {
          skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
          return L("DEATH_AND_I_ADMITTED_I_WAS_PART");
        },
      ],
      [
        L("PARENT_EVENTS_DENY_EVERYTHING"),
        () => {
          if (chance(0.4)) {
            return L("DEATH_AND_I_DENIED_EVERYTHING_AND_GOT");
          }
          skSuspend();
          return L("DEATH_AND_I_DENIED_EVERYTHING_BUT_MY");
        },
      ],
      [
        L("DEATH_AND_APOLOGIZE_TO_THE_GROUP"),
        () => {
          skP(3);
          S_rel(classmate);
          skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
          return L("DEATH_AND_I_APOLOGIZED_TO_THE_GROUP");
        },
      ],
      [
        L("DEATH_AND_BLAME_THE_PERSON_WHO_LEAKED"),
        () => {
          skR(classmate.cm, -12);
          skP(-2);
          skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
          return L("DEATH_AND_I_BLAMED_FOR_LEAKING_OUR", { FIRST: classmate.cm ? classmate.cm.first : L("DEATH_AND_THE_LEAKER") });
        },
      ],
    ],
  }),
);

// =================================================================================================
// 16. SKIP FALLOUT: BAD GRADES, DETENTION AND PUNISHMENT
// =================================================================================================
// Relationship helper used by the skip and detention events.
const S_rel = (person) => {
  (state.school.classmates || []).forEach((other) => {
    other.rel = clamp(other.rel + rint(0, 3));
  });
};
SK("basketball", L("DEATH_AND_BASKETBALL_INSTEAD"), [10, 18], "fun", null, (ctx) => ({
  who: L("HOUSING_CARS_POLICE_OFFICER"),
  av: "1f46e",
  desc: L("DEATH_AND_YOU_SKIPPED_SCHOOL_TO_PLAY"),
  choices: [
    [
      L("MILEV_GENERAL_TELL_THE_TRUTH"),
      () => {
        if (chance(0.5)) {
          skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
          return L("DEATH_AND_I_TOLD_THE_POLICE_OFFICER");
        }
        return L("DEATH_AND_I_TOLD_THE_POLICE_OFFICER_2");
      },
    ],
    [
      L("DEATH_AND_PRETEND_IT_S_A_HOLIDAY"),
      () => {
        if (chance(0.5)) {
          skFx({
            Happiness: 3,
          });
          return L("DEATH_AND_I_TOLD_THE_POLICE_OFFICER_3");
        }
        skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
        return L("DEATH_AND_THE_POLICE_OFFICER_DIDN_T");
      },
    ],
    [
      L("DEATH_AND_CONTINUE_PLAYING"),
      () => {
        skFx({
          Happiness: 5,
          Health: 3,
        });
        if (skCaught(0.35)) {
          skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
          return L("DEATH_AND_I_KEPT_PLAYING_BASKETBALL_SO");
        } else {
          return L("DEATH_AND_I_KEPT_PLAYING_BASKETBALL_AND");
        }
      },
    ],
    [FL_I18N.L("MILEV_SEALS_LEAVE"), () => L("DEATH_AND_I_LEFT_THE_BASKETBALL_COURT")],
  ],
}));
SK("mic", L("JOBS_STREET_PERFORMER"), [12, 18], "fun", null, (ctx) => ({
  desc: L("DEATH_AND_WHILE_SKIPPING_SCHOOL_DOWNTOWN_YOU"),
  choices: [
    [
      L("DEATH_AND_PERFORM_WITH_THEM"),
      () => {
        if (chance(0.6)) {
          skFx({
            Happiness: 7,
            Looks: 1,
          });
          skP(3);
          return L("DEATH_AND_I_PERFORMED_WITH_A_STREET");
        }
        skFx({
          Happiness: -3,
        });
        return L("DEATH_AND_I_PERFORMED_WITH_A_STREET_2");
      },
    ],
    [
      L("MILEV_RESCUESWIMMERS_WATCH_QUIETLY"),
      () => {
        skFx({
          Happiness: 2,
        });
        return L("DEATH_AND_I_WATCHED_A_STREET_PERFORMER");
      },
    ],
    [FL_I18N.L("MILEV_GREENBERETS_DECLINE"), () => L("DEATH_AND_I_DECLINED_TO_PERFORM_WITH")],
    [
      L("DEATH_AND_ATTEMPT_TO_STEAL_THE_SPOTLIGHT"),
      () => {
        if (chance(0.4)) {
          skP(6);
          skFx({
            Happiness: 5,
          });
          return L("DEATH_AND_I_STOLE_THE_SPOTLIGHT_FROM");
        }
        skP(-4);
        skFx({
          Happiness: -4,
        });
        return L("DEATH_AND_I_TRIED_TO_STEAL_THE");
      },
    ],
  ],
}));
SK("book", L("DEATH_AND_LIBRARY_HIDEOUT"), [10, 18], "fun", null, (ctx) => ({
  desc: L("DEATH_AND_YOU_DECIDE_TO_SKIP_SCHOOL"),
  choices: [
    [
      L("DEATH_AND_EXPLAIN_YOU_RE_STUDYING_INDEPENDENTLY"),
      () => {
        if (chance(0.55)) {
          skFx({
            Smarts: 2,
          });
          return L("DEATH_AND_I_TOLD_THE_LIBRARIAN_I");
        }
        skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
        return L("DEATH_AND_THE_LIBRARIAN_CALLED_MY_SCHOOL");
      },
    ],
    [
      L("DEATH_AND_READ_BOOKS"),
      () => {
        skFx({
          Smarts: +rint(2, 4),
        });
        if (skCaught(0.25)) {
          skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
          return L("DEATH_AND_I_READ_BOOKS_AT_THE");
        } else {
          return L("DEATH_AND_I_SPENT_THE_WHOLE_SCHOOL");
        }
      },
    ],
    [FL_I18N.L("MILEV_SEALS_LEAVE"), () => L("DEATH_AND_I_LEFT_THE_LIBRARY_BEFORE")],
    [
      L("DEATH_AND_LIE_ABOUT_YOUR_SCHEDULE"),
      () => {
        if (chance(0.45)) {
          return L("DEATH_AND_I_LIED_TO_THE_LIBRARIAN");
        }
        skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
        return L("DEATH_AND_THE_LIBRARIAN_CHECKED_MY_STORY");
      },
    ],
  ],
}));
SK("cupcake", L("DEATH_AND_BAKERY_TRIP"), [8, 18], "fun", null, (ctx) => ({
  desc: L("DEATH_AND_YOU_SKIPPED_CLASS_TO_BUY"),
  choices: [
    [
      L("DEATH_AND_SAY_IT_S_A_TEACHER"),
      () => {
        if (chance(0.55)) {
          skFx({
            Happiness: 3,
          });
          return L("DEATH_AND_I_TOLD_THE_BAKERY_EMPLOYEE");
        }
        skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
        return L("DEATH_AND_THE_BAKERY_EMPLOYEE_CALLED_MY");
      },
    ],
    [
      L("MILEV_GENERAL_TELL_THE_TRUTH"),
      () => {
        if (chance(0.4)) {
          skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
          return L("DEATH_AND_THE_BAKERY_EMPLOYEE_REPORTED_ME");
        }
        return L("DEATH_AND_I_TOLD_THE_BAKERY_EMPLOYEE_2");
      },
    ],
    [
      L("DEATH_AND_BUY_YOUR_PASTRIES_AND_LEAVE"),
      () => {
        skCash(-Math.min(state.money, localPrice(6)));
        skFx({
          Happiness: 4,
        });
        return L("DEATH_AND_I_BOUGHT_PASTRIES_AND_LEFT");
      },
    ],
    [
      L("DEATH_AND_ASK_THEM_NOT_TO_TELL_2"),
      () => {
        if (chance(0.6)) {
          return L("DEATH_AND_THE_BAKERY_EMPLOYEE_PROMISED_NOT");
        }
        skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
        return L("DEATH_AND_THE_BAKERY_EMPLOYEE_TOLD_MY");
      },
    ],
  ],
}));
SK(
  "broken",
  L("DEATH_AND_BETRAYED_BY_A_FRIEND"),
  [10, 18],
  "rare",
  () => !!skCtx().fr,
  (who) => {
    const friend = who.fr;
    const pronouns = skPr(friend);
    const isFriend = state.friends.includes(friend);
    return {
      ...skWho(friend),
      angry: true,
      desc: L("DEATH_AND_YOU_SKIPPED_SCHOOL_WITH_YOUR", { FIRST: friend.first, HE: pronouns.he, HIM: pronouns.him }),
      choices: [
        [
          L("DEATH_AND_CONFRONT_YOUR_FRIEND"),
          () => {
            skR(friend, -10);
            return L("DEATH_AND_I_CONFRONTED_FOR_RATTING_ME", { FIRST: friend.first });
          },
        ],
        [
          L("DEATH_AND_FORGIVE_THEM"),
          () => {
            skR(friend, chance(0.6) ? 4 : -2);
            skFx({
              Happiness: -2,
            });
            return L("DEATH_AND_I_FORGAVE_FOR_BETRAYING_ME", { FIRST: friend.first });
          },
        ],
        [
          L("DEATH_AND_EXPLAIN_THE_TRUTH_TO_THE"),
          () => {
            skR(who.prin, 3);
            skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
            return L("DEATH_AND_I_TOLD_THE_TRUTH_ABOUT_2", { TITLE: who.prin.title, FIRST: friend.first });
          },
        ],
        [
          L("LIFE_AND_END_THE_FRIENDSHIP"),
          () => {
            if (isFriend) {
              frEnd(friend);
            } else {
              friend.rel = 0;
            }
            return L("RELATIONSHIPS_AND_I_ENDED_MY_FRIENDSHIP_WITH", { FIRST: friend.first });
          },
        ],
      ],
    };
  },
);
SK(
  "telephone",
  L("DEATH_AND_THE_PRINCIPAL_CALLS"),
  [8, 18],
  "disc",
  (school) => (school.skips || 0) >= 3,
  (who) => ({
    ...skWho(who.prin),
    desc: L("DEATH_AND_YOUR_SCHOOL_PRINCIPAL_PERSONALLY_CALLS", { TITLE: who.prin.title }),
    choices: [
      [
        FL_I18N.L("FIGHT_EVENTS_APOLOGIZE"),
        () => {
          skR(who.prin, 5);
          const school = state.school;
          school.trouble = Math.max(0, (school.trouble || 0) - 1);
          return L("DEATH_AND_I_APOLOGIZED_TO_FOR_ALL", { TITLE: who.prin.title });
        },
      ],
      [
        L("DEATH_AND_PROMISE_TO_ATTEND_REGULARLY"),
        () => {
          state.school.promise = state.age;
          skR(who.prin, 3);
          return L("DEATH_AND_I_PROMISED_I_WOULD_ATTEND", { TITLE: who.prin.title });
        },
      ],
      [
        FL_I18N.L("PARENT_EVENTS_ARGUE"),
        () => {
          skR(who.prin, -10);
          if (chance(0.5)) {
            skSuspend();
            return L("DEATH_AND_I_ARGUED_WITH_OVER_THE", { TITLE: who.prin.title });
          } else {
            skDet(L("DEATH_AND_ARGUING_WITH_THE_PRINCIPAL"));
            return L("DEATH_AND_I_ARGUED_WITH_OVER_THE", { TITLE: who.prin.title });
          }
        },
      ],
      [
        L("DEATH_AND_REFUSE_TO_SPEAK"),
        () => {
          if (who.par) {
            skR(who.par, -10);
          }
          skR(who.prin, -5);
          return L("DEATH_AND_I_REFUSED_TO_TALK_TO", { TITLE: who.prin.title, MOM: who.mom });
        },
      ],
    ],
  }),
);
const skFam = () => [
  ...aliveParents(),
  ...state.family.filter((member) => !member.dead && famOn(member) && relAge(member) >= 1),
];
function badGradesSkip() {
  const school = state.school;
  if (
    state.dead ||
    state.prison ||
    !school ||
    school.college ||
    school.grades >= 20 ||
    state.age < 6 ||
    !chance(0.35)
  ) {
    return false;
  }
  school.skips = (school.skips || 0) + 1;
  school.absent = (school.absent || 0) + 1;
  if (school.skipYear !== state.age) {
    school.skipYear = state.age;
    school.yearSkips = 0;
    school.skipSeen = [];
  }
  school.yearSkips++;
  const event = skipEventPick();
  return (
    !!event &&
    (setTimeout(() => {
      if (!overlayOpen() && state.school === school) {
        openEvent(event);
      }
    }, 350),
    true)
  );
}
function teacherDetention(teacher, title) {
  const school = state.school;
  if (!school || state.dead || !chance(0.2 + (teacher.strict ?? 50) / 250)) {
    return;
  }
  const objPronoun = teacher.g === "m" ? "him" : "her";
  const hours = rint(1, 3);
  school.trouble = (school.trouble || 0) + 1;
  school.grades = clamp(school.grades - 2);
  if (school.trouble >= 6 || (school.trouble >= 3 && !school.suspended)) {
    return punish(0, true);
  }
  say(L("DEATH_AND_GAVE_ME_DETENTION_FOR_INSULTING", { TITLE: title, OBJ_PRONOUN: objPronoun }));
  queuePopup(() =>
    eduCard({
      icon: "23f0",
      title: FL_I18N.L("DEATH_AND_DETENTION"),
      lead: L("DEATH_AND_GAVE_YOU_DETENTION_FOR_INSULTING", { TITLE: title, OBJ_PRONOUN: objPronoun }),
      rows: [
        [FL_I18N.L("WAR_AND_REASON"), L("DEATH_AND_INSULTING_A_TEACHER")],
        [FL_I18N.L("DEATH_AND_LENGTH"), L("DEATH_AND_HOUR_AFTER_SCHOOL", { HOURS: hours, VALUE: hours > 1 ? "s" : "" })],
      ],
    }),
  );
  parentArgument("detention");
}
function punish(amount, suspend) {
  const school = state.school;
  if (school) {
    school.trouble = (school.trouble || 0) + amount;
    if (school.trouble >= 6) {
      say(L("DEATH_AND_I_WAS_EXPELLED_FROM", { NAME: school.name }));
      queuePopup(() =>
        eduCard({
          icon: "1f97e",
          title: FL_I18N.L("SALON_SURGERY_EXPELLED"),
          lead: L("DEATH_AND_YOU_HAVE_BEEN_EXPELLED_FROM", { NAME: school.name }),
          rows: [
            [FL_I18N.L("WAR_AND_REASON"), FL_I18N.L("DEATH_AND_DISCIPLINARY")],
            [L("SALON_SURGERY_BACK_AT_SCHOOL"), L("ACCOUNT_MARKET_NEXT_YEAR")],
          ],
        }),
      );
      parentArgument("expel");
      state.expelled = {
        from: school.name,
        type: school.type,
        grades: clamp(school.grades - 8),
      };
      state.school = null;
      updateDockTab();
      return;
    }
    if (school.trouble >= 3 && !school.suspended) {
      school.suspended = true;
      school.grades = clamp(school.grades - 6);
      say(L("DEATH_AND_I_WAS_SUSPENDED_FROM", { NAME: school.name }));
      queuePopup(() =>
        eduCard({
          icon: "1f6ab",
          title: FL_I18N.L("DEATH_AND_SUSPENDED"),
          lead: L("DEATH_AND_YOU_HAVE_BEEN_SUSPENDED_FROM", { NAME: school.name }),
          rows: [
            [FL_I18N.L("WAR_AND_REASON"), FL_I18N.L("DEATH_AND_DISCIPLINARY")],
            [FL_I18N.L("DEATH_AND_LENGTH"), FL_I18N.L("DEATH_AND_DAYS", { RINT: rint(2, 5) })],
          ],
        }),
      );
      return parentArgument("suspend");
    }
    say(L("DEATH_AND_I_GOT_DETENTION"));
    school.grades = clamp(school.grades - 2);
    if (suspend || chance(0.5)) {
      parentArgument("office");
    }
  }
}
SK(
  "hospital",
  L("DEATH_AND_UNEXPECTED_HOSPITAL_VISIT"),
  [10, 18],
  "rare",
  () => skFam().length > 0,
  (ctx) => {
    const kin = any(skFam());
    const kinLabel = kin.role
      ? `${kin.role === "Mother" ? "mom" : "dad"}, ${kin.first}`
      : `${relTitle(kin).toLowerCase()}, ${kin.first}`;
    return {
      ...skWho(kin),
      desc: L("DEATH_AND_YOU_SKIPPED_SCHOOL_ONLY_TO", { KIN_LABEL: kinLabel }),
      choices: [
        [
          L("DEATH_AND_VISIT_THE_HOSPITAL"),
          () => {
            skR(kin, 12);
            skFx({
              Happiness: -2,
            });
            return L("DEATH_AND_I_VISITED_MY_IN_THE", { KIN_LABEL: kinLabel });
          },
        ],
        [
          L("DEATH_AND_CALL_THEM"),
          () => {
            skR(kin, 5);
            return L("DEATH_AND_I_CALLED_MY_IN_THE", { KIN_LABEL: kinLabel });
          },
        ],
        [
          L("DEATH_AND_CONTINUE_ENJOYING_YOUR_DAY"),
          () => {
            skR(kin, -12);
            skFx({
              Happiness: 2,
            });
            return L("DEATH_AND_I_KEPT_ENJOYING_MY_DAY", { KIN_LABEL: kinLabel });
          },
        ],
        [
          L("MILEV_PARARESCUE_GO_HOME"),
          () => {
            skR(kin, -3);
            return L("DEATH_AND_I_WENT_HOME_INSTEAD_OF");
          },
        ],
      ],
    };
  },
);
SK(
  "grad",
  L("DEATH_AND_GRADUATION_WARNING"),
  [14, 18],
  "disc",
  (school) => (school.absent || 0) >= 4,
  (principal) => ({
    who: L("DEATH_AND_SCHOOL_COUNSELOR"),
    av: "1f9d1",
    desc: L("DEATH_AND_YOUR_SCHOOL_COUNSELOR_WARNS_YOU"),
    choices: [
      [
        L("DEATH_AND_PROMISE_TO_ATTEND_SCHOOL"),
        () => {
          state.school.promise = state.age;
          if (chance(0.6)) {
            skGradRisk(-2);
            return L("DEATH_AND_I_PROMISED_MY_SCHOOL_COUNSELOR");
          } else {
            return L("DEATH_AND_I_PROMISED_MY_COUNSELOR_I");
          }
        },
      ],
      [
        L("DEATH_AND_ASK_FOR_EXTRA_ASSIGNMENTS"),
        () => {
          skG(rint(3, 6));
          skGradRisk(-1);
          skFx({
            Smarts: 1,
            Happiness: -2,
          });
          return L("DEATH_AND_I_ASKED_MY_SCHOOL_COUNSELOR");
        },
      ],
      [
        L("DEATH_AND_IGNORE_THE_WARNING"),
        () => {
          skGradRisk(2);
          return L("DEATH_AND_I_IGNORED_MY_SCHOOL_COUNSELOR");
        },
      ],
      [
        L("DEATH_AND_ARGUE_WITH_THE_COUNSELOR"),
        () => {
          skGradRisk(1);
          skR(principal.prin, -5);
          return L("DEATH_AND_I_ARGUED_WITH_MY_SCHOOL");
        },
      ],
    ],
  }),
);
SK(
  "family",
  L("DEATH_AND_PARENT_TEACHER_MEETING"),
  [8, 18],
  "disc",
  (school) => HAS_PAR() && (school.skips || 0) >= 2,
  (who) => ({
    ...skWho(who.par),
    angry: true,
    desc: L("DEATH_AND_YOUR_SCHOOL_HAS_ARRANGED_A", { CAP_FIRST: capFirst(who.parName) }),
    choices: [
      [
        L("DEATH_AND_ADMIT_EVERYTHING"),
        () => {
          skR(who.par, -4);
          skR(who.tch, 4);
          return L("DEATH_AND_I_ADMITTED_EVERYTHING_AT_THE");
        },
      ],
      [
        L("DEATH_AND_BLAME_YOUR_CLASSMATES"),
        () => {
          skR(who.cm, -8);
          skR(who.par, -3);
          if (chance(0.5)) {
            return L("DEATH_AND_I_BLAMED_FOR_MY_ABSENCES", { FIRST: who.cm ? who.cm.first : L("DEATH_AND_MY_CLASSMATES") });
          } else {
            skDet(L("DEATH_AND_SKIPPING_SCHOOL"));
            return L("DEATH_AND_I_BLAMED_MY_CLASSMATES_BUT");
          }
        },
      ],
      [
        L("DEATH_AND_PROMISE_TO_CHANGE"),
        () => {
          state.school.promise = state.age;
          skR(who.par, 3);
          return L("DEATH_AND_I_PROMISED_MY_AND_THAT", { MOM: who.mom, TITLE: who.tch.title });
        },
      ],
      [
        L("DEATH_AND_REFUSE_TO_EXPLAIN"),
        () => {
          skR(who.par, -10);
          skR(who.tch, -8);
          skDet(L("DEATH_AND_REFUSING_TO_EXPLAIN_MY_ABSENCES"));
          return L("DEATH_AND_I_REFUSED_TO_EXPLAIN_MY");
        },
      ],
    ],
  }),
);
SK("busstop", L("DEATH_AND_WRONG_BUS"), [8, 18], "fun", null, (parent) => ({
  desc: L("DEATH_AND_YOU_BOARDED_THE_WRONG_BUS"),
  choices: [
    [
      L("DEATH_AND_FIND_A_BUS_BACK_TO"),
      () => {
        skAttend();
        skG(-1);
        return L("DEATH_AND_I_TOOK_THE_WRONG_BUS");
      },
    ],
    [
      L("DEATH_AND_CALL_YOUR_PARENT"),
      () => {
        skAttend();
        if (parent.par) {
          skR(parent.par, chance(0.6) ? 3 : -3);
        }
        if (parent.par) {
          return L("DEATH_AND_MY_PICKED_ME_UP_AND", { MOM: parent.mom });
        } else {
          return L("DEATH_AND_I_MADE_IT_BACK_TO");
        }
      },
    ],
    [
      L("DEATH_AND_EXPLORE_THE_AREA"),
      () => {
        skFx({
          Happiness: 5,
        });
        skG(-2);
        return L("DEATH_AND_I_TOOK_THE_WRONG_BUS_2");
      },
    ],
    [
      L("DEATH_AND_ASK_SOMEONE_FOR_DIRECTIONS"),
      () => {
        if (chance(0.65)) {
          skAttend();
          return L("DEATH_AND_A_STRANGER_GAVE_ME_DIRECTIONS");
        }
        skFx({
          Happiness: -2,
        });
        return L("DEATH_AND_I_ASKED_FOR_DIRECTIONS_BUT");
      },
    ],
  ],
}));
SK("cat", L("DEATH_AND_STRAY_CAT"), [8, 18], "fun", null, (ctx, extra) => ({
  desc: L("DEATH_AND_WHILE_SKIPPING_SCHOOL_YOU_NOTICE"),
  choices: [
    [
      L("DEATH_AND_GIVE_IT_SOME_FOOD"),
      () => {
        skFx({
          Happiness: 4,
        });
        return L("DEATH_AND_I_BOUGHT_FOOD_FOR_A");
      },
    ],
    [
      L("DEATH_AND_TRY_TO_ADOPT_IT"),
      (run) => {
        const catList = PETS.filter((template) => template.sp === "Cat" && !/x/.test(template.w));
        if (!catList.length) {
          return L("DEATH_AND_I_TRIED_TO_TAKE_THE");
        }
        if (state.age < 15 && ctx.par && chance(0.5)) {
          skR(ctx.par, -2);
          return L("DEATH_AND_MY_WOULDN_T_LET_ME", { MOM: ctx.mom });
        }
        const cat = makePet(any(catList), "shelter");
        cat.price = 0;
        cat.rel = rint(25, 45);
        state.pets.push(cat);
        skFx({
          Happiness: 8,
        });
        run(() => petNameCard(cat));
        return L("DEATH_AND_I_ADOPTED_A_STRAY_CAT", { P_HIM: pHim(cat), NAME: cat.name });
      },
    ],
    [
      L("KID_EVENTS_PET_IT"),
      () => {
        if (chance(0.75)) {
          skFx({
            Happiness: 4,
          });
          return L("DEATH_AND_I_PETTED_A_FRIENDLY_STRAY");
        }
        skFx({
          Health: -2,
        });
        return L("DEATH_AND_I_TRIED_TO_PET_A");
      },
    ],
    [L("MILEV_GENERAL_IGNORE_IT"), () => L("DEATH_AND_I_IGNORED_A_STRAY_CAT")],
  ],
}));
SK("joystick", L("DEATH_AND_ARCADE_TOURNAMENT"), [10, 18], "fun", null, (ctx) => {
  const price = localPrice(100);
  return {
    desc: L("DEATH_AND_YOUR_FRIENDS_TELL_YOU_ABOUT", { USD: usd(price) }),
    choices: [
      [
        L("DEATH_AND_ENTER_THE_TOURNAMENT"),
        () => {
          skG(-2);
          if (chance(0.25)) {
            skCash(price);
            skFx({
              Happiness: 8,
            });
            return L("DEATH_AND_I_WON_THE_ARCADE_TOURNAMENT", { USD: usd(price) });
          } else {
            skFx({
              Happiness: 2,
            });
            return L("DEATH_AND_I_ENTERED_THE_ARCADE_TOURNAMENT");
          }
        },
      ],
      [
        L("DEATH_AND_WATCH_YOUR_FRIENDS"),
        () => {
          skFx({
            Happiness: 4,
          });
          skG(-1);
          return L("DEATH_AND_I_SKIPPED_SCHOOL_TO_WATCH");
        },
      ],
      [
        L("DEATH_AND_RETURN_TO_SCHOOL"),
        () => {
          skAttend();
          return L("DEATH_AND_I_SKIPPED_THE_ARCADE_TOURNAMENT");
        },
      ],
      [
        L("DEATH_AND_DECLINE_AND_GO_HOME"),
        () => {
          skFx({
            Happiness: 1,
          });
          return L("DEATH_AND_I_WENT_HOME_INSTEAD_OF_2");
        },
      ],
    ],
  };
});
SK("rain", FL_I18N.L("DEATH_AND_RAINSTORM"), [8, 18], "rare", null, (parent) => ({
  desc: L("DEATH_AND_YOU_SKIPPED_SCHOOL_TO_SPEND_2"),
  choices: [
    [
      L("DEATH_AND_RUN_HOME"),
      () => {
        if (chance(0.35)) {
          if (!hasIll(L("HEALTH_AND_COMMON_COLD"))) {
            ills().push({
              name: L("HEALTH_AND_COMMON_COLD"),
              drain: rint(0, 1),
              known: true,
              heal: state.age + 1,
            });
          }
          skFx({
            Health: -3,
          });
          return L("DEATH_AND_I_RAN_HOME_THROUGH_THE");
        }
        skFx({
          Health: -1,
        });
        return L("DEATH_AND_I_RAN_HOME_THROUGH_THE_2");
      },
    ],
    [L("DEATH_AND_FIND_SHELTER"), () => L("DEATH_AND_I_FOUND_SHELTER_AND_WAITED")],
    [
      L("DEATH_AND_CALL_YOUR_PARENT"),
      () => {
        if (parent.par) {
          skR(parent.par, -5);
          return L("DEATH_AND_MY_PICKED_ME_UP_IN", { MOM: parent.mom });
        }
        return L("DEATH_AND_I_CALLED_FOR_A_RIDE");
      },
    ],
    [
      L("DEATH_AND_CONTINUE_WALKING"),
      () => {
        skFx({
          Health: -rint(3, 6),
          Happiness: -3,
        });
        return L("DEATH_AND_I_KEPT_WALKING_THROUGH_THE");
      },
    ],
  ],
}));
SK("moneyfly", L("DEATH_AND_SUSPICIOUS_OFFER"), [14, 18], "rare", null, (ctx) => {
  const price = localPrice(50);
  return {
    who: FL_I18N.L("FERTILITY_AND_STRANGER"),
    av: "1f9d4",
    desc: L("DEATH_AND_WHILE_WANDERING_AROUND_TOWN_INSTEAD", { USD: usd(price) }),
    choices: [
      [FL_I18N.L("MILEV_GENERAL_REFUSE"), () => L("DEATH_AND_I_REFUSED_TO_DELIVER_A")],
      [
        L("DEATH_AND_ASK_WHAT_S_INSIDE"),
        () =>
          chance(0.6)
            ? L("DEATH_AND_I_ASKED_THE_STRANGER_WHAT")
            : L("DEATH_AND_I_ASKED_WHAT_WAS_IN"),
      ],
      [
        L("DEATH_AND_REPORT_THE_SUSPICIOUS_OFFER"),
        () => {
          skFx({
            Happiness: 2,
          });
          return L("DEATH_AND_I_REPORTED_THE_SUSPICIOUS_STRANGER");
        },
      ],
      [
        FL_I18N.L("MILEV_RANGERS_ACCEPT"),
        () => {
          skCash(price);
          if (chance(0.35)) {
            state.record = (state.record || 0) + 1;
            skFx({
              Happiness: -8,
            });
            skSuspend();
            return L("DEATH_AND_I_DELIVERED_A_PACKAGE_FOR", { USD: usd(price) });
          } else {
            return L("DEATH_AND_I_DELIVERED_A_MYSTERIOUS_PACKAGE", { USD: usd(price) });
          }
        },
      ],
    ],
  };
});
SK(
  "trophy",
  L("DEATH_AND_PERFECT_ATTENDANCE_RUINED"),
  [8, 18],
  "rare",
  (school) => (school.yearSkips || 0) === 1 && !(school.lastYearSkips > 0),
  (teacher) => ({
    ...skWho(teacher.tch),
    desc: L("DEATH_AND_YOU_SKIPPED_SCHOOL_FOR_THE", { TITLE: teacher.tch.title }),
    choices: [
      [
        FL_I18N.L("FIGHT_EVENTS_APOLOGIZE"),
        () => {
          skR(teacher.tch, 4);
          return L("DEATH_AND_I_APOLOGIZED_TO_FOR_RUINING", { TITLE: teacher.tch.title });
        },
      ],
      [
        L("DEATH_AND_ASK_FOR_ANOTHER_CHANCE"),
        () => {
          if (chance(0.5)) {
            skAttend();
            skR(teacher.tch, 2);
            return L("DEATH_AND_EXCUSED_MY_ABSENCE", { TITLE: teacher.tch.title });
          }
          return L("DEATH_AND_SAID_RULES_ARE_RULES", { TITLE: teacher.tch.title });
        },
      ],
      [
        L("DEATH_AND_SAY_YOU_DON_T_CARE"),
        () => {
          skR(teacher.tch, -8);
          return L("DEATH_AND_I_TOLD_I_DIDN_T", { TITLE: teacher.tch.title });
        },
      ],
      [
        L("DEATH_AND_PROMISE_TO_IMPROVE"),
        () => {
          state.school.promise = state.age;
          skR(teacher.tch, 3);
          return L("DEATH_AND_I_PROMISED_I_WOULDN_T", { TITLE: teacher.tch.title });
        },
      ],
    ],
  }),
);
ageBtnEl.addEventListener("click", () => {
  const school = state.school;
  if (school && !school.college) {
    if (school.skipYear !== state.age) {
      school.lastYearSkips = (school.skipYear === state.age - 1 && school.yearSkips) || 0;
    }
    if (school.promise === state.age - 1 && (school.skipYear !== state.age - 1 || !(school.yearSkips > 1))) {
      school.trouble = Math.max(0, (school.trouble || 0) - 1);
      school.absent = Math.max(0, (school.absent || 0) - 2);
    }
  }
});

// =================================================================================================
// 17. BULLIES
// =================================================================================================
const schoolWho = (school, kind) =>
  kind === "tch"
    ? school.faculty[0]
    : kind === "prin"
      ? school.faculty.find((member) => member.role === "Principal")
      : kind === "fac"
        ? any(school.faculty.filter((member) => member.role !== "Teacher" && member.role !== "Principal"))
        : kind === "bully"
          ? [...school.classmates].sort((person, other) => person.rel - other.rel)[rint(0, 2)]
          : any(school.classmates);
for (const scene of window.SCHOOL_EVENTS || []) {
  EVENTS.push({
    min: scene.a[0],
    max: scene.a[1],
    kind: FL_I18N.L("JOBS_SCHOOL"),
    school: true,
    src: "school",
    t: scene.t,
    ok: () => !!state.school,
    make() {
      const school = state.school;
      const person = schoolWho(school, scene.who);
      const titled = !!person.role;
      const shortName = titled ? person.title : person.first;
      const fullName = titled ? person.title : `${person.first} ${person.last}`;
      const subject = person.g === "f" ? "she" : "he";
      const fill = (text) =>
        text
          .replace(/\{name\}/g, shortName)
          .replace(/\{full\}/g, fullName)
          .replace(/\{role\}/g, titled ? person.role.toLowerCase() : "classmate")
          .replace(/\{school\}/g, school.name)
          .replace(/\{him\}/g, subject === "he" ? "him" : "her")
          .replace(/\{his\}/g, subject === "he" ? "his" : "her")
          .replace(/\{He\}/g, subject === "he" ? "He" : FL_I18N.L("LIFE_EVENTS_SHE"))
          .replace(/\{he\}/g, subject);
      this.kind = scene.who === "bully" ? FL_I18N.L("KID_EVENTS_BULLY") : titled ? person.role : FL_I18N.L("SALON_SURGERY_CLASSMATE");
      const runAction = (opts, line) => {
        if ((opts = opts || {}).r) {
          person.rel = clamp(person.rel + opts.r);
        }
        if (opts.g) {
          school.grades = clamp(school.grades + opts.g);
        }
        if (opts.p) {
          school.popularity = clamp(school.popularity + opts.p);
        }
        const result = runFx(opts, fill(line));
        if (opts.t && scene.who === "prin") {
          setTimeout(() => punish(opts.t), 0);
        } else if (opts.t) {
          setTimeout(
            () =>
              schoolTrouble(
                opts.t,
                /office|called me in|called my parents|detention|caught/i.test(result),
                titled
                  ? L("DEATH_AND_DISRESPECTING_A_TEACHER")
                  : scene.who === "cm" || scene.who === "bully"
                    ? L("DEATH_AND_MESSING_WITH_ANOTHER_STUDENT")
                    : "misbehaving",
              ),
            0,
          );
        }
        return result;
      };
      return {
        who: fullName,
        av: "1f466",
        icon: scene.i,
        title: fill(scene.t),
        desc: fill(scene.d) + `<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
        angry: scene.who === "bully",
        person: {
          look: person.look,
          g: person.g,
          age: personAge(person),
        },
        bars: [[FL_I18N.L("WAR_AND_RELATIONSHIP"), person.rel]],
        choices: scene.c.map(([text, fx, target, bonus, fallback, other]) => [
          fill(text),
          () =>
            afford(fx.m < 0 ? fx : fallback, () =>
              bonus == null || chance(bonus) ? runAction(fx, target) : runAction(fallback, other),
            ),
        ]),
      };
    },
  });
}
const BULLY_TAUNTS = [
  L("DEATH_AND_TELLS_YOU_EVERY_DAY_THAT"),
  L("DEATH_AND_KEEPS_TELLING_EVERYONE_THAT_YOU"),
  L("DEATH_AND_TRIPS_YOU_IN_THE_HALLWAY"),
  L("DEATH_AND_KEEPS_STEALING_YOUR_LUNCH_AND"),
  L("DEATH_AND_CALLS_YOU_A_LOSER_EVERY"),
  L("DEATH_AND_KEEPS_FLICKING_YOUR_EARS_DURING"),
  L("DEATH_AND_TELLS_EVERYONE_THAT_YOU_STILL"),
  L("DEATH_AND_SHOVED_YOU_INTO_A_LOCKER"),
];
const DEFEND_HITS = [
  "bashed {his} nostril",
  "gave {him} a black eye",
  "punched {him} in the gut",
  "kicked {him} in the shin",
  "slammed {him} into a locker",
  "threw {him} into a trash can",
  "gave {him} a bloody lip",
  "body slammed {him} on the blacktop",
];
const defenders = () =>
  state.family.filter(
    (member) =>
      (member.kind === "sibling" || member.kind === "cousin") &&
      !member.dead &&
      relAge(member) >= 8 &&
      (typeof famOn != "function" || famOn(member)),
  );
function bullyMake() {
  const school = state.school;
  const bully = schoolWho(school, "bully");
  const subjectCap = bully.g === "f" ? FL_I18N.L("LIFE_EVENTS_SHE") : "He";
  const objPronoun = bully.g === "f" ? "her" : "him";
  const possPronoun = bully.g === "f" ? "her" : "his";
  this.kind = FL_I18N.L("SALON_SURGERY_CLASSMATE");
  const defender = any(defenders());
  const choices = [];
  if (defender) {
    const relation = relLabel(defender);
    const subjectUp = defender.g === "f" ? FL_I18N.L("LIFE_EVENTS_SHE") : "He";
    choices.push([
      L("DEATH_AND_TELL_MY", { RELATION: relation }),
      () => {
        if (chance(0.8 + (defender.rel ?? 50) / 500 - 0.1)) {
          bully.rel = clamp(bully.rel - 15);
          defender.rel = clamp((defender.rel ?? 50) + 4);
          const line = any(DEFEND_HITS)
            .replace(/\{him\}/g, objPronoun)
            .replace(/\{his\}/g, possPronoun);
          fx(
            {
              Happiness: 5,
            },
            "",
          );
          return {
            msg: L("DEATH_AND_I_TOLD_MY_ABOUT_MY", { RELATION: relation, FIRST: defender.first, FIRST_2: bully.first, SUBJECT_UP: subjectUp, OBJ_PRONOUN: objPronoun, LINE: line }),
            title: L("DEATH_AND_S_GOT_MY_BACK", { SUBJECT_UP: subjectUp }),
            text: `${FL_I18N.L("DEATH_AND_YOUR_ATTACKED", { RELATION: relation, FIRST: bully.first })}<br><br>${subjectUp} ${line}.`,
          };
        }
        defender.rel = clamp((defender.rel ?? 50) - 3);
        return {
          msg: L("DEATH_AND_I_TOLD_MY_ABOUT_MY_2", { RELATION: relation, FIRST: defender.first, FIRST_2: bully.first, TO_LOWER_CASE: subjectUp.toLowerCase() }),
          title: L("DEATH_AND_ON_YOUR_OWN"),
          text: L("DEATH_AND_YOUR_TOLD_YOU_TO_HANDLE", { RELATION: relation, FIRST: defender.first, FIRST_2: bully.first }),
        };
      },
    ]);
  }
  choices.push(
    [
      L("DEATH_AND_REPORT_TO_THE_PRINCIPAL", { OBJ_PRONOUN: objPronoun }),
      () => {
        bully.rel = clamp(bully.rel - 10);
        if (chance(0.5)) {
          return fx(
            {
              Happiness: 3,
            },
            L("DEATH_AND_I_REPORTED_MY_BULLY_TO", { FIRST: bully.first, SUBJECT_CAP: subjectCap }),
          );
        } else {
          return fx(
            {
              Happiness: -1,
            },
            L("DEATH_AND_I_REPORTED_MY_BULLY_TO_2", { FIRST: bully.first }),
          );
        }
      },
    ],
    [
      L("DEATH_AND_DO_NOTHING_ABOUT_IT"),
      () =>
        fx(
          {
            Happiness: -4,
          },
          L("DEATH_AND_I_DID_NOTHING_ABOUT_MY", { FIRST: bully.first }),
        ),
    ],
    [
      FL_I18N.L("CRIME_AND_ATTACK", { OBJ_PRONOUN: objPronoun }),
      () => {
        bully.rel = clamp(bully.rel - 15);
        setTimeout(
          () => assaultAfter(bully.first, 0.2, () => schoolTrouble(1, false, L("DEATH_AND_FIGHTING_ANOTHER_STUDENT"))),
          0,
        );
        if (chance(0.5)) {
          return fx(
            {
              Happiness: 6,
            },
            L("DEATH_AND_I_ATTACKED_MY_BULLY_AND", { FIRST: bully.first }),
          );
        } else {
          hurt();
          pendingHit = {
            text: L("DEATH_AND_YOU_ATTACKED_YOUR_BULLY_BUT", { FIRST: bully.first, TO_LOWER_CASE: subjectCap.toLowerCase(), ANY: any([L("DEATH_AND_PUNCHED_YOU_RIGHT_IN_THE"), L("DEATH_AND_SHOVED_YOU_TO_THE_GROUND"), L("DEATH_AND_SLAMMED_YOU_INTO_A_LOCKER"), L("DEATH_AND_KICKED_YOU_IN_THE_SHIN")]) }),
            dmg: rint(35, 75),
          };
          return fx(
            {
              Health: -8,
              Happiness: -4,
            },
            L("DEATH_AND_I_ATTACKED_MY_BULLY_BUT", { FIRST: bully.first, TO_LOWER_CASE: subjectCap.toLowerCase() }),
          );
        }
      },
    ],
  );
  return {
    who: `${bully.first} ${bully.last}`,
    av: "1f466",
    iconSrc: "found/hand-fist.png",
    title: FL_I18N.L("KID_EVENTS_BULLY"),
    angry: true,
    desc: `${FL_I18N.L("DEATH_AND_YOUR_CLASSMATE", { FIRST: bully.first, ANY: any(BULLY_TAUNTS) })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
    person: {
      look: bully.look,
      g: bully.g,
      age: personAge(bully),
    },
    choices: choices,
  };
}

// =================================================================================================
// 18. EXAMS
// =================================================================================================
function examMake() {
  const school = state.school;
  const classmate = schoolWho(school, "cm");
  const subject = classmate.g === "f" ? "she" : "he";
  const objPronoun = classmate.g === "f" ? "her" : "him";
  const teacher = school.faculty.find((member) => member.role === "Teacher") || school.faculty[0];
  const subjectName = any(["math", "science", "history", FL_I18N.L("WEB_AND_ENGLISH"), "chemistry", "biology"]);
  const possCap = classmate.g === "f" ? FL_I18N.L("WAR_AND_HER") : FL_I18N.L("WAR_AND_HIS");
  this.kind = FL_I18N.L("SALON_SURGERY_CLASSMATE");
  const outcome = (kind, verb, odds, extra) => {
    const passed = chance(odds);
    return {
      msg: L("DEATH_AND_I_MY_CLASSMATE_AN_EXAM", { VERB: verb, FIRST: classmate.first, VALUE: kind === "Study buddies" ? L("DEATH_AND_STUDY_FOR") : L("DEATH_AND_CHEAT_ON"), VALUE_2: subject === "she" ? FL_I18N.L("LIFE_EVENTS_SHE") : "He", VALUE_3: passed ? "passed" : L("DEATH_AND_STILL_FAILED") }),
      title: kind,
      text: `${FL_I18N.L("DEATH_AND_YOU_YOUR_CLASSMATE_A_TEST", { VERB: verb, FIRST: classmate.first, L: kind === "Study buddies" ? L("DEATH_AND_STUDY_FOR") : L("DEATH_AND_CHEAT_ON") })}<br><br>${subject === "she" ? FL_I18N.L("LIFE_EVENTS_SHE") : "He"} ${passed ? L("DEATH_AND_PASSED_THE_EXAM") : L("DEATH_AND_STILL_FAILED_THE_EXAM")}`,
      bar: [FL_I18N.L("DEATH_AND_APPRECIATION_2", { POSS_CAP: possCap }), passed ? rint(70, 100) : rint(20, 55)],
    };
  };
  return {
    who: `${classmate.first} ${classmate.last}`,
    av: "1f466",
    icon: "1f441-fe0f",
    title: L("DEATH_AND_EXAM_ETHICS"),
    desc: `${FL_I18N.L("DEATH_AND_YOUR_CLASSMATE_TELLS_YOU_THAT", { FIRST: classmate.first, SUBJECT: subject, SUBJECT_NAME: subjectName, VALUE: teacher ? teacher.title + "'s" : "teacher's", OBJ_PRONOUN: objPronoun })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
    person: {
      look: classmate.look,
      g: classmate.g,
      age: personAge(classmate),
    },
    choices: [
      [
        L("DEATH_AND_REFUSE_TO_HELP", { OBJ_PRONOUN: objPronoun }),
        () => {
          classmate.rel = clamp(classmate.rel - 8);
          return L("DEATH_AND_I_REFUSED_TO_LET_MY", { FIRST: classmate.first });
        },
      ],
      [
        L("DEATH_AND_REPORT_TO_THE_PRINCIPAL", { OBJ_PRONOUN: objPronoun }),
        () => {
          classmate.rel = clamp(classmate.rel - 20);
          return fx(
            {
              Smarts: 1,
            },
            L("DEATH_AND_I_REPORTED_MY_CLASSMATE_TO", { FIRST: classmate.first }),
          );
        },
      ],
      [
        L("DEATH_AND_HELP_STUDY_INSTEAD", { OBJ_PRONOUN: objPronoun }),
        () => {
          classmate.rel = clamp(classmate.rel + 8);
          fx(
            {
              Smarts: 1,
            },
            "",
          );
          return outcome(L("DEATH_AND_STUDY_BUDDIES"), "helped", 0.3 + state.stats.Smarts / 200);
        },
      ],
      [
        L("DEATH_AND_LET_CHEAT_OFF_ME", { OBJ_PRONOUN: objPronoun }),
        () => {
          classmate.rel = clamp(classmate.rel + 6);
          if (chance(0.4)) {
            setTimeout(() => schoolTrouble(1, true, L("DEATH_AND_HELPING_A_CLASSMATE_CHEAT_ON"), true), 0);
            return fx(
              {
                Happiness: -3,
              },
              L("DEATH_AND_I_LET_MY_CLASSMATE_CHEAT", { FIRST: classmate.first }),
            );
          } else {
            return outcome(L("DEATH_AND_YOU_OWE_ME_ONE"), "helped", 0.35 + state.stats.Smarts / 250);
          }
        },
      ],
    ],
  };
}
for (let tries = 0; tries < 2; tries++) {
  EVENTS.push(
    {
      min: 6,
      max: 17,
      kind: FL_I18N.L("SALON_SURGERY_CLASSMATE"),
      school: true,
      ok: () => !!state.school,
      make: bullyMake,
    },
    {
      min: 10,
      max: 17,
      kind: FL_I18N.L("SALON_SURGERY_CLASSMATE"),
      school: true,
      ok: () => !!state.school,
      make: examMake,
    },
  );
}

// =================================================================================================
// 19. FIGHTS AND ANTICS
// =================================================================================================
function assaultAfter(name, odds, after) {
  if (state.prison || state.dead || !chance(odds)) {
    return after && after();
  }
  say(L("DEATH_AND_S_PARENTS_CALLED_THE_COPS", { NAME: name }));
  queuePopup(() =>
    notice(L("RELATIONSHIPS_AND_WHAT_A_SNITCH"), L("DEATH_AND_S_PARENTS_CALLED_THE_COPS_2", { NAME: name }), () => arrest("assault"), true),
  );
}
const KID_HITS = [
  "poked",
  "punched",
  "kicked",
  "slapped",
  "headbutted",
  "elbowed",
  "pinched",
  L("DEATH_AND_KARATE_CHOPPED"),
  "shoved",
  "bonked",
];
const ANTICS = [
  "writing profanity all over your teacher, {t}'s, dry erase board",
  "putting a whoopee cushion on your teacher, {t}'s, chair",
  "hiding a frog in your teacher, {t}'s, desk drawer",
  "shooting spitballs at the back of your teacher, {t}'s, head",
  "putting thumbtacks on your teacher, {t}'s, chair",
  L("DEATH_AND_SETTING_THE_CLASSROOM_CLOCK_FORWARD"),
  "filling your teacher, {t}'s, coffee mug with salt",
  L("DEATH_AND_BALANCING_A_BUCKET_OF_WATER"),
  L("DEATH_AND_HACKING_THE_CLASSROOM_SMARTBOARD_TO"),
  L("DEATH_AND_EATING_GLUE_IN_FRONT_OF"),
  L("DEATH_AND_FLICKING_BOOGERS_AT_THE_KIDS"),
  L("DEATH_AND_THROWING_ALL_OF_THE_DRY"),
  "stealing the answer key from your teacher, {t}'s, desk",
  "hiding a stink bomb under your teacher, {t}'s, desk",
  "making fart noises every time your teacher, {t}, turns around",
  L("DEATH_AND_REPLACING_THE_CLASS_GOLDFISH_WITH"),
  'taping a "kick me" sign to your teacher, {t}\'s, back',
  L("DEATH_AND_DRAWING_RUDE_PICTURES_IN_ALL"),
  L("DEATH_AND_LOCKING_THE_SUBSTITUTE_TEACHER_OUT"),
  L("DEATH_AND_SWITCHING_THE_SALT_AND_SUGAR"),
  "unscrewing the legs on your teacher, {t}'s, chair",
  L("DEATH_AND_BLASTING_MUSIC_FROM_A_PHONE"),
];
const ANTIC_WHEN = [
  L("DEATH_AND_BEFORE_CLASS"),
  L("DEATH_AND_DURING_RECESS"),
  L("DEATH_AND_WHILE_NOBODY_IS_LOOKING"),
  L("DEATH_AND_RIGHT_BEFORE_THE_BELL_RINGS"),
  L("DEATH_AND_DURING_LUNCH"),
];
function anticsMake() {
  const school = state.school;
  const classmate = schoolWho(school, "cm");
  const teacher = school.faculty.find((member) => /Teacher|Professor/.test(member.role)) || school.faculty[0];
  const subjectCap = classmate.g === "f" ? FL_I18N.L("LIFE_EVENTS_SHE") : "He";
  const objPronoun = classmate.g === "f" ? "her" : "him";
  const possPronoun = classmate.g === "f" ? "her" : "his";
  classmate.g;
  const principal = school.faculty.find((member) => member.role === "Principal");
  const principalName = principal ? principal.title : L("DEATH_AND_THE_PRINCIPAL");
  const pSubject = principal && principal.g === "f" ? "she" : "he";
  const anticsLine = any(ANTICS).replace(/\{t\}/g, teacher.title);
  this.kind = FL_I18N.L("SALON_SURGERY_CLASSMATE");
  return {
    who: `${classmate.first} ${classmate.last}`,
    av: "1f466",
    iconSrc: "xc/clown.png",
    title: FL_I18N.L("DEATH_AND_TROUBLEMAKER"),
    angry: true,
    desc: `${FL_I18N.L("DEATH_AND_YOUR_CLASSMATE_IS", { ANY: any(ANTIC_WHEN), FIRST: classmate.first, ANTICS_LINE: anticsLine })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
    person: {
      look: classmate.look,
      g: classmate.g,
      age: personAge(classmate),
    },
    choices: [
      [
        L("DEATH_AND_LAUGH_AT", { OBJ_PRONOUN: objPronoun }),
        () => {
          classmate.rel = clamp(classmate.rel + rint(3, 8));
          school.popularity = clamp(school.popularity + rint(0, 3));
          if (chance(0.2)) {
            setTimeout(() => schoolTrouble(1, true, L("DEATH_AND_LAUGHING_ALONG_WITH", { FIRST: classmate.first })), 0);
            return fx(
              {
                Happiness: 2,
              },
              L("DEATH_AND_I_LAUGHED_AT_MY_CLASSMATE", { FIRST: classmate.first }),
            );
          } else {
            return fx(
              {
                Happiness: 3,
              },
              L("DEATH_AND_I_LAUGHED_AT_MY_CLASSMATE_2", { FIRST: classmate.first }),
            );
          }
        },
      ],
      [L("DEATH_AND_IGNORE_ANTICS", { POSS_PRONOUN: possPronoun }), () => L("DEATH_AND_I_IGNORED_MY_CLASSMATE_S", { FIRST: classmate.first })],
      [
        L("DEATH_AND_REPORT_TO_THE_PRINCIPAL", { OBJ_PRONOUN: objPronoun }),
        () => {
          classmate.rel = clamp(classmate.rel - rint(10, 20));
          school.popularity = clamp(school.popularity - rint(2, 6));
          if (chance(0.5)) {
            const count = rint(1, 5);
            return {
              msg: L("DEATH_AND_I_REPORTED_MY_CLASSMATE_TO_2", { FIRST: classmate.first, SUBJECT_CAP: subjectCap }),
              title: FL_I18N.L("COWORKER_EVENTS_SNITCH"),
              text: `${FL_I18N.L("DEATH_AND_YOU_VISITED_THE_PRINCIPAL_S", { FIRST: classmate.first })}<br><br>${FL_I18N.L("DEATH_AND_THE_PRINCIPAL_SUSPENDED_FOR_DAY", { PRINCIPAL_NAME: principalName, OBJ_PRONOUN: objPronoun, TO_LOWER_CASE: NUM_WORDS[count].toLowerCase(), VALUE: count > 1 ? "s" : "" })}`,
            };
          }
          return {
            msg: L("DEATH_AND_I_REPORTED_MY_CLASSMATE_TO_3", { FIRST: classmate.first }),
            title: FL_I18N.L("COWORKER_EVENTS_SNITCH"),
            text: `${FL_I18N.L("DEATH_AND_YOU_VISITED_THE_PRINCIPAL_S", { FIRST: classmate.first })}<br><br>${FL_I18N.L("DEATH_AND_THE_PRINCIPAL_SAID_WOULD_LOOK", { PRINCIPAL_NAME: principalName, P_SUBJECT: pSubject })}`,
          };
        },
      ],
      [
        FL_I18N.L("CRIME_AND_ATTACK", { OBJ_PRONOUN: objPronoun }),
        () => {
          classmate.rel = clamp(classmate.rel - rint(20, 35));
          const damage = rint(15, 95);
          const hit = any(KID_HITS);
          const target = any(ATTACK_TARGETS);
          say(L("DEATH_AND_I_ATTACKED_MY_CLASSMATE", { FIRST: classmate.first }));
          setTimeout(
            () =>
              notice(
                any([L("LIFE_AND_TRY_ME_AGAIN"), L("CRIME_AND_TAKE_THAT"), L("LIFE_AND_NOT_TODAY")]),
                L("DEATH_AND_YOU_YOUR_CLASSMATE_S", { HIT: hit, FIRST: classmate.first, TARGET: target }),
                () =>
                  assaultAfter(classmate.first, 0.3, () =>
                    schoolTrouble(1, true, L("DEATH_AND_ATTACKING_ANOTHER_STUDENT")),
                  ),
                true,
                `<div class="ev-bars nb"><b>${FL_I18N.L("ERA_ACTIVITIES_DAMAGE")}</b><i><u style="width:${damage}%;background:#b3261e"></u></i></div>`,
              ),
            0,
          );
          return L("DEATH_AND_I_MY_CLASSMATE_S", { HIT: hit, FIRST: classmate.first, TARGET: target });
        },
      ],
    ],
  };
}

// =================================================================================================
// 20. CLUBS
// =================================================================================================
const CLUBS = [
  ["art", L("HEALTH_AND_ART_CLUB"), "art", "club"],
  ["astronomy", L("DEATH_AND_ASTRONOMY_CLUB"), "telescope", "club"],
  ["badminton", L("DEATH_AND_BADMINTON_TEAM"), "badminton", "team"],
  ["baseball", L("DEATH_AND_BASEBALL_TEAM"), "baseball", "team"],
  ["basketball", L("DEATH_AND_BASKETBALL_TEAM"), "basketball", "team"],
  ["cheer", L("DEATH_AND_CHEERLEADING_TEAM"), "megaphone", "team"],
  ["cs", L("DEATH_AND_COMPUTER_SCIENCE_CLUB"), "computer", "club"],
  ["xc", L("DEATH_AND_CROSS_COUNTRY_TEAM"), "crosscountry", "team"],
  ["cycling", L("DEATH_AND_CYCLING_CLUB"), "cycling", "club"],
  ["dance", L("DEATH_AND_DANCE_CLUB"), "dance", "tryclub"],
  ["drama", L("HEALTH_AND_DRAMA_CLUB"), "drama", "tryclub"],
  ["football", L("DEATH_AND_FOOTBALL_TEAM"), "football", "team"],
  ["language", L("DEATH_AND_FOREIGN_LANGUAGE_CLUB"), "language", "club"],
  ["habitat", L("DEATH_AND_HABITAT_FOR_HUMANITY"), "habitat", "group"],
  ["homeec", L("DEATH_AND_HOME_ECONOMICS_CLUB"), "homeec", "club"],
  ["hockey", L("DEATH_AND_ICE_HOCKEY_TEAM"), "hockey", "team"],
  ["outdoors", L("DEATH_AND_OUTDOORS_CLUB"), "outdoors", "club"],
  ["rowing", L("DEATH_AND_ROWING_TEAM"), "rowing", "team"],
  ["skate", L("DEATH_AND_SKATEBOARDING_CLUB"), "skateboard", "club"],
  ["soccer", L("DEATH_AND_SOCCER_TEAM"), "soccer", "team"],
  ["swim", L("HEALTH_AND_SWIM_TEAM"), "swim", "team"],
  ["tennis", L("DEATH_AND_TENNIS_TEAM"), "tennis", "team"],
  ["track", L("DEATH_AND_TRACK_TEAM"), "track", "team"],
  ["tutoring", L("DEATH_AND_TUTORING_CLUB"), "tutoring", "club"],
  ["volleyball", L("DEATH_AND_VOLLEYBALL_TEAM"), "volleyball", "team"],
  ["weights", L("DEATH_AND_WEIGHTLIFTING_CLUB"), "weights", "club"],
];
const clubBy = (id) => CLUBS.find((club) => club[0] === id);
const athleticism = () => (state.talent === "sports" ? 100 : (state.athl ??= rint(15, 90)));
const teamOdds = (skill, health) =>
  skill >= 100 ? 1 : Math.min(0.98, 0.05 + skill * 0.0085 + health * 0.001);
const clubSub = (club) =>
  club[3] === "team"
    ? L("DEATH_AND_TRY_OUT_FOR_THE_TEAM", { TO_LOWER_CASE: club[1].replace(/ Team$/, "").toLowerCase() })
    : club[3] === "tryclub"
      ? L("DEATH_AND_TRY_OUT_FOR_THE", { CLUB: club[1] })
      : club[3] === "group"
        ? FL_I18N.L("DEATH_AND_JOIN", { CLUB: club[1] })
        : L("DEATH_AND_JOIN_THE", { CLUB: club[1] });
const schoolClubs = (school) => {
  school.clubs ||= CLUBS.filter((club) => club[0] === "habitat" || chance(0.8)).map((club) => club[0]);
  if (!school.clubs.includes("basketball")) {
    school.clubs.push("basketball");
  }
  return school.clubs;
};
const isHS = () => state.school && !state.school.college && state.school.level === "High School";
function joinClub(id, extra) {
  const school = state.school;
  const entry = clubBy(id);
  school.club = {
    id: id,
    years: 0,
    hours: entry[3] === "team" ? rint(6, 12) : rint(2, 5),
  };
  say(
    FL_I18N.L("DEATH_AND_I_JOINED", { VALUE: entry[3] === "team" ? "the " : entry[3] === "group" ? "" : "the ", ENTRY: entry[1], VALUE_2: extra ? " " + extra : "" }),
  );
  screen.classList.remove("open");
  notice(
    L("DEATH_AND_EVERYONE_NEEDS_A_HOBBY"),
    L("DEATH_AND_YOU_HAVE_JOINED_AT_YOUR", { VALUE: entry[3] === "group" ? "" : "the ", ENTRY: entry[1], VALUE_2: school.college ? (school.prog === "uni" ? "university" : "school") : L("DEATH_AND_HIGH_SCHOOL") }),
    null,
    true,
  );
}
function openClubs() {
  const school = state.school;
  if (!isHS() && (!school || !school.college) && (!school || school.level !== "Middle School")) {
    return openSchool();
  }
  sTitle.textContent = FL_I18N.L("TIMBER_METALS_ACTIVITIES");
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openSchool;
  const clubs = schoolClubs(school)
    .map(clubBy)
    .sort((left, right) => left[1].localeCompare(right[1]));
  sList.innerHTML = clubs
    .map(
      (club) =>
        `<div class="row" data-club="${club[0]}"><img src="xc/${club[2]}.png"><div class="t"><b>${club[1]}</b><span>${clubSub(club)}</span></div>${DOTS}</div>`,
    )
    .join("");
  sList.scrollTop = 0;
  sList
    .querySelectorAll("[data-club]")
    .forEach((button) => (button.onclick = () => clubCard(button.dataset.club)));
}
function clubCard(id) {
  const school = state.school;
  const club = clubBy(id);
  const isTryout = club[3] === "team" || club[3] === "tryclub";
  if (school.club) {
    return notice(
      FL_I18N.L("GAME_HTML_ACTIVITIES"),
      L("DEATH_AND_YOU_RE_ALREADY_IN_QUIT", { CLUB_BY: clubBy(school.club.id)[1] }),
      null,
      true,
    );
  }
  if (school.clubBan === state.age) {
    return notice(
      FL_I18N.L("GAME_HTML_ACTIVITIES"),
      L("DEATH_AND_YOU_WERE_KICKED_OUT_OF"),
      null,
      true,
    );
  }
  const isTeam = club[3] === "team";
  const athletic = athleticism();
  const health = state.stats.Health;
  jCard({
    tag: FL_I18N.L("SPEND_EVENTS_EDUCATION"),
    iconSrc: `xc/${club[2]}.png`,
    title: club[1],
    close: true,
    lead: FL_I18N.L("DEATH_AND_TODAY", { CLUB_SUB: clubSub(club) }),
    bars: isTeam
      ? [
          [L("LIFE_AND_YOUR_ATHLETICISM"), athletic],
          [L("MY_JOB_YOUR_HEALTH"), health],
        ]
      : [],
    choices: [
      [
        isTeam ? L("DEATH_AND_TRY_OUT_FOR_THE_TEAM_2") : isTryout ? L("MILEV_SEALS_TRY_OUT") : FL_I18N.L("KID_EVENTS_JOIN"),
        () => {
          if (
            !isTryout ||
            chance(
              isTeam
                ? teamOdds(athletic, health)
                : Math.min(0.92, 0.2 + (state.stats.Looks + state.stats.Happiness) / 2 / 130),
            )
          ) {
            return joinClub(id);
          }
          say(L("DEATH_AND_I_TRIED_OUT_FOR_THE", { CLUB: club[1] }));
          screen.classList.remove("open");
          notice(
            FL_I18N.L("TIMBER_METALS_CUT"),
            L("DEATH_AND_YOU_DIDN_T_MAKE_THE", { TO_LOWER_CASE: club[1].replace(/ (Team|Club)$/, "").toLowerCase(), VALUE: club[3] === "team" ? "team" : "club" }),
            null,
            true,
          );
        },
      ],
    ],
  });
}
function myClubCard() {
  const school = state.school;
  const membership = school.club;
  const club = clubBy(membership.id);
  ev.classList.remove("death18");
  ev.innerHTML = `<div class="jcw"><div class="jm-x" id="clX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>
      <div class="ev-tag" style="margin-top:12px"><canvas class="ev-av" width="250" height="250"></canvas><span class="who">${document.getElementById("pname").textContent}</span><span class="kind">${FL_I18N.L("JOBS_AND_YOU")}</span></div>
      <h4><img src="xc/${club[2]}.png"><span>${club[1]}</span></h4>
      <table class="jc jc-left"><tbody><tr><td><b>${FL_I18N.L("DEATH_AND_ACTIVITY")}</b> ${club[1]}</td></tr><tr><td><b>${FL_I18N.L("JOBS_AND_STATUS")}</b> ${membership.years >= 2 && club[3] === "team" ? FL_I18N.L("DEATH_AND_STARTER") : FL_I18N.L("DEATH_AND_MEMBER")}</td></tr>
        <tr><td><b>${FL_I18N.L("DEATH_AND_YEARS_IN_ACTIVITY")}</b> ${membership.years}</td></tr><tr><td><b>${FL_I18N.L("DEATH_AND_WEEKLY_HOURS")}</b> ${membership.hours}</td></tr></tbody></table>
      <button class="jm-apply ev-btn" id="clQuit">${FL_I18N.L("DEATH_AND_QUIT_THE_GROUP")}</button></div>`;
  ev.querySelector("canvas.ev-av")
    .getContext("2d")
    .drawImage(document.querySelector(".phone > .profile canvas.avatar"), 0, 0);
  ev.style.overflow = "visible";
  const close = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  document.getElementById("clX").onclick = () => {
    play("dismiss");
    close();
  };
  document.getElementById("clQuit").onclick = () => {
    close();
    iosConfirm(
      FL_I18N.L("JOBS_AND_CONFIRM"),
      L("DEATH_AND_ARE_YOU_SURE_YOU_WANT_2", { VALUE: club[3] === "group" ? "" : "the ", CLUB: club[1] }),
      () => {
        const article = club[3] === "group" ? "" : "the ";
        school.club = null;
        say(FL_I18N.L("DEATH_AND_I_QUIT", { ARTICLE: article, CLUB: club[1] }));
        screen.classList.remove("open");
        notice(FL_I18N.L("DEATH_AND_QUITTER"), L("DEATH_AND_YOU_QUIT", { ARTICLE: article, CLUB: club[1] }), null, true);
      },
    );
  };
  evWrap.classList.add("open");
}

// =================================================================================================
// 21. ENCOURAGEMENT AND FIELD TRIPS
// =================================================================================================
function encourageMake() {
  const school = state.school;
  const club = clubBy(any(schoolClubs(school)));
  const freshman = state.age === 14;
  return {
    plain: true,
    iconSrc: `xc/${club[2]}.png`,
    title: club[1],
    desc: `${FL_I18N.L("DEATH_AND_SOME_FRIENDS_THAT_YOU_WITH", { L: freshman ? L("DEATH_AND_ARE_STARTING_HIGH_SCHOOL") : L("DEATH_AND_GO_TO_SCHOOL"), L_2: club[3] === "team" ? L("DEATH_AND_TRY_OUT_FOR") : "join", VALUE: club[3] === "group" ? "" : "the ", CLUB: club[1] })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
    choices: [
      [
        (club[3] === "team" ? L("MILEV_SEALS_TRY_OUT") : L("DEATH_AND_JOIN_THE_GROUP")) + FL_I18N.L("DEATH_AND_WITH_THEM"),
        () => {
          if (club[3] !== "team" || chance(teamOdds(athleticism(), state.stats.Health))) {
            school.club = {
              id: club[0],
              years: 0,
              hours: club[3] === "team" ? rint(6, 12) : rint(2, 5),
            };
            return {
              msg: L("DEATH_AND_I_JOINED_WITH_MY_FRIENDS", { VALUE: club[3] === "group" ? "" : "the ", CLUB: club[1] }),
              title: L("DEATH_AND_EVERYONE_NEEDS_A_HOBBY"),
              text: L("DEATH_AND_YOU_HAVE_JOINED_AT_YOUR_2", { VALUE: club[3] === "group" ? "" : "the ", CLUB: club[1] }),
            };
          }
          return {
            msg: L("DEATH_AND_I_TRIED_OUT_FOR_THE_2", { CLUB: club[1] }),
            title: FL_I18N.L("TIMBER_METALS_CUT"),
            text: L("DEATH_AND_YOU_TRIED_OUT_FOR_THE", { CLUB: club[1] }),
          };
        },
      ],
      [
        L("LIFE_AND_I_M_NOT_INTERESTED_IN"),
        () =>
          L("DEATH_AND_I_TOLD_MY_FRIENDS_I", { VALUE: club[3] === "group" ? "" : "the ", CLUB: club[1] }),
      ],
    ],
  };
}
ageBtnEl.addEventListener("click", () => {
  const school = state.school;
  if (!school || !school.club || state.dead) {
    return;
  }
  if (!school.college && !/High School|Middle School/.test(school.level)) {
    school.club = null;
    return;
  }
  const club = clubBy(school.club.id);
  if (school.grades < 30 && chance(0.6)) {
    school.club = null;
    school.clubBan = state.age;
    say(L("DEATH_AND_I_WAS_KICKED_OUT_OF", { VALUE: club[3] === "group" ? "" : "the ", CLUB: club[1] }));
    return setTimeout(
      () =>
        queuePopup(() =>
          notice(
            L("DEATH_AND_KICKED_OUT"),
            L("DEATH_AND_YOU_WERE_KICKED_OUT_OF_2", { VALUE: club[3] === "group" ? "" : "the ", CLUB: club[1] }),
          ),
        ),
      400,
    );
  }
  school.club.years++;
  school.popularity = clamp(school.popularity + rint(1, 4));
  if (club[3] === "team") {
    state.stats.Health = clamp(state.stats.Health + rint(1, 4));
  } else {
    state.stats.Smarts = clamp(state.stats.Smarts + rint(1, 3));
  }
});
const FIELD_TRIPS = [
  [
    L("DEATH_AND_A_LOCAL_ART_COLLECTIVE_THAT"),
    L("DEATH_AND_SOME_PEOPLE_THINK_URINALS_CAN"),
  ],
  [L("DEATH_AND_THE_NATURAL_HISTORY_MUSEUM"), L("DEATH_AND_A_TYRANNOSAURUS_REX_HAD_ARMS")],
  [L("DEATH_AND_A_DAIRY_FARM"), L("DEATH_AND_A_COW_CAN_PRODUCE_OVER")],
  [L("DEATH_AND_THE_CITY_AQUARIUM"), L("DEATH_AND_AN_OCTOPUS_HAS_THREE_HEARTS")],
  [L("DEATH_AND_A_CHOCOLATE_FACTORY"), L("DEATH_AND_IT_TAKES_ABOUT_400_COCOA")],
  [L("DEATH_AND_THE_PLANETARIUM"), L("DEATH_AND_A_DAY_ON_VENUS_IS")],
  [L("DEATH_AND_THE_STATE_CAPITOL_BUILDING"), L("DEATH_AND_LAWS_TAKE_A_REALLY_REALLY")],
  [L("DEATH_AND_A_RECYCLING_PLANT"), L("DEATH_AND_ALUMINUM_CANS_CAN_BE_RECYCLED")],
  [L("DEATH_AND_THE_SCIENCE_CENTER"), L("DEATH_AND_LIGHTNING_IS_FIVE_TIMES_HOTTER")],
  [L("DEATH_AND_A_HISTORIC_BATTLEFIELD"), L("DEATH_AND_MORE_SOLDIERS_DIED_FROM_DISEASE")],
  [L("DEATH_AND_THE_LOCAL_ZOO"), L("DEATH_AND_FLAMINGOS_ARE_PINK_BECAUSE_OF")],
  [L("DEATH_AND_A_WATER_TREATMENT_PLANT"), L("DEATH_AND_YOU_HAVE_PROBABLY_DRUNK_WATER")],
];
function fieldTripMake() {
  const school = state.school;
  const teacher = school.faculty.find((member) => member.role === "Teacher") || school.faculty[0];
  const [goofTrip, goodTrip] = any(FIELD_TRIPS);
  teacher.g;
  this.kind = FL_I18N.L("JOBS_SCHOOL");
  return {
    who: teacher.title,
    av: "1f469",
    iconSrc: "xc/bus.png",
    title: L("KID_EVENTS_FIELD_TRIP"),
    person: {
      look: teacher.look,
      g: teacher.g,
      age: personAge(teacher),
    },
    desc: `${FL_I18N.L("DEATH_AND_YOUR_TEACHER_IS_TAKING_THE", { TITLE: teacher.title, GOOF_TRIP: goofTrip })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
    choices: [
      [
        L("DEATH_AND_GOOF_OFF"),
        () => {
          school.grades = clamp(school.grades - rint(1, 4));
          teacher.rel = clamp(teacher.rel - rint(2, 6));
          if (chance(0.25)) {
            setTimeout(() => schoolTrouble(1, true, L("DEATH_AND_GOOFING_OFF_ON_A_FIELD")), 0);
            return fx(
              {
                Happiness: 3,
              },
              L("DEATH_AND_I_GOOFED_OFF_DURING_MY", { GOOF_TRIP: goofTrip }),
            );
          } else {
            return {
              msg: L("DEATH_AND_I_GOOFED_OFF_DURING_MY_2", { GOOF_TRIP: goofTrip }),
              title: L("DEATH_AND_CLASS_CLOWN"),
              text: L("DEATH_AND_YOU_GOOFED_OFF_DURING_YOUR", { GOOF_TRIP: goofTrip }),
            };
          }
        },
      ],
      [
        L("KID_EVENTS_STAY_HOME"),
        () => {
          school.grades = clamp(school.grades - rint(0, 2));
          fx(
            {
              Happiness: 2,
            },
            "",
          );
          return {
            msg: L("DEATH_AND_I_STAYED_HOME_INSTEAD_OF", { GOOF_TRIP: goofTrip }),
            title: L("DEATH_AND_DAY_OFF"),
            text: L("DEATH_AND_YOU_STAYED_HOME_INSTEAD_OF", { GOOF_TRIP: goofTrip }),
          };
        },
      ],
      [
        L("KID_SOCIAL_PAY_ATTENTION"),
        () => {
          school.grades = clamp(school.grades + rint(3, 8));
          teacher.rel = clamp(teacher.rel + rint(2, 5));
          state.stats.Smarts = clamp(state.stats.Smarts + rint(1, 2));
          renderStats();
          return {
            msg: L("DEATH_AND_I_PAID_ATTENTION_DURING_MY", { GOOF_TRIP: goofTrip, GOOD_TRIP: goodTrip }),
            title: L("DEATH_AND_LEARNED_SOMETHING_NEW"),
            text: `${FL_I18N.L("DEATH_AND_YOU_PAID_ATTENTION_DURING_YOUR", { GOOF_TRIP: goofTrip })}<br><br>${FL_I18N.L("DEATH_AND_YOU_LEARNED_THAT", { GOOD_TRIP: goodTrip })}`,
            bar: [FL_I18N.L("JOBS_AND_GRADES"), school.grades],
          };
        },
      ],
      [
        FL_I18N.L("DEATH_AND_SOCIALIZE"),
        () => {
          school.popularity = clamp(school.popularity + rint(3, 8));
          fx(
            {
              Happiness: 3,
            },
            "",
          );
          return {
            msg: L("DEATH_AND_I_SOCIALIZED_WITH_MY_CLASSMATES", { GOOF_TRIP: goofTrip }),
            title: L("DEATH_AND_SOCIAL_BUTTERFLY"),
            text: L("DEATH_AND_YOU_SPENT_YOUR_CLASS_FIELD", { GOOF_TRIP: goofTrip }),
            bar: [FL_I18N.L("WAR_AND_POPULARITY"), school.popularity],
          };
        },
      ],
    ],
  };
}

// =================================================================================================
// 22. EDUCATION POPUP
// =================================================================================================
function educationPopup(school, level) {
  const done = () => {
    if (!state.dead && state.school === school) {
      if (overlayOpen()) {
        setTimeout(done, 500);
      } else {
        jCard({
          tag: FL_I18N.L("SPEND_EVENTS_EDUCATION"),
          iconSrc: `school/${level.logo || level.ico}.png`,
          title: level.name,
          lead: L("DEATH_AND_YOU_ARE_STARTING", { TO_LOWER_CASE: level.name.toLowerCase() }),
          rows: [
            [FL_I18N.L("JOBS_SCHOOL"), school.name],
            [FL_I18N.L("MINING_AND_TYPE"), school.type],
            [FL_I18N.L("DEATH_AND_LEVEL"), level.name],
            [FL_I18N.L("WAR_AND_YEARS"), level.max - level.min + 1],
          ],
          ok: () => {},
        });
      }
    }
  };
  setTimeout(done, 380);
}
EVENTS.push(
  {
    min: 6,
    max: 17,
    kind: FL_I18N.L("SALON_SURGERY_CLASSMATE"),
    school: true,
    make: anticsMake,
  },
  {
    min: 6,
    max: 17,
    kind: FL_I18N.L("SALON_SURGERY_CLASSMATE"),
    school: true,
    make: anticsMake,
  },
  {
    min: 6,
    max: 17,
    kind: FL_I18N.L("JOBS_SCHOOL"),
    school: true,
    make: fieldTripMake,
  },
  {
    min: 14,
    max: 17,
    kind: FL_I18N.L("SPEND_EVENTS_EDUCATION"),
    school: true,
    ok: () => isHS() && !state.school.club,
    make: encourageMake,
  },
);
ageBtnEl.addEventListener("click", () => {
  if (state.dead || state.prison) {
    return;
  }
  const level = levelFor(state.age);
  const school = state.school;
  if (school && school.college) {
    collegeYear(school);
    return updateDockTab();
  }
  if (school && level && school.level === level.name) {
    const academic = academics();
    if (school.studied) {
      academic.studyYears++;
    }
    if (school.club) {
      academic.clubYears++;
    }
    const workHours = state.job ? ((state.job.hours ?? 20) > 20 ? rint(4, 8) : rint(1, 4)) : 0;
    const clubHours = school.club ? rint(0, 2) : 0;
    const total = workHours + clubHours + (workHours && clubHours ? rint(1, 3) : 0);
    if (total >= 5 && !school.stressNote) {
      school.stressNote = true;
      say(
        L("DEATH_AND_JUGGLING_WITH_SCHOOL_STRESSED_ME", { VALUE: state.job ? L("MY_JOB_MY_JOB") : "", VALUE_2: state.job && school.club ? " and " : "", VALUE_3: school.club ? "extracurriculars" : "" }),
      );
    }
    school.studied = 0;
    school.grades = clamp(
      Math.round(school.grades + (state.stats.Smarts - school.grades) * 0.2 + rint(-6, 6) - total),
    );
    school.popularity = clamp(Math.round(school.popularity + (state.stats.Looks - 50) / 12 + rint(-6, 6)));
    school.classmates.forEach((person) => (person.rel = clamp(person.rel + rint(-4, 4))));
  } else if (!level || state.droppedOut || (state.poor && state.poor.noSchool)) {
    if (!level && state.expelled) {
      state.expelled = null;
    } else if (
      school &&
      !level &&
      school.level === "High School" &&
      (school.absent || 0) >= 8 &&
      school.grades < 45 &&
      !school.heldBack
    ) {
      school.heldBack = true;
      school.absent = 0;
      say(L("DEATH_AND_I_DIDN_T_GRADUATE_FROM", { NAME: school.name }));
      queuePopup(() =>
        eduCard({
          icon: "1f393",
          title: L("DEATH_AND_HELD_BACK"),
          lead: L("DEATH_AND_YOU_MISSED_TOO_MUCH_SCHOOL", { NAME: school.name }),
          rows: [
            [FL_I18N.L("WAR_AND_REASON"), L("DEATH_AND_TOO_MANY_ABSENCES")],
            [FL_I18N.L("DEATH_AND_GRADUATION"), L("ACCOUNT_MARKET_NEXT_YEAR")],
          ],
        }),
      );
    } else if (school && !level) {
      say(L("DEATH_AND_I_GRADUATED_FROM_AT", { TO_LOWER_CASE: school.level.toLowerCase(), NAME: school.name }));
      state.graduated = true;
      state.school = null;
      recordSchool(school);
      if (school.level === "High School") {
        state.hsGrades = school.grades;
        meritScholarship(school);
      }
      if (school.level === "High School") {
        setTimeout(() => whenClear(graduationCard), 380);
      }
    }
  } else {
    const expelled = state.expelled;
    state.expelled = null;
    if (school) {
      say(L("DEATH_AND_I_GRADUATED_FROM", { TO_LOWER_CASE: school.level.toLowerCase() }));
      recordSchool(school);
    }
    state.school = newSchool(school ? school.type : expelled ? expelled.type : null);
    if (school) {
      state.school.grades = school.grades;
    } else if (expelled) {
      state.school.grades = expelled.grades;
    }
    say(
      expelled
        ? L("DEATH_AND_AFTER_BEING_EXPELLED_FROM_I", { FROM: expelled.from, NAME: state.school.name })
        : L("DEATH_AND_I_STARTED_AT", { TO_LOWER_CASE: level.name.toLowerCase(), NAME: state.school.name, VALUE: state.school.type === "Public" ? "" : `, ${state.school.type === "Private" ? "a private" : state.school.type === "All-Girls" ? L("DEATH_AND_AN_ALL_GIRLS") : L("DEATH_AND_AN_ALL_BOYS")} school` }),
    );
    educationPopup(state.school, level);
  }
  const uni = state.uni;
  if (uni && state.age - uni.start >= 4) {
    state.uni = null;
    state.degree = uni.major;
    state.stats.Smarts = clamp(state.stats.Smarts + rint(3, 8));
    say(L("DEATH_AND_I_GRADUATED_FROM_WITH_A", { NAME: uni.name, MAJOR: uni.major }));
    setTimeout(
      () =>
        whenClear(() =>
          jCard({
            tag: FL_I18N.L("SPEND_EVENTS_EDUCATION"),
            iconSrc: "school/grad-cap.png",
            title: FL_I18N.L("DEATH_AND_GRADUATION"),
            lead: L("DEATH_AND_YOU_GRADUATED_FROM_WITH_A", { NAME: uni.name, MAJOR: uni.major }),
            rows: [
              [FL_I18N.L("JOBS_UNIVERSITY"), uni.name],
              [FL_I18N.L("JOBS_MAJOR"), uni.major],
            ],
            ok: () => {},
          }),
        ),
      380,
    );
  }
  updateDockTab();
});
