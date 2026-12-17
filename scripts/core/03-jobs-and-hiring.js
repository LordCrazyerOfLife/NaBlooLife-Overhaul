// The occupation menu, restaurant and employer job lists, the job board, special career packs, opening
// and hiring a job, felon and gang tattoo checks, gigs, referrals, the recruiter, and military ranks
// plus 1800s enlistment.
//
// HOW IT FITS IN: a plain <script> loaded with the other core files, in order. Top-level names are
// used by other files, so they are not renamed. Player text is kept exactly as written (translations).
//
// CONTENTS
//  1. OCCUPATION MENU (line 27)
//  2. RESTAURANT JOBS (line 144)
//  3. EMPLOYERS (line 241)
//  4. JOB BOARD (line 314)
//  5. SPECIAL CAREER PACKS (line 357)
//  6. OPEN JOB LISTINGS (line 415)
//  7. JOB LADDERS (PROMOTION STEPS) (line 501)
//  8. OPENING A JOB (line 675)
//  9. FELON CHECKS (line 756)
//  10. GANG TATTOO CHECKS (line 935)
//  11. HIRING (line 1092)
//  12. GIGS (line 1225)
//  13. REFERRALS (line 1398)
//  14. THE RECRUITER (line 1527)
//  15. MILITARY RANKS AND BRANCHES (line 1601)
//  16. CIVIL WAR AND 1800S MILITARY ENLISTMENT (line 1770)

// =================================================================================================
// 1. OCCUPATION MENU
// =================================================================================================
function openOccupation() {
  syncProfile();
  sTitle.textContent = FL_I18N.L("JOBS_AND_OCCUPATION");
  sSub.style.display = "";
  sBack.innerHTML = X_ICON;
  sBack.onclick = () => screen.classList.remove("open");
  const job = state.job;
  const partJob = state.partJob;
  const school = state.school && state.school.college ? state.school : null;
  const html = school
    ? `<div class="sec">${FL_I18N.L("JOBS_AND_YOU")}</div>${window.FL_MAKE_FRIENDS && packOn("game-features-v2") ? `<div class="row" data-go="makefriends"><img src="emoji/1f91d.png"><div class="t"><b>${FL_I18N.L("JOBS_AND_MAKE_FRIENDS")}</b><span>${FL_I18N.L("JOBS_AND_HANG_OUT_WITH_CLASSMATES_AND")}</span></div>${DOTS}</div>` : ""}<div class="row" data-go="college"><img src="edu/${EDU_PROGS[school.prog].ico}.png"><div class="t"><b>${school.level}</b>${sBar(FL_I18N.L("JOBS_AND_GRADES"), school.grades)}</div>${CHEV}</div><div class="row" data-go="schedule"><img src="edu/schedule.png"><div class="t"><b>${FL_I18N.L("JOBS_AND_SCHEDULE")}</b><div class="rel">${FL_I18N.L("JOBS_AND_STRESS")} <i><u style="width:${Math.max(school.stress, 2)}%;background:${school.stress > 60 ? "#b3261e" : school.stress > 40 ? "#f5841f" : "#2fa03b"}"></u></i></div></div>${DOTS}</div>`
    : "";
  sList.innerHTML =
    html +
    (job
      ? `<div class="sec">${FL_I18N.L("JOBS_AND_YOUR_JOB")}</div><div class="row" data-go="myjob"><img src="${job.icon || "emoji/1f4bc.png"}"><div class="t"><b>${job.t}</b><div class="rel">${FL_I18N.L("JOBS_AND_PERFORMANCE")} <i><u style="width:${job.perf ?? 50}%"></u></i></div></div>${CHEV}</div>${window.FL_MAKE_FRIENDS && packOn("game-features-v2") ? `<div class="row" data-go="coworker_friends"><img src="emoji/1f91d.png"><div class="t"><b>${FL_I18N.L("JOBS_AND_SOCIALIZE_MAKE_FRIENDS")}</b><span>${FL_I18N.L("JOBS_AND_HANG_OUT_WITH_COWORKERS_AFTER")}</span></div>${DOTS}</div>` : ""}`
      : "") +
    (partJob
      ? `<div class="sec">${FL_I18N.L("JOBS_AND_PART_TIME_JOB")}</div><div class="row" data-go="partjob"><img src="${partJob.icon || "occ/parttime.png"}"><div class="t"><b>${partJob.t}</b><span>${FL_I18N.L("JOBS_AND_YEAR", { EMP: partJob.emp, USD: usd(partJob.pay) })}</span></div>${DOTS}</div>`
      : "") +
    (job || partJob ? `<div class="sec">${FL_I18N.L("JOBS_AND_FIND_A_JOB")}</div>` : school ? `<div class="sec">${FL_I18N.L("JOBS_AND_ALL")}</div>` : "") +
    OCC.filter(
      (item) =>
        (mods.painting || item[4] !== "painting") &&
        (!isOldEra() || (item[4] !== "restaurants" && item[4] !== "employers")),
    )
      .map((item) =>
        isOldEra() && item[4] === "fulltime"
          ? ["occ/jobs.png", "1800s Jobs", L("JOBS_AND_FIND_HONEST_WORK_IN_TOWN"), CHEV, "old"]
          : item,
      )
      .map(
        ([icon, title, sub, target, note, cls]) =>
          `<div class="row ${cls || ""}" data-go="${note || ""}"><img src="${icon.includes("/") ? icon : `emoji/${icon}.png`}"><div class="t"><b>${title}</b><span>${sub}</span></div>${target}</div>`,
      )
      .join("");
  sList.querySelectorAll(".row").forEach(
    (row) =>
      (row.onclick = () => {
        if (row.dataset.go === "myjob") {
          return openJobScreen();
        }
        if (row.dataset.go === "partjob") {
          return jCard({
            tag: L("JOBS_AND_PART_TIME_JOB"),
            iconSrc: partJob.icon || "occ/parttime.png",
            title: partJob.t,
            close: true,
            rows: [
              [FL_I18N.L("JOBS_AND_EMPLOYER"), partJob.emp],
              [FL_I18N.L("JOBS_AND_SALARY_2"), `${usd(partJob.pay)}/year`],
              [L("JOBS_AND_YEARS_WORKED"), partJob.payYears || 0],
            ],
            choices: [
              [
                FL_I18N.L("MILEV_PARARESCUE_QUIT"),
                () =>
                  iosConfirm(
                    FL_I18N.L("JOBS_AND_CONFIRM"),
                    L("JOBS_AND_ARE_YOU_SURE_YOU_WANT", { VALUE: /^[aeiou]/i.test(partJob.t) ? "an" : "a", T: partJob.t }),
                    () => {
                      state.partJob = null;
                      say(
                        L("JOBS_AND_I_QUIT_MY_PART_TIME", { VALUE: /^[aeiou]/i.test(partJob.t) ? "an" : "a", T: partJob.t }),
                      );
                      openOccupation();
                    },
                  ),
              ],
            ],
          });
        }
        if (row.dataset.go === "coworker_friends") {
          return window.FL_MAKE_FRIENDS && window.FL_MAKE_FRIENDS.atWork();
        }
        if (row.dataset.go === "makefriends") {
          return window.FL_MAKE_FRIENDS && window.FL_MAKE_FRIENDS.atSchool();
        }
        if (row.dataset.go === "coworkers") {
          return openCoworkers();
        }
        if (row.dataset.go === "restaurants") {
          return openRestaurants();
        }
        if (row.dataset.go === "employers") {
          return openEmployers();
        }
        if (row.dataset.go === "painting") {
          play("choice");
          return openPainting(openOccupation);
        }
        if (row.dataset.go === "military") {
          return openMilitary();
        }
        if (row.dataset.go === "recruiter") {
          return openRecruiter();
        }
        if (row.dataset.go === "education") {
          play("choice");
          return openEducation();
        }
        if (row.dataset.go === "college") {
          play("choice");
          return openCollege();
        }
        return row.dataset.go === "schedule"
          ? scheduleCard()
          : LISTS[row.dataset.go]
            ? openJobs(row.dataset.go)
            : comingSoon();
      }),
  );
  screen.classList.add("open");
}
// =================================================================================================
// 2. RESTAURANT JOBS
// =================================================================================================
const ROLE_TYPES = {
  fast: [
    [FL_I18N.L("JOBS_CASHIER"), 1],
    [L("JOBS_AND_CREW_MEMBER_COOK"), 1.04],
    [L("JOBS_AND_DRIVE_THRU_OPERATOR"), 1.02],
    [FL_I18N.L("JOBS_JANITOR"), 0.97],
    [L("JOBS_AND_SHIFT_MANAGER"), 1.25],
    [L("JOBS_GENERAL_MANAGER"), 1.9, true],
  ],
  coffee: [
    [FL_I18N.L("JOBS_BARISTA"), 1],
    [L("JOBS_AND_SHIFT_SUPERVISOR"), 1.22],
    [FL_I18N.L("JOBS_JANITOR"), 0.97],
    [L("JOBS_AND_STORE_MANAGER"), 2, true],
  ],
  pizza: [
    [L("JOBS_PIZZA_MAKER"), 1],
    [L("JOBS_AND_DELIVERY_DRIVER"), 1.08],
    [FL_I18N.L("JOBS_CASHIER"), 0.98],
    [L("JOBS_AND_SHIFT_MANAGER"), 1.25],
    [L("JOBS_GENERAL_MANAGER"), 1.9, true],
  ],
  casual: [
    [FL_I18N.L("JOBS_HOST"), 0.95],
    [FL_I18N.L("JOBS_SERVER"), 1],
    [L("JOBS_LINE_COOK"), 1.15],
    [FL_I18N.L("JOBS_DISHWASHER"), 0.97],
    [FL_I18N.L("JOBS_BARTENDER"), 1.1],
    [L("JOBS_AND_KITCHEN_MANAGER"), 2.1, true],
  ],
};
const restaurantRoles = ([name, pay, kind, rate]) =>
  attachRoleLadder(
    ROLE_TYPES[kind].map(([title, scale, extra]) =>
      extra
        ? {
            t: title,
            c: name,
            emp: name,
            e: pay,
            pay: Math.round((rate * scale * 2080) / 100) * 100,
            edu: L("JOBS_HIGH_SCHOOL"),
            group: kind === "fast" ? "fast" : null,
          }
        : {
            t: title,
            c: name,
            emp: name,
            e: pay,
            pay: Math.round(rate * scale * 4) / 4,
            hourly: true,
            edu: FL_I18N.L("JOBS_NONE"),
            group: kind === "fast" ? "fast" : null,
          },
    ),
    /Shift Manager|Shift Supervisor/,
    /General Manager|Store Manager|Kitchen Manager/,
  );
function openRestaurants() {
  sTitle.textContent = FL_I18N.L("JOBS_AND_RESTAURANTS");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openOccupation;
  const sorted = [...RESTAURANTS].sort((left, right) => right[3] - left[3]);
  sList.innerHTML = sorted
    .map(
      (restaurant, index) =>
        `<div class="row" data-r="${index}"><img src="emoji/${restaurant[1]}.png" loading="lazy"><div class="t"><b>${restaurant[0]}</b><span class="sal">${FL_I18N.L("JOBS_AND_CREW_FROM_HR", { HR_LABEL: hrLabel(restaurant[3]) })}</span></div>${CHEV}</div>`,
    )
    .join("");
  sList.scrollTop = 0;
  sList
    .querySelectorAll("[data-r]")
    .forEach((button) => (button.onclick = () => openRestaurant(sorted[+button.dataset.r])));
}
function openRestaurant(restaurant) {
  sTitle.textContent = restaurant[0].toUpperCase();
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openRestaurants;
  const roles = restaurantRoles(restaurant).sort(
    (left, right) =>
      (right.hourly ? right.pay * 2000 : right.pay) - (left.hourly ? left.pay * 2000 : left.pay),
  );
  sList.innerHTML = roles
    .map(
      (role, index) =>
        `<div class="row" data-j="${index}"><img src="emoji/${role.e}.png"><div class="t"><b>${role.t}</b><span class="sal">${payLabel(role, "restaurant")}</span></div>${rowEnd(role)}</div>`,
    )
    .join("");
  sList.scrollTop = 0;
  sList
    .querySelectorAll("[data-j]")
    .forEach((button) => (button.onclick = () => openJob(roles[+button.dataset.j], "restaurant")));
}
// =================================================================================================
// 3. EMPLOYERS
// =================================================================================================
const EMP_GROUP = {
  Amazon: "amazon",
  Walmart: "walmart",
  DoorDash: "delivery",
  "Uber Eats": "delivery",
};
const employerRoles = (employer) =>
  attachRoleLadder(
    employer.roles.map(([title, pay, minAge]) =>
      pay > 1000
        ? {
            t: title,
            c: employer.name,
            emp: employer.name,
            logo: employer.logo,
            pay: pay,
            minAge: minAge,
            edu: employer.needUni ? FL_I18N.L("JOBS_UNIVERSITY") : L("JOBS_HIGH_SCHOOL"),
            needUni: !!employer.needUni,
            group: EMP_GROUP[employer.name],
          }
        : {
            t: title,
            c: employer.name,
            emp: employer.name,
            logo: employer.logo,
            pay: pay,
            minAge: minAge,
            hourly: true,
            edu: FL_I18N.L("JOBS_NONE"),
            group: EMP_GROUP[employer.name],
          },
    ),
    /Department Manager/,
    /Area Manager|Store Manager/,
  );
