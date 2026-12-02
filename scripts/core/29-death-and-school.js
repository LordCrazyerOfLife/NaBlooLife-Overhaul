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
    `<p>${cause === "surrender" ? "I surrendered." : `I died from ${cause}.`}</p>`,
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
    occTab.querySelector("span").textContent = "Death";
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
        ? "Retired"
        : state.age >= 18
          ? "Unemployed"
          : "Student";
    const ageLabel =
      state.age < 6
        ? "None"
        : state.age < 18
          ? "Primary School"
          : stats.Smarts >= 70
            ? "University"
            : "Secondary School";
    const [moneyWord, moneyFace] =
      state.money >= 1000000
        ? ["Wealthy", "face-dollar"]
        : state.age >= 95
          ? ["Ancient", "face-halo"]
          : stats.Smarts >= 80
            ? ["Brilliant", "face-nerd"]
            : stats.Looks >= 85
              ? ["Gorgeous", "face-cool"]
              : stats.Happiness < 25
                ? ["Miserable", "face-crying"]
                : stats.Health < 20
                  ? ["Sickly", "face-sick"]
                  : state.age < 30
                    ? ["Tragic", "face-sobbing"]
                    : stats.Happiness >= 75
                      ? ["Cheerful", "face-xd"]
                      : ["Ordinary", "face-nothing"];
    const pronouns =
      PG() === "f"
        ? {
            he: "she",
            his: "her",
            He: "She",
            His: "Her",
          }
        : {
            he: "he",
            his: "his",
            He: "He",
            His: "His",
          };
    const causeText =
      cause === "old age"
        ? `died peacefully in ${pronouns.his} sleep`
        : cause === "surrender"
          ? "surrendered"
          : `died from ${cause}`;
    const parent = any(
      state.parents || [
        {
          role: "Mother",
        },
      ],
    );
    const praise =
      stats.Smarts >= 70
        ? `A sharp mind, ${firstName} was always the smartest person in the room.`
        : stats.Looks >= 80
          ? `${firstName} turned heads everywhere ${pronouns.he} went and knew it.`
          : stats.Happiness < 30
            ? `${firstName} never quite found happiness. Friends say ${pronouns.he} carried a quiet sadness all ${pronouns.his} life.`
            : state.money >= 100000
              ? `${firstName} worked hard and left behind a comfortable fortune.`
              : `${firstName} lived a simple life and will be remembered fondly by those who knew him.`;
    const famous = !!state.art && !!state.art.fameOn && !!(state.art.fame >= 25);
    const royal = state.royal && !state.royal.abdicated ? state.royal : null;
    deathWrap.innerHTML = `\n        <div class="grave">${famous ? '<img class="sash" src="ui/sash-famous.png" alt="Famous">' : ""}\n          <div class="txt">\n            <h2>${(royal ? `${royWord(royal.rank, PG())} ${firstName}` : playerName).toUpperCase()}</h2>\n            <h3>AGED ${state.age} ${state.age === 1 ? "YEAR" : "YEARS"}</h3>\n            <ul>\n              <li><b>Net Worth:</b> ${cur()}${state.money.toLocaleString("en-US")}</li>\n              <li><b>Residence:</b> ${place === country ? place : `${place}, ${country}`}</li>\n              <li><b>Occupation:</b> ${royal ? royal.title : work}</li>\n              <li><b>Education:</b> ${ageLabel}</li>\n              <li><b>Lived:</b> ${state.birthYear} – ${year}</li>\n            </ul>\n            <p>${playerName} ${causeText} at the age of ${state.age}. ${royal ? (PG() === "f" ? "Her" : "His") + " royal services were attended by tens of thousands of devoted followers." : state.age < 60 ? `${pronouns.His} ${parent.role.toLowerCase()} was devastated.` : `${pronouns.He} is survived by ${pronouns.his} memories.`}</p>\n            <p>${praise}</p>\n          </div>\n          <div class="grass"></div>\n        </div>\n        <button class="continue" id="newLife">Continue</button>`;
    const children = (state.family || []).filter((kid) => kid.kind === "child" && !kid.dead);
    document.getElementById("newLife").onclick = () => {
      if (children.length) {
        play("choice");
        deathWrap.innerHTML = `<div class="heir-pick"><h2><img src="emoji/2620-fe0f.png" alt="">${playerName}</h2><p>Continue as one of your children, or start an all-new life!</p>\n          ${children.map((child, index) => `<button class="heir-btn ${child.g === "f" ? "g" : "b"}" data-k="${index}"><i class="face"></i>Continue as ${child.first} <small>(${Math.max(0, relAge(child))})</small></button>`).join("")}\n          <button class="heir-btn n" data-new>Start a new life!</button></div>`;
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
    name: "Elementary School",
    ico: "elementary-school",
  },
  {
    min: 11,
    max: 13,
    name: "Middle School",
    ico: "middle-school",
    logo: "ms-us",
  },
  {
    min: 14,
    max: 17,
    name: "High School",
    ico: "high-school",
    logo: "hs-us",
  },
];
const levelFor = (age) => SCHOOL_LEVELS.find((level) => age >= level.min && age <= level.max);
const barCol = (value) => (value >= 31 ? "#2fa03b" : value >= 13 ? "#f5841f" : "#b3261e");
const sBar = (label, value) =>
  `<div class="rel">${label} <i><u style="width:${Math.max(value, 2)}%;background:${barCol(value)}"></u></i></div>`;
const SCHOOL_WORDS = [
  "Lincoln",
  "Washington",
  "Jefferson",
  "Roosevelt",
  "Riverside",
  "Oak Grove",
  "Maple Ridge",
  "Cedar Hill",
  "Lakeview",
  "Hillcrest",
  "Westwood",
  "Pinecrest",
  "Fairview",
  "Sunnydale",
  "Brookside",
  "Kennedy",
  "Franklin",
  "Madison",
  "Highland",
  "Valley View",
  "Eastwood",
  "Willow Creek",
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
      : type || (chance(0.2) ? (chance(0.5) ? kind : "Private") : "Public");
  const schoolWord = chance(0.5) ? any(SCHOOL_WORDS) : any(LAST);
  const honorific = (gender, last) => `${gender === "m" ? "Mr." : chance(0.5) ? "Mrs." : "Ms."} ${last}`;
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
      makeStaff("Teacher"),
      makeStaff("PE Teacher"),
      makeStaff(level.name === "High School" ? "Science Teacher" : "Music Teacher"),
      makeStaff("Principal"),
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
const schoolTitle = (school) => `${school.type === "Public" ? "Public" : school.type} ${school.level}`;
function school2018Card() {
  const school = state.school;
  const level = levelFor(state.age) || SCHOOL_LEVELS[0];
  const yearsIn = Math.max(0, state.age - level.min);
  const leftYears = Math.max(1, level.max - state.age + 1);
  ev.innerHTML = `<div class="jm-x" id="sc18X"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div><div style="height:26px"></div><div class="jm-tag" style="margin-top:12px">School</div>\n      <h4><img src="emoji/1f34e.png" alt=""><span>${school.level}</span></h4>\n      <table class="fin18"><tbody><tr><td><b>Years Completed:</b> ${yearsIn}</td></tr><tr><td><b>Years Left:</b> ${leftYears}</td></tr></tbody></table>\n      <button class="jm-apply ev-btn" data-sc="study">Study harder</button><button class="jm-apply ev-btn" data-sc="drop">Drop out of ${school.level.toLowerCase()}</button>\n      <button class="jm-apply ev-btn" data-sc="class">View class</button>`;
  const close = () => evWrap.classList.remove("open");
  document.getElementById("sc18X").onclick = () => {
    play("dismiss");
    close();
  };
  ev.querySelectorAll("[data-sc]").forEach(
    (button) =>
      (button.onclick = () => {
        const action = button.dataset.sc;
        close();
        if (action === "class") {
          screen.classList.add("open");
          return openSchool();
        }
        if (action === "drop") {
          if (state.age < 16) {
            return notice(
              "Drop out",
              `You must be at least 16 to drop out of ${school.level.toLowerCase()}.`,
              null,
              true,
            );
          } else {
            return schoolAction("drop");
          }
        }
        const levelName = school.level.toLowerCase();
        if (!school.studied) {
          school.studied = 1;
          school.grades = clamp(school.grades + rint(3, 9));
          state.stats.Smarts = clamp(state.stats.Smarts + rint(1, 3));
          renderStats();
          say(`I began studying harder for ${levelName}.`);
        }
        notice("Nose in the books", `You began studying harder for ${levelName}.`, null, true);
      }),
  );
  evWrap.classList.add("open");
}
function openSchool() {
  const school = state.school;
  if (!school) {
    return openOccupation();
  }
  if (school.college) {
    return openCollege();
  }
  syncProfile();
  sTitle.textContent = "SCHOOL";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = () => screen.classList.remove("open");
  const row = (key, img, title, body, extra) =>
    `<div class="row" data-s="${key}"><img src="school/${img}.png"><div class="t"><b>${title}</b>${body}</div>${extra}</div>`;
  const otherKind = school.type === "Public" ? "private" : "public";
  sList.innerHTML =
    row("info", school.logo || school.ico, schoolTitle(school), sBar("Grades", school.grades), DOTS) +
    (school.club
      ? row(
          "myclub",
          `../xc/${clubBy(school.club.id)[2]}`,
          clubBy(school.club.id)[1],
          "<span>View your extracurricular activity</span>",
          DOTS,
        )
      : "") +
    '<div class="sec">Activities</div>' +
    row("change", "ledger", "Change Schools", `<span>Ask to go to ${otherKind} school</span>`, DOTS) +
    (/High School|Middle School/.test(school.level)
      ? row("clubs", "../xc/soccer", "Activities", "<span>Join an extracurricular activity</span>", CHEV)
      : "") +
    (state.job
      ? row(
          "myjob",
          `../${(state.job.icon || jobIcon(state.job)).replace(/\.png$/, "")}`,
          state.job.t,
          sBar("Performance", state.job.perf ?? 50),
          CHEV,
        )
      : state.age >= (isOldEra() ? 7 : 14)
        ? row(
            "parttime",
            "../occ/parttime",
            isOldEra() ? "Part-Time Work" : "Part-Time Jobs",
            `<span>${isOldEra() ? "Earn a few pennies after lessons" : "Browse hourly job listings"}</span>`,
            CHEV,
          )
        : "") +
    (state.age >= 12
      ? row("gigs", "../occ/freelance", "Freelance Gigs", "<span>Make some quick money</span>", CHEV)
      : "") +
    row("class", "pencil", "Class", sBar("Popularity", school.popularity), CHEV) +
    row("drop", "hand-waving", "Drop Out", `<span>Drop out of ${school.level.toLowerCase()}</span>`, DOTS) +
    row("faculty", "woman-teacher", "Faculty", "<span>Interact with your teachers</span>", CHEV) +
    row("nurse", "woman-doctor", "Nurse", "<span>Visit the school nurse</span>", DOTS) +
    row("skip", "../edu/skip", "Skip School", "<span>Skip class and do something else</span>", DOTS) +
    row("study", "books", "Study Harder", "<span>Put in some extra effort</span>", DOTS) +
    (mods.painting
      ? `<div class="row" data-s="paint"><img src="art/ui-palette.png"><div class="t"><b>Painting</b><span>Paint, exhibit and sell your art</span></div>${CHEV}</div>`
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
      say(`I began studying harder for ${levelName}.`);
      renderStats();
    }
    screen.classList.remove("open");
    notice("Nose in the books", `You began studying harder for ${levelName}.`, null, true);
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
        ? "I visited the school nurse and felt a little better."
        : "I visited the school nurse, who said I was perfectly healthy.",
    );
    renderStats();
    return show(
      "School Nurse",
      lowHealth
        ? "The nurse gave you a lollipop and an ice pack. You feel a little better."
        : "The nurse checked you out and said you are perfectly healthy. Back to class!",
    );
  }
  if (action === "drop") {
    if (state.age < 16) {
      return show(
        "Drop Out",
        `Your parents would never let you drop out of ${school.level.toLowerCase()} at your age!`,
      );
    } else {
      say(`I dropped out of ${school.level.toLowerCase()}.`);
      state.school = null;
      state.droppedOut = true;
      updateDockTab();
      renderAvatar();
      screen.classList.remove("open");
      return show("Dropped Out", `You dropped out of ${school.name}.`);
    }
  } else if (action === "change") {
    return changeSchoolCard();
  } else {
    return undefined;
  }
}
function changeSchoolCard() {
  const school = state.school;
  const otherType = school.type === "Public" ? "Private" : "Public";
  const parent = any(aliveParents());
  const parentWord = parent ? (parent.role === "Mother" ? "mother" : "father") : "guardian";
  const next = newSchool(otherType);
  ev.innerHTML = `\n      <div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>\n      <div class="jm-tag" style="margin-top:12px">School</div>\n      <h4><img src="emoji/1f514.png"><span>${otherType} School</span></h4>\n      <div class="lead">Ask your ${parentWord} if you can switch to a ${otherType.toLowerCase()} school today!</div>\n      <table><tbody><tr><td><b>Current School:</b> ${school.name}</td></tr><tr><td><b>${otherType} School:</b> ${next.name}</td></tr></tbody></table>\n      <button class="jm-apply ev-btn" id="csGo">Do it</button>`;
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
      say(`I asked my ${parentWord} if I could change schools, and ${pronoun} agreed.`);
      say(`I started attending ${next.name}.`);
      notice(
        otherType === "Public" ? "No more uniforms" : "Fancy new school",
        `Your ${parentWord} agreed to switch you to ${next.name}, a ${otherType.toLowerCase()} school in ${city}.`,
      );
    } else {
      say(`I asked my ${parentWord} if I could change schools, but ${pronoun} said no.`);
      notice("Request denied", `Your ${parentWord} refused to let you switch to ${next.name}.`);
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
      box.insertAdjacentHTML("beforeend", '<div class="tap-hint">Tap anywhere to continue</div>');
    }
  }, 5000);
}