function openEmployers() {
  sTitle.textContent = L("JOBS_AND_BIG_EMPLOYERS");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openOccupation;
  sList.innerHTML = EMPLOYERS.map((employer, index) =>
    employer.since && state.birthYear + state.age < employer.since
      ? ""
      : `<div class="row" data-emp="${index}"><img src="${employer.logo}" alt=""><div class="t"><b>${employer.name}</b><span>${employer.sub}</span></div>${CHEV}</div>`,
  ).join("");
  sList.scrollTop = 0;
  sList
    .querySelectorAll("[data-emp]")
    .forEach((button) => (button.onclick = () => openEmployer(EMPLOYERS[+button.dataset.emp])));
}
function openEmployer(employer) {
  sTitle.textContent = employer.name.toUpperCase();
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openEmployers;
  const roles = employerRoles(employer).sort(
    (left, right) =>
      (right.hourly ? right.pay * 2000 : right.pay) - (left.hourly ? left.pay * 2000 : left.pay),
  );
  sList.innerHTML = roles
    .map(
      (role, index) =>
        `<div class="row" data-j="${index}"><img src="${role.logo}" alt=""><div class="t"><b>${role.t}</b><span class="sal">${payLabel(role, "employer")}${role.minAge > 16 ? ` · ${role.minAge}+` : ""}</span></div>${rowEnd(role)}</div>`,
    )
    .join("");
  sList.scrollTop = 0;
  sList
    .querySelectorAll("[data-j]")
    .forEach((button) => (button.onclick = () => openJob(roles[+button.dataset.j], "employer")));
}
// =================================================================================================
// 4. JOB BOARD
// =================================================================================================
let jobNow = null;
const jobLatest = (job) => {
  if (!jobNow) {
    jobNow = new Map();
    for (const kind of ["fulltime", "parttime", "freelance"]) {
      for (const entry of JOB_DATA[kind]) {
        if (!jobNow.has(entry.t)) {
          jobNow.set(entry.t, entry);
        }
      }
    }
  }
  return jobNow.get(job.t) || job;
};
const jobIcon = (job) =>
  job.img
    ? job.img
    : job.logo
      ? job.logo
      : jobLatest(job).s || job.s
        ? `job-emoji/${jobLatest(job).s || job.s}.png`
        : `emoji/${job.e}.png`;
const jobBoard = () => {
  const all = [...JOB_DATA.fulltime].sort(() => Math.random() - 0.5);
  const pool = all.slice(0, Math.round(all.length * (0.6 + Math.random() * 0.1)));
  for (let count = 5 + Math.floor(Math.random() * 8); count > 0; count--) {
    pool.push(pool[Math.floor(Math.random() * pool.length)]);
  }
  return pool.map((job) => ({
    ...job,
    pay: Math.round(job.pay * (0.85 + Math.random() * 0.3)),
  }));
};
state.jobBoard = jobBoard();
document.getElementById("ageBtn").addEventListener("click", () => {
  if (!state.dead) {
    state.jobBoard = jobBoard();
  }
});
let jobIndex = [];
// =================================================================================================
// 5. SPECIAL CAREER PACKS
// =================================================================================================
// Special career packs: [key, title, blurb, test(job) for eligibility, optional flag].
const SPECIAL_PACKS = [
  ["actor", FL_I18N.L("JOBS_ACTOR"), L("JOBS_AND_BECOME_A_FAMOUS_TV_OR"), (job) => /Television|Film Studio/.test(job.c)],
  ["astronaut", FL_I18N.L("JOBS_ASTRONAUT"), L("JOBS_AND_EXPLORE_THE_COSMOS"), (job) => job.c === "Space Agency"],
  ["business", FL_I18N.L("KID_EVENTS_BUSINESS"), L("JOBS_AND_START_UP_ACQUIRE_OR_LEAD"), (job) => job.c === "Own Business"],
  ["dealer", FL_I18N.L("JOBS_AND_DEALER"), L("JOBS_AND_JOIN_A_DRUG_CARTEL"), (job) => job.c === "Cartel", true],
  ["fighter", FL_I18N.L("JOBS_AND_FIGHTER"), L("JOBS_AND_FIGHT_YOUR_WAY_TO_A"), (job) => job.fighter, true],
  ["mafia", FL_I18N.L("JOBS_MAFIA"), L("JOBS_AND_JOIN_AN_ORGANIZED_CRIME_SYNDICATE"), (job) => job.c === "Mafia"],
  ["model", FL_I18N.L("JOBS_MODEL"), L("JOBS_AND_BECOME_A_FAMOUS_SUPERMODEL"), (job) => job.c === "Modeling Agency"],
  ["producer", L("JOBS_MUSIC_PRODUCER"), L("JOBS_AND_BECOME_A_FAMOUS_MUSIC_PRODUCER"), (job) => /Music Producer/.test(job.t)],
  [
    "musician",
    FL_I18N.L("JOBS_MUSICIAN"),
    L("JOBS_AND_JOIN_A_BAND_OR_GO"),
    (job) => job.c === "Record Label" && !/Music Producer/.test(job.t),
  ],
  [
    "politician",
    FL_I18N.L("JOBS_POLITICIAN"),
    L("JOBS_AND_RUN_FOR_A_POLITICAL_OFFICE"),
    (job) => job.c === "Government" || job.t === "President",
  ],
  ["pope", FL_I18N.L("JOBS_AND_POPE"), L("JOBS_AND_LEAD_THE_CATHOLIC_CHURCH"), null, true],
  ["athlete", L("JOBS_AND_PRO_ATHLETE"), L("JOBS_AND_BECOME_A_PROFESSIONAL_ATHLETE"), (job) => job.c === "Pro Sports"],
  ["hustler", L("JOBS_STREET_HUSTLER"), L("JOBS_AND_HIT_THE_STREETS_AND_GET"), (job) => job.c === "Streets"],
];
const SPECIAL_LOCKED = true;
function openSpecialCareers() {
  sTitle.textContent = L("AVATAR_AND_SPECIAL_CAREERS_2");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openOccupation;
  const packs = SPECIAL_PACKS.filter((pack) => pack[0] !== "pope" || (window.PAPAL && PAPAL.ON()));
  sList.innerHTML =
    `<div class="sec">${FL_I18N.L("JOBS_AND_YOUR_JOB_PACKS")}</div>` +
    packs
      .map(
        ([key, name, desc, , locked]) =>
          `<div class="row sp-pack dis" data-pack="${key}"><img src="${key === "pope" ? "church/rank-pope.png" : `special/${key}.png`}" alt=""><div class="t"><b>${name}</b><span>${desc}</span></div></div>`,
      )
      .join("");
  sList.scrollTop = 0;
  sList
    .querySelectorAll("[data-pack]")
    .forEach(
      (button) =>
        (button.onclick = () =>
          notice(
            FL_I18N.L("JOBS_AND_ERROR"),
            L("JOBS_AND_THE_JOB_PACK_IS_NOT", { TEXT_CONTENT: button.querySelector("b").textContent }),
            null,
            true,
          )),
    );
}
// =================================================================================================
// 6. OPEN JOB LISTINGS
// =================================================================================================
function openJobs(tab) {
  if (tab === "special") {
    return openSpecialCareers();
  }
  const section =
    tab === "parttime" && isOldEra()
      ? {
          title: L("JOBS_AND_PART_TIME_WORK"),
          secs: [
            {
              items: OLD_PART.filter((part) => state.birthYear + state.age >= part.from),
            },
          ],
        }
      : tab === "old"
        ? {
            title: state.birthYear + state.age >= 1900 ? "1900s JOBS" : "1800s JOBS",
            secs: [
              {
                items: oldJobsNow(),
              },
            ],
          }
        : LISTS[tab];
  sTitle.textContent = section.title;
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openOccupation;
  jobIndex = [];
  const list = (
    tab === "fulltime"
      ? [
          {
            items: state.jobBoard
              .map((item) => ({
                ...item,
                c: jobLatest(item).c || item.c,
              }))
              .filter((item) => item.c !== "Military"),
          },
        ]
      : section.secs
  )
    .map((group) => ({
      ...group,
      items: group.items.filter(eraJobOk),
    }))
    .filter((group) => group.items.length);
  sList.innerHTML = list
    .map(
      (part) =>
        (part.sec ? `<div class="sec">${part.sec}</div>` : "") +
        [...part.items]
          .sort((item, other) => other.pay - item.pay)
          .map(
            (job) =>
              `<div class="row jl" data-i="${jobIndex.push(job) - 1}"><img src="${jobIcon(job)}" loading="lazy"><div class="t"><b>${job.t}${tab === "freelance" || tab === "old" || job.t.includes(`(${job.c})`) ? "" : ` <em>(${job.c})</em>`}</b><span class="sal">${payLabel(job, tab)}</span></div>${rowEnd(job)}</div>`,
          )
          .join(""),
    )
    .join("");
  sList.scrollTop = 0;
  fitJobTitles();
  sList
    .querySelectorAll(".row")
    .forEach(
      (button) =>
        (button.onclick = () =>
          tab === "freelance"
            ? gigCard(jobIndex[+button.dataset.i])
            : openJob(jobIndex[+button.dataset.i], tab)),
    );
}
function fitJobTitles() {
  sList.querySelectorAll(".row.jl .t b").forEach((el) => {
    el.style.fontSize = "";
    let size = parseFloat(getComputedStyle(el).fontSize);
    while (el.scrollWidth > el.clientWidth + 1 && size > 12) {
      size -= 1;
      el.style.fontSize = size + "px";
    }
  });
}
// =================================================================================================
// 7. JOB LADDERS (PROMOTION STEPS)
// =================================================================================================
// Job titles grouped into promotion ladders, lowest rung first (see setLadder).
const MANUAL_LADDERS = [
  [
    L("JOBS_ENGINEER_I"),
    L("JOBS_ENGINEER_II"),
    L("JOBS_ENGINEER_III"),
    L("JOBS_ASSISTANT_ENGINEERING_MANAGER"),
    L("JOBS_ENGINEERING_MANAGER"),
    L("JOBS_DIRECTOR_OF_ENGINEERING"),
    L("JOBS_VICE_PRESIDENT_OF_ENGINEERING"),
  ],
  [
    L("JOBS_ASSISTANT_VICE_PRESIDENT"),
    L("JOBS_VICE_PRESIDENT"),
    L("JOBS_FIRST_VICE_PRESIDENT"),
    L("JOBS_SENIOR_VICE_PRESIDENT"),
    L("JOBS_EXECUTIVE_VICE_PRESIDENT"),
    L("JOBS_MANAGING_DIRECTOR"),
    FL_I18N.L("JOBS_PRESIDENT"),
    L("JOBS_CHIEF_EXECUTIVE_OFFICER_CEO"),
  ],
  [L("JOBS_FOOT_MODEL"), L("JOBS_HAND_MODEL"), L("JOBS_CATALOG_MODEL"), L("JOBS_LINGERIE_MODEL"), L("JOBS_RUNWAY_MODEL"), L("JOBS_SUPERSTAR_MODEL")],
  [L("JOBS_PILOT_TRAINEE"), "Co-Pilot", FL_I18N.L("JOBS_PILOT"), L("JOBS_CHIEF_PILOT")],
  [L("JOBS_ASSOCIATE_NURSE"), L("JOBS_CLINICAL_NURSE"), L("JOBS_ADVANCED_CLINICIAN"), L("JOBS_CLINICAL_NURSE_SPECIALIST")],
  [
    FL_I18N.L("JOBS_MAGISTRATE"),
    L("JOBS_MAGISTRATE_COURT_JUDGE"),
    L("JOBS_DISTRICT_COURT_JUDGE"),
    L("JOBS_ASSOCIATE_CHIEF_JUSTICE"),
    L("JOBS_CHIEF_JUSTICE"),
  ],
  [
    FL_I18N.L("JOBS_TEACHER"),
    L("JOBS_TECH_TEACHER"),
    L("JOBS_HEAD_TECH_TEACHER"),
    L("JOBS_ASSISTANT_PRINCIPAL"),
    FL_I18N.L("JOBS_PRINCIPAL"),
    L("JOBS_ASSISTANT_SUPERINTENDENT"),
    FL_I18N.L("JOBS_SUPERINTENDENT"),
    L("JOBS_SCHOOL_PRESIDENT"),
  ],
  [L("JOBS_LAW_CLERK"), L("JOBS_JUNIOR_ASSOCIATE"), FL_I18N.L("JOBS_ASSOCIATE"), L("JOBS_JUNIOR_PARTNER"), FL_I18N.L("JOBS_PARTNER")],
  [L("JOBS_LEGAL_SECRETARY"), L("JOBS_LEGAL_RECORDS_MANAGER"), FL_I18N.L("JOBS_PARALEGAL")],
  [
    FL_I18N.L("JOBS_BUSSER"),
    L("JOBS_FOOD_RUNNER"),
    FL_I18N.L("JOBS_HOST"),
    FL_I18N.L("JOBS_SERVER"),
    L("JOBS_HEAD_WAITER"),
    FL_I18N.L("JOBS_EXPEDITOR"),
    L("JOBS_ASSISTANT_MANAGER"),
    L("JOBS_GENERAL_MANAGER"),
  ],
  [L("JOBS_INTRODUCTORY_SOMMELIER"), L("JOBS_CERTIFIED_SOMMELIER"), L("JOBS_ADVANCED_SOMMELIER"), L("JOBS_MASTER_SOMMELIER")],
  [
    FL_I18N.L("JOBS_DISHWASHER"),
    L("JOBS_LINE_COOK"),
    L("JOBS_SHORT_ORDER_COOK"),
    L("JOBS_APPRENTICE_CHEF"),
    L("JOBS_CHEF_TOURNANT"),
    L("JOBS_CHEF_GARDE_MANGER"),
    L("JOBS_JUNIOR_SOUS_CHEF"),
    FL_I18N.L("JOBS_SAUCIER"),
    L("JOBS_SOUS_CHEF"),
    L("JOBS_CHEF_DE_CUISINE"),
    L("JOBS_EXECUTIVE_CHEF"),
  ],
  [
    L("JOBS_CADET_POLICE"),
    FL_I18N.L("JOBS_PATROLMAN"),
    FL_I18N.L("JOBS_TROOPER"),
    FL_I18N.L("JOBS_CORPORAL"),
    FL_I18N.L("JOBS_SERGEANT"),
    FL_I18N.L("JOBS_INSPECTOR"),
    FL_I18N.L("JOBS_LIEUTENANT"),
    L("JOBS_CHIEF_OF_POLICE"),
  ],
  [L("JOBS_CRIME_SCENE_TECHNICIAN"), L("JOBS_FORENSIC_INVESTIGATOR"), L("JOBS_JR_DETECTIVE"), FL_I18N.L("JOBS_DETECTIVE")],
  [
    L("JOBS_PROBATIONARY_FIREFIGHTER"),
    FL_I18N.L("JOBS_FIREFIGHTER"),
    L("JOBS_FIRE_EQUIPMENT_OPERATOR"),
    L("JOBS_LIEUTENANT_FIRE_DEPARTMENT"),
    L("JOBS_CAPTAIN_FIRE_DEPARTMENT"),
    L("JOBS_BATTALION_CHIEF"),
    L("JOBS_ASSISTANT_CHIEF"),
    L("JOBS_FIRE_CHIEF"),
  ],
  [FL_I18N.L("JOBS_MORTICIAN"), L("JOBS_FUNERAL_DIRECTOR")],
  [L("JOBS_BACKGROUND_VOCALIST"), L("JOBS_LOUNGE_SINGER"), FL_I18N.L("JOBS_SINGER"), L("JOBS_LEAD_SINGER")],
  [L("JOBS_EXHIBIT_ASSOCIATE"), L("JOBS_ASSISTANT_CURATOR"), FL_I18N.L("JOBS_CURATOR")],
  [L("JOBS_TRAVEL_ASSOCIATE"), L("JOBS_AGENCY_OPERATOR"), L("JOBS_REGIONAL_MANAGER")],
  [L("JOBS_LIBRARY_CLERK"), L("JOBS_LIBRARY_AIDE"), FL_I18N.L("JOBS_LIBRARIAN"), L("JOBS_SR_LIBRARIAN")],
  [
    L("JOBS_GREENHORN_FISHERY"),
    L("JOBS_DECK_HAND_FISHERY"),
    L("JOBS_DECK_BOSS_FISHERY"),
    L("JOBS_ENGINEER_FISHERY"),
    L("JOBS_CAPTAIN_FISHERY"),
  ],
  [
    L("JOBS_CREW_MEMBER_FAST_FOOD"),
    L("JOBS_SHIFT_MANAGER_FAST_FOOD"),
    L("JOBS_RESTAURANT_MANAGER_FAST_FOOD"),
    L("JOBS_GENERAL_MANAGER_FAST_FOOD"),
  ],
];
function setLadder(ladder) {
  for (let rung = 1; rung < ladder.length; rung++) {
    ladder[rung].pay = Math.max(
      ladder[rung].pay,
      ladder[rung - 1].hourly
        ? Math.round(ladder[rung - 1].pay * 1.18 * 4) / 4
        : Math.round((ladder[rung - 1].pay * 1.18) / 100) * 100,
    );
  }
  ladder.forEach((job, rank) => {
    job.ladder = ladder;
    job.rank = rank;
  });
}
{
  const byTitle = Object.fromEntries(JOB_DATA.fulltime.map((job) => [job.t, job]));
  MANUAL_LADDERS.forEach((titles) => {
    const found = titles.map((title) => byTitle[title]).filter((job) => job && !job.ladder);
    if (found.length > 1) {
      setLadder(found);
    }
  });
  const baseTitle = (title) =>
    title
      .replace(/^(jr\.|junior|apprentice|sr\.|senior|chief|head|lead|master|trainee)\s+/i, "")
      .replace(/\s+(trainee|i{1,3})$/i, "");
  const isJunior = (title) =>
    /^(jr\.|junior|apprentice|trainee)/i.test(title)
      ? 0
      : /^(sr\.|senior|chief|head|lead|master)/i.test(title)
        ? 2
        : 1;
  const groups = {};
  JOB_DATA.fulltime.forEach((job) => {
    if (!job.ladder) {
      (groups[baseTitle(job.t)] ||= []).push(job);
    }
  });
  Object.values(groups).forEach((group) => {
    if (group.length > 1) {
      setLadder(group.sort((left, right) => isJunior(left.t) - isJunior(right.t) || left.pay - right.pay));
    }
  });
  JOB_DATA.military.forEach((entry) => setLadder(entry.items));
}
function attachRoleLadder(list, juniorRe, seniorRe) {
  const junior = list.find((job) => juniorRe.test(job.t));
  const senior = list.find((job) => seniorRe.test(job.t));
  const others = list.filter((item) => item !== junior && item !== senior);
  others.forEach((job) => {
    job.ladder = [job, junior, senior].filter(Boolean);
    job.rank = 0;
  });
  const steps = [others[0], junior, senior].filter(Boolean);
  if (junior) {
    junior.ladder = steps;
    junior.rank = steps.indexOf(junior);
  }
  if (senior) {
    senior.ladder = steps;
    senior.rank = steps.indexOf(senior);
  }
  return list;
}
// =================================================================================================
// 8. OPENING A JOB
// =================================================================================================
const lockTag = () => "";
const rowEnd = () => DOTS;
const yearlyOf = (job) => (job.old ? oldWage(job.pay) : wage(job.hourly ? job.pay * 2000 : job.pay));
function openJob(job, kind) {
  const perkHire = () => !!window.FL_PERKS && (!!FL_PERKS.owns("resume") || !!FL_PERKS.owns("diploma")); // [Perks pack]
  const { e: employer, t: title, pay: pay } = job;
  const employerLabel = employerFor(job);
  jmIc.src = jobIcon(job);
  jmTitle.textContent = title;
  jmTable.innerHTML = [
    [FL_I18N.L("JOBS_AND_TITLE"), title],
    [FL_I18N.L("JOBS_AND_EMPLOYER"), employerLabel],
    [FL_I18N.L("JOBS_AND_SALARY_2"), payLabel(job, kind)],
    [FL_I18N.L("SPEND_EVENTS_EDUCATION"), job.edu],
    ...(job.ladder && job.ladder.length > 1
      ? [[FL_I18N.L("JOBS_AND_CAREER_2"), L("JOBS_AND_RANK_OF", { VALUE: job.rank + 1, LENGTH: job.ladder.length })]]
      : []),
  ]
    .map(([label, value]) => `<tr><td><b>${label}:</b> ${value}</td></tr>`)
    .join("");
  jmApply.textContent = L("JOBS_AND_APPLY_FOR_THIS_POSITION");
  jmApply.onclick = () => {
    jmWrap.classList.remove("open");
    const minAge = job.minAge
      ? job.minAge
      : kind === "freelance"
        ? 12
        : kind === "parttime"
          ? 14
          : kind === "restaurant" && job.hourly
            ? 16
            : 18;
    if (state.age < minAge) {
      return notice(L("JOBS_AND_TOO_YOUNG"), L("JOBS_AND_YOU_MUST_BE_AT_LEAST", { MIN_AGE: minAge }), null, true);
    }
    if (job.old && job.req) {
      const reason = oldReqWhy(job);
      if (reason) {
        return notice(L("JOBS_AND_NOT_QUALIFIED"), reason, null, true);
      }
    }
    if (!perkHire() && job.needUni && !degrees().some((entry) => entry.prog === "uni")) {
      return notice(
        L("JOBS_AND_DEGREE_REQUIRED"),
        L("JOBS_AND_ONLY_HIRES_PEOPLE_WITH_A", { EMPLOYER_LABEL: employerLabel }),
        null,
        true,
      );
    }
    screen.classList.remove("open");
    if (kind === "freelance") {
      const hours = 2 + Math.floor(Math.random() * 7);
      const earned = Math.max(1, Math.round(hours * wageHr(pay) * (1 + Math.random() * 0.4)));
      state.money += earned;
      renderStats();
      log.lastElementChild.insertAdjacentHTML(
        "beforeend",
        `<p>${FL_I18N.L("JOBS_AND_I_WORKED_A_HOUR_GIG", { HOURS: hours, TO_LOWER_CASE: title.toLowerCase(), USD: usd(earned) })}</p>`,
      );
      return notice(
        L("JOBS_AND_GIG_COMPLETE"),
        L("JOBS_AND_YOU_WORKED_HOURS_AS_A", { HOURS: hours, TO_LOWER_CASE: title.toLowerCase(), USD: usd(earned) }),
        null,
        true,
      );
    }
    if (!perkHire() && Math.random() < 0.25 - state.stats.Smarts * 0.0015) {
      state.stats.Happiness = clamp(
        state.stats.Happiness - hit(kind === "parttime" ? "partTimeRejection" : "fullTimeRejection"),
      );
      renderStats();
      say(L("JOBS_AND_DECIDED_NOT_TO_HIRE_ME", { EMPLOYER_LABEL: employerLabel }));
      return notice(FL_I18N.L("LIFE_EVENTS_REJECTED"), L("JOBS_AND_DECIDED_NOT_TO_HIRE_YOU", { EMPLOYER_LABEL: employerLabel }), null, true);
    }
    hireJob(job, kind, employerLabel);
  };
  jmWrap.classList.add("open");
}
// =================================================================================================
// 9. FELON CHECKS
// =================================================================================================
const FELON_FRIENDLY = new Set([
  FL_I18N.L("JOBS_RESTAURANT"),
  L("JOBS_FAST_FOOD"),
  FL_I18N.L("JOBS_CONSTRUCTION"),
  L("JOBS_LOGGING_COMPANY"),
  FL_I18N.L("JOBS_FISHERY"),
  FL_I18N.L("JOBS_FARM"),
  L("JOBS_MOVING_COMPANY"),
  L("JOBS_CLEANING_SERVICE"),
  L("JOBS_AUTO_SHOP"),
  L("JOBS_AND_BUTCHER_SHOP"),
  L("JOBS_SMALL_BUSINESS"),
  FL_I18N.L("JOBS_MAFIA"),
  FL_I18N.L("JOBS_CARTEL"),
  FL_I18N.L("JOBS_STREETS"),
  FL_I18N.L("JOBS_CIRCUS"),
  L("JOBS_ADULT_ENTERTAINMENT"),
  L("JOBS_STRIP_CLUB"),
  FL_I18N.L("JOBS_NIGHTCLUB"),
  FL_I18N.L("JOBS_FREELANCE"),
  L("JOBS_OWN_BUSINESS"),
  FL_I18N.L("JOBS_DISTILLERY"),
  FL_I18N.L("JOBS_PIZZERIA"),
  L("JOBS_SANDWICH_SHOP"),
  L("JOBS_DONUT_SHOP"),
  L("JOBS_COFFEE_SHOP"),
  L("JOBS_ICE_CREAM_SHOP"),
  L("JOBS_BAIT_SHOP"),
  FL_I18N.L("JOBS_HOTEL"),
  L("JOBS_RECORD_LABEL"),
  FL_I18N.L("JOBS_ENTERTAINMENT"),
  L("JOBS_PRO_SPORTS"),
  FL_I18N.L("JOBS_TELEVISION"),
  L("JOBS_FILM_STUDIO"),
  FL_I18N.L("JOBS_STUDIO"),
  L("JOBS_CAR_WASH"),
  L("JOBS_SWIMMING_POOL"),
  FL_I18N.L("JOBS_ARCADE"),
  L("JOBS_BOWLING_ALLEY"),
  L("JOBS_AMUSEMENT_PARK"),
  L("JOBS_WATER_PARK"),
  L("JOBS_MOVIE_THEATER"),
  L("JOBS_DEODORANT_LAB"),
  FL_I18N.L("JOBS_SALON"),
  FL_I18N.L("JOBS_GYM"),
  L("JOBS_MODELING_AGENCY"),
]);
const FELON_BANNED = {
  Army: L("JOBS_AND_THE_MILITARY_DOES_NOT_ACCEPT"),
  Navy: 0,
  "Air Force": 0,
  Marines: 0,
  "Coast Guard": 0,
  Military: 0,
  "Police Department": L("JOBS_AND_LAW_ENFORCEMENT_AGENCIES_DO_NOT"),
  Investigations: 0,
  "Fire Department": L("JOBS_AND_FIRE_DEPARTMENTS_REQUIRE_A_CLEAN"),
  "Security Company": L("JOBS_AND_SECURITY_GUARDS_NEED_A_STATE"),
  Casino: L("JOBS_AND_CASINO_JOBS_NEED_A_GAMING"),
  Government: L("JOBS_AND_GOVERNMENT_JOBS_REQUIRE_A_BACKGROUND"),
  "Space Agency": 0,
  "Postal Service": 0,
  Municipal: 0,
  School: L("JOBS_AND_SCHOOLS_DO_NOT_HIRE_FELONS"),
  "School District": 0,
  University: 0,
  "University District": 0,
};
const FELON_LICENSED = {
  "Law School": L("JOBS_AND_FELONS_CANNOT_GET_A_LICENSE"),
  "Medical School": L("JOBS_AND_THE_MEDICAL_BOARD_WILL_NOT"),
  "Nursing School": L("JOBS_AND_THE_NURSING_BOARD_WILL_NOT"),
  "Pharmacy School": L("JOBS_AND_THE_PHARMACY_BOARD_WILL_NOT"),
  "Dental School": L("JOBS_AND_THE_DENTAL_BOARD_WILL_NOT"),
  "Veterinary School": L("JOBS_AND_THE_VETERINARY_BOARD_WILL_NOT"),
};
const THEFT_CRIME = /robbery|burglary|embezzle|shoplift|hacking|grand theft/i;
const VIOLENT_CRIME = /murder|killing|riot/i;
function felonCheck(job, employer) {
  const felony = state.felony;
  if (!felony) {
    return null;
  }
  const code = job.c || "";
  const years = state.age - felony.age;
  let banned =
    FELON_BANNED[code] ||
    FELON_BANNED[
      {
        Navy: FL_I18N.L("JOBS_ARMY"),
        "Air Force": FL_I18N.L("JOBS_ARMY"),
        Marines: FL_I18N.L("JOBS_ARMY"),
        "Coast Guard": FL_I18N.L("JOBS_ARMY"),
        Military: FL_I18N.L("JOBS_ARMY"),
        Investigations: L("JOBS_POLICE_DEPARTMENT"),
        "Space Agency": FL_I18N.L("JOBS_GOVERNMENT"),
        "Postal Service": FL_I18N.L("JOBS_GOVERNMENT"),
        Municipal: FL_I18N.L("JOBS_GOVERNMENT"),
        "School District": FL_I18N.L("JOBS_SCHOOL"),
        University: FL_I18N.L("JOBS_SCHOOL"),
        "University District": FL_I18N.L("JOBS_SCHOOL"),
      }[code]
    ] ||
    null;
  if (!banned && FELON_LICENSED[job.edu]) {
    banned = FELON_LICENSED[job.edu];
  }
  if (
    !banned &&
    /\b(bus|truck|tractor|taxi|cab|limo|limousine|delivery) driver\b|trucker|chauffeur/i.test(job.t) &&
    (!state.licenses || !state.licenses.cdl)
  ) {
    banned =
      L("JOBS_AND_THIS_JOB_NEEDS_A_COMMERCIAL");
  }
  if (
    !banned &&
    /teacher|counselor|babysit|nanny|tutor|caretaker|lifeguard|swim instructor|school bus|principal|superintendent/i.test(
      job.t,
    )
  ) {
    banned = L("JOBS_AND_THEY_DO_NOT_HIRE_FELONS");
  }
  if (!banned && /Bank|Insurance Agency/.test(code) && THEFT_CRIME.test(felony.crime)) {
    banned = L("JOBS_AND_FEDERAL_LAW_FDIC_SECTION_19");
  }
  if (!banned && /Trucking Company|Transit Authority|Airline/.test(code) && years < 7) {
    banned = L("JOBS_AND_THEIR_INSURANCE_WON_T_COVER", { YRS: yrs(years) });
  }
  if (
    !banned &&
    THEFT_CRIME.test(felony.crime) &&
    (/Retail|Retailer|Mall|Jeweler|Jewelry Store|Car Dealer/.test(code) ||
      /bookkeeper|accountant|cashier|teller|valet|collections/i.test(job.t))
  ) {
    banned = L("JOBS_AND_THEY_WON_T_TRUST_SOMEONE", { CRIME: felony.crime });
  }
  if (
    !banned &&
    VIOLENT_CRIME.test(felony.crime) &&
    /Hospital|Clinic|Mental Health Center|Veterinary Clinic|Dental Office|Pharmacy/.test(code)
  ) {
    banned = L("JOBS_AND_THEY_DO_NOT_HIRE_PEOPLE");
  }
  if (banned) {
    return {
      why: banned,
    };
  } else if (FELON_FRIENDLY.has(code)) {
    return null;
  } else {
    return {
      odds: Math.min(0.8, 0.35 + years * 0.05),
    };
  }
}
function felonReject(name, why) {
  say(L("JOBS_AND_I_WAS_REJECTED_BY_BECAUSE", { NAME: name }));
  screen.classList.remove("open");
  if (why.why) {
    return notice(
      FL_I18N.L("LIFE_EVENTS_REJECTED"),
      L("JOBS_AND_DOESN_T_HIRE_FELONS", { NAME: name }),
      null,
      true,
      `<table class="nt"><tr><td><b>${FL_I18N.L("JOBS_AND_REASON")}</b> ${why.why}</td></tr><tr><td><b>${FL_I18N.L("JOBS_AND_CONVICTION")}</b> ${capFirst(state.felony.crime)}</td></tr></table>`,
    );
  }
  notice(
    FL_I18N.L("LIFE_EVENTS_REJECTED"),
    L("JOBS_AND_RAN_A_BACKGROUND_CHECK_AND", { NAME: name }),
    null,
    true,
    `<table class="nt"><tr><td><b>${FL_I18N.L("JOBS_AND_CONVICTION")}</b> ${capFirst(state.felony.crime)}</td></tr></table>`,
  );
}
// =================================================================================================
// 10. GANG TATTOO CHECKS
// =================================================================================================
const INK_BANNED = {
  Army: L("JOBS_AND_THE_MILITARY_DISQUALIFIES_RECRUITS_WITH"),
  Navy: 0,
  "Air Force": 0,
  Marines: 0,
  "Coast Guard": 0,
  Military: 0,
  "Police Department":
    L("JOBS_AND_POLICE_DEPARTMENTS_DISQUALIFY_APPLICANTS_WITH"),
  Investigations: 0,
  "Fire Department":
    L("JOBS_AND_FIRE_DEPARTMENTS_FOLLOW_THE_SAME"),
  Government: L("JOBS_AND_GOVERNMENT_JOBS_REQUIRE_A_BACKGROUND_2"),
  "Space Agency": 0,
  "Postal Service": 0,
  Municipal: 0,
  "Law Firm":
    L("JOBS_AND_COURTS_AND_LAW_FIRMS_WILL"),
  School: L("JOBS_AND_SCHOOLS_WILL_NOT_HIRE_SOMEONE"),
  "School District": 0,
  University: 0,
  "University District": 0,
  Airline: L("JOBS_AND_AIRLINES_BAN_VISIBLE_FACE_TATTOOS"),
  Bank: L("JOBS_AND_BANKS_WILL_NOT_TRUST_SOMEONE"),
  "Investment Bank": 0,
  "Insurance Agency": 0,
  Casino: L("JOBS_AND_CASINO_JOBS_NEED_A_GAMING_2"),
  Hospital: L("JOBS_AND_HOSPITALS_WILL_NOT_HIRE_SOMEONE"),
  Clinic: 0,
  "Medical Office": 0,
  "Mental Health Center": 0,
  "Dental Office": 0,
  Pharmacy: 0,
  "Veterinary Clinic": 0,
  Church: L("JOBS_AND_THE_CHURCH_WILL_NOT_ORDAIN"),
  Convent: 0,
  Monastery: 0,
};
const INK_SAME_AS = {
  Navy: FL_I18N.L("JOBS_ARMY"),
  "Air Force": FL_I18N.L("JOBS_ARMY"),
  Marines: FL_I18N.L("JOBS_ARMY"),
  "Coast Guard": FL_I18N.L("JOBS_ARMY"),
  Military: FL_I18N.L("JOBS_ARMY"),
  Investigations: L("JOBS_POLICE_DEPARTMENT"),
  "Space Agency": FL_I18N.L("JOBS_GOVERNMENT"),
  "Postal Service": FL_I18N.L("JOBS_GOVERNMENT"),
  Municipal: FL_I18N.L("JOBS_GOVERNMENT"),
  "School District": FL_I18N.L("JOBS_SCHOOL"),
  University: FL_I18N.L("JOBS_SCHOOL"),
  "University District": FL_I18N.L("JOBS_SCHOOL"),
  "Investment Bank": FL_I18N.L("JOBS_BANK"),
  "Insurance Agency": FL_I18N.L("JOBS_BANK"),
  Clinic: FL_I18N.L("JOBS_HOSPITAL"),
  "Medical Office": FL_I18N.L("JOBS_HOSPITAL"),
  "Mental Health Center": FL_I18N.L("JOBS_HOSPITAL"),
  "Dental Office": FL_I18N.L("JOBS_HOSPITAL"),
  Pharmacy: FL_I18N.L("JOBS_HOSPITAL"),
  "Veterinary Clinic": FL_I18N.L("JOBS_HOSPITAL"),
  Convent: FL_I18N.L("JOBS_CHURCH"),
  Monastery: FL_I18N.L("JOBS_CHURCH"),
};
const INK_FRIENDLY = new Set([
  FL_I18N.L("JOBS_CARTEL"),
  FL_I18N.L("JOBS_MAFIA"),
  FL_I18N.L("JOBS_STREETS"),
  FL_I18N.L("JOBS_CONSTRUCTION"),
  L("JOBS_LOGGING_COMPANY"),
  FL_I18N.L("JOBS_FISHERY"),
  FL_I18N.L("JOBS_FARM"),
  L("JOBS_MOVING_COMPANY"),
  L("JOBS_CLEANING_SERVICE"),
  L("JOBS_AUTO_SHOP"),
  L("JOBS_CAR_DEALER"),
  L("JOBS_SMALL_BUSINESS"),
  L("JOBS_OWN_BUSINESS"),
  FL_I18N.L("JOBS_DISTILLERY"),
  L("JOBS_RECORD_LABEL"),
  L("JOBS_PRO_SPORTS"),
  FL_I18N.L("JOBS_NIGHTCLUB"),
  L("JOBS_STRIP_CLUB"),
  L("JOBS_ADULT_ENTERTAINMENT"),
  L("JOBS_ADULT_FILM_STUDIO"),
  FL_I18N.L("JOBS_CIRCUS"),
  FL_I18N.L("JOBS_ENTERTAINMENT"),
  L("JOBS_CAR_WASH"),
  L("JOBS_BAIT_SHOP"),
  FL_I18N.L("JOBS_AIRPORT"),
  L("JOBS_TRUCKING_COMPANY"),
  L("JOBS_RIDE_SHARING_APP"),
  L("JOBS_SWIMMING_POOL"),
  FL_I18N.L("JOBS_ARCADE"),
  L("JOBS_DESIGN_STUDIO"),
  L("JOBS_ANIMATION_STUDIO"),
  L("JOBS_DEODORANT_LAB"),
  FL_I18N.L("JOBS_SALON"),
  FL_I18N.L("JOBS_GYM"),
  L("JOBS_AND_BUTCHER_SHOP"),
]);
function gangInkCheck(job) {
  if (!myTats(state.look)) {
    return null;
  }
  const code = job.c || "";
  let banned = INK_BANNED[code] || INK_BANNED[INK_SAME_AS[code]] || null;
  if (
    !banned &&
    /teacher|counselor|babysit|nanny|tutor|caretaker|lifeguard|swim instructor|school bus|principal|superintendent|santa/i.test(
      job.t,
    )
  ) {
    banned = L("JOBS_AND_PARENTS_WILL_NOT_TRUST_SOMEONE");
  }
  if (!banned && /judge|justice|magistrate|politician|mayor|governor|prime minister|lobbyist/i.test(job.t)) {
    banned = L("JOBS_AND_NOBODY_WILL_TRUST_SOMEONE_WITH");
  }
  if (banned) {
    return {
      why: banned,
    };
  } else if (
    INK_FRIENDLY.has(code) ||
    /fast food|dishwasher|busser|line cook|prep cook|kitchen/i.test(job.t + " " + code)
  ) {
    return null;
  } else {
    return {
      odds: /Corporate|Engineering Firm|Real Estate|Travel Agency|Modeling Agency|Fashion House|Jeweler|Jewelry Store|Golf Club|Hotel|Funeral Home|Mortuary/.test(
        code,
      )
        ? 0.15
        : 0.4,
    };
  }
}
function gangInkReject(name, why) {
  say(L("JOBS_AND_I_WAS_REJECTED_BY_BECAUSE_2", { NAME: name }));
  screen.classList.remove("open");
  if (why.why) {
    return notice(
      FL_I18N.L("LIFE_EVENTS_REJECTED"),
      L("JOBS_AND_WON_T_HIRE_SOMEONE_WITH", { NAME: name }),
      null,
      true,
      `<table class="nt"><tr><td><b>${FL_I18N.L("JOBS_AND_REASON")}</b> ${why.why}</td></tr></table>`,
    );
  }
  notice(
    FL_I18N.L("LIFE_EVENTS_REJECTED"),
    L("JOBS_AND_THE_HIRING_MANAGER_AT_TOOK", { NAME: name }),
    null,
    true,
  );
}
// =================================================================================================
// 11. HIRING
// =================================================================================================
function hireJob(job, kind, employer) {
  const { t: title, pay: pay } = job;
  employer = employer || employerFor(job);
  if (state.homeless && !chance(0.3)) {
    say(L("JOBS_AND_WOULDN_T_HIRE_ME_BECAUSE", { EMPLOYER: employer }));
    return notice(
      FL_I18N.L("LIFE_EVENTS_REJECTED"),
      L("JOBS_AND_DECIDED_NOT_TO_HIRE_YOU_2", { EMPLOYER: employer }),
      null,
      true,
      `<table class="nt"><tr><td><b>${FL_I18N.L("JOBS_AND_REASON")}</b> ${FL_I18N.L("JOBS_AND_NO_PERMANENT_ADDRESS")}</td></tr></table>`,
    );
  }
  if (window.DRUG_USE && DRUG_USE.rejects()) {
    say(L("JOBS_AND_WOULDN_T_HIRE_ME_BECAUSE_2", { EMPLOYER: employer }));
    return notice(
      FL_I18N.L("LIFE_EVENTS_REJECTED"),
      L("JOBS_AND_DECIDED_NOT_TO_HIRE_YOU_2", { EMPLOYER: employer }),
      null,
      true,
      `<table class="nt"><tr><td><b>${FL_I18N.L("JOBS_AND_REASON")}</b> ${pickR([L("JOBS_AND_FAILED_THE_DRUG_TEST"), L("JOBS_AND_THE_INTERVIEWER_NOTICED_YOU_WERE"), L("JOBS_AND_YOUR_REFERENCES_MENTIONED_YOUR_DRUG")])}</td></tr></table>`,
    );
  }
  {
    const gangCheck = gangInkCheck(job);
    if (gangCheck && (gangCheck.why || !chance(gangCheck.odds))) {
      return gangInkReject(employer, gangCheck);
    }
  }
  if (state.felony) {
    const felonRes = felonCheck(job, employer);
    if (felonRes && (felonRes.why || !chance(felonRes.odds))) {
      return felonReject(employer, felonRes);
    }
  }
  const wageAmt = job.old
    ? oldWage(pay)
    : wage(job.hourly ? pay * 2000 : kind === "parttime" ? pay * 1000 : pay);
  const article = (word) => (/^[aeiou]/i.test(word) ? "an" : "a");
  if (kind === "parttime" && ((state.job && state.job.kind !== "parttime") || state.partJob)) {
    const oldPart = state.partJob;
    const curJob = state.job;
    if (oldPart) {
      say(L("JOBS_AND_I_QUIT_MY_PART_TIME_2", { ARTICLE: article(oldPart.t), T: oldPart.t }));
    }
    state.partJob = {
      t: title,
      c: job.c,
      pay: wageAmt,
      emp: employer,
      icon: jobIcon(job),
      kind: kind,
      startMonths: rint(1, 12),
    };
    say(
      L("JOBS_AND_I_GOT_A_PART_TIME", { ARTICLE: article(title), TITLE: title, EMPLOYER: employer, VALUE: curJob ? L("JOBS_AND_ON_TOP_OF_MY_JOB", { ARTICLE: article(curJob.t), T: curJob.t }) : "" }),
    );
    screen.classList.remove("open");
    return notice(
      L("JOBS_AND_SIDE_HUSTLE"),
      L("JOBS_AND_YOU_GOT_A_PART_TIME", { ARTICLE: article(title), TITLE: title, EMPLOYER: employer, VALUE: curJob ? `<br><br>${FL_I18N.L("JOBS_AND_YOU_RE_KEEPING_YOUR_JOB", { ARTICLE: article(curJob.t), T: curJob.t })}` : "", VALUE_2: oldPart ? `<br><br>${FL_I18N.L("JOBS_AND_YOU_QUIT_YOUR_OLD_PART", { ARTICLE: article(oldPart.t), T: oldPart.t })}` : "" }),
      null,
      true,
    );
  }
  if (kind !== "parttime" && state.job && state.job.kind === "parttime" && !state.partJob) {
    const myJob = state.job;
    state.partJob = {
      t: myJob.t,
      c: myJob.c,
      pay: myJob.pay,
      emp: myJob.emp,
      icon: myJob.icon,
      kind: "parttime",
      startMonths: myJob.startMonths,
      payYears: myJob.payYears,
    };
  }
  state.job = {
    t: title,
    c: job.c,
    pay: wageAmt,
    emp: employer,
    icon: jobIcon(job),
    ladder: job.ladder || [job],
    rank: job.rank || 0,
    perf: 50,
    yrs: 0,
    worked: false,
    asked: false,
    startMonths: rint(1, 12),
    group: job.group || null,
    coworkers: makeCoworkers(job),
    kind: kind,
  };
  renderAvatar();
  loadJobEvents(state.job);
  log.lastElementChild.insertAdjacentHTML("beforeend", `<p>${FL_I18N.L("JOBS_AND_I_GOT_A_JOB_AS", { TITLE: title, EMPLOYER: employer })}</p>`);
  screen.classList.remove("open");
  const career =
    job.career ||
    title.replace(/^(Apprentice|Junior|Senior|Jr\.|Sr\.|Head|Assistant|Trainee|Lead|Chief)\s+/i, "");
  const milExpanded = kind === "military" && mods.militaryExpanded;
  const openMos = () => (milExpanded ? setTimeout(() => mosCard(false), 250) : parentsHouseOffer());
  if (kind === "military") {
    const done = () =>
      notice(
        L("JOBS_AND_WELCOME_ABOARD"),
        L("JOBS_AND_WELCOME_TO_THE", { C: job.c }),
        openMos,
        true,
        `<table class="nt"><tr><td><b>${FL_I18N.L("JOBS_AND_COUNTRY")}</b> ${(COUNTRIES[state.country] || [FL_I18N.L("JOBS_AND_UNKNOWN")])[0]}</td></tr><tr><td><b>${FL_I18N.L("JOBS_AND_STATUS")}</b> ${milOfficer(state.job) ? FL_I18N.L("JOBS_AND_OFFICER") : FL_I18N.L("JOBS_AND_ENLISTED")}</td></tr><tr><td><b>${FL_I18N.L("JOBS_AND_RANK")}</b> ${title}</td></tr><tr><td><b>${FL_I18N.L("JOBS_AND_SALARY")}</b> ${usd(wageAmt)}</td></tr></table>`,
      );
    if (window.BOOTCAMP) {
      return BOOTCAMP.start({
        branch: job.c,
        done: done,
      });
    } else {
      return done();
    }
  }
  notice(
    L("JOBS_AND_WHEN_CAN_YOU_START"),
    L("JOBS_AND_WELCOME_TO", { EMPLOYER: employer }),
    openMos,
    true,
    `<table class="nt"><tr><td><b>${FL_I18N.L("RENTALS_TITLE")}</b> ${title}</td></tr><tr><td><b>${FL_I18N.L("JOBS_AND_CAREER")}</b> ${career}</td></tr><tr><td><b>${FL_I18N.L("JOBS_AND_EMPLOYER_2")}</b> ${employer}</td></tr><tr><td><b>${FL_I18N.L("JOBS_AND_SALARY")}</b> ${usd(wageAmt)}</td></tr></table>`,
  );
}
// =================================================================================================
// 12. GIGS
// =================================================================================================
const GIG_CLIENTS = [
  "cyclist",
  "accountant",
  "retiree",
  L("JOBS_AND_SINGLE_MOM"),
  "nurse",
  L("JOBS_AND_COLLEGE_STUDENT"),
  "landlord",
  "chef",
  "businessman",
  "teacher",
  "mechanic",
  "florist",
  "firefighter",
  "dentist",
  L("JOBS_AND_YOGA_INSTRUCTOR"),
  "lawyer",
  "plumber",
  "grandmother",
  "pilot",
  "barista",
  "photographer",
  "farmer",
];
const GIG_RULES = {
  Tutor: {
    min: 14,
  },
  Handyman: {
    hard: 0.55,
    adult: 30,
    young: 0.12,
  },
};
function gigCard(job) {
  const rule = GIG_RULES[job.t] || job.gig || {};
  const minAge = rule.min || 12;
  if (state.age < minAge) {
    return show(L("JOBS_AND_TOO_YOUNG"), L("JOBS_AND_YOU_MUST_BE_AT_LEAST_2", { MIN_AGE: minAge, TO_LOWER_CASE: job.t.toLowerCase() }));
  }
  const hourly = wageHr(job.pay);
  const multipliers = [
    ...new Set(
      [
        1,
        1.07,
        1.14,
        1.2,
        1.33,
        ...Array.from(
          {
            length: 8,
          },
          (rate, base) => 1.5 + base * 0.25,
        ),
      ].map((hours) => {
        return Math.max(
          0.01,
          (total = hourly * hours) >= 10 ? Math.round(total) : Math.round(total * 100) / 100,
        );
        var total;
      }),
    ),
  ];
  const money = (amount) => cur() + (amount % 1 ? amount.toFixed(2) : amount.toLocaleString("en-US"));
  ev.innerHTML = `
      <div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>
      <div class="jm-tag" style="margin-top:12px">${FL_I18N.L("GAME_HTML_JOB")}</div>
      <h4><img src="${jobIcon(job)}" alt=""><span>${job.t}</span></h4>
      <div class="lead">${FL_I18N.L("JOBS_AND_OFFER_YOUR_SERVICES_AS_A", { TO_LOWER_CASE: job.t.toLowerCase() })}</div>
      <label class="hr-lab">${FL_I18N.L("JOBS_AND_PICK_YOUR_RATE")}</label>
      <div class="hr-sel"><select id="gigRate">${multipliers.map((rate) => `<option value="${rate}">${money(rate)}/hour</option>`).join("")}</select></div>
      <button class="jm-apply ev-btn" id="gigGo">${FL_I18N.L("JOBS_AND_POST_AN_AD")}</button>`;
  ev.style.overflow = "visible";
  const close = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  document.getElementById("propX").onclick = close;
  document.getElementById("gigGo").onclick = () => {
    const chosen = +document.getElementById("gigRate").value;
    close();
    screen.classList.remove("open");
    if (state.gigYear !== state.age) {
      state.gigYear = state.age;
      state.gigPosts = 0;
      state.gigUse = {};
    }
    state.gigPosts++;
    const use = ((state.gigUse ||= {})[job.t] ||= {
      n: 0,
      cap: rint(10, 20),
    });
    if (use.n >= use.cap) {
      const jobName = job.t.toLowerCase();
      say(L("JOBS_AND_I_COULDN_T_FIND_ANY", { JOB_NAME: jobName }));
      return notice(
        L("JOBS_AND_ALL_BOOKED_OUT"),
        L("JOBS_AND_YOU_VE_DONE_GIGS_THIS", { N: use.n, JOB_NAME: jobName }),
        null,
        true,
      );
    }
    const homeGig = /Tutor|Pet Sitter|Dog Walker|Babysitter|Plant Sitter|House Sitter/.test(job.t);
    const exp = (state.gigExp ||= {})[job.t] || 0;
    let odds = Math.max(
      0,
      Math.min(0.92, 0.85 - (chosen / hourly - 1) * 0.8) -
        use.n * (homeGig ? 0.005 : 0.02) +
        Math.min(0.2, exp * 0.01),
    );
    if (!homeGig && state.age < 18) {
      odds *= Math.min(1, 0.35 + exp * 0.05);
    }
    if (rule.hard) {
      odds *= rule.hard;
    }
    const tooYoung = rule.adult && state.age < rule.adult;
    if (tooYoung) {
      odds *= rule.young;
    }
    const lower = job.t.toLowerCase();
    if (state.felony) {
      if (/Babysitter|Tutor|Caretaker/.test(job.t) || rule.bg) {
        say(L("JOBS_AND_I_POSTED_AN_AD_OFFERING", { LOWER: lower }));
        return notice(
          L("JOBS_AND_NO_TAKERS"),
          L("JOBS_AND_NOBODY_WANTS_TO_HIRE_A", { LOWER: lower }),
          null,
          false,
          `<table class="nt"><tr><td><b>${FL_I18N.L("JOBS_AND_REASON")}</b> ${job.t === "House Sitter" ? L("JOBS_AND_HOMEOWNERS_RUN_BACKGROUND_CHECKS_BEFORE") : L("JOBS_AND_FAMILIES_RUN_BACKGROUND_CHECKS_BEFORE", { VALUE: job.t === "Caretaker" ? L("JOBS_AND_LOVED_ONES") : "kids" })}</td></tr></table>`,
        );
      }
      if (/Pet Sitter|Dog Walker/.test(job.t)) {
        odds *= 0.35;
      }
    }
    if (!chance(odds)) {
      if (tooYoung) {
        say(L("JOBS_AND_I_POSTED_AN_AD_OFFERING_2", { LOWER: lower }));
        return notice(
          L("JOBS_AND_NO_TAKERS"),
          L("JOBS_AND_NOBODY_WANTED_TO_HIRE_A", { AGE: state.age, LOWER: lower }),
        );
      } else {
        say(
          L("JOBS_AND_I_POSTED_AN_AD_OFFERING_3", { LOWER: lower, MONEY: money(chosen) }),
        );
        return notice(
          L("JOBS_AND_NO_TAKERS"),
          chosen > hourly * 1.4
            ? L("JOBS_AND_NOBODY_WANTED_TO_PAY_HOUR", { MONEY: money(chosen), LOWER: lower })
            : !homeGig && state.age < 18
              ? L("JOBS_AND_PEOPLE_WANT_SOMEONE_OLDER_OR", { LOWER: lower })
              : L("JOBS_AND_NOBODY_RESPONDED_TO_YOUR_AD", { LOWER: lower }),
        );
      }
    }
    use.n++;
    state.gigExp[job.t] = exp + 1;
    const base = rint(3, 40);
    const pay = Math.max(1, Math.round(base * chosen));
    const client = pickR(GIG_CLIENTS);
    const clientName = uname(chance(0.5) ? "m" : "f");
    state.money += pay;
    renderStats();
    say(L("JOBS_AND_A_NAMED_HIRED_ME_AS", { CLIENT: client, CLIENT_NAME: clientName, LOWER: lower, BASE: base, USD: usd(pay) }));
    notice(
      L("JOBS_AND_RACKS_ON_RACKS"),
      L("JOBS_AND_A_NAMED_HIRED_YOU_AS", { CLIENT: client, CLIENT_NAME: clientName, LOWER: lower, BASE: base }),
      null,
      false,
      `<table class="nt"><tr><td><b>${FL_I18N.L("JOBS_AND_EARNINGS")}</b> ${usd(pay)}</td></tr><tr><td><b>${FL_I18N.L("JOBS_AND_HOURS")}</b> ${base}</td></tr><tr><td><b>${FL_I18N.L("JOBS_AND_HOURLY_RATE")}</b> ${money(chosen)}</td></tr></table>`,
    );
  };
  evWrap.classList.add("open");
}
// =================================================================================================
// 13. REFERRALS
// =================================================================================================
const REF_ADJ = [
  FL_I18N.L("JOBS_AND_HANDY"),
  FL_I18N.L("JOBS_AND_GOLDEN"),
  FL_I18N.L("JOBS_AND_SUNNY"),
  FL_I18N.L("JOBS_AND_RAPID"),
  FL_I18N.L("AVATAR_AND_ROYAL"),
  FL_I18N.L("JOBS_AND_GREEN"),
  FL_I18N.L("AVATAR_AND_SILVER"),
  FL_I18N.L("JOBS_AND_HAPPY"),
  FL_I18N.L("KID_EVENTS_LUCKY"),
  FL_I18N.L("JOBS_AND_BLUE"),
  FL_I18N.L("JOBS_AND_PRIME"),
  FL_I18N.L("JOBS_AND_MAPLE"),
  FL_I18N.L("JOBS_AND_RIVER"),
  FL_I18N.L("AVATAR_AND_SUMMIT"),
];
const REF_NOUN = [
  FL_I18N.L("JOBS_AND_PASTURES"),
  FL_I18N.L("JOBS_AND_WORKS"),
  FL_I18N.L("JOBS_AND_INDUSTRIES"),
  FL_I18N.L("JOBS_AND_ENTERPRISES"),
  FL_I18N.L("JOBS_AND_SOLUTIONS"),
  FL_I18N.L("JOBS_AND_SUPPLY"),
  FL_I18N.L("JOBS_AND_PARTNERS"),
  FL_I18N.L("JOBS_AND_FARMS"),
  FL_I18N.L("JOBS_AND_GROUP"),
  "Co.",
  FL_I18N.L("JOBS_AND_SERVICES"),
  FL_I18N.L("JOBS_AND_OUTFITTERS"),
];
function jobReferralRoll() {
  if (
    state.age < 18 ||
    state.job ||
    state.school ||
    state.age - (state.referralAt ?? -9) < 4 ||
    !chance(0.25)
  ) {
    return false;
  }
  if (state.royal && !state.royal.abdicated) {
    return false;
  }
  const relatives = state.family.filter(
    (relative) =>
      !relative.dead &&
      famOn(relative) &&
      relAge(relative) >= 25 &&
      ["grandparent", "auntuncle", "sibling"].includes(relative.kind),
  );
  const candidates = [
    ...aliveParents().map((parent) => ({
      p: parent,
      role: parent.role,
      name: `${parent.first} ${SURNAME}`,
      g: parent.gender,
      age: parent.ageAtBirth + state.age,
      av: PICON[parent.role],
    })),
    ...relatives.map((person) => ({
      p: person,
      role: relTitle(person),
      name: `${person.first} ${person.last}`,
      g: person.g,
      age: relAge(person),
      av: "1f9d1",
    })),
  ];
  if (!candidates.length) {
    return false;
  }
  const ref = pickR(candidates);
  const noDegree = JOB_DATA.fulltime.filter((job) => job.edu === "None" || job.edu === "High School");
  const refJob = {
    ...pickR(noDegree),
  };
  refJob.pay = Math.round(refJob.pay * (0.9 + Math.random() * 0.2));
  const friendEmployer = `${pickR(REF_ADJ)} ${pickR(REF_NOUN)}`;
  const careerTitle = refJob.t.replace(
    /^(Apprentice|Junior|Senior|Jr\.|Sr\.|Head|Assistant|Trainee|Lead|Chief)\s+/i,
    "",
  );
  const role = ref.role.toLowerCase();
  state.referralAt = state.age;
  queueRoll(() =>
    openEvent({
      kind: ref.role,
      make: () => ({
        who: ref.name,
        av: ref.av,
        person: {
          look: ref.p.look,
          g: ref.g,
          age: ref.age,
        },
        iconSrc: jobIcon(refJob),
        title: L("JOBS_AND_JOB_REFERRAL"),
        desc: L("JOBS_AND_YOUR_HAS_A_FRIEND_WHO", { ROLE: role, FRIEND_EMPLOYER: friendEmployer, VALUE: /^[AEIOU]/.test(refJob.t) ? "an" : "a", T: refJob.t }),
        table: [
          [FL_I18N.L("JOBS_AND_TITLE"), refJob.t],
          [FL_I18N.L("JOBS_AND_CAREER_2"), careerTitle],
          [FL_I18N.L("JOBS_AND_EMPLOYER"), friendEmployer],
          [FL_I18N.L("JOBS_AND_SALARY_2"), usd(wage(refJob.pay))],
        ],
        choices: [
          [
            L("FAMILY_EVENTS_TAKE_THE_JOB"),
            () => {
              ref.p.rel = clamp(ref.p.rel + rint(2, 5));
              setTimeout(() => hireJob(refJob, "fulltime", friendEmployer), 0);
              return L("JOBS_AND_MY_GOT_ME_A_JOB", { ROLE: role, VALUE: /^[AEIOU]/.test(refJob.t) ? "an" : "a", T: refJob.t, FRIEND_EMPLOYER: friendEmployer });
            },
          ],
          [
            L("JOBS_AND_THAT_S_NOT_FOR_ME"),
            () => {
              ref.p.rel = clamp(ref.p.rel - rint(0, 2));
              return L("JOBS_AND_I_TURNED_DOWN_MY_S", { ROLE: role, FRIEND_EMPLOYER: friendEmployer });
            },
          ],
        ],
      }),
    }),
  );
  return true;
}
// =================================================================================================
// 14. THE RECRUITER
// =================================================================================================
function openRecruiter() {
  if (state.age < 18) {
    return show(L("JOBS_AND_TOO_YOUNG"), L("JOBS_AND_YOU_MUST_BE_AT_LEAST_3"));
  }
  const fee = Math.max(5, wage(1200));
  tagCard({
    tag: FL_I18N.L("GAME_HTML_JOB"),
    iconSrc: "occ/recruiter.png",
    title: L("AVATAR_AND_JOB_RECRUITER"),
    surprise: false,
    lead: L("JOBS_AND_LET_THE_JOB_RECRUITER_FIND"),
    rows: [[FL_I18N.L("JOBS_AND_COST"), usd(fee)]],
    choices: [
      [
        L("JOBS_AND_LET_S_TRY_IT"),
        () => {
          if (state.money < fee) {
            return notice(
              L("JOBS_AND_NOT_ENOUGH"),
              `${FL_I18N.L("JOBS_AND_YOU_NEED_TO_HIRE_A", { USD: usd(fee) })}<br><br>${FL_I18N.L("JOBS_AND_YOU_ARE_SHORT", { USD: usd(fee - state.money) })}`,
            );
          }
          state.money -= fee;
          renderStats();
          say(L("JOBS_AND_I_PAID_A_JOB_RECRUITER", { USD: usd(fee) }));
          const job = {
            ...pickR(JOB_DATA.fulltime.filter(eraJobOk)),
          };
          job.pay = Math.round(job.pay * (0.9 + Math.random() * 0.25));
          const employer = L("JOBS_AND_THE_GROUP", { ANY: any(LAST) });
          setTimeout(
            () =>
              openEvent({
                kind: FL_I18N.L("GAME_HTML_JOB"),
                make: () => ({
                  plain: true,
                  iconSrc: jobIcon(job),
                  title: L("AVATAR_AND_JOB_RECRUITER"),
                  desc: L("JOBS_AND_THE_JOB_RECRUITER_HAS_IDENTIFIED", { T: job.t, EMPLOYER: employer }),
                  table: [
                    [FL_I18N.L("JOBS_AND_TITLE"), job.t],
                    [FL_I18N.L("JOBS_AND_EMPLOYER"), employer],
                    [FL_I18N.L("JOBS_AND_SALARY_2"), usd(wage(job.pay))],
                  ],
                  choices: [
                    [
                      L("JOBS_AND_ATTEND_THE_INTERVIEW"),
                      () => {
                        if (chance(0.8)) {
                          setTimeout(() => hireJob(job, "fulltime", employer), 0);
                          return L("JOBS_AND_I_ATTENDED_A_JOB_INTERVIEW", { T: job.t, EMPLOYER: employer });
                        }
                        setTimeout(
                          () =>
                            notice(FL_I18N.L("LIFE_EVENTS_REJECTED"), L("JOBS_AND_DECIDED_NOT_TO_HIRE_YOU_3", { EMPLOYER: employer })),
                          0,
                        );
                        return L("JOBS_AND_I_ATTENDED_A_JOB_INTERVIEW_2", { T: job.t, EMPLOYER: employer });
                      },
                    ],
                    [L("MILEV_RAIDERS_TURN_IT_DOWN"), () => L("JOBS_AND_I_TURNED_DOWN_THE_INTERVIEW", { T: job.t, EMPLOYER: employer })],
                  ],
                }),
              }),
            250,
          );
        },
      ],
    ],
  });
}
// =================================================================================================
// 15. MILITARY RANKS AND BRANCHES
// =================================================================================================
// Rank titles per branch: [high-school list, college list].
const MIL_RANKS = {
  Army: [
    [
      FL_I18N.L("JOBS_PRIVATE"),
      L("JOBS_PRIVATE_SECOND_CLASS"),
      L("JOBS_PRIVATE_FIRST_CLASS"),
      FL_I18N.L("JOBS_SPECIALIST"),
      FL_I18N.L("JOBS_SERGEANT"),
      L("JOBS_STAFF_SERGEANT"),
      L("JOBS_SERGEANT_FIRST_CLASS"),
      L("JOBS_MASTER_SERGEANT"),
      L("JOBS_SERGEANT_MAJOR"),
    ],
    [
      L("JOBS_SECOND_LIEUTENANT"),
      L("JOBS_FIRST_LIEUTENANT"),
      FL_I18N.L("JOBS_CAPTAIN"),
      FL_I18N.L("JOBS_MAJOR"),
      L("JOBS_LIEUTENANT_COLONEL"),
      FL_I18N.L("JOBS_COLONEL"),
      L("JOBS_BRIGADIER_GENERAL"),
      L("JOBS_MAJOR_GENERAL"),
      FL_I18N.L("JOBS_GENERAL"),
    ],
  ],
  "Air Force": [
    [
      L("JOBS_AIRMAN_BASIC"),
      FL_I18N.L("JOBS_AIRMAN"),
      L("JOBS_AIRMAN_FIRST_CLASS"),
      L("JOBS_SENIOR_AIRMAN"),
      L("JOBS_STAFF_SERGEANT"),
      L("JOBS_TECHNICAL_SERGEANT"),
      L("JOBS_MASTER_SERGEANT"),
      L("JOBS_SENIOR_MASTER_SERGEANT"),
      L("JOBS_CHIEF_MASTER_SERGEANT"),
    ],
    [
      L("JOBS_SECOND_LIEUTENANT"),
      L("JOBS_FIRST_LIEUTENANT"),
      FL_I18N.L("JOBS_CAPTAIN"),
      FL_I18N.L("JOBS_MAJOR"),
      L("JOBS_LIEUTENANT_COLONEL"),
      FL_I18N.L("JOBS_COLONEL"),
      L("JOBS_BRIGADIER_GENERAL"),
      L("JOBS_MAJOR_GENERAL"),
      FL_I18N.L("JOBS_GENERAL"),
    ],
  ],
  Navy: [
    [
      L("JOBS_SEAMAN_RECRUIT"),
      L("JOBS_SEAMAN_APPRENTICE"),
      FL_I18N.L("JOBS_SEAMAN"),
      L("JOBS_PETTY_OFFICER_THIRD_CLASS"),
      L("JOBS_PETTY_OFFICER_SECOND_CLASS"),
      L("JOBS_PETTY_OFFICER_FIRST_CLASS"),
      L("JOBS_CHIEF_PETTY_OFFICER"),
      L("JOBS_SENIOR_CHIEF_PETTY_OFFICER"),
      L("JOBS_MASTER_CHIEF_PETTY_OFFICER"),
    ],
    [
      FL_I18N.L("JOBS_ENSIGN"),
      L("JOBS_LIEUTENANT_JUNIOR_GRADE"),
      FL_I18N.L("JOBS_LIEUTENANT"),
      L("JOBS_LIEUTENANT_COMMANDER"),
      FL_I18N.L("JOBS_COMMANDER"),
      FL_I18N.L("JOBS_CAPTAIN"),
      L("JOBS_REAR_ADMIRAL"),
      L("JOBS_VICE_ADMIRAL"),
      FL_I18N.L("JOBS_ADMIRAL"),
    ],
  ],
  Marines: [
    [
      FL_I18N.L("JOBS_PRIVATE"),
      L("JOBS_PRIVATE_FIRST_CLASS"),
      L("JOBS_LANCE_CORPORAL"),
      FL_I18N.L("JOBS_CORPORAL"),
      FL_I18N.L("JOBS_SERGEANT"),
      L("JOBS_STAFF_SERGEANT"),
      L("JOBS_GUNNERY_SERGEANT"),
      L("JOBS_MASTER_SERGEANT"),
      L("JOBS_SERGEANT_MAJOR"),
    ],
    [
      L("JOBS_SECOND_LIEUTENANT"),
      L("JOBS_FIRST_LIEUTENANT"),
      FL_I18N.L("JOBS_CAPTAIN"),
      FL_I18N.L("JOBS_MAJOR"),
      L("JOBS_LIEUTENANT_COLONEL"),
      FL_I18N.L("JOBS_COLONEL"),
      L("JOBS_BRIGADIER_GENERAL"),
      L("JOBS_MAJOR_GENERAL"),
      FL_I18N.L("JOBS_GENERAL"),
    ],
  ],
  "Coast Guard": [
    [
      L("JOBS_SEAMAN_RECRUIT"),
      L("JOBS_SEAMAN_APPRENTICE"),
      FL_I18N.L("JOBS_SEAMAN"),
      L("JOBS_PETTY_OFFICER_THIRD_CLASS"),
      L("JOBS_PETTY_OFFICER_SECOND_CLASS"),
      L("JOBS_PETTY_OFFICER_FIRST_CLASS"),
      L("JOBS_CHIEF_PETTY_OFFICER"),
      L("JOBS_SENIOR_CHIEF_PETTY_OFFICER"),
      L("JOBS_MASTER_CHIEF_PETTY_OFFICER"),
    ],
    [
      FL_I18N.L("JOBS_ENSIGN"),
      L("JOBS_LIEUTENANT_JUNIOR_GRADE"),
      FL_I18N.L("JOBS_LIEUTENANT"),
      L("JOBS_LIEUTENANT_COMMANDER"),
      FL_I18N.L("JOBS_COMMANDER"),
      FL_I18N.L("JOBS_CAPTAIN"),
      L("JOBS_REAR_ADMIRAL"),
      L("JOBS_VICE_ADMIRAL"),
      FL_I18N.L("JOBS_ADMIRAL"),
    ],
  ],
};
const MIL_BRANCHES = [
  [FL_I18N.L("JOBS_ARMY"), "shield", L("JOBS_AND_DEFEND_THE_LAND")],
  [L("JOBS_AIR_FORCE"), "airplane", L("JOBS_AND_DEFEND_THE_AIR")],
  [FL_I18N.L("JOBS_NAVY"), "anchor", L("JOBS_AND_DEFEND_THE_SEA")],
  [FL_I18N.L("JOBS_MARINES"), "crossed-swords", L("JOBS_AND_ATTACK_THE_BEACH")],
  [L("JOBS_COAST_GUARD"), "boat", L("JOBS_AND_DEFEND_THE_HOMELAND")],
];
const MIL_LOGO = {
  Army: "logo-army",
  Navy: "logo-navy",
  "Air Force": "logo-airforce",
  Marines: "logo-marines",
  "Coast Guard": "logo-coastguard",
};
const OLD_MIL_LOGO = {
  Army: "2694-fe0f",
  Navy: "2693",
  Marines: "1f6e1-fe0f",
  "Air Force": "1f396-fe0f",
  "Coast Guard": "26f5",
};
const milLogo = (name) =>
  isOldEra()
    ? `freelife/apple/${OLD_MIL_LOGO[name] || "1f396-fe0f"}.png`
    : mods.militaryExpanded
      ? `mil/${MIL_LOGO[name]}.png`
      : `job-emoji/${MIL_BRANCHES.find((entry) => entry[0] === name)[1]}.png`;