// =================================================================================================
// 5. CHAT TOPICS AND THE SCHOOL CARD
// =================================================================================================
const CHAT_TOPICS = [
  "the weather",
  "video games",
  "their weekend",
  "a TV show",
  "their pets",
  "sports",
  "music",
  "food",
  "school",
  "a funny video",
  "their family",
  "the news",
  "a movie",
  "their dreams",
  "aliens",
  "the meaning of life",
  "their favorite snack",
];
function chatNotice(name) {
  notice("Conversation", `You had a conversation with ${name} about ${any(CHAT_TOPICS)}.`, null, true);
}
function schoolCard() {
  const school = state.school;
  const line = (label, value) =>
    `<b>${label}</b><i><u style="width:${Math.max(value, 3)}%;background:${barCol(value)}"></u></i>`;
  const college = school.college;
  const leftYears = college ? Math.max(1, Math.ceil(school.years - (state.age - school.start))) : yearsLeft();
  const rows = [
    ["School", school.name],
    ...(college && school.major ? [["Major", school.major]] : []),
    ["Type", school.type],
    ["Level", school.level],
    ["Years Left", leftYears],
  ];
  ev.classList.remove("death18");
  ev.innerHTML = `<div class="jcw">\n      <div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>\n      <div class="ev-tag" style="margin-top:12px"><canvas class="ev-av" width="250" height="250"></canvas><span class="who">${document.getElementById("pname").textContent}</span><span class="kind">You</span></div>\n      <h4><img src="${college ? `edu/${EDU_PROGS[school.prog].ico}` : `school/${school.logo || school.ico}`}.png"><span>${school.level}</span></h4>\n      <table class="jc jc-left"><tbody>${rows.map(([label, value]) => `<tr><td><b>${label}:</b> ${value}</td></tr>`).join("")}</tbody></table>\n      <div class="ev-bars">${line("Grades", school.grades)}${line("Popularity", school.popularity)}${college ? `<b>Stress</b><i><u style="width:${Math.max(school.stress, 3)}%;background:${school.stress > 60 ? "#b3261e" : "#2fa03b"}"></u></i>` : ""}</div></div>`;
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
        `<div class="row" data-${attr}="${id}"><i class="spf" data-k="${attr}" data-i="${id}"></i><div class="t"><b>${p.title || p.first + " " + p.last}${p.role ? ` <em>(${p.role})</em>` : ""}</b>${sBar("Relationship", p.rel)}</div>${CHEV}</div>`,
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
  sTitle.textContent = "CLASS";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openSchool;
  const sorted = school.classmates
    .map((person, index) => [person, index])
    .sort((left, right) => left[0].first.localeCompare(right[0].first));
  sList.innerHTML = `<div class="row" data-tch="1"><i class="spf" data-k="fac" data-i="t"></i><div class="t"><b>${headTeacher.title} <em>(${headTeacher.role || "Teacher"})</em></b>${sBar("Relationship", headTeacher.rel)}</div>${CHEV}</div>${sorted.map(([person, index]) => `<div class="row" data-cm="${index}"><i class="spf" data-k="cm" data-i="${index}"></i><div class="t"><b>${person.first} ${person.last}</b>${sBar("Relationship", person.rel)}</div>${CHEV}</div>`).join("")}`;
  fillSchoolFaces();
  sList.querySelector("[data-tch]").onclick = () => openSchoolPerson("fac", 0, openClass);
  sList
    .querySelectorAll("[data-cm]")
    .forEach((button) => (button.onclick = () => openSchoolPerson("cm", +button.dataset.cm, openClass)));
  sList.scrollTop = 0;
}
function openFaculty() {
  const school = state.school;
  sTitle.textContent = "FACULTY";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openSchool;
  sList.innerHTML = school.faculty
    .map(
      (teacher, index) =>
        `<div class="row" data-fac="${index}"><i class="spf" data-k="fac" data-i="${index}"></i><div class="t"><b>${teacher.title} <em>(${teacher.role})</em></b>${sBar("Relationship", teacher.rel)}</div>${CHEV}</div>`,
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
  sTitle.textContent = isFaculty ? person.role.toUpperCase() : "CLASSMATE";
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
  const roleLabel = isFaculty ? person.role : "Classmate";
  const hookOpts = isFaculty && school.college && state.age >= 18 && personAge(person) >= 18;
  person.looks ??= rint(5, 100);
  person.strict ??= rint(5, 100);
  person.pop ??= rint(5, 100);
  person.smarts ??= rint(5, 100);
  person.sexuality ??= chance(0.85) ? "Straight" : pickR(["Gay", "Bisexual"]);
  const actOpts = isFaculty
    ? [
        ["actup", "Act Up", `Act up in ${person.g === "m" ? "his" : "her"} class`],
        ["befriend", "Befriend", `Befriend ${objPronoun}`],
        ["compliment", "Compliment", `Pay ${objPronoun} a compliment`],
        ["disrespect", "Disrespect", `Disrespect ${objPronoun}`],
        ["gift", "Gift", `Give ${objPronoun} a gift`],
        ...(hookOpts ? [["hookup", "Hook Up", `Hook up with ${objPronoun}`]] : []),
        ["insult", "Insult", `Insult ${objPronoun}`],
        ["spy", "Spy", `Spy on ${objPronoun}`, false],
        ["suckup", "Suck Up", `Suck up to ${objPronoun}`],
      ]
    : [
        ...(options ? [["askout", "Ask Out", `Ask ${objPronoun} out`]] : []),
        ["befriend", "Befriend", `Befriend ${objPronoun}`],
        ["compliment", "Compliment", `Pay ${objPronoun} a compliment`],
        ["talk", "Conversation", `Have a conversation with ${objPronoun}`],
        ["deal", "Deal", `Sell something to ${objPronoun}`],
        ["flirt", "Flirt", `Flirt with ${objPronoun}`],
        ["gift", "Gift", `Give ${objPronoun} a gift`],
        ["insult", "Insult", `Insult ${objPronoun}`],
        ["mess", "Mess", `Mess with ${objPronoun}`],
        ["spy", "Spy", `Spy on ${objPronoun}`, false],
      ];
  sList.innerHTML = `<div class="row" data-a="prof"><i class="spf" data-k="${kind}" data-i="${list}"></i><div class="t"><b>${name}${isFaculty ? ` <em>(${person.role})</em>` : ""}</b>${sBar("Relationship", person.rel)}</div>${DOTS}</div>\n       <div class="row sm" data-a="edit"><img src="school/ui-edit.png"><div class="t"><b>Edit</b><span>Edit ${objPronoun}</span></div>${GOD_SEAL}</div>\n       <div class="sec">Activities</div>${actOpts.map(([key, label, text, enabled]) => ((optKey, optLabel, optText, optOn = true) => `<div class="row sm${optOn ? "" : " dis"}" ${optOn ? `data-a="${optKey}"` : ""}><img src="${optKey === "hookup" ? "occ/cw-hookup.png" : optKey === "askout" ? "emoji/2764-fe0f.png" : `school/ui-${optKey}.png`}"><div class="t"><b>${optLabel}</b><span>${optText}</span></div>${optOn ? DOTS : ""}</div>`)(key, label, text, enabled)).join("")}`;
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
          ev.innerHTML = `<div class="jm-x" id="propX" style="left:-14px;top:-14px">${closeIcon}</div>\n          <div class="ev-tag" style="margin-top:12px"><canvas class="ev-av" width="250" height="250"></canvas><span class="who">${name}</span><span class="kind">${roleLabel}</span></div>\n          <h4><img src="act/profile.png"><span>Profile</span></h4>\n          <table><tbody>${addRow("Name", `${person.first} ${person.last}`)}${isFaculty ? addRow("Job", person.role) : ""}${addRow("Gender", person.g === "m" ? "Male" : "Female")}${addRow("Age", personAge(person))}${personAge(person) >= 13 ? addRow("Sexuality", person.sexuality) : ""}</tbody></table>\n          <div class="ev-bars">${addBar("Relationship", person.rel)}${addBar("Looks", person.looks)}${isFaculty ? addBar("Strictness", person.strict) : addBar("Smarts", person.smarts)}${addBar("Popularity", person.pop)}</div>`;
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
              job: "Student",
              house: "Lives with parents",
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
                job: "Student",
                marital: "Single",
              },
            };
            person.rel = clamp(person.rel + rint(5, 12));
            school.popularity = clamp(school.popularity + rint(1, 4));
            const added = addLover(newLover);
            state.stats.Happiness = clamp(state.stats.Happiness + rint(5, 10));
            say(`I asked out my classmate, ${name}, and ${subject} said yes!`);
            return popup(
              "Class mating",
              `You asked out your classmate, ${name}, and ${subject} said yes!<br><br>You are now going out with ${objPronoun}.${added}`,
            );
          }
          person.rel = clamp(person.rel - rint(5, 12));
          school.popularity = clamp(school.popularity - rint(0, 3));
          state.stats.Happiness = clamp(state.stats.Happiness - rint(2, 5));
          say(`I asked out my classmate, ${name}, but ${subject} said no.`);
          return popup("Rejected", `You asked out your classmate, ${name}, but ${subject} turned you down.`);
        }
        if (action === "befriend") {
          if (
            (window.SYNDROME && SYNDROME.shun()) ||
            !(isFaculty
              ? person.rel >= 70 && chance(0.1 + (person.rel - 70) / 300)
              : person.rel >= 40 && chance(0.5 + person.rel / 200))
          ) {
            person.rel = clamp(person.rel - (isFaculty ? rint(5, 10) : 5));
            say(`${name} didn't want to be my friend.`);
            return popup(
              "Rejected",
              isFaculty
                ? `${name} says it wouldn't be appropriate for a ${person.role.toLowerCase()} to be friends with a student.`
                : `${name} doesn't want to be your friend.`,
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
            say(`${name} agreed to be my friend!`);
            return popup("New Friend", `You are now friends with ${name}!`);
          }
        }
        if (action === "suckup") {
          const score = rint(30, 100);
          person.rel = clamp(person.rel + rint(4, 10));
          school.grades = clamp(school.grades + 1);
          say(`I sucked up to ${name}.`);
          return popup(
            "Teacher's pet",
            `You sucked up to ${name}.`,
            ((label, value) =>
              `<div class="ev-bars nb"><b>${label}</b><i><u style="width:${Math.max(value, 1)}%;background:${barCol(value)}"></u></i></div>`)(
              (person.g === "m" ? "His" : "Her") + " Appreciation",
              score,
            ),
          );
        }
        if (action === "actup") {
          person.rel = clamp(person.rel - rint(5, 12));
          school.popularity = clamp(school.popularity + rint(2, 6));
          say(`I acted up in ${name}'s class.`);
          popup("Class clown", `You acted up in ${name}'s class. Your classmates loved it.`);
          if (chance(0.4)) {
            setTimeout(() => schoolTrouble(1, false, "acting up in class"), 0);
          }
          return;
        }
        if (action === "disrespect") {
          person.rel = clamp(person.rel - rint(10, 18));
          say(`I disrespected ${name}.`);
          popup("Rude", `You disrespected ${name}.`);
          if (chance(0.5)) {
            setTimeout(() => schoolTrouble(1, false, "disrespecting a teacher"), 0);
          }
          return;
        }
        if (action === "flirt") {
          const flirted = person.rel >= 35 && chance(0.55);
          person.rel = clamp(person.rel + (flirted ? rint(5, 10) : -rint(3, 8)));
          say(
            flirted
              ? `I flirted with ${name}. ${person.g === "m" ? "He" : "She"} flirted back!`
              : `I flirted with ${name}, but it was awkward.`,
          );
          return popup(
            flirted ? "Smooth" : "Awkward",
            flirted
              ? `You flirted with ${name}, and ${person.g === "m" ? "he" : "she"} flirted back!`
              : `You tried to flirt with ${name}, but ${person.g === "m" ? "he" : "she"} wasn't interested.`,
          );
        }
        if (action === "mess") {
          const gesture = pickR([
            "pulled their chair out",
            "stuck gum in their hair",
            "hid their backpack",
            "flicked their ear",
            "stole their lunch",
          ]);
          person.rel = clamp(person.rel - rint(6, 14));
          school.popularity = clamp(school.popularity + rint(0, 4));
          say(`I messed with ${name}. I ${gesture.replace(/their/g, person.g === "m" ? "his" : "her")}.`);
          return popup(
            "Gotcha",
            `You messed with ${name}. You ${gesture.replace(/their/g, person.g === "m" ? "his" : "her")}.`,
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
  const is2018Mode = is2018();
  const partner =
    (state.lovers || []).find((lover) => lover.married) ||
    (state.lovers || []).find((current) => current.main);
  const partnerLine = partner
    ? `${partner.married ? "Married to" : partner.bride ? "Engaged to" : "Dating"} ${partner.first} ${partner.last}`
    : "Single";
  const schoolLevel = state.school
    ? state.school.level
    : state.age < 6
      ? "None"
      : state.age < 18
        ? "Primary School"
        : state.stats.Smarts >= 70
          ? "University"
          : "High School";
  const row = (label, value) => `<tr><td><b>${label}:</b> ${value}</td></tr>`;
  ev.innerHTML = `<div class="jm-x" id="profX">${closeIcon}</div><div style="height:26px"></div>\n      <div class="ev-tag"><img class="ev-av" src="emoji/1f476.png"><span class="who">${fullName}</span><span class="kind">${is2018Mode ? "Profile" : "You"}</span></div>\n      <h4>${is2018Mode ? '<canvas class="prof-face" width="250" height="250"></canvas>' : '<img src="menu/magnifier.png" alt="">'}<span>${is2018Mode ? fullName : "Profile"}</span></h4>\n      <table class="prof"><tbody>${row("Gender", state.genderId && state.genderId !== "Cisgender" ? state.genderId : PG() === "f" ? "Female" : "Male")}${row("Species", state.species && state.species !== "human" ? "Hybrid" : "Human")}${row("Age", state.age)}${state.age >= 13 ? row("Sexuality", state.sexuality || "Straight") + row("Marital Status", partnerLine) : ""}\n        ${row("Education", schoolLevel)}${row("Location", city === country ? city : `${city}, ${country}`)}${state.talent && TALENTS[state.talent] ? row("Special Talent", TALENTS[state.talent].name) : ""}</tbody></table>\n      <div class="ev-bars" style="row-gap:9px;margin-top:22px">${Object.entries(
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
    )}</div>\n      <button class="jm-apply ev-btn" id="profMoney">My finances</button><button class="jm-apply ev-btn" id="profSocial"${isOldEra() ? ' style="display:none"' : ""}>Social media</button>`;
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
  if (is2018Mode) {
    const section = (title, icon, body, extra) => {
      ev.innerHTML = `<div class="jm-x" id="f18X">${closeIcon}</div><div style="height:26px"></div>\n          <div class="jm-tag" style="margin-top:12px">${title}</div><h4><img src="${icon}" alt=""><span>${body}</span></h4>${extra}`;
      document.getElementById("f18X").onclick = () => {
        play("dismiss");
        close();
      };
      evWrap.classList.add("open");
    };
    document.getElementById("profMoney").onclick = () => {
      const propSum =
        state.props.reduce(
          (sum, prop) => sum + (prop.yearsLeft ? Math.round((prop.price * 0.8 * prop.yearsLeft) / 30) : 0),
          0,
        ) +
        state.cars.reduce((sum, prop) => sum + (prop.loanYears ? prop.loanPay * 12 * prop.loanYears : 0), 0);
      const otherAssets = netWorth() - state.money;
      const expenses =
        state.props.reduce((sum, prop) => sum + prop.expense + (prop.yearsLeft ? prop.mortgage : 0), 0) +
        state.cars.reduce((sum, prop) => sum + prop.expense + (prop.loanYears ? prop.loanPay : 0), 0) +
        (state.pets || []).reduce((sum, prop) => sum + prop.expense, 0);
      section(
        "Finances",
        "2018/emoji/2139-fe0f.png",
        fullName,
        `<table class="fin18"><tbody>${row("Bank Balance", usd(state.money))}${row("Income", usd(state.job ? state.job.pay : 0))}\n          ${row("Monthly Outflow", usd(expenses))}${row("Assets", usd(otherAssets))}${row("Liabilities", usd(propSum))}${row("Net Worth", usd(state.money + otherAssets - propSum))}</tbody></table>`,
      );
    };
    document.getElementById("profSocial").onclick = () => {
      if (Object.keys(state.social || {}).length) {
        close();
        screen.classList.add("open");
        syncProfile();
        return openSocial();
      }
      section(
        "Social",
        "emoji/1f465.png",
        "Social Media",
        '<div class="lead">Your friends are all joining social media.<br><br>Will you join too?</div>\n          <button class="jm-apply ev-btn" id="s18Go">Join social media</button>',
      );
      document.getElementById("s18Go").onclick = () => {
        close();
        if (state.age < 13) {
          return notice("Too young", "You must be at least 13 to join social media.", null, true);
        }
        const socials = SOCIALS.filter(
          (social) =>
            social[5] <= state.age &&
            social[0] !== "onlyfans" &&
            socLive(social[0]) &&
            !NON_SOCIAL.has(social[0]),
        ).map((social) => socOf(social[0]));
        if (!socials.length) {
          return notice("Not yet", "There isn't any social media to join yet.", null, true);
        }
        const [site, handle] = pickR(socials);
        pickEmail(handle, (social) =>
          signUpWithPw(site, handle, social, () =>
            notice(
              "Better learn photoshop",
              `You signed up for ${/^[AEIOU]/.test(handle) ? "an" : "a"} ${handle} account on ${social}.`,
              null,
              true,
            ),
          ),
        );
      };
    };
  } else {
    document.getElementById("profMoney").onclick = () => {
      close();
      const worth = netWorth();
      const job = state.job;
      notice(
        "My finances",
        "Here's where you stand financially.",
        null,
        true,
        `<table class="nt"><tr><td><b>Bank Balance:</b> ${usd(state.money)}</td></tr><tr><td><b>Net Worth:</b> ${usd(worth)}</td></tr><tr><td><b>Income:</b> ${job ? usd(job.pay) + "/yr" : "None"}</td></tr><tr><td><b>Properties:</b> ${state.props.length}</td></tr><tr><td><b>Cars:</b> ${state.cars.length}</td></tr></table>`,
      );
    };
  }
  if (!is2018Mode) {
    document.getElementById("profSocial").onclick = () => {
      close();
      screen.classList.add("open");
      syncProfile();
      openSocial();
    };
  }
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
  ev.innerHTML = `<div class="jm-tag">Education</div>\n      <h4><img src="emoji/${icon}.png" alt=""><span>${title}</span></h4>\n      <div class="lead">${lead}</div>\n      <table><tbody>${rows.map(([label, value]) => `<tr><td style="text-align:center;padding-left:0"><b>${label}:</b> ${value}</td></tr>`).join("")}</tbody></table>\n      <button class="jm-apply hr-green ev-btn" id="eduOk">OK</button>`;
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
  const subjectCap = female ? "She" : "He";
  const what = {
    office: "getting sent to the principal's office",
    detention: "getting detention",
    skip: "skipping school",
    suspend: "getting suspended from school",
    expel: "getting expelled from school",
  }[kind];
  const tale = {
    office: `Your ${parentWord} found out you were sent to the principal's office today and is yelling at you.`,
    detention: `Your ${parentWord} found out you got detention today and is yelling at you.`,
    skip: `The school called your ${parentWord} to say you skipped school, and ${subject}'s furious with you.`,
    suspend: `After being suspended from school, your ${parentWord} is screaming at you about how embarrassed ${subject} is.`,
    expel: `After you got expelled from school, your ${parentWord} is furious that you'll have to start over at a new school next year.`,
  }[kind];
  queuePopup(() =>
    openEvent({
      kind: parent.role,
      make: () => ({
        who: `${parent.first} ${SURNAME}`,
        av: PICON[parent.role],
        icon: "1f92c",
        title: "Argument",
        desc: tale + "<br><br>What will you do?",
        angry: true,
        feedback: true,
        person: {
          look: parent.look,
          g: parent.gender,
          age: parent.ageAtBirth + state.age,
        },
        bars: [["Relationship", parent.rel]],
        choices: [
          [
            `Apologize to ${objPronoun}`,
            () => {
              if (chance(0.65)) {
                parent.rel = clamp(parent.rel + rint(3, 8));
                return fx(
                  {
                    Happiness: 2,
                  },
                  `I apologized to my ${parentWord} for ${what}. ${subjectCap} forgave me.`,
                );
              }
              parent.rel = clamp(parent.rel - 2);
              return fx(
                {
                  Happiness: -2,
                },
                `I apologized to my ${parentWord} for ${what}, but ${subject} was still furious.`,
              );
            },
          ],
          [
            `Argue back to ${objPronoun}`,
            () => {
              parent.rel = clamp(parent.rel - rint(8, 18));
              return fx(
                {
                  Happiness: -4,
                },
                `I argued with my ${parentWord} after ${what}.`,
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
  const subjectCap = female ? "She" : "He";
  const subject = female ? "she" : "he";
  const objPronoun = female ? "her" : "him";
  const line = pickR([
    "What in heaven's name is that on your skin? Did you fall face-first into the inkwell?",
    "Is that a drawing? On your FACE? Have you run off and joined the circus?",
    "Only sailors and convicts wear marks like that! What will the neighbors say?",
    "Did a traveling sideshow get hold of you? Scrub it off this instant!",
    "Is that some kind of disease? Should I send for the doctor?",
    "Lord have mercy, has the devil written on you?",
  ]);
  queuePopup(() =>
    openEvent({
      kind: parent.role,
      make: () => ({
        who: `${parent.first} ${SURNAME}`,
        av: PICON[parent.role],
        icon: "1f633",
        title: "What Is That?!",
        desc: `Your ${roleWord}, ${parent.first}, grabs your arm and squints at the fresh ink, completely baffled.<br><br>"${line}"<br><br>What will you tell ${objPronoun}?`,
        person: {
          look: parent.look,
          g: parent.gender,
          age: parent.ageAtBirth + state.age,
        },
        bars: [["Relationship", parent.rel]],
        choices: [
          [
            "Sailors all have them",
            () => {
              parent.rel = clamp(parent.rel - rint(2, 6));
              fx(
                {
                  Happiness: 1,
                },
                `I told my ${roleWord} that all the sailors have tattoos. ${subjectCap} said ${subject} didn't raise me to be a sailor.`,
              );
            },
          ],
          [
            "It's for good luck",
            () => {
              if (chance(0.5)) {
                parent.rel = clamp(parent.rel + rint(1, 3));
                return fx(
                  {
                    Happiness: 3,
                  },
                  `I told my ${roleWord} my tattoo was a good luck charm. ${subjectCap} grudgingly accepted it.`,
                );
              }
              parent.rel = clamp(parent.rel - rint(4, 8));
              return fx(
                {
                  Happiness: -2,
                },
                `I told my ${roleWord} my tattoo was for luck. ${subjectCap} said it looked like bad luck to ${objPronoun}.`,
              );
            },
          ],
          [
            "It's the fashion now",
            () => {
              parent.rel = clamp(parent.rel - rint(5, 10));
              fx(
                {
                  Happiness: -1,
                },
                `I told my ${roleWord} tattoos were the fashion now. ${subjectCap} said the fashion was for heathens.`,
              );
            },
          ],
          [
            "Hide it under your sleeve",
            () => {
              parent.rel = clamp(parent.rel - rint(1, 4));
              fx(
                {
                  Happiness: -3,
                },
                `I hid my tattoo from my ${roleWord} under my sleeve. ${subjectCap} knows something's going on.`,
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
  const subjectCap = female ? "She" : "He";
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
        title: "Argument",
        desc: text + "<br><br>What will you do?",
        angry: true,
        feedback: true,
        person: {
          look: parent.look,
          g: parent.gender,
          age: parent.ageAtBirth + state.age,
        },
        bars: [["Relationship", parent.rel]],
        choices: [
          [
            `Apologize to ${objPronoun}`,
            () => {
              if (chance(0.35)) {
                parent.rel = clamp(parent.rel + rint(2, 6));
                return fx(
                  {
                    Happiness: -2,
                  },
                  `I apologized to my ${parentWord} for getting a gang tattoo. ${subjectCap} is still upset, but ${subject} accepted my apology.`,
                );
              }
              parent.rel = clamp(parent.rel - rint(3, 6));
              return fx(
                {
                  Happiness: -4,
                },
                `I apologized to my ${parentWord} for getting a gang tattoo, but ${subject} said sorry won't wash it off my face.`,
              );
            },
          ],
          [
            `Tell ${objPronoun} it's your life`,
            () => {
              parent.rel = clamp(parent.rel - rint(10, 18));
              return fx(
                {
                  Happiness: -3,
                },
                `I told my ${parentWord} my face tattoo is my business. ${subjectCap} stormed out of the room.`,
              );
            },
          ],
          [
            `Argue back to ${objPronoun}`,
            () => {
              parent.rel = clamp(parent.rel - rint(15, 25));
              return fx(
                {
                  Happiness: -6,
                },
                `I screamed at my ${parentWord} after ${subject} yelled at me about my gang tattoo.`,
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
    say("Luckily, nobody reported me to the principal.");
    return;
  }
  const principal = school.faculty.find((candidate) => candidate.role === "Principal");
  if (!principal) {
    return punish(severity, after);
  }
  const subject = principal.g === "f" ? "she" : "he";
  const objPronoun = principal.g === "f" ? "her" : "him";
  const subjectCap = principal.g === "f" ? "She" : "He";
  queuePopup(() =>
    openEvent({
      kind: "Principal",
      make: () => ({
        who: principal.title,
        av: "1f468",
        icon: "1f62e",
        title: "Principal's Office",
        desc: `You have been sent to the principal, ${principal.title}'s, office for ${why || "misbehaving"}.<br><br>What will you do?`,
        angry: true,
        feedback: true,
        person: {
          look: principal.look,
          g: principal.g,
          age: personAge(principal),
        },
        choices: [
          [
            `Argue with ${objPronoun}`,
            () => {
              principal.rel = clamp(principal.rel - rint(8, 14));
              setTimeout(() => punish(severity + 1, after), 0);
              return `I argued with the principal, ${principal.title}.`;
            },
          ],
          [
            `Insult ${objPronoun}`,
            () => {
              principal.rel = clamp(principal.rel - rint(15, 25));
              school.trouble = (school.trouble || 0) + severity + 1;
              if (school.trouble >= 6) {
                setTimeout(() => punish(0, after), 0);
                return fx(
                  {
                    Happiness: 2,
                  },
                  `I insulted the principal, ${principal.title}.`,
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
                msg: `I insulted the principal, ${principal.title}. ${subjectCap} suspended me from school for ${count} days.`,
                title: "Don't gotta tell me twice",
                text: `The principal, ${principal.title}, suspended you from school for ${NUM_WORDS[count].toLowerCase()} days.`,
              };
            },
            {
              confirm: `Are you sure you want to insult the principal, ${principal.title}?`,
            },
          ],
          [
            "Apologize for my actions",
            () => {
              principal.rel = clamp(principal.rel + rint(2, 6));
              if (chance(0.6)) {
                if (after) {
                  setTimeout(() => parentArgument("office"), 0);
                }
                return `I apologized to the principal, ${principal.title}. ${subjectCap} let me off with a warning.`;
              } else {
                setTimeout(() => punish(severity, after), 0);
                return `I apologized to the principal, ${principal.title}, but ${subject} still punished me.`;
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
  "go to the mall",
  "play video games all day",
  "go to the beach",
  "see a movie",
  "hang out at the park",
  "go fishing",
  "sleep in",
  "go to the arcade",
  "binge-watch a TV show",
  "go skateboarding",
  "go to the zoo",
  "eat junk food at a diner",
  "go swimming at the lake",
  "go bowling",
  "ride your bike around town",
  "go to a concert",
  "play basketball at the park",
  "go thrift shopping",
  "visit the aquarium",
  "hang out at a friend's house",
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
    say(`I skipped ${place} to ${myDoing}, but I got caught.`);
    if (school.college) {
      school.grades = clamp(school.grades - rint(4, 9));
      return notice(
        "Busted",
        `You skipped class to ${doing}, but your professor noticed. Your grades took a hit.`,
        null,
        true,
      );
    } else {
      notice(
        "Busted",
        `You skipped school to ${doing}, but you got caught!`,
        () => {
          if (school.skips >= 2 && school.grades < 35) {
            school.trouble = Math.max(school.trouble || 0, 2);
            return punish(1, true);
          }
          const hours = rint(1, 3);
          queuePopup(() =>
            eduCard({
              icon: "23f0",
              title: "Detention",
              lead: "You got detention for skipping school!",
              rows: [
                ["Reason", "Skipping school"],
                ["Length", `${hours} hour${hours > 1 ? "s" : ""} after school`],
              ],
            }),
          );
          gotDetention("skipping school");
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
    say(`I skipped ${place} to ${myDoing}.`);
    return notice("Playing hooky", `You skipped ${place} to ${doing}.`, null, true);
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
        He: "She",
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
    parName: parent ? `your ${parentLabel}, ${parent.first}` : "your guardian",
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
      title: "Detention",
      lead: `You got detention for ${reason}!`,
      rows: [
        ["Reason", capFirst(reason)],
        ["Length", `${hours} hour${hours > 1 ? "s" : ""} after school`],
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
    kind: "Skipping School",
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
SK("school", "Busted!", [8, 18], "disc", null, (principal) => ({
  ...skWho(principal.prin),
  angry: true,
  desc: `You decided to skip school today, but just as you were leaving the school grounds, your principal, ${principal.prin.title}, spotted you sneaking through the front gate!`,
  choices: [
    [
      "Run away",
      () => {
        if (skCaught(0.45)) {
          skDet("skipping school");
          return `I tried to run from the principal, ${principal.prin.title}, but I got caught.`;
        }
        skFx({
          Happiness: 4,
        });
        return "I outran the principal and escaped from school!";
      },
    ],
    [
      "Pretend you're sick",
      () => {
        if (chance(0.4)) {
          skFx({
            Happiness: 2,
          });
          return `I pretended to be sick and ${principal.prin.title} sent me to the school nurse instead of punishing me.`;
        }
        skR(principal.prin, -4);
        skDet("skipping school");
        return `${principal.prin.title} didn't believe I was sick.`;
      },
    ],
    [
      "Tell the truth",
      () => {
        skR(principal.prin, 3);
        const hours = rint(1, 2);
        queuePopup(() =>
          eduCard({
            icon: "23f0",
            title: "Detention",
            lead: "You got detention for skipping school!",
            rows: [
              ["Reason", "Skipping school"],
              ["Length", `${hours} hour${hours > 1 ? "s" : ""} after school`],
            ],
          }),
        );
        const school = state.school;
        school.grades = clamp(school.grades - 1);
        return `I told ${principal.prin.title} the truth about skipping, so I only got a short detention.`;
      },
    ],
    [
      "Insult the principal",
      () => {
        skR(principal.prin, -20);
        skSuspend();
        return `I insulted the principal, ${principal.prin.title}, when ${skPr(principal.prin).he} caught me skipping school.`;
      },
    ],
  ],
}));
SK("sick", "Fake Sick", [8, 18], "conf", HAS_PAR, (parent) => ({
  ...skWho(parent.par),
  desc: `You don't feel like going to school today, so you consider pretending to be sick. ${capFirst(parent.parName)}, is standing in your bedroom doorway, waiting for an explanation.`,
  choices: [
    [
      "Pretend to vomit",
      () => {
        if (chance(0.5)) {
          skFx({
            Happiness: 4,
          });
          return `I pretended to throw up and ${parent.par.first} let me stay home.`;
        }
        skAttend();
        skR(parent.par, -4);
        return `I faked throwing up, but my ${parent.mom} saw right through it and drove me to school.`;
      },
    ],
    [
      "Fake a fever",
      () => {
        if (chance(0.4)) {
          skFx({
            Happiness: 4,
          });
          return "I faked a fever and got to stay home from school.";
        }
        skAttend();
        skR(parent.par, -3);
        return `My ${parent.mom} took my temperature and sent me to school.`;
      },
    ],
    [
      "Admit you don't want to go",
      () => {
        if (chance(0.45)) {
          skR(parent.par, 4);
          skFx({
            Happiness: 5,
          });
          return `I admitted I didn't want to go to school and my ${parent.mom} gave me a mental health day.`;
        }
        skAttend();
        skR(parent.par, 1);
        return `I told my ${parent.mom} I didn't want to go to school. ${skPr(parent.par).He} made me go anyway.`;
      },
    ],
    [
      "Sneak out of the house",
      () => {
        if (skCaught(0.55)) {
          skR(parent.par, -10);
          skFx({
            Happiness: -4,
          });
          return `My ${parent.mom} caught me sneaking out of the house to skip school.`;
        }
        skFx({
          Happiness: 5,
        });
        return "I snuck out of the house and spent the day doing whatever I wanted.";
      },
    ],
  ],
}));
SK("phone", "The Attendance Call", [8, 18], "conf", HAS_PAR, (who) => ({
  ...skWho(who.par),
  desc: `You skipped school today and were enjoying your freedom when your phone started ringing. It's ${who.parName}, who just received a call from the school about your absence!`,
  choices: [
    [
      "Ignore the call",
      () => {
        skR(who.par, -10);
        skFx({
          Happiness: 1,
        });
        return `I ignored my ${who.mom}'s calls after the school reported me absent.`;
      },
    ],
    [
      "Make up an excuse",
      () => {
        if (chance(0.4)) {
          return `I made up an excuse and my ${who.mom} believed me.`;
        }
        skR(who.par, -8);
        skDet("skipping school");
        return `My ${who.mom} didn't buy my excuse for skipping school.`;
      },
    ],
    [
      "Confess",
      () => {
        skR(who.par, -5);
        skFx({
          Happiness: -3,
        });
        return `I confessed to my ${who.mom} that I skipped school. ${skPr(who.par).He} was very disappointed in me.`;
      },
    ],
    [
      "Blame a teacher",
      () => {
        if (chance(0.25)) {
          skR(who.tch, -6);
          return `I blamed my teacher, ${who.tch.title}, and my ${who.mom} believed me.`;
        }
        skR(who.par, -12);
        skR(who.tch, -8);
        skDet("lying about skipping school");
        return `I tried to blame ${who.tch.title} for my absence. It made everything worse.`;
      },
    ],
  ],
}));
SK("burger", "Fast Food Freedom", [10, 18], "conf", null, (teacher) => ({
  ...skWho(teacher.tch),
  desc: `After skipping school, you decide to visit a fast-food restaurant. Unfortunately, one of your teachers, ${teacher.tch.title}, walks in while you're eating a burger!`,
  choices: [
    [
      "Hide behind the counter",
      () => {
        if (skCaught(0.35)) {
          skR(teacher.tch, -6);
          skDet("skipping school");
          return `${teacher.tch.title} spotted me hiding behind the counter.`;
        }
        skFx({
          Happiness: 3,
        });
        return `I hid behind the counter until ${teacher.tch.title} left.`;
      },
    ],
    [
      "Pretend you don't recognize them",
      () => {
        if (skCaught(0.5)) {
          skR(teacher.tch, -6);
          skDet("skipping school");
          return `${teacher.tch.title} recognized me and reported me to the school.`;
        }
        return `I pretended not to recognize ${teacher.tch.title}, and it worked.`;
      },
    ],
    [
      "Offer to buy them food",
      () => {
        const price = localPrice(12);
        skCash(-Math.min(price, state.money));
        if (chance(0.3)) {
          skR(teacher.tch, 5);
          return `I bought ${teacher.tch.title} a burger and ${skPr(teacher.tch).he} agreed to keep quiet.`;
        } else {
          skR(teacher.tch, -8);
          skDet("skipping school");
          return `${teacher.tch.title} refused my bribe and reported me.`;
        }
      },
    ],
    [
      "Run out of the restaurant",
      () => {
        if (skCaught(0.4)) {
          skDet("skipping school");
          return `I ran out of the restaurant, but ${teacher.tch.title} saw me anyway.`;
        }
        skFx({
          Happiness: 1,
        });
        return "I left my burger behind and ran out of the restaurant before my teacher saw me.";
      },
    ],
  ],
}));
SK("mall", "Mall Adventure", [10, 18], "conf", null, (ctx) => ({
  desc: "You skipped school to spend the afternoon at the shopping mall. A security guard approaches you and asks why you're not in class.",
  choices: [
    [
      "Say school ended early",
      () => {
        if (chance(0.5)) {
          skFx({
            Happiness: 4,
          });
          return "I told the mall security guard that school let out early. He believed me.";
        }
        skDet("skipping school");
        return "The mall security guard called my school.";
      },
    ],
    [
      "Tell the truth",
      () => {
        if (chance(0.6)) {
          skDet("skipping school");
          return "I told the mall security guard the truth and he called my school.";
        }
        return "I told the mall security guard the truth. He just told me to go back to school.";
      },
    ],
    [
      "Walk away",
      () => {
        if (chance(0.5)) {
          return "I walked away from the mall security guard.";
        }
        skFx({
          Happiness: -3,
        });
        skP(-2);
        return "Mall security escorted me out of the mall in front of everyone.";
      },
    ],
    [
      "Pretend you're homeschooled",
      () => {
        if (chance(0.55)) {
          skFx({
            Happiness: 4,
          });
          return "I told the mall security guard I was homeschooled, and he bought it.";
        }
        skDet("skipping school");
        return "The mall security guard didn't believe I was homeschooled.";
      },
    ],
  ],
}));
SK("game", "Gaming All Day", [8, 18], "conf", HAS_PAR, (parent) => ({
  ...skWho(parent.par),
  desc: `You decided to skip school and spend the entire day playing video games. After several hours, ${parent.parName}, suddenly comes home early!`,
  choices: [
    [
      "Turn off the console",
      () => {
        if (skCaught(0.4)) {
          skR(parent.par, -8);
          skDet("skipping school");
          return `My ${parent.mom} felt the warm console and knew I'd skipped school.`;
        }
        skFx({
          Happiness: 4,
        });
        return `I turned off my console just before my ${parent.mom} walked in.`;
      },
    ],
    [
      "Hide under your bed",
      () => {
        if (skCaught(0.5)) {
          skR(parent.par, -8);
          skDet("skipping school");
          return `My ${parent.mom} found me hiding under my bed.`;
        }
        return `I hid under my bed until my ${parent.mom} left again.`;
      },
    ],
    [
      "Pretend you're studying",
      () => {
        if (chance(0.4)) {
          skR(parent.par, 3);
          return `I pretended to be studying and my ${parent.mom} was impressed.`;
        }
        skR(parent.par, -10);
        skDet("skipping school");
        return `My ${parent.mom} saw the game on the screen behind my textbook.`;
      },
    ],
    [
      "Keep playing",
      () => {
        skR(parent.par, -15);
        skFx({
          Happiness: 2,
        });
        skDet("skipping school");
        return `I kept playing video games in front of my ${parent.mom}. ${skPr(parent.par).He} took my console away.`;
      },
    ],
  ],
}));
SK("police", "Truancy Officer", [8, 18], "disc", null, (ctx) => ({
  who: "Truancy Officer",
  av: "1f46e",
  iconSrc: "skip/police.png",
  desc: "While wandering around town during school hours, you're approached by a truancy officer who wants to know why you're not at school.",
  choices: [
    [
      "Run away",
      () => {
        if (skCaught(0.5)) {
          skOffice("running from a truancy officer");
          return "The truancy officer chased me down and took me back to school.";
        }
        skFx({
          Happiness: 4,
        });
        return "I outran the truancy officer!";
      },
    ],
    [
      "Give a fake name",
      () => {
        if (chance(0.35)) {
          return "I gave the truancy officer a fake name and he let me go.";
        }
        skSuspend();
        return "The truancy officer found out I gave him a fake name.";
      },
    ],
    [
      "Cooperate",
      () => {
        skAttend();
        skDet("skipping school");
        return "I cooperated with the truancy officer and he drove me back to school.";
      },
    ],
    [
      "Claim you're on a school trip",
      () => {
        if (chance(0.4)) {
          skFx({
            Happiness: 3,
          });
          return "I told the truancy officer I was on a school trip, and he believed me.";
        }
        skDet("skipping school");
        return 'The truancy officer called my school to check on my "school trip".';
      },
    ],
  ],
}));
SK("cool", "The Cool Kids", [11, 18], "fun", null, (teacher) => ({
  desc: "A group of popular students invites you to skip your next class and hang out behind the school. They promise you'll have more fun than sitting in class.",
  choices: [
    [
      "Join them",
      () => {
        skP(rint(4, 9));
        skG(-rint(2, 5));
        skFx({
          Happiness: 5,
        });
        if (skCaught(0.3)) {
          skDet("skipping class");
          return "I skipped class with the popular kids, but a teacher caught us.";
        } else {
          return "I skipped class to hang out with the popular kids.";
        }
      },
    ],
    [
      "Refuse",
      () => {
        skAttend();
        skP(-1);
        return "I turned down the popular kids and went to class.";
      },
    ],
    [
      "Tell a teacher",
      () => {
        skAttend();
        skR(teacher.tch, 6);
        skP(-rint(4, 8));
        return `I told ${teacher.tch.title} that the popular kids were skipping class.`;
      },
    ],
    [
      "Suggest somewhere else",
      () => {
        skP(rint(3, 7));
        skG(-rint(1, 4));
        skFx({
          Happiness: 4,
        });
        if (skCaught(0.15)) {
          skDet("skipping class");
          return "I talked the popular kids into hiding somewhere else, but we still got caught.";
        } else {
          return "I talked the popular kids into skipping somewhere nobody would find us.";
        }
      },
    ],
  ],
}));
SK("pizza", "Pizza Party", [10, 18], "fun", null, (friend) => {
  const friendObj = friend.fr;
  const friendName = friendObj ? friendObj.first : "your best friend";
  return {
    ...skWho(friendObj),
    desc:
      (friendObj ? `Your best friend, ${friendName},` : "Your best friend") +
      " suggests skipping school to order an enormous pizza and watch movies at their house while their parents are away.",
    choices: [
      [
        "Join the party",
        () => {
          skFx({
            Happiness: 6,
          });
          skR(friendObj, 6);
          skG(-rint(1, 4));
          if (skCaught(0.25)) {
            skDet("skipping school");
            return `I skipped school for a pizza party at ${friendName}'s house, but we got caught.`;
          } else {
            return `I skipped school to eat pizza and watch movies with ${friendName}.`;
          }
        },
      ],
      [
        "Decline",
        () => {
          skAttend();
          skR(friendObj, -2);
          return `I turned down ${friendName}'s pizza party and went to school.`;
        },
      ],
      [
        "Invite more friends",
        () => {
          skFx({
            Happiness: 9,
          });
          skP(4);
          skR(friendObj, 4);
          skG(-rint(2, 5));
          if (skCaught(0.5)) {
            skDet("skipping school");
            return `Too many of us skipped for ${friendName}'s pizza party and the school noticed.`;
          } else {
            return `I invited half the class to skip school for ${friendName}'s pizza party.`;
          }
        },
      ],
      [
        "Tell your friend it's a bad idea",
        () => {
          skAttend();
          skR(friendObj, -6);
          return `I told ${friendName} that skipping school for pizza was a bad idea.`;
        },
      ],
    ],
  };
});
SK("bus", "Missed the Bus", [6, 18], "fun", null, (parent) => ({
  desc: "You missed your school bus this morning. Rather than asking for a ride, you consider taking the entire day off without permission.",
  choices: [
    [
      "Walk to school",
      () => {
        skAttend();
        skFx({
          Health: 1,
        });
        if (chance(0.5)) {
          skG(-1);
          return "I walked to school and arrived late.";
        } else {
          return "I walked to school and made it just in time.";
        }
      },
    ],
    [
      "Skip school",
      () => {
        skFx({
          Happiness: 4,
        });
        skG(-rint(1, 3));
        return "I missed the bus and skipped school for the day.";
      },
    ],
    [
      "Ask your parent for a ride",
      () => {
        skAttend();
        if (parent.par) {
          skR(parent.par, chance(0.6) ? 2 : -3);
        }
        return `My ${parent.mom} drove me to school.`;
      },
    ],
    [
      "Go back to sleep",
      () => {
        skFx({
          Happiness: 5,
        });
        skG(-rint(1, 3));
        return "I missed the bus, so I went back to bed.";
      },
    ],
  ],
}));
SK(
  "angry",
  "Angry Parent",
  [8, 18],
  "conf",
  (school) => HAS_PAR() && (school.skips || 0) >= 3,
  (parent) => ({
    ...skWho(parent.par),
    angry: true,
    desc: `${capFirst(parent.parName)}, discovers that you've been secretly skipping classes for several days. ${skPr(parent.par).He} demands to know what you've been doing instead.`,
    choices: [
      [
        "Apologize",
        () => {
          if (chance(0.6)) {
            skR(parent.par, 4);
            return `I apologized to my ${parent.mom} for skipping school and ${skPr(parent.par).he} forgave me.`;
          }
          skR(parent.par, -3);
          return `I apologized to my ${parent.mom}, but ${skPr(parent.par).he} grounded me anyway.`;
        },
      ],
      [
        "Lie about being bullied",
        () => {
          if (chance(0.5)) {
            skR(parent.par, 2);
            skOffice("a meeting about bullying");
            return `I told my ${parent.mom} I'd been skipping because I was being bullied. ${skPr(parent.par).He} called the school.`;
          }
          skR(parent.par, -14);
          return `My ${parent.mom} found out I lied about being bullied.`;
        },
      ],
      [
        "Argue",
        () => {
          skR(parent.par, -12);
          skFx({
            Happiness: -4,
          });
          return `I argued with my ${parent.mom} about skipping school.`;
        },
      ],
      [
        "Promise to improve",
        () => {
          skR(parent.par, 2);
          state.school.promise = state.age;
          return `I promised my ${parent.mom} I'd stop skipping school.`;
        },
      ],
    ],
  }),
);
SK("books", "Surprise Exam", [10, 18], "disc", null, (who) => ({
  ...skWho(who.tch),
  desc: `You skipped school on the same day your teacher, ${who.tch.title}, announced an important surprise exam. Your classmates are now texting you about what you missed.`,
  choices: [
    [
      "Ask for a makeup exam",
      () => {
        if (chance(0.5)) {
          skG(-1);
          skR(who.tch, 2);
          return `${who.tch.title} let me take a makeup exam.`;
        }
        skG(-6);
        return `${who.tch.title} refused to give me a makeup exam.`;
      },
    ],
    [
      "Ignore it",
      () => {
        skG(-rint(6, 10));
        return "I got a zero on the surprise exam I skipped.";
      },
    ],
    [
      "Ask a friend for notes",
      () => {
        const friend = who.fr;
        skR(friend, 4);
        skG(-2);
        skFx({
          Smarts: 1,
        });
        if (friend) {
          return `${friend.first} gave me notes from the exam day.`;
        } else {
          return "A classmate gave me notes from the exam day.";
        }
      },
    ],
    [
      "Pretend you were ill",
      () => {
        if (chance(0.45)) {
          skG(-1);
          return `I told ${who.tch.title} I was sick, and ${skPr(who.tch).he} let me retake the exam.`;
        }
        skR(who.tch, -6);
        skG(-6);
        skDet("lying about being sick");
        return `${who.tch.title} knew I was lying about being sick.`;
      },
    ],
  ],
}));
SK("movie", "Movie Marathon", [10, 18], "conf", null, (principal) => ({
  ...skWho(principal.prin),
  desc: `You skipped school to watch movies at a local theater. Halfway through the film, you recognize your principal, ${principal.prin.title}, sitting a few rows ahead!`,
  choices: [
    [
      "Sneak out",
      () => {
        if (skCaught(0.3)) {
          skOffice("skipping school");
          return `${principal.prin.title} saw me sneaking out of the theater.`;
        }
        return "I snuck out of the movie theater before the principal saw me.";
      },
    ],
    [
      "Remain seated",
      () => {
        if (skCaught(0.45)) {
          skOffice("skipping school");
          return `${principal.prin.title} turned around and saw me in the theater.`;
        }
        skFx({
          Happiness: 4,
        });
        return "I finished the movie without the principal noticing me.";
      },
    ],
    [
      "Hide your face",
      () => {
        if (skCaught(0.2)) {
          skOffice("skipping school");
          return `${principal.prin.title} noticed me hiding my face.`;
        }
        skFx({
          Happiness: 3,
        });
        return "I hid my face through the whole movie. The principal never noticed me.";
      },
    ],
    [
      "Approach the principal",
      () => {
        skR(principal.prin, chance(0.5) ? 3 : -5);
        skOffice("skipping school");
        return `I walked up to ${principal.prin.title} in the theater and explained why I wasn't at school.`;
      },
    ],
  ],
}));
SK("beach", "Beach Day", [12, 18], "fun", null, (classmate) => ({
  ...skWho(classmate.cm),
  desc: `Instead of attending school, you and your friends have decided to spend the afternoon at the beach. Unfortunately, one of your classmates${classmate.cm ? `, ${classmate.cm.first},` : ""} posts photos online.`,
  choices: [
    [
      "Enjoy the beach",
      () => {
        skFx({
          Happiness: 7,
          Health: 1,
        });
        if (skCaught(0.35)) {
          skDet("skipping school");
          return "The school saw the beach photos and gave me detention.";
        } else {
          return "I spent a day at the beach instead of going to school.";
        }
      },
    ],
    [
      "Ask them to delete the photos",
      () => {
        if (chance(0.6)) {
          skR(classmate.cm, -2);
          return `${classmate.cm ? classmate.cm.first : "My classmate"} deleted the beach photos.`;
        }
        skDet("skipping school");
        return "The beach photos were already all over school.";
      },
    ],
    [
      "Go home immediately",
      () => {
        if (skCaught(0.15)) {
          skDet("skipping school");
          return "I left the beach, but I was already in the photos.";
        }
        return "I left the beach before anyone could tag me.";
      },
    ],
    [
      "Post your own photos",
      () => {
        skP(rint(4, 8));
        skFx({
          Happiness: 5,
        });
        if (skCaught(0.65)) {
          skDet("skipping school");
          return "I posted my own beach photos and the school saw them.";
        } else {
          return "I posted my own beach photos. Everyone thought I was so cool.";
        }
      },
    ],
  ],
}));
SK("house", "Home Alone", [8, 18], "conf", HAS_PAR, (parent) => ({
  ...skWho(parent.par),
  desc: `You stayed home from school without telling anyone. Suddenly, you hear ${parent.parName}, unlocking the front door much earlier than expected!`,
  choices: [
    [
      "Hide in a closet",
      () => {
        if (skCaught(0.4)) {
          skR(parent.par, -8);
          skDet("skipping school");
          return `My ${parent.mom} found me hiding in the closet.`;
        }
        return `I hid in the closet until my ${parent.mom} left.`;
      },
    ],
    [
      "Pretend you're asleep",
      () => {
        if (chance(0.45)) {
          skFx({
            Happiness: 2,
          });
          return `I pretended to be asleep and my ${parent.mom} thought I was sick.`;
        }
        skR(parent.par, -6);
        skDet("skipping school");
        return `My ${parent.mom} didn't believe I was sick.`;
      },
    ],
    [
      "Explain yourself",
      () => {
        skR(parent.par, -4);
        if (chance(0.5)) {
          return `I told my ${parent.mom} I'd skipped school. ${skPr(parent.par).He} let it slide this once.`;
        } else {
          skDet("skipping school");
          return `I told my ${parent.mom} I'd skipped school, and ${skPr(parent.par).he} called the school.`;
        }
      },
    ],
    [
      "Escape through another exit",
      () => {
        if (skCaught(0.5)) {
          skR(parent.par, -10);
          skDet("skipping school");
          return `My ${parent.mom} caught me climbing out the window.`;
        }
        skFx({
          Happiness: 3,
        });
        return "I climbed out the back window before anyone saw me.";
      },
    ],
  ],
}));
SK("money", "Money for Lunch", [8, 18], "fun", HAS_PAR, (parent) => {
  const price = localPrice(rint(2, 4) * 5);
  return {
    ...skWho(parent.par),
    desc: `${capFirst(parent.parName)}, gave you money for school lunch, but since you skipped school today, you still have the cash.<br><br>Lunch money: ${usd(price)}`,
    choices: [
      [
        "Keep the money",
        () => {
          skCash(price);
          return `I kept the ${usd(price)} lunch money.`;
        },
      ],
      [
        "Buy snacks",
        () => {
          skFx({
            Happiness: 4,
            Health: -1,
          });
          return "I spent my lunch money on snacks.";
        },
      ],
      [
        "Return it",
        () => {
          skR(parent.par, 6);
          return `I gave my lunch money back to my ${parent.mom}.`;
        },
      ],
      [
        "Spend it on games",
        () => {
          skFx({
            Happiness: 5,
          });
          if (chance(0.35)) {
            skR(parent.par, -8);
            return `I spent my lunch money at the arcade. My ${parent.mom} found out and grounded me.`;
          } else {
            return "I spent my lunch money at the arcade.";
          }
        },
      ],
    ],
  };
});
SK("teacher", "Teacher Encounter", [8, 18], "conf", null, (teacher) => ({
  ...skWho(teacher.tch),
  desc: `You skipped class to wander around town, but you unexpectedly run into your teacher, ${teacher.tch.title}, who is out running errands.`,
  choices: [
    [
      "Pretend to be someone else",
      () => {
        if (chance(0.3)) {
          return `I pretended to be someone else, and ${teacher.tch.title} bought it.`;
        }
        skR(teacher.tch, -6);
        skDet("skipping school");
        return `${teacher.tch.title} recognized me right away.`;
      },
    ],
    [
      "Explain yourself",
      () => {
        skR(teacher.tch, 2);
        if (chance(0.5)) {
          return `I explained myself to ${teacher.tch.title}, who let me off with a warning.`;
        } else {
          skDet("skipping school");
          return `I explained myself to ${teacher.tch.title}, but I still got detention.`;
        }
      },
    ],
    [
      "Run away",
      () => {
        if (skCaught(0.45)) {
          skR(teacher.tch, -8);
          skDet("skipping school");
          return `I ran from ${teacher.tch.title}, but ${skPr(teacher.tch).he} reported me anyway.`;
        }
        return `I ran away from ${teacher.tch.title}.`;
      },
    ],
    [
      "Ask them not to tell",
      () => {
        if (chance((teacher.tch.rel ?? 50) / 140)) {
          skR(teacher.tch, -2);
          return `${teacher.tch.title} agreed not to tell anyone.`;
        }
        skDet("skipping school");
        return `I begged ${teacher.tch.title} not to tell, but ${skPr(teacher.tch).he} reported me.`;
      },
    ],
  ],
}));
SK("lying", "Fake Doctor's Note", [12, 18], "disc", null, (who) => ({
  ...skWho(who.cm),
  desc: `After skipping school, you realize the attendance office wants written proof that you were sick. A classmate${who.cm ? `, ${who.cm.first},` : ""} suggests using a fake doctor's note.`,
  choices: [
    [
      "Submit the fake note",
      () => {
        if (chance(0.5)) {
          skAttend();
          return "I handed in a fake doctor's note and the attendance office accepted it.";
        }
        skSuspend();
        return "The attendance office spotted my fake doctor's note.";
      },
    ],
    [
      "Admit you skipped",
      () => {
        skDet("skipping school");
        return "I admitted to the attendance office that I skipped school.";
      },
    ],
    [
      "Ask your parent for help",
      () => {
        if (who.par && chance(0.4)) {
          skR(who.par, -2);
          skAttend();
          return `My ${who.mom} wrote a note excusing my absence.`;
        }
        if (who.par) {
          skR(who.par, -8);
        }
        skDet("skipping school");
        return `My ${who.mom} refused to cover for me.`;
      },
    ],
    [
      "Ignore the request",
      () => {
        skGradRisk(1);
        skG(-2);
        return "I ignored the attendance office. My unexcused absence stayed on my record.";
      },
    ],
  ],
}));
SK(
  "dog",
  "Walking the Dog",
  [8, 18],
  "fun",
  () => state.pets.some((pet) => pet.species === "Dog" && !pet.dead),
  (parent) => {
    const dog = state.pets.find((pet) => pet.species === "Dog" && !pet.dead);
    return {
      desc: `You decided to skip school and take your dog, ${dog.name}, for an unusually long walk. A neighbor recognizes you and asks why you're not in class.`,
      choices: [
        [
          "Say you're on vacation",
          () => {
            skR(dog, 6);
            if (chance(0.55)) {
              return "I told the neighbor I was on vacation. They believed me.";
            } else {
              if (parent.par) {
                skR(parent.par, -6);
              }
              return "The neighbor told my parents they saw me walking the dog during school.";
            }
          },
        ],
        [
          "Tell the truth",
          () => {
            skR(dog, 6);
            if (chance(0.6)) {
              if (parent.par) {
                skR(parent.par, -7);
              }
              return `The neighbor told my ${parent.mom} I was skipping school.`;
            } else {
              return "I told the neighbor the truth. They laughed it off.";
            }
          },
        ],
        [
          "Quickly leave",
          () => {
            skR(dog, 4);
            return `I hurried home with ${dog.name}.`;
          },
        ],
        [
          "Ask them to keep quiet",
          () => {
            skR(dog, 6);
            if (chance(0.5)) {
              return "The neighbor promised to keep my secret.";
            } else {
              if (parent.par) {
                skR(parent.par, -7);
              }
              return "The neighbor told my parents anyway.";
            }
          },
        ],
      ],
    };
  },
);
SK("bike", "Bicycle Escape", [10, 18], "conf", null, (principal) => ({
  ...skWho(principal.prin),
  desc: `You skipped school and went for a bicycle ride. Suddenly, you spot your principal, ${principal.prin.title}, driving down the street toward you!`,
  choices: [
    [
      "Pedal away",
      () => {
        skFx({
          Health: 1,
        });
        if (skCaught(0.4)) {
          skOffice("skipping school");
          return `I pedaled away, but ${principal.prin.title} recognized my bike.`;
        } else {
          return "I pedaled away as fast as I could and escaped.";
        }
      },
    ],
    [
      "Turn onto another street",
      () => {
        if (skCaught(0.25)) {
          skOffice("skipping school");
          return `${principal.prin.title} followed me down the side street.`;
        }
        return "I turned down a side street before the principal saw me.";
      },
    ],
    [
      "Stop and explain",
      () => {
        skR(principal.prin, 2);
        skDet("skipping school");
        return `I stopped my bike and explained myself to ${principal.prin.title}.`;
      },
    ],
    [
      "Wave at the principal",
      () => {
        skR(principal.prin, -5);
        skOffice("skipping school");
        return `I waved at the principal, ${principal.prin.title}, while skipping school.`;
      },
    ],
  ],
}));
SK("cake", "Birthday Excuse", [8, 18], "conf", HAS_PAR, (who) => ({
  ...skWho(who.tch),
  desc: `You skipped school because you wanted to celebrate your birthday your own way, but your teacher, ${who.tch.title}, contacts your parents asking where you are.`,
  choices: [
    [
      "Claim your family gave permission",
      () => {
        if (chance(0.4)) {
          skFx({
            Happiness: 5,
          });
          return "I said my family let me take my birthday off, and everyone believed me.";
        }
        skR(who.par, -6);
        skDet("skipping school");
        return `${who.tch.title} called my ${who.mom}, who said I never had permission.`;
      },
    ],
    [
      "Admit you wanted the day off",
      () => {
        if (chance(0.5)) {
          skR(who.par, 2);
          skFx({
            Happiness: 4,
          });
          return `My ${who.mom} let my birthday skip slide.`;
        }
        skR(who.par, -5);
        skDet("skipping school");
        return `My ${who.mom} wasn't happy I skipped school for my birthday.`;
      },
    ],
    [
      "Ignore everyone",
      () => {
        skGradRisk(1);
        skR(who.par, -6);
        skR(who.tch, -4);
        skFx({
          Happiness: 3,
        });
        return "I ignored everyone and celebrated my birthday my own way.";
      },
    ],
    [
      "Promise to make up missed work",
      () => {
        skR(who.tch, 4);
        skG(-1);
        return `I promised ${who.tch.title} I'd make up the work I missed on my birthday.`;
      },
    ],
  ],
}));
SK("sleep", "Overslept", [8, 18], "fun", null, (parent) => ({
  desc: "You accidentally slept through your alarm and woke up several hours after school started. You now have to decide whether attending is worth the trouble.",
  choices: [
    [
      "Go to school late",
      () => {
        skAttend();
        skG(-1);
        return "I overslept and went to school late.";
      },
    ],
    [
      "Sleep all day",
      () => {
        skFx({
          Happiness: 5,
          Health: 1,
        });
        skG(-rint(2, 4));
        return "I overslept and decided to sleep the whole day.";
      },
    ],
    [
      "Pretend you're sick",
      () => {
        if (chance(0.55)) {
          return "I overslept and pretended to be sick. Nobody suspected a thing.";
        }
        skDet("skipping school");
        return "I pretended to be sick after oversleeping, but my school found out.";
      },
    ],
    [
      "Ask your parent what to do",
      () => {
        skAttend();
        if (parent.par) {
          skR(parent.par, 2);
        }
        if (parent.par) {
          return `My ${parent.mom} drove me to school.`;
        } else {
          return "I went to school late.";
        }
      },
    ],
  ],
}));
SK(
  "handshake",
  "Best Friend's Idea",
  [10, 18],
  "fun",
  () => state.friends.some((buddy) => buddy.best && !buddy.away),
  (ctx) => {
    const friend = state.friends.find((buddy) => buddy.best && !buddy.away);
    const pronouns = skPr(friend);
    return {
      ...skWho(friend),
      desc: `Your best friend, ${friend.first}, begs you to skip class with ${pronouns.him} because ${pronouns.he} doesn't want to be alone. ${pronouns.He} insists you owe ${pronouns.him} a favor.`,
      choices: [
        [
          "Skip together",
          () => {
            skR(friend, 8);
            skFx({
              Happiness: 5,
            });
            skG(-2);
            if (skCaught(0.3)) {
              skDet("skipping class");
              return `I skipped class with ${friend.first}, but we got caught.`;
            } else {
              return `I skipped class with my best friend, ${friend.first}.`;
            }
          },
        ],
        [
          "Refuse politely",
          () => {
            skAttend();
            skR(friend, -2);
            return `I politely told ${friend.first} I couldn't skip class.`;
          },
        ],
        [
          "Argue",
          () => {
            skAttend();
            skR(friend, -10);
            return `I argued with ${friend.first} about skipping class.`;
          },
        ],
        [
          "Suggest meeting after school",
          () => {
            skAttend();
            skR(friend, 3);
            return `I convinced ${friend.first} to hang out after school instead.`;
          },
        ],
      ],
    };
  },
);
SK("camera", "Caught on Camera", [12, 18], "disc", null, (who) => ({
  ...skWho(who.prin),
  angry: true,
  desc: `You thought nobody noticed you leaving school early, but a security camera recorded everything. The principal, ${who.prin.title}, now wants an explanation.`,
  choices: [
    [
      "Admit it",
      () => {
        if (chance(0.4)) {
          skR(who.prin, 2);
          return `I admitted it and ${who.prin.title} let me off with a warning.`;
        }
        skDet("leaving school early");
        return `I admitted to ${who.prin.title} that I left school early.`;
      },
    ],
    [
      "Deny it",
      () => {
        skR(who.prin, -10);
        if (chance(0.5)) {
          skSuspend();
          return `I denied it even though ${who.prin.title} had me on camera.`;
        } else {
          skDet("lying to the principal");
          return "I denied leaving school, but the camera footage was clear.";
        }
      },
    ],
    [
      "Blame a misunderstanding",
      () => {
        if (chance(0.4)) {
          return `I convinced ${who.prin.title} it was all a misunderstanding.`;
        }
        skDet("leaving school early");
        return `${who.prin.title} didn't believe it was a misunderstanding.`;
      },
    ],
    [
      "Apologize",
      () => {
        skR(who.prin, 5);
        skR(who.tch, 3);
        if (chance(0.5)) {
          return `I apologized to ${who.prin.title}, who let me off with a warning.`;
        } else {
          skDet("leaving school early");
          return `I apologized to ${who.prin.title}, but still got detention.`;
        }
      },
    ],
  ],
}));
SK("siren", "School Lockdown Confusion", [10, 18], "rare", null, (who) => ({
  desc: "While skipping class outside the campus, you receive a message telling students to remain in their classrooms because of a school safety lockdown.",
  choices: [
    [
      "Follow official safety instructions",
      () => {
        skFx({
          Smarts: 1,
        });
        return "I followed the official safety instructions during the school lockdown. Everyone was safe.";
      },
    ],
    [
      "Contact your parents",
      () => {
        if (who.par) {
          skR(who.par, chance(0.5) ? 5 : -4);
          return `I called my ${who.mom} during the school lockdown. ${skPr(who.par).He} was relieved I was safe, but upset I'd skipped.`;
        }
        return "I called home during the school lockdown.";
      },
    ],
    [
      "Contact the school office",
      () => {
        skR(who.prin, 3);
        skDet("skipping class");
        return "I called the school office. They told me where to go, and gave me detention for skipping.";
      },
    ],
    [
      "Ignore the message",
      () => {
        skR(who.prin, -10);
        skSuspend();
        return "I ignored the school lockdown message.";
      },
    ],
  ],
}));
SK("icecream", "Ice Cream Break", [8, 18], "conf", null, (teacher) => ({
  ...skWho(teacher.tch),
  desc: `You skipped school to visit an ice cream shop. As you pay, your teacher, ${teacher.tch.title}, walks in with another member of the school staff.`,
  choices: [
    [
      "Hide behind the menu",
      () => {
        if (skCaught(0.35)) {
          skDet("skipping school");
          return `${teacher.tch.title} spotted me behind the menu.`;
        }
        skFx({
          Happiness: 3,
        });
        return "I hid behind the menu until my teacher left.";
      },
    ],
    [
      "Leave immediately",
      () => {
        if (skCaught(0.3)) {
          skDet("skipping school");
          return `${teacher.tch.title} saw me running out of the ice cream shop.`;
        }
        return "I left the ice cream shop before my teacher noticed me.";
      },
    ],
    [
      "Offer an explanation",
      () => {
        skR(teacher.tch, 2);
        if (chance(0.4)) {
          return `I explained myself to ${teacher.tch.title}, who let it go.`;
        } else {
          skDet("skipping school");
          return `I explained myself to ${teacher.tch.title}, but I still got detention.`;
        }
      },
    ],
    [
      "Continue eating",
      () => {
        skFx({
          Happiness: 5,
        });
        if (skCaught(0.6)) {
          skR(teacher.tch, -6);
          skDet("skipping school");
          return `I kept eating my ice cream right in front of ${teacher.tch.title}.`;
        } else {
          return "I kept eating my ice cream. My teacher somehow never noticed.";
        }
      },
    ],
  ],
}));
SK("coaster", "Amusement Park Escape", [12, 18], "fun", null, (classmate) => ({
  ...skWho(classmate.cm),
  desc: `You and some classmates skipped school to visit an amusement park. One of the students${classmate.cm ? `, ${classmate.cm.first},` : ""} wants to upload a group photo with the school's location tagged.`,
  choices: [
    [
      "Let them upload it",
      () => {
        skFx({
          Happiness: 6,
        });
        skP(5);
        if (skCaught(0.7)) {
          skDet("skipping school");
          return "The amusement park photo went viral at school and we all got detention.";
        } else {
          return "Our amusement park photo got tons of likes.";
        }
      },
    ],
    [
      "Ask them not to",
      () => {
        skR(classmate.cm, -2);
        skFx({
          Happiness: 4,
        });
        if (skCaught(0.15)) {
          skDet("skipping school");
          return "We still got caught skipping school for the amusement park.";
        } else {
          return "I talked everyone out of posting our amusement park photo.";
        }
      },
    ],
    [
      "Leave the group",
      () => {
        skR(classmate.cm, -6);
        skP(-2);
        return "I left the group at the amusement park.";
      },
    ],
    [
      "Enjoy the rides anyway",
      () => {
        skFx({
          Happiness: 8,
        });
        if (skCaught(0.4)) {
          skDet("skipping school");
          return "I rode every ride at the amusement park, but the school found out.";
        } else {
          return "I spent the day on roller coasters instead of at school.";
        }
      },
    ],
  ],
}));
SK(
  "broom",
  "Detention Disaster",
  [8, 18],
  "disc",
  (school) => (school.trouble || 0) >= 1,
  (teacher) => ({
    ...skWho(teacher.tch),
    desc: `Your teacher, ${teacher.tch.title}, has assigned you detention because of your previous absences. However, you've been invited to hang out with friends at the same time.`,
    choices: [
      [
        "Attend detention",
        () => {
          skR(teacher.tch, 4);
          const school = state.school;
          school.trouble = Math.max(0, (school.trouble || 0) - 1);
          return "I served my detention.";
        },
      ],
      [
        "Skip detention",
        () => {
          skFx({
            Happiness: 4,
          });
          skR(teacher.tch, -8);
          if (skCaught(0.6)) {
            skSuspend();
            return "I skipped detention to hang out with friends.";
          } else {
            return "I skipped detention and nobody noticed.";
          }
        },
      ],
      [
        "Ask to reschedule",
        () => {
          if (chance(0.5)) {
            skR(teacher.tch, 1);
            return `${teacher.tch.title} let me reschedule my detention.`;
          }
          skR(teacher.tch, -3);
          return `${teacher.tch.title} refused to reschedule my detention.`;
        },
      ],
      [
        "Refuse punishment",
        () => {
          skR(teacher.tch, -12);
          skOffice("refusing detention");
          return `I told ${teacher.tch.title} I wasn't going to detention.`;
        },
      ],
    ],
  }),
);
SK("car", "Parent Drives Past", [10, 18], "conf", HAS_PAR, (parent) => ({
  ...skWho(parent.par),
  desc: `You were walking through town during school hours when you suddenly saw ${parent.parName}'s car approaching an intersection.`,
  choices: [
    [
      "Hide behind a building",
      () => {
        if (skCaught(0.3)) {
          skR(parent.par, -8);
          return `My ${parent.mom} saw me duck behind a building.`;
        }
        return `I hid behind a building until my ${parent.mom}'s car passed.`;
      },
    ],
    [
      "Act naturally",
      () => {
        if (skCaught(0.5)) {
          skR(parent.par, -8);
          return `My ${parent.mom} recognized me walking around town.`;
        }
        return `I acted natural and my ${parent.mom} drove right past.`;
      },
    ],
    [
      "Run",
      () => {
        if (skCaught(0.6)) {
          skR(parent.par, -10);
          return `My ${parent.mom} saw me running away from the car.`;
        }
        return `I ran before my ${parent.mom} could see me.`;
      },
    ],
    [
      "Wave hello",
      () => {
        skR(parent.par, -10);
        skDet("skipping school");
        return `I waved at my ${parent.mom} while skipping school.`;
      },
    ],
  ],
}));
SK(
  "chat",
  "Group Chat Leak",
  [12, 18],
  "disc",
  (school) => school.classmates.length > 0,
  (classmate) => ({
    ...skWho(classmate.cm),
    desc: `A classmate${classmate.cm ? `, ${classmate.cm.first},` : ""} accidentally shared screenshots of your group's plan to skip school. The screenshots have reached several teachers.`,
    choices: [
      [
        "Admit your involvement",
        () => {
          skDet("skipping school");
          return "I admitted I was part of the plan to skip school.";
        },
      ],
      [
        "Deny everything",
        () => {
          if (chance(0.4)) {
            return "I denied everything and got away with it.";
          }
          skSuspend();
          return "I denied everything, but my messages were in the screenshots.";
        },
      ],
      [
        "Apologize to the group",
        () => {
          skP(3);
          S_rel(classmate);
          skDet("skipping school");
          return "I apologized to the group chat for getting everyone in trouble.";
        },
      ],
      [
        "Blame the person who leaked it",
        () => {
          skR(classmate.cm, -12);
          skP(-2);
          skDet("skipping school");
          return `I blamed ${classmate.cm ? classmate.cm.first : "the leaker"} for leaking our plans.`;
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
SK("basketball", "Basketball Instead", [10, 18], "fun", null, (ctx) => ({
  who: "Police Officer",
  av: "1f46e",
  desc: "You skipped school to play basketball with friends at a nearby court. A local police officer stops to watch your game and asks whether school is out.",
  choices: [
    [
      "Tell the truth",
      () => {
        if (chance(0.5)) {
          skDet("skipping school");
          return "I told the police officer the truth, and he called my school.";
        }
        return "I told the police officer the truth. He told me to go back to school.";
      },
    ],
    [
      "Pretend it's a holiday",
      () => {
        if (chance(0.5)) {
          skFx({
            Happiness: 3,
          });
          return "I told the police officer it was a holiday. He believed me.";
        }
        skDet("skipping school");
        return "The police officer didn't believe it was a holiday.";
      },
    ],
    [
      "Continue playing",
      () => {
        skFx({
          Happiness: 5,
          Health: 3,
        });
        if (skCaught(0.35)) {
          skDet("skipping school");
          return "I kept playing basketball, so the officer called my school.";
        } else {
          return "I kept playing basketball and the officer left.";
        }
      },
    ],
    ["Leave", () => "I left the basketball court."],
  ],
}));
SK("mic", "Street Performer", [12, 18], "fun", null, (ctx) => ({
  desc: "While skipping school downtown, you find a street performer attracting a large audience. They invite you to join their performance!",
  choices: [
    [
      "Perform with them",
      () => {
        if (chance(0.6)) {
          skFx({
            Happiness: 7,
            Looks: 1,
          });
          skP(3);
          return "I performed with a street performer downtown and the crowd loved it!";
        }
        skFx({
          Happiness: -3,
        });
        return "I performed with a street performer and completely bombed.";
      },
    ],
    [
      "Watch quietly",
      () => {
        skFx({
          Happiness: 2,
        });
        return "I watched a street performer downtown.";
      },
    ],
    ["Decline", () => "I declined to perform with a street performer."],
    [
      "Attempt to steal the spotlight",
      () => {
        if (chance(0.4)) {
          skP(6);
          skFx({
            Happiness: 5,
          });
          return "I stole the spotlight from a street performer. The crowd went wild!";
        }
        skP(-4);
        skFx({
          Happiness: -4,
        });
        return "I tried to steal the spotlight from a street performer and got booed.";
      },
    ],
  ],
}));
SK("book", "Library Hideout", [10, 18], "fun", null, (ctx) => ({
  desc: "You decide to skip school and hide in the public library. A librarian notices that you're supposed to be attending classes.",
  choices: [
    [
      "Explain you're studying independently",
      () => {
        if (chance(0.55)) {
          skFx({
            Smarts: 2,
          });
          return "I told the librarian I was studying independently. She left me alone.";
        }
        skDet("skipping school");
        return "The librarian called my school.";
      },
    ],
    [
      "Read books",
      () => {
        skFx({
          Smarts: +rint(2, 4),
        });
        if (skCaught(0.25)) {
          skDet("skipping school");
          return "I read books at the library all day, but the librarian reported me.";
        } else {
          return "I spent the whole school day reading at the library.";
        }
      },
    ],
    ["Leave", () => "I left the library before the librarian could ask questions."],
    [
      "Lie about your schedule",
      () => {
        if (chance(0.45)) {
          return "I lied to the librarian about my schedule, and she believed me.";
        }
        skDet("skipping school");
        return "The librarian checked my story and reported me.";
      },
    ],
  ],
}));
SK("cupcake", "Bakery Trip", [8, 18], "fun", null, (ctx) => ({
  desc: "You skipped class to buy pastries from a bakery. The employee recognizes your school uniform and starts asking questions.",
  choices: [
    [
      "Say it's a teacher workday",
      () => {
        if (chance(0.55)) {
          skFx({
            Happiness: 3,
          });
          return "I told the bakery employee it was a teacher workday. They believed me.";
        }
        skDet("skipping school");
        return "The bakery employee called my school.";
      },
    ],
    [
      "Tell the truth",
      () => {
        if (chance(0.4)) {
          skDet("skipping school");
          return "The bakery employee reported me for skipping school.";
        }
        return "I told the bakery employee the truth. They laughed and gave me a free cookie.";
      },
    ],
    [
      "Buy your pastries and leave",
      () => {
        skCash(-Math.min(state.money, localPrice(6)));
        skFx({
          Happiness: 4,
        });
        return "I bought pastries and left the bakery.";
      },
    ],
    [
      "Ask them not to tell anyone",
      () => {
        if (chance(0.6)) {
          return "The bakery employee promised not to tell anyone.";
        }
        skDet("skipping school");
        return "The bakery employee told my school anyway.";
      },
    ],
  ],
}));
SK(
  "broken",
  "Betrayed by a Friend",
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
      desc: `You skipped school with your close friend, ${friend.first}, but ${pronouns.he} returned early and told a teacher that you convinced ${pronouns.him} to leave!`,
      choices: [
        [
          "Confront your friend",
          () => {
            skR(friend, -10);
            return `I confronted ${friend.first} for ratting me out.`;
          },
        ],
        [
          "Forgive them",
          () => {
            skR(friend, chance(0.6) ? 4 : -2);
            skFx({
              Happiness: -2,
            });
            return `I forgave ${friend.first} for betraying me.`;
          },
        ],
        [
          "Explain the truth to the principal",
          () => {
            skR(who.prin, 3);
            skDet("skipping school");
            return `I told ${who.prin.title} the truth about skipping school with ${friend.first}.`;
          },
        ],
        [
          "End the friendship",
          () => {
            if (isFriend) {
              frEnd(friend);
            } else {
              friend.rel = 0;
            }
            return `I ended my friendship with ${friend.first}.`;
          },
        ],
      ],
    };
  },
);
SK(
  "telephone",
  "The Principal Calls",
  [8, 18],
  "disc",
  (school) => (school.skips || 0) >= 3,
  (who) => ({
    ...skWho(who.prin),
    desc: `Your school principal, ${who.prin.title}, personally calls your home because you've been absent without permission several times this year.`,
    choices: [
      [
        "Apologize",
        () => {
          skR(who.prin, 5);
          const school = state.school;
          school.trouble = Math.max(0, (school.trouble || 0) - 1);
          return `I apologized to ${who.prin.title} for all my absences.`;
        },
      ],
      [
        "Promise to attend regularly",
        () => {
          state.school.promise = state.age;
          skR(who.prin, 3);
          return `I promised ${who.prin.title} I would attend school every day.`;
        },
      ],
      [
        "Argue",
        () => {
          skR(who.prin, -10);
          if (chance(0.5)) {
            skSuspend();
            return `I argued with ${who.prin.title} over the phone.`;
          } else {
            skDet("arguing with the principal");
            return `I argued with ${who.prin.title} over the phone.`;
          }
        },
      ],
      [
        "Refuse to speak",
        () => {
          if (who.par) {
            skR(who.par, -10);
          }
          skR(who.prin, -5);
          return `I refused to talk to ${who.prin.title}, so my ${who.mom} had to.`;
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
  say(`${title} gave me detention for insulting ${objPronoun}.`);
  queuePopup(() =>
    eduCard({
      icon: "23f0",
      title: "Detention",
      lead: `${title} gave you detention for insulting ${objPronoun}!`,
      rows: [
        ["Reason", "Insulting a teacher"],
        ["Length", `${hours} hour${hours > 1 ? "s" : ""} after school`],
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
      say(`I was expelled from ${school.name}.`);
      queuePopup(() =>
        eduCard({
          icon: "1f97e",
          title: "Expelled",
          lead: `You have been expelled from ${school.name} for disciplinary issues! You'll have to start at a new school next year.`,
          rows: [
            ["Reason", "Disciplinary"],
            ["Back At School", "Next year"],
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
      say(`I was suspended from ${school.name}.`);
      queuePopup(() =>
        eduCard({
          icon: "1f6ab",
          title: "Suspended",
          lead: `You have been suspended from ${school.name} for disciplinary issues!`,
          rows: [
            ["Reason", "Disciplinary"],
            ["Length", `${rint(2, 5)} days`],
          ],
        }),
      );
      return parentArgument("suspend");
    }
    say("I got detention.");
    school.grades = clamp(school.grades - 2);
    if (suspend || chance(0.5)) {
      parentArgument("office");
    }
  }
}
SK(
  "hospital",
  "Unexpected Hospital Visit",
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
      desc: `You skipped school, only to learn that your ${kinLabel}, was taken to the hospital. You now have to decide whether to visit them.`,
      choices: [
        [
          "Visit the hospital",
          () => {
            skR(kin, 12);
            skFx({
              Happiness: -2,
            });
            return `I visited my ${kinLabel}, in the hospital.`;
          },
        ],
        [
          "Call them",
          () => {
            skR(kin, 5);
            return `I called my ${kinLabel}, in the hospital.`;
          },
        ],
        [
          "Continue enjoying your day",
          () => {
            skR(kin, -12);
            skFx({
              Happiness: 2,
            });
            return `I kept enjoying my day off instead of visiting my ${kinLabel}, in the hospital.`;
          },
        ],
        [
          "Go home",
          () => {
            skR(kin, -3);
            return "I went home instead of visiting the hospital.";
          },
        ],
      ],
    };
  },
);
SK(
  "grad",
  "Graduation Warning",
  [14, 18],
  "disc",
  (school) => (school.absent || 0) >= 4,
  (principal) => ({
    who: "School Counselor",
    av: "1f9d1",
    desc: "Your school counselor warns you that your repeated absences may prevent you from graduating on time.",
    choices: [
      [
        "Promise to attend school",
        () => {
          state.school.promise = state.age;
          if (chance(0.6)) {
            skGradRisk(-2);
            return "I promised my school counselor I would start attending school.";
          } else {
            return "I promised my counselor I'd attend, but she didn't look convinced.";
          }
        },
      ],
      [
        "Ask for extra assignments",
        () => {
          skG(rint(3, 6));
          skGradRisk(-1);
          skFx({
            Smarts: 1,
            Happiness: -2,
          });
          return "I asked my school counselor for extra assignments to catch up.";
        },
      ],
      [
        "Ignore the warning",
        () => {
          skGradRisk(2);
          return "I ignored my school counselor's warning about graduating.";
        },
      ],
      [
        "Argue with the counselor",
        () => {
          skGradRisk(1);
          skR(principal.prin, -5);
          return "I argued with my school counselor about my absences.";
        },
      ],
    ],
  }),
);
SK(
  "family",
  "Parent-Teacher Meeting",
  [8, 18],
  "disc",
  (school) => HAS_PAR() && (school.skips || 0) >= 2,
  (who) => ({
    ...skWho(who.par),
    angry: true,
    desc: `Your school has arranged a meeting with your parents because of your frequent unexplained absences. ${capFirst(who.parName)}, demands to know why you've been skipping.`,
    choices: [
      [
        "Admit everything",
        () => {
          skR(who.par, -4);
          skR(who.tch, 4);
          return "I admitted everything at the parent-teacher meeting.";
        },
      ],
      [
        "Blame your classmates",
        () => {
          skR(who.cm, -8);
          skR(who.par, -3);
          if (chance(0.5)) {
            return `I blamed ${who.cm ? who.cm.first : "my classmates"} for my absences.`;
          } else {
            skDet("skipping school");
            return "I blamed my classmates, but nobody believed me.";
          }
        },
      ],
      [
        "Promise to change",
        () => {
          state.school.promise = state.age;
          skR(who.par, 3);
          return `I promised my ${who.mom} and ${who.tch.title} that I would change.`;
        },
      ],
      [
        "Refuse to explain",
        () => {
          skR(who.par, -10);
          skR(who.tch, -8);
          skDet("refusing to explain my absences");
          return "I refused to explain my absences at the parent-teacher meeting.";
        },
      ],
    ],
  }),
);
SK("busstop", "Wrong Bus", [8, 18], "fun", null, (parent) => ({
  desc: "You boarded the wrong bus on your way to school and ended up in an unfamiliar part of town. You're now considering whether to make your way back or skip the day.",
  choices: [
    [
      "Find a bus back to school",
      () => {
        skAttend();
        skG(-1);
        return "I took the wrong bus and arrived at school late.";
      },
    ],
    [
      "Call your parent",
      () => {
        skAttend();
        if (parent.par) {
          skR(parent.par, chance(0.6) ? 3 : -3);
        }
        if (parent.par) {
          return `My ${parent.mom} picked me up and drove me to school.`;
        } else {
          return "I made it back to school.";
        }
      },
    ],
    [
      "Explore the area",
      () => {
        skFx({
          Happiness: 5,
        });
        skG(-2);
        return "I took the wrong bus and spent the day exploring a new part of town.";
      },
    ],
    [
      "Ask someone for directions",
      () => {
        if (chance(0.65)) {
          skAttend();
          return "A stranger gave me directions and I made it to school.";
        }
        skFx({
          Happiness: -2,
        });
        return "I asked for directions, but I got even more lost and missed school.";
      },
    ],
  ],
}));
SK("cat", "Stray Cat", [8, 18], "fun", null, (ctx, extra) => ({
  desc: "While skipping school, you notice a hungry stray cat sitting outside a convenience store. It follows you down the sidewalk.",
  choices: [
    [
      "Give it some food",
      () => {
        skFx({
          Happiness: 4,
        });
        return "I bought food for a hungry stray cat.";
      },
    ],
    [
      "Try to adopt it",
      (run) => {
        const catList = PETS.filter((template) => template.sp === "Cat" && !/x/.test(template.w));
        if (!catList.length) {
          return "I tried to take the stray cat home, but it ran off.";
        }
        if (state.age < 15 && ctx.par && chance(0.5)) {
          skR(ctx.par, -2);
          return `My ${ctx.mom} wouldn't let me keep the stray cat.`;
        }
        const cat = makePet(any(catList), "shelter");
        cat.price = 0;
        cat.rel = rint(25, 45);
        state.pets.push(cat);
        skFx({
          Happiness: 8,
        });
        run(() => petNameCard(cat));
        return `I adopted a stray cat and named ${pHim(cat)} ${cat.name}.`;
      },
    ],
    [
      "Pet it",
      () => {
        if (chance(0.75)) {
          skFx({
            Happiness: 4,
          });
          return "I petted a friendly stray cat.";
        }
        skFx({
          Health: -2,
        });
        return "I tried to pet a stray cat and it scratched me.";
      },
    ],
    ["Ignore it", () => "I ignored a stray cat."],
  ],
}));
SK("joystick", "Arcade Tournament", [10, 18], "fun", null, (ctx) => {
  const price = localPrice(100);
  return {
    desc: `Your friends tell you about a video game tournament happening at the local arcade during school hours. The grand prize is ${usd(price)}!`,
    choices: [
      [
        "Enter the tournament",
        () => {
          skG(-2);
          if (chance(0.25)) {
            skCash(price);
            skFx({
              Happiness: 8,
            });
            return `I won the arcade tournament and ${usd(price)}!`;
          } else {
            skFx({
              Happiness: 2,
            });
            return "I entered the arcade tournament and lost.";
          }
        },
      ],
      [
        "Watch your friends",
        () => {
          skFx({
            Happiness: 4,
          });
          skG(-1);
          return "I skipped school to watch my friends at the arcade tournament.";
        },
      ],
      [
        "Return to school",
        () => {
          skAttend();
          return "I skipped the arcade tournament and went back to school.";
        },
      ],
      [
        "Decline and go home",
        () => {
          skFx({
            Happiness: 1,
          });
          return "I went home instead of going to the arcade tournament.";
        },
      ],
    ],
  };
});
SK("rain", "Rainstorm", [8, 18], "rare", null, (parent) => ({
  desc: "You skipped school to spend the day outdoors, but a sudden rainstorm leaves you soaked and stranded far from home.",
  choices: [
    [
      "Run home",
      () => {
        if (chance(0.35)) {
          if (!hasIll("Common Cold")) {
            ills().push({
              name: "Common Cold",
              drain: rint(0, 1),
              known: true,
              heal: state.age + 1,
            });
          }
          skFx({
            Health: -3,
          });
          return "I ran home through the rainstorm and caught a cold.";
        }
        skFx({
          Health: -1,
        });
        return "I ran home through the rainstorm, soaking wet.";
      },
    ],
    ["Find shelter", () => "I found shelter and waited out the rainstorm."],
    [
      "Call your parent",
      () => {
        if (parent.par) {
          skR(parent.par, -5);
          return `My ${parent.mom} picked me up in the rainstorm and found out I skipped school.`;
        }
        return "I called for a ride home.";
      },
    ],
    [
      "Continue walking",
      () => {
        skFx({
          Health: -rint(3, 6),
          Happiness: -3,
        });
        return "I kept walking through the rainstorm and got completely drenched.";
      },
    ],
  ],
}));
SK("moneyfly", "Suspicious Offer", [14, 18], "rare", null, (ctx) => {
  const price = localPrice(50);
  return {
    who: "Stranger",
    av: "1f9d4",
    desc: `While wandering around town instead of attending school, a stranger offers to pay you ${usd(price)} to deliver an unopened package to another person.`,
    choices: [
      ["Refuse", () => "I refused to deliver a suspicious package for a stranger."],
      [
        "Ask what's inside",
        () =>
          chance(0.6)
            ? "I asked the stranger what was in the package. He walked away."
            : 'I asked what was in the package. The stranger just said "don\'t worry about it" and left.',
      ],
      [
        "Report the suspicious offer",
        () => {
          skFx({
            Happiness: 2,
          });
          return "I reported the suspicious stranger to the police.";
        },
      ],
      [
        "Accept",
        () => {
          skCash(price);
          if (chance(0.35)) {
            state.record = (state.record || 0) + 1;
            skFx({
              Happiness: -8,
            });
            skSuspend();
            return `I delivered a package for ${usd(price)}. It was full of drugs, and the police questioned me.`;
          } else {
            return `I delivered a mysterious package for ${usd(price)}.`;
          }
        },
      ],
    ],
  };
});
SK(
  "trophy",
  "Perfect Attendance Ruined",
  [8, 18],
  "rare",
  (school) => (school.yearSkips || 0) === 1 && !(school.lastYearSkips > 0),
  (teacher) => ({
    ...skWho(teacher.tch),
    desc: `You skipped school for the first time this year, completely ruining your perfect attendance record. Your teacher, ${teacher.tch.title}, expresses disappointment in you.`,
    choices: [
      [
        "Apologize",
        () => {
          skR(teacher.tch, 4);
          return `I apologized to ${teacher.tch.title} for ruining my perfect attendance.`;
        },
      ],
      [
        "Ask for another chance",
        () => {
          if (chance(0.5)) {
            skAttend();
            skR(teacher.tch, 2);
            return `${teacher.tch.title} excused my absence.`;
          }
          return `${teacher.tch.title} said rules are rules.`;
        },
      ],
      [
        "Say you don't care",
        () => {
          skR(teacher.tch, -8);
          return `I told ${teacher.tch.title} I didn't care about perfect attendance.`;
        },
      ],
      [
        "Promise to improve",
        () => {
          state.school.promise = state.age;
          skR(teacher.tch, 3);
          return `I promised ${teacher.tch.title} I wouldn't skip again.`;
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
    kind: "School",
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
          .replace(/\{He\}/g, subject === "he" ? "He" : "She")
          .replace(/\{he\}/g, subject);
      this.kind = scene.who === "bully" ? "Bully" : titled ? person.role : "Classmate";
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
                  ? "disrespecting a teacher"
                  : scene.who === "cm" || scene.who === "bully"
                    ? "messing with another student"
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
        desc: fill(scene.d) + "<br><br>What will you do?",
        angry: scene.who === "bully",
        person: {
          look: person.look,
          g: person.g,
          age: personAge(person),
        },
        bars: [["Relationship", person.rel]],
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
  "tells you every day that your face is just so punchable",
  "keeps telling everyone that you smell like old cheese",
  "trips you in the hallway every single morning",
  "keeps stealing your lunch and eating it in front of you",
  "calls you a loser every time you walk past",
  "keeps flicking your ears during class",
  "tells everyone that you still wet the bed",
  "shoved you into a locker in front of the whole class",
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
  const subjectCap = bully.g === "f" ? "She" : "He";
  const objPronoun = bully.g === "f" ? "her" : "him";
  const possPronoun = bully.g === "f" ? "her" : "his";
  this.kind = "Classmate";
  const defender = any(defenders());
  const choices = [];
  if (defender) {
    const relation = relLabel(defender);
    const subjectUp = defender.g === "f" ? "She" : "He";
    choices.push([
      `Tell my ${relation}`,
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
            msg: `I told my ${relation}, ${defender.first}, about my bully, ${bully.first}. ${subjectUp} attacked ${objPronoun} and ${line}.`,
            title: `${subjectUp}'s got my back`,
            text: `Your ${relation} attacked ${bully.first}!<br><br>${subjectUp} ${line}.`,
          };
        }
        defender.rel = clamp((defender.rel ?? 50) - 3);
        return {
          msg: `I told my ${relation}, ${defender.first}, about my bully, ${bully.first}, but ${subjectUp.toLowerCase()} didn't want to get involved.`,
          title: "On your own",
          text: `Your ${relation}, ${defender.first}, told you to handle ${bully.first} yourself.`,
        };
      },
    ]);
  }
  choices.push(
    [
      `Report ${objPronoun} to the principal`,
      () => {
        bully.rel = clamp(bully.rel - 10);
        if (chance(0.5)) {
          return fx(
            {
              Happiness: 3,
            },
            `I reported my bully, ${bully.first}, to the principal. ${subjectCap} got detention.`,
          );
        } else {
          return fx(
            {
              Happiness: -1,
            },
            `I reported my bully, ${bully.first}, to the principal, but nothing happened.`,
          );
        }
      },
    ],
    [
      "Do nothing about it",
      () =>
        fx(
          {
            Happiness: -4,
          },
          `I did nothing about my bully, ${bully.first}.`,
        ),
    ],
    [
      `Attack ${objPronoun}`,
      () => {
        bully.rel = clamp(bully.rel - 15);
        setTimeout(
          () => assaultAfter(bully.first, 0.2, () => schoolTrouble(1, false, "fighting another student")),
          0,
        );
        if (chance(0.5)) {
          return fx(
            {
              Happiness: 6,
            },
            `I attacked my bully, ${bully.first}, and won the fight!`,
          );
        } else {
          hurt();
          pendingHit = {
            text: `You attacked your bully, ${bully.first}, but ${subjectCap.toLowerCase()} ${any(["punched you right in the nose", "shoved you to the ground", "slammed you into a locker", "kicked you in the shin"])}!`,
            dmg: rint(35, 75),
          };
          return fx(
            {
              Health: -8,
              Happiness: -4,
            },
            `I attacked my bully, ${bully.first}, but ${subjectCap.toLowerCase()} beat me up.`,
          );
        }
      },
    ],
  );
  return {
    who: `${bully.first} ${bully.last}`,
    av: "1f466",
    iconSrc: "found/hand-fist.png",
    title: "Bully",
    angry: true,
    desc: `Your classmate, ${bully.first}, ${any(BULLY_TAUNTS)}.<br><br>What will you do?`,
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
  const subjectName = any(["math", "science", "history", "English", "chemistry", "biology"]);
  const possCap = classmate.g === "f" ? "Her" : "His";
  this.kind = "Classmate";
  const outcome = (kind, verb, odds, extra) => {
    const passed = chance(odds);
    return {
      msg: `I ${verb} my classmate, ${classmate.first}, ${kind === "Study buddies" ? "study for" : "cheat on"} an exam. ${subject === "she" ? "She" : "He"} ${passed ? "passed" : "still failed"}.`,
      title: kind,
      text: `You ${verb} your classmate, ${classmate.first}, ${kind === "Study buddies" ? "study for" : "cheat on"} a test.<br><br>${subject === "she" ? "She" : "He"} ${passed ? "passed the exam!" : "still failed the exam."}`,
      bar: [`${possCap} Appreciation`, passed ? rint(70, 100) : rint(20, 55)],
    };
  };
  return {
    who: `${classmate.first} ${classmate.last}`,
    av: "1f466",
    icon: "1f441-fe0f",
    title: "Exam Ethics",
    desc: `Your classmate, ${classmate.first}, tells you that ${subject} is going to fail your ${subjectName} teacher, ${teacher ? teacher.title + "'s" : "teacher's"}, class unless you let ${objPronoun} cheat off of you on the upcoming exam.<br><br>What will you do?`,
    person: {
      look: classmate.look,
      g: classmate.g,
      age: personAge(classmate),
    },
    choices: [
      [
        `Refuse to help ${objPronoun}`,
        () => {
          classmate.rel = clamp(classmate.rel - 8);
          return `I refused to let my classmate, ${classmate.first}, cheat off me.`;
        },
      ],
      [
        `Report ${objPronoun} to the principal`,
        () => {
          classmate.rel = clamp(classmate.rel - 20);
          return fx(
            {
              Smarts: 1,
            },
            `I reported my classmate, ${classmate.first}, to the principal for wanting to cheat.`,
          );
        },
      ],
      [
        `Help ${objPronoun} study instead`,
        () => {
          classmate.rel = clamp(classmate.rel + 8);
          fx(
            {
              Smarts: 1,
            },
            "",
          );
          return outcome("Study buddies", "helped", 0.3 + state.stats.Smarts / 200);
        },
      ],
      [
        `Let ${objPronoun} cheat off me`,
        () => {
          classmate.rel = clamp(classmate.rel + 6);
          if (chance(0.4)) {
            setTimeout(() => schoolTrouble(1, true, "helping a classmate cheat on an exam", true), 0);
            return fx(
              {
                Happiness: -3,
              },
              `I let my classmate, ${classmate.first}, cheat off me on an exam, but we got caught and I was sent to the principal's office.`,
            );
          } else {
            return outcome("You owe me one", "helped", 0.35 + state.stats.Smarts / 250);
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
      kind: "Classmate",
      school: true,
      ok: () => !!state.school,
      make: bullyMake,
    },
    {
      min: 10,
      max: 17,
      kind: "Classmate",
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
  say(`${name}'s parents called the cops on me.`);
  queuePopup(() =>
    notice("What a snitch", `${name}'s parents called the cops on you!`, () => arrest("assault"), true),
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
  "karate chopped",
  "shoved",
  "bonked",
];
const ANTICS = [
  "writing profanity all over your teacher, {t}'s, dry erase board",
  "putting a whoopee cushion on your teacher, {t}'s, chair",
  "hiding a frog in your teacher, {t}'s, desk drawer",
  "shooting spitballs at the back of your teacher, {t}'s, head",
  "putting thumbtacks on your teacher, {t}'s, chair",
  "setting the classroom clock forward an hour",
  "filling your teacher, {t}'s, coffee mug with salt",
  "balancing a bucket of water on top of the classroom door",
  "hacking the classroom smartboard to play memes",
  "eating glue in front of the whole class",
  "flicking boogers at the kids in the front row",
  "throwing all of the dry erase markers in the trash",
  "stealing the answer key from your teacher, {t}'s, desk",
  "hiding a stink bomb under your teacher, {t}'s, desk",
  "making fart noises every time your teacher, {t}, turns around",
  "replacing the class goldfish with a baby carrot",
  'taping a "kick me" sign to your teacher, {t}\'s, back',
  "drawing rude pictures in all of the library books",
  "locking the substitute teacher out of the classroom",
  "switching the salt and sugar in the cafeteria",
  "unscrewing the legs on your teacher, {t}'s, chair",
  "blasting music from a phone hidden in the ceiling tiles",
];
const ANTIC_WHEN = [
  "Before class",
  "During recess",
  "While nobody is looking",
  "Right before the bell rings",
  "During lunch",
];
function anticsMake() {
  const school = state.school;
  const classmate = schoolWho(school, "cm");
  const teacher = school.faculty.find((member) => /Teacher|Professor/.test(member.role)) || school.faculty[0];
  const subjectCap = classmate.g === "f" ? "She" : "He";
  const objPronoun = classmate.g === "f" ? "her" : "him";
  const possPronoun = classmate.g === "f" ? "her" : "his";
  classmate.g;
  const principal = school.faculty.find((member) => member.role === "Principal");
  const principalName = principal ? principal.title : "the principal";
  const pSubject = principal && principal.g === "f" ? "she" : "he";
  const anticsLine = any(ANTICS).replace(/\{t\}/g, teacher.title);
  this.kind = "Classmate";
  return {
    who: `${classmate.first} ${classmate.last}`,
    av: "1f466",
    iconSrc: "xc/clown.png",
    title: "Troublemaker",
    angry: true,
    desc: `${any(ANTIC_WHEN)}, your classmate, ${classmate.first}, is ${anticsLine}.<br><br>What will you do?`,
    person: {
      look: classmate.look,
      g: classmate.g,
      age: personAge(classmate),
    },
    choices: [
      [
        `Laugh at ${objPronoun}`,
        () => {
          classmate.rel = clamp(classmate.rel + rint(3, 8));
          school.popularity = clamp(school.popularity + rint(0, 3));
          if (chance(0.2)) {
            setTimeout(() => schoolTrouble(1, true, `laughing along with ${classmate.first}`), 0);
            return fx(
              {
                Happiness: 2,
              },
              `I laughed at my classmate, ${classmate.first}'s, antics. My teacher caught me and sent me to the office.`,
            );
          } else {
            return fx(
              {
                Happiness: 3,
              },
              `I laughed at my classmate, ${classmate.first}'s, antics.`,
            );
          }
        },
      ],
      [`Ignore ${possPronoun} antics`, () => `I ignored my classmate, ${classmate.first}'s, antics.`],
      [
        `Report ${objPronoun} to the principal`,
        () => {
          classmate.rel = clamp(classmate.rel - rint(10, 20));
          school.popularity = clamp(school.popularity - rint(2, 6));
          if (chance(0.5)) {
            const count = rint(1, 5);
            return {
              msg: `I reported my classmate, ${classmate.first}, to the principal. ${subjectCap} got suspended.`,
              title: "Snitch",
              text: `You visited the principal's office and reported your classmate, ${classmate.first}, for acting up in class.<br><br>The principal, ${principalName}, suspended ${objPronoun} for ${NUM_WORDS[count].toLowerCase()} day${count > 1 ? "s" : ""}.`,
            };
          }
          return {
            msg: `I reported my classmate, ${classmate.first}, to the principal for acting up in class.`,
            title: "Snitch",
            text: `You visited the principal's office and reported your classmate, ${classmate.first}, for acting up in class.<br><br>The principal, ${principalName}, said ${pSubject} would look into it.`,
          };
        },
      ],
      [
        `Attack ${objPronoun}`,
        () => {
          classmate.rel = clamp(classmate.rel - rint(20, 35));
          const damage = rint(15, 95);
          const hit = any(KID_HITS);
          const target = any(ATTACK_TARGETS);
          say(`I attacked my classmate, ${classmate.first}.`);
          setTimeout(
            () =>
              notice(
                any(["Try me again", "Take that", "Not today"]),
                `You ${hit} your classmate, ${classmate.first}'s, ${target}!`,
                () =>
                  assaultAfter(classmate.first, 0.3, () =>
                    schoolTrouble(1, true, "attacking another student"),
                  ),
                true,
                `<div class="ev-bars nb"><b>Damage</b><i><u style="width:${damage}%;background:#b3261e"></u></i></div>`,
              ),
            0,
          );
          return `I ${hit} my classmate, ${classmate.first}'s, ${target}.`;
        },
      ],
    ],
  };
}

// =================================================================================================
// 20. CLUBS
// =================================================================================================
const CLUBS = [
  ["art", "Art Club", "art", "club"],
  ["astronomy", "Astronomy Club", "telescope", "club"],
  ["badminton", "Badminton Team", "badminton", "team"],
  ["baseball", "Baseball Team", "baseball", "team"],
  ["basketball", "Basketball Team", "basketball", "team"],
  ["cheer", "Cheerleading Team", "megaphone", "team"],
  ["cs", "Computer Science Club", "computer", "club"],
  ["xc", "Cross Country Team", "crosscountry", "team"],
  ["cycling", "Cycling Club", "cycling", "club"],
  ["dance", "Dance Club", "dance", "tryclub"],
  ["drama", "Drama Club", "drama", "tryclub"],
  ["football", "Football Team", "football", "team"],
  ["language", "Foreign Language Club", "language", "club"],
  ["habitat", "Habitat For Humanity", "habitat", "group"],
  ["homeec", "Home Economics Club", "homeec", "club"],
  ["hockey", "Ice Hockey Team", "hockey", "team"],
  ["outdoors", "Outdoors Club", "outdoors", "club"],
  ["rowing", "Rowing Team", "rowing", "team"],
  ["skate", "Skateboarding Club", "skateboard", "club"],
  ["soccer", "Soccer Team", "soccer", "team"],
  ["swim", "Swim Team", "swim", "team"],
  ["tennis", "Tennis Team", "tennis", "team"],
  ["track", "Track Team", "track", "team"],
  ["tutoring", "Tutoring Club", "tutoring", "club"],
  ["volleyball", "Volleyball Team", "volleyball", "team"],
  ["weights", "Weightlifting Club", "weights", "club"],
];
const clubBy = (id) => CLUBS.find((club) => club[0] === id);
const athleticism = () => (state.talent === "sports" ? 100 : (state.athl ??= rint(15, 90)));
const teamOdds = (skill, health) =>
  skill >= 100 ? 1 : Math.min(0.98, 0.05 + skill * 0.0085 + health * 0.001);
const clubSub = (club) =>
  club[3] === "team"
    ? `Try out for the ${club[1].replace(/ Team$/, "").toLowerCase()} team`
    : club[3] === "tryclub"
      ? `Try out for the ${club[1]}`
      : club[3] === "group"
        ? `Join ${club[1]}`
        : `Join the ${club[1]}`;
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
    `I joined ${entry[3] === "team" ? "the " : entry[3] === "group" ? "" : "the "}${entry[1]}${extra ? " " + extra : ""}.`,
  );
  screen.classList.remove("open");
  notice(
    "Everyone needs a hobby",
    `You have joined ${entry[3] === "group" ? "" : "the "}${entry[1]} at your ${school.college ? (school.prog === "uni" ? "university" : "school") : "high school"}!`,
    null,
    true,
  );
}
function openClubs() {
  const school = state.school;
  if (!isHS() && (!school || !school.college) && (!school || school.level !== "Middle School")) {
    return openSchool();
  }
  sTitle.textContent = "ACTIVITIES";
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
      "Activities",
      `You're already in ${clubBy(school.club.id)[1]}. Quit it first to join something else.`,
      null,
      true,
    );
  }
  if (school.clubBan === state.age) {
    return notice(
      "Activities",
      "You were kicked out of an activity this year. Bring your grades up first!",
      null,
      true,
    );
  }
  const isTeam = club[3] === "team";
  const athletic = athleticism();
  const health = state.stats.Health;
  jCard({
    tag: "Education",
    iconSrc: `xc/${club[2]}.png`,
    title: club[1],
    close: true,
    lead: `${clubSub(club)} today!`,
    bars: isTeam
      ? [
          ["Your Athleticism", athletic],
          ["Your Health", health],
        ]
      : [],
    choices: [
      [
        isTeam ? "Try out for the team" : isTryout ? "Try out" : "Join",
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
          say(`I tried out for the ${club[1]}, but I didn't make it.`);
          screen.classList.remove("open");
          notice(
            "Cut",
            `You didn't make the ${club[1].replace(/ (Team|Club)$/, "").toLowerCase()} ${club[3] === "team" ? "team" : "club"}. Better luck next year!`,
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
  ev.innerHTML = `<div class="jcw"><div class="jm-x" id="clX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>\n      <div class="ev-tag" style="margin-top:12px"><canvas class="ev-av" width="250" height="250"></canvas><span class="who">${document.getElementById("pname").textContent}</span><span class="kind">You</span></div>\n      <h4><img src="xc/${club[2]}.png"><span>${club[1]}</span></h4>\n      <table class="jc jc-left"><tbody><tr><td><b>Activity:</b> ${club[1]}</td></tr><tr><td><b>Status:</b> ${membership.years >= 2 && club[3] === "team" ? "Starter" : "Member"}</td></tr>\n        <tr><td><b>Years in Activity:</b> ${membership.years}</td></tr><tr><td><b>Weekly Hours:</b> ${membership.hours}</td></tr></tbody></table>\n      <button class="jm-apply ev-btn" id="clQuit">Quit the group</button></div>`;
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
      "Confirm",
      `Are you sure you want to quit ${club[3] === "group" ? "" : "the "}${club[1]}?`,
      () => {
        const article = club[3] === "group" ? "" : "the ";
        school.club = null;
        say(`I quit ${article}${club[1]}.`);
        screen.classList.remove("open");
        notice("Quitter", `You quit ${article}${club[1]}.`, null, true);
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
    desc: `Some friends that you ${freshman ? "are starting high school" : "go to school"} with are encouraging you to ${club[3] === "team" ? "try out for" : "join"} ${club[3] === "group" ? "" : "the "}${club[1]} with them.<br><br>What will you do?`,
    choices: [
      [
        (club[3] === "team" ? "Try out" : "Join the group") + " with them",
        () => {
          if (club[3] !== "team" || chance(teamOdds(athleticism(), state.stats.Health))) {
            school.club = {
              id: club[0],
              years: 0,
              hours: club[3] === "team" ? rint(6, 12) : rint(2, 5),
            };
            return {
              msg: `I joined ${club[3] === "group" ? "" : "the "}${club[1]} with my friends.`,
              title: "Everyone needs a hobby",
              text: `You have joined ${club[3] === "group" ? "" : "the "}${club[1]} at your high school!`,
            };
          }
          return {
            msg: `I tried out for the ${club[1]} with my friends, but I didn't make it.`,
            title: "Cut",
            text: `You tried out for the ${club[1]} with your friends, but you didn't make it.`,
          };
        },
      ],
      [
        "I'm not interested in that",
        () =>
          `I told my friends I wasn't interested in joining ${club[3] === "group" ? "" : "the "}${club[1]}.`,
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
    say(`I was kicked out of ${club[3] === "group" ? "" : "the "}${club[1]} because of my bad grades.`);
    return setTimeout(
      () =>
        queuePopup(() =>
          notice(
            "Kicked out",
            `You were kicked out of ${club[3] === "group" ? "" : "the "}${club[1]} because your grades are too low!`,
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
    "a local art collective that's become famous for its provocative works of art",
    "some people think urinals can be priceless art",
  ],
  ["the natural history museum", "a Tyrannosaurus rex had arms too short to scratch its own nose"],
  ["a dairy farm", "a cow can produce over six gallons of milk a day"],
  ["the city aquarium", "an octopus has three hearts"],
  ["a chocolate factory", "it takes about 400 cocoa beans to make a pound of chocolate"],
  ["the planetarium", "a day on Venus is longer than its year"],
  ["the state capitol building", "laws take a really, really long time to pass"],
  ["a recycling plant", "aluminum cans can be recycled forever"],
  ["the science center", "lightning is five times hotter than the surface of the sun"],
  ["a historic battlefield", "more soldiers died from disease than from battle"],
  ["the local zoo", "flamingos are pink because of what they eat"],
  ["a water treatment plant", "you have probably drunk water a dinosaur once drank"],
];
function fieldTripMake() {
  const school = state.school;
  const teacher = school.faculty.find((member) => member.role === "Teacher") || school.faculty[0];
  const [goofTrip, goodTrip] = any(FIELD_TRIPS);
  teacher.g;
  this.kind = "School";
  return {
    who: teacher.title,
    av: "1f469",
    iconSrc: "xc/bus.png",
    title: "Field Trip",
    person: {
      look: teacher.look,
      g: teacher.g,
      age: personAge(teacher),
    },
    desc: `Your teacher, ${teacher.title}, is taking the class on a field trip to ${goofTrip}.<br><br>What will you do?`,
    choices: [
      [
        "Goof off",
        () => {
          school.grades = clamp(school.grades - rint(1, 4));
          teacher.rel = clamp(teacher.rel - rint(2, 6));
          if (chance(0.25)) {
            setTimeout(() => schoolTrouble(1, true, "goofing off on a field trip"), 0);
            return fx(
              {
                Happiness: 3,
              },
              `I goofed off during my class field trip to ${goofTrip}, and my teacher sent me to the principal.`,
            );
          } else {
            return {
              msg: `I goofed off during my class field trip to ${goofTrip}.`,
              title: "Class clown",
              text: `You goofed off during your class field trip to ${goofTrip}.`,
            };
          }
        },
      ],
      [
        "Stay home",
        () => {
          school.grades = clamp(school.grades - rint(0, 2));
          fx(
            {
              Happiness: 2,
            },
            "",
          );
          return {
            msg: `I stayed home instead of going on my class field trip to ${goofTrip}.`,
            title: "Day off",
            text: `You stayed home instead of going on your class field trip to ${goofTrip}.`,
          };
        },
      ],
      [
        "Pay attention",
        () => {
          school.grades = clamp(school.grades + rint(3, 8));
          teacher.rel = clamp(teacher.rel + rint(2, 5));
          state.stats.Smarts = clamp(state.stats.Smarts + rint(1, 2));
          renderStats();
          return {
            msg: `I paid attention during my class field trip to ${goofTrip}. I learned that ${goodTrip}.`,
            title: "Learned something new",
            text: `You paid attention during your class field trip to ${goofTrip}.<br><br>You learned that ${goodTrip}.`,
            bar: ["Grades", school.grades],
          };
        },
      ],
      [
        "Socialize",
        () => {
          school.popularity = clamp(school.popularity + rint(3, 8));
          fx(
            {
              Happiness: 3,
            },
            "",
          );
          return {
            msg: `I socialized with my classmates during our field trip to ${goofTrip}.`,
            title: "Social butterfly",
            text: `You spent your class field trip to ${goofTrip} socializing with your classmates.`,
            bar: ["Popularity", school.popularity],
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
          tag: "Education",
          iconSrc: `school/${level.logo || level.ico}.png`,
          title: level.name,
          lead: `You are starting ${level.name.toLowerCase()}.`,
          rows: [
            ["School", school.name],
            ["Type", school.type],
            ["Level", level.name],
            ["Years", level.max - level.min + 1],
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
    kind: "Classmate",
    school: true,
    make: anticsMake,
  },
  {
    min: 6,
    max: 17,
    kind: "Classmate",
    school: true,
    make: anticsMake,
  },
  {
    min: 6,
    max: 17,
    kind: "School",
    school: true,
    make: fieldTripMake,
  },
  {
    min: 14,
    max: 17,
    kind: "Education",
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
        `Juggling ${state.job ? "my job" : ""}${state.job && school.club ? " and " : ""}${school.club ? "extracurriculars" : ""} with school stressed me out, and my grades slipped.`,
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
      say(`I didn't graduate from ${school.name} on time because I skipped too much school.`);
      queuePopup(() =>
        eduCard({
          icon: "1f393",
          title: "Held Back",
          lead: `You missed too much school to graduate from ${school.name} on time. You'll have to finish another year.`,
          rows: [
            ["Reason", "Too many absences"],
            ["Graduation", "Next year"],
          ],
        }),
      );
    } else if (school && !level) {
      say(`I graduated from ${school.level.toLowerCase()} at ${school.name}!`);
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
      say(`I graduated from ${school.level.toLowerCase()}.`);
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
        ? `After being expelled from ${expelled.from}, I got a fresh start at ${state.school.name}.`
        : `I started ${level.name.toLowerCase()} at ${state.school.name}${state.school.type === "Public" ? "" : `, ${state.school.type === "Private" ? "a private" : state.school.type === "All-Girls" ? "an all-girls" : "an all-boys"} school`}.`,
    );
    educationPopup(state.school, level);
  }
  const uni = state.uni;
  if (uni && state.age - uni.start >= 4) {
    state.uni = null;
    state.degree = uni.major;
    state.stats.Smarts = clamp(state.stats.Smarts + rint(3, 8));
    say(`I graduated from ${uni.name} with a degree in ${uni.major}!`);
    setTimeout(
      () =>
        whenClear(() =>
          jCard({
            tag: "Education",
            iconSrc: "school/grad-cap.png",
            title: "Graduation",
            lead: `You graduated from ${uni.name} with a degree in ${uni.major}!`,
            rows: [
              ["University", uni.name],
              ["Major", uni.major],
            ],
            ok: () => {},
          }),
        ),
      380,
    );
  }
  updateDockTab();
});