let milLadder = (branch, college) => {
  const info = MIL_BRANCHES.find((entry) => entry[0] === branch)[1];
  const steps = MIL_RANKS[branch][college ? 1 : 0].map((title, index) => ({
    t: title,
    c: branch,
    emp: `U.S. ${branch}`,
    s: info,
    edu: college ? FL_I18N.L("JOBS_UNIVERSITY") : L("JOBS_HIGH_SCHOOL"),
    pay: Math.round(((college ? 35200 : 22000) * (college ? 1.28 : 1.1) ** index) / 100) * 100,
  }));
  steps.forEach((step, rank) => {
    step.ladder = steps;
    step.rank = rank;
  });
  return steps;
};
// =================================================================================================
// 16. CIVIL WAR AND 1800S MILITARY ENLISTMENT
// =================================================================================================
const CSA_CITIES =
  /^(Atlanta|Austin|Biloxi|Charlotte|Dallas|Houston|Jacksonville|Memphis|Miami|Nashville|New Orleans|Orlando|San Antonio|Tampa)$/;
const civilWar = () => yearNow() >= 1861 && yearNow() <= 1865;
const inConfederacy = () => state.country === "us" && civilWar() && CSA_CITIES.test(state.city || "");
const OFFICER_1861 = [
  [L("JOBS_SECOND_LIEUTENANT"), 105],
  [L("JOBS_FIRST_LIEUTENANT"), 108],
  [FL_I18N.L("JOBS_CAPTAIN"), 118],
  [FL_I18N.L("JOBS_MAJOR"), 169],
  [L("JOBS_LIEUTENANT_COLONEL"), 181],
  [FL_I18N.L("JOBS_COLONEL"), 212],
];
const ENLISTED_1861 = [
  [FL_I18N.L("JOBS_PRIVATE"), 13],
  [FL_I18N.L("JOBS_CORPORAL"), 14],
  [FL_I18N.L("JOBS_SERGEANT"), 17],
  [L("MILEV_RANGERS_FIRST_SERGEANT"), 20],
  [L("JOBS_SERGEANT_MAJOR"), 21],
];
function mil1800Branches() {
  const year = yearNow();
  const civil = civilWar();
  if (inConfederacy()) {
    return [
      {
        k: "csa",
        name: L("JOBS_AND_CONFEDERATE_STATES_ARMY"),
        ico: "freelife/apple/2694-fe0f.png",
        desc: L("JOBS_AND_SERVE_IN_THE_CONFEDERATE_ARMY"),
        min: year >= 1864 ? 17 : 18,
        max: year >= 1864 ? 50 : 35,
        term: 3,
        assign: [FL_I18N.L("JOBS_AND_INFANTRY"), FL_I18N.L("JOBS_AND_CAVALRY"), FL_I18N.L("JOBS_AND_ARTILLERY")],
        en: [
          [FL_I18N.L("JOBS_PRIVATE"), year >= 1864 ? 18 : 11],
          [FL_I18N.L("JOBS_CORPORAL"), 13],
          [FL_I18N.L("JOBS_SERGEANT"), 17],
          [L("MILEV_RANGERS_FIRST_SERGEANT"), 20],
          [L("JOBS_SERGEANT_MAJOR"), 21],
        ],
        off: [
          [L("JOBS_SECOND_LIEUTENANT"), 80],
          [L("JOBS_FIRST_LIEUTENANT"), 90],
          [FL_I18N.L("JOBS_CAPTAIN"), 130],
          [FL_I18N.L("JOBS_MAJOR"), 150],
          [L("JOBS_LIEUTENANT_COLONEL"), 170],
          [FL_I18N.L("JOBS_COLONEL"), 195],
        ],
      },
      {
        k: "csn",
        name: L("JOBS_AND_CONFEDERATE_STATES_NAVY"),
        ico: "emoji/2693.png",
        desc: L("JOBS_AND_RUN_THE_UNION_BLOCKADE_AT"),
        min: 18,
        max: 45,
        term: 3,
        assign: [FL_I18N.L("JOBS_AND_DECK")],
        en: [
          [FL_I18N.L("JOBS_AND_LANDSMAN"), 12],
          [L("JOBS_AND_ORDINARY_SEAMAN"), 14],
          [FL_I18N.L("JOBS_SEAMAN"), 18],
          [L("JOBS_AND_BOATSWAIN_S_MATE"), 25],
        ],
        off: [
          [FL_I18N.L("JOBS_AND_MIDSHIPMAN"), 40],
          [FL_I18N.L("JOBS_LIEUTENANT"), 125],
          [FL_I18N.L("JOBS_COMMANDER"), 175],
          [FL_I18N.L("JOBS_CAPTAIN"), 290],
        ],
      },
    ];
  }
  return [
    {
      k: "army",
      name: civil ? L("JOBS_AND_UNION_ARMY") : L("JOBS_AND_UNITED_STATES_ARMY"),
      ico: year < 1880 ? "mil1800/army-1778.png" : "mil1800/army-seal.png",
      min: 18,
      max: civil ? 45 : 35,
      term: civil ? 3 : 5,
      desc: civil
        ? L("JOBS_AND_JOIN_A_VOLUNTEER_REGIMENT_AND")
        : year >= 1866
          ? L("JOBS_AND_GARRISON_THE_WESTERN_FRONTIER")
          : L("JOBS_AND_DEFEND_THE_NATION"),
      assign: [FL_I18N.L("JOBS_AND_INFANTRY"), year < 1855 ? FL_I18N.L("JOBS_AND_DRAGOONS") : FL_I18N.L("JOBS_AND_CAVALRY"), FL_I18N.L("JOBS_AND_ARTILLERY")],
      en: ENLISTED_1861,
      off: OFFICER_1861,
    },
    {
      k: "navy",
      name: L("JOBS_AND_UNITED_STATES_NAVY"),
      ico: "mil1800/navy-1879.png",
      min: 18,
      max: 35,
      boy: year >= 1875,
      term: 3,
      desc: year >= 1870 ? L("JOBS_AND_SERVE_ABOARD_STEAM_AND_SAIL") : L("JOBS_AND_SAIL_ABOARD_THE_NATION_S"),
      assign: year >= 1870 ? [FL_I18N.L("JOBS_AND_DECK"), L("JOBS_AND_ENGINE_ROOM")] : [FL_I18N.L("JOBS_AND_DECK")],
      en: [
        [FL_I18N.L("JOBS_AND_LANDSMAN"), 12],
        [L("JOBS_AND_ORDINARY_SEAMAN"), 14],
        [FL_I18N.L("JOBS_SEAMAN"), 18],
        [L("JOBS_AND_BOATSWAIN_S_MATE"), 25],
        [year >= 1893 ? L("JOBS_AND_CHIEF_BOATSWAIN_S_MATE") : "Master-at-Arms", year >= 1893 ? 40 : 30],
      ],
      eng: [
        [L("JOBS_AND_COAL_HEAVER"), 22],
        [L("JOBS_AND_FIREMAN_SECOND_CLASS"), 30],
        [L("JOBS_AND_FIREMAN_FIRST_CLASS"), 35],
        [L("JOBS_AND_WATER_TENDER"), 38],
        [FL_I18N.L("JOBS_AND_MACHINIST"), 70],
      ],
      off: [
        [FL_I18N.L("JOBS_AND_MIDSHIPMAN"), 40],
        year >= 1862 ? [FL_I18N.L("JOBS_ENSIGN"), 100] : [L("JOBS_AND_PASSED_MIDSHIPMAN"), 62],
        [FL_I18N.L("JOBS_LIEUTENANT"), 150],
        ...(year >= 1862 ? [[L("JOBS_LIEUTENANT_COMMANDER"), 200]] : []),
        [FL_I18N.L("JOBS_COMMANDER"), 230],
        [FL_I18N.L("JOBS_CAPTAIN"), 290],
      ],
    },
    {
      k: "marines",
      name: L("JOBS_AND_UNITED_STATES_MARINE_CORPS"),
      ico: year >= 1868 ? "mil1800/marines-1868.png?v=2" : "mil1800/marines-early.png",
      desc: L("JOBS_AND_SERVE_ASHORE_AND_AFLOAT"),
      min: 18,
      max: 35,
      term: 4,
      assign: [L("JOBS_AND_SHIP_S_DETACHMENT"), L("JOBS_AND_NAVY_YARD_GUARD")],
      en: ENLISTED_1861,
      off: OFFICER_1861,
    },
    {
      k: "revenue",
      name: year >= 1894 ? L("JOBS_AND_REVENUE_CUTTER_SERVICE") : L("JOBS_AND_REVENUE_MARINE"),
      ico: year < 1867 ? "mil1800/revenue-1799.png" : "mil1800/revenue-1867.png",
      desc: L("JOBS_AND_CHASE_SMUGGLERS_AND_ENFORCE_CUSTOMS"),
      min: 18,
      max: 40,
      term: 3,
      assign: [L("JOBS_AND_CUTTER_CREW")],
      en: [
        [L("JOBS_AND_ORDINARY_SEAMAN"), 16],
        [FL_I18N.L("JOBS_SEAMAN"), 20],
        [FL_I18N.L("JOBS_AND_COXSWAIN"), 25],
        [L("JOBS_AND_BOATSWAIN_S_MATE"), 30],
      ],
      off: [
        [L("JOBS_AND_THIRD_LIEUTENANT"), 60],
        [L("JOBS_SECOND_LIEUTENANT"), 70],
        [L("JOBS_FIRST_LIEUTENANT"), 85],
        [FL_I18N.L("JOBS_CAPTAIN"), 135],
      ],
    },
  ];
}
function mil1800Ladder(branch, officer, engine, navy) {
  const steps = (
    officer ? branch.off : engine ? branch.eng : navy ? [[L("JOBS_AND_APPRENTICE_BOY"), 9], ...branch.en] : branch.en
  ).map(([title, pay]) => ({
    t: title,
    c: branch.name,
    emp: branch.name,
    pay: pay * 12,
    monthly: pay,
    edu: officer ? FL_I18N.L("JOBS_AND_COMMISSION") : FL_I18N.L("JOBS_NONE"),
    old: true,
    img: branch.ico,
    mil1800: branch.k,
  }));
  steps.forEach((step, rank) => {
    step.ladder = steps;
    step.rank = rank;
  });
  return steps;
}
const ordinalN = (num) =>
  num + (num % 100 >= 11 && num % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][num % 10] || "th");
function mil1800Unit(branch, kind) {
  const company = FL_I18N.L("JOBS_AND_COMPANY", { VALUE: FL_I18N.L("JOBS_AND_ABCDEFGHIK")[rint(0, 9)] });
  const regiment = ordinalN(rint(1, 40));
  const ship = pickR([
    FL_I18N.L("JOBS_AND_CONSTITUTION"),
    FL_I18N.L("JOBS_AND_HARTFORD"),
    FL_I18N.L("JOBS_AND_KEARSARGE"),
    FL_I18N.L("JOBS_AND_BROOKLYN"),
    FL_I18N.L("JOBS_AND_LANCASTER"),
    FL_I18N.L("JOBS_AND_MONONGAHELA"),
    FL_I18N.L("JOBS_AND_OLYMPIA"),
    FL_I18N.L("JOBS_AND_RALEIGH"),
    FL_I18N.L("JOBS_AND_WABASH"),
    FL_I18N.L("JOBS_AND_SUSQUEHANNA"),
  ]);
  if (branch.k === "army") {
    if (civilWar()) {
      return FL_I18N.L("JOBS_AND_VOLUNTEER", { COMPANY: company, REGIMENT: regiment, KIND: kind });
    } else {
      return `${company}, ${regiment} U.S. ${kind}`;
    }
  } else if (branch.k === "csa") {
    return FL_I18N.L("JOBS_AND_CONFEDERATE", { COMPANY: company, REGIMENT: regiment, KIND: kind });
  } else if (branch.k === "navy") {
    return FL_I18N.L("JOBS_AND_USS", { SHIP: ship });
  } else if (branch.k === "csn") {
    return FL_I18N.L("JOBS_AND_CSS", { PICK_R: pickR([FL_I18N.L("JOBS_AND_ALABAMA"), FL_I18N.L("JOBS_AND_VIRGINIA"), FL_I18N.L("JOBS_AND_SHENANDOAH"), FL_I18N.L("JOBS_AND_FLORIDA"), FL_I18N.L("JOBS_AND_TENNESSEE")]) });
  } else if (branch.k === "marines") {
    if (kind === "Navy yard guard") {
      return L("JOBS_AND_MARINE_BARRACKS_NAVY_YARD", { PICK_R: pickR([FL_I18N.L("JOBS_AND_BROOKLYN"), FL_I18N.L("JOBS_AND_PHILADELPHIA"), FL_I18N.L("JOBS_AND_BOSTON"), FL_I18N.L("JOBS_AND_NORFOLK"), FL_I18N.L("JOBS_AND_WASHINGTON")]) });
    } else {
      return L("JOBS_AND_MARINE_DETACHMENT_USS", { SHIP: ship });
    }
  } else {
    return L("JOBS_AND_REVENUE_CUTTER", { PICK_R: pickR([L("JOBS_AND_HARRIET_LANE"), FL_I18N.L("JOBS_AND_GALLATIN"), FL_I18N.L("JOBS_AND_HUDSON"), "McCulloch", FL_I18N.L("JOBS_AND_MANNING"), FL_I18N.L("JOBS_AND_BEAR"), FL_I18N.L("JOBS_AND_RUSH"), FL_I18N.L("JOBS_AND_CORWIN")]) });
  }
}
function mil1800Join(branch, officer, unit, navy, drafted) {
  const step = mil1800Ladder(branch, officer, unit === "Engine room", navy)[0];
  const unitName = mil1800Unit(branch, unit);
  const finish = () => {
    hireJob(step, "mil1800", unitName);
    if (state.job && state.job.t === step.t) {
      state.job.mil1800 = {
        k: branch.k,
        name: branch.name,
        end: state.age + branch.term,
        term: branch.term,
        officer: officer,
      };
      state.respect = clamp((state.respect ?? 40) + 3);
      say(
        L("JOBS_AND_I_THE_AS_FOR_A", { VALUE: drafted ? L("JOBS_AND_WAS_DRAFTED_INTO") : L("JOBS_AND_SWORE_THE_OATH_AND_JOINED"), NAME: branch.name, VALUE_2: /^[AEIOU]/.test(step.t) ? "an" : "a", T: step.t, USD: usd(step.monthly), TERM: branch.term }),
      );
    }
  };
  if (state.job && !state.job.mil1800 && !drafted) {
    return iosConfirm(
      FL_I18N.L("JOBS_AND_CONFIRM"),
      L("JOBS_AND_JOINING_THE_MEANS_LEAVING_YOUR", { NAME: branch.name, T: state.job.t }),
      () => {
        say(L("JOBS_AND_I_QUIT_MY_JOB_AS", { T: state.job.t }));
        state.job = null;
        finish();
      },
    );
  }
  if (state.job && drafted) {
    say(L("JOBS_AND_I_HAD_TO_LEAVE_MY", { T: state.job.t }));
    state.job = null;
  }
  finish();
}
function mil1800Recruit(branch) {
  const city = state.city || (COUNTRIES[state.country] || [, "town"])[1];
  const go = (officer) => {
    if (PG() !== "m") {
      return notice(L("JOBS_AND_TURNED_AWAY"), L("JOBS_AND_THE_ONLY_ENLISTS_MEN_IN", { NAME: branch.name, YEAR_NOW: yearNow() }), null, true);
    }
    let navy = false;
    if (state.age < branch.min) {
      if (!branch.boy || !!officer || !(state.age >= 14)) {
        return notice(
          L("JOBS_AND_TOO_YOUNG_2"),
          L("JOBS_AND_THE_WON_T_TAKE_RECRUITS", { NAME: branch.name, MIN: branch.min }),
          null,
          true,
        );
      }
      navy = true;
    }
    if (state.age > branch.max) {
      return notice(L("JOBS_AND_TOO_OLD"), L("JOBS_AND_THE_DOESN_T_ENLIST_MEN", { NAME: branch.name, MAX: branch.max }), null, true);
    }
    if (officer && !hasUni() && (!((state.respect ?? 0) >= 65) || state.famClass !== "rich")) {
      return notice(
        L("JOBS_AND_NO_COMMISSION"),
        L("JOBS_AND_COMMISSIONS_GO_TO_GRADUATES_UNIVERSITY", { VALUE: /navy|csn/.test(branch.k) ? L("JOBS_AND_NAVAL_ACADEMY") : L("JOBS_AND_WEST_POINT") }),
        null,
        true,
      );
    }
    say(L("JOBS_AND_I_WENT_TO_A_RECRUITING", { CITY: city, NAME: branch.name }));
    if (state.stats.Health < 40 || (state.stats.Health < 60 && chance(0.4))) {
      say(L("JOBS_AND_THE_ARMY_SURGEON_EXAMINED_ME"));
      return notice(
        L("JOBS_AND_FAILED_THE_PHYSICAL"),
        L("JOBS_AND_THE_SURGEON_EXAMINED_YOU_AND"),
        null,
        true,
        `<table class="nt"><tr><td><b>${FL_I18N.L("JOBS_AND_HEALTH")}</b> ${state.stats.Health}%</td></tr></table>`,
      );
    }
    if (state.felony || (state.record || 0) > 1) {
      say(L("JOBS_AND_THE_TURNED_ME_AWAY_BECAUSE", { NAME: branch.name }));
      return notice(
        FL_I18N.L("LIFE_EVENTS_REJECTED"),
        L("JOBS_AND_THE_RECRUITING_OFFICER_REFUSED_TO"),
        null,
        true,
      );
    }
    if ((state.respect ?? 40) < 15 && chance(0.5)) {
      say(L("JOBS_AND_THE_RECRUITER_HAD_HEARD_ABOUT"));
      return notice(
        FL_I18N.L("LIFE_EVENTS_REJECTED"),
        L("JOBS_AND_THE_RECRUITER_HAD_HEARD_ABOUT_2"),
        null,
        true,
      );
    }
    jCard({
      tag: FL_I18N.L("AVATAR_AND_MILITARY"),
      iconSrc: branch.ico,
      title: officer ? L("JOBS_AND_COMMISSION_GRANTED") : L("JOBS_AND_FIT_FOR_SERVICE"),
      close: true,
      lead: officer
        ? L("JOBS_AND_YOUR_COMMISSION_IN_THE_HAS", { NAME: branch.name })
        : L("JOBS_AND_YOU_PASSED_THE_PHYSICAL_EXAMINATION", { VALUE: navy ? FL_I18N.L("JOBS_AND_AND_WILL_TRAIN_AS_A") : "", TERM: branch.term }),
      choices: [
        [
          L("JOBS_AND_TAKE_THE_OATH"),
          () =>
            branch.assign.length > 1 && !officer
              ? jCard({
                  tag: FL_I18N.L("AVATAR_AND_MILITARY"),
                  iconSrc: branch.ico,
                  title: FL_I18N.L("JOBS_AND_ASSIGNMENT"),
                  lead: L("JOBS_AND_WHERE_WOULD_YOU_LIKE_TO"),
                  choices: branch.assign.map((unit) => [
                    navy && unit === "Engine room" ? L("JOBS_AND_WHEN_OLDER", { UNIT: unit }) : unit,
                    () => mil1800Join(branch, officer, navy && unit === "Engine room" ? FL_I18N.L("JOBS_AND_DECK") : unit, navy),
                  ]),
                })
              : mil1800Join(branch, officer, branch.assign[0], navy),
        ],
        [L("MILEV_GREENBERETS_WALK_AWAY"), () => say(L("JOBS_AND_I_WALKED_OUT_OF_THE"))],
      ],
    });
  };
  jCard({
    tag: FL_I18N.L("AVATAR_AND_MILITARY"),
    iconSrc: branch.ico,
    title: branch.name,
    close: true,
    lead: `${FL_I18N.L("JOBS_AND_YOU_VISIT_A_RECRUITING_OFFICE", { CITY: city, NAME: branch.name })}<br><br>${FL_I18N.L("SOCIAL_ACCOUNTS_WHAT_WILL_YOU_DO")}`,
    choices: [
      [L("JOBS_AND_TAKE_THE_EXAMINATION"), () => go(false)],
      [
        L("JOBS_AND_ASK_ABOUT_MILITARY_PAY"),
        () =>
          notice(
            FL_I18N.L("JOBS_AND_PAY", { NAME: branch.name }),
            L("JOBS_AND_MONTHLY_PAY_PLUS_FOOD_CLOTHING"),
            () => mil1800Recruit(branch),
            true,
            `<table class="nt">${[...branch.en, ...(branch.eng || []).slice(0, 2), ...branch.off.slice(0, 3)].map(([label, pay]) => `<tr><td><b>${label}:</b> ${FL_I18N.L("JOBS_AND_A_MONTH", { USD: usd(pay) })}</td></tr>`).join("")}</table>`,
          ),
      ],
      [L("JOBS_AND_APPLY_FOR_A_COMMISSION"), () => go(true)],
      [L("JOBS_AND_CHANGE_MY_MIND"), () => say(L("JOBS_AND_I_CHANGED_MY_MIND_ABOUT", { NAME: branch.name })), "gray"],
    ],
  });
}
