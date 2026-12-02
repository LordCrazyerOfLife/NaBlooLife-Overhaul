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
  sTitle.textContent = "OCCUPATION";
  sSub.style.display = "";
  sBack.innerHTML = X_ICON;
  sBack.onclick = () => screen.classList.remove("open");
  const job = state.job;
  const partJob = state.partJob;
  const school = state.school && state.school.college ? state.school : null;
  const html = school
    ? `<div class="sec">You</div>${window.FL_MAKE_FRIENDS && packOn("game-features-v2") ? `<div class="row" data-go="makefriends"><img src="emoji/1f91d.png"><div class="t"><b>Make Friends</b><span>Hang out with classmates and make new friends</span></div>${DOTS}</div>` : ""}<div class="row" data-go="college"><img src="edu/${EDU_PROGS[school.prog].ico}.png"><div class="t"><b>${school.level}</b>${sBar("Grades", school.grades)}</div>${CHEV}</div><div class="row" data-go="schedule"><img src="edu/schedule.png"><div class="t"><b>Schedule</b><div class="rel">Stress <i><u style="width:${Math.max(school.stress, 2)}%;background:${school.stress > 60 ? "#b3261e" : school.stress > 40 ? "#f5841f" : "#2fa03b"}"></u></i></div></div>${DOTS}</div>`
    : "";
  sList.innerHTML =
    html +
    (job
      ? `<div class="sec">Your Job</div><div class="row" data-go="myjob"><img src="${job.icon || "emoji/1f4bc.png"}"><div class="t"><b>${job.t}</b><div class="rel">Performance <i><u style="width:${job.perf ?? 50}%"></u></i></div></div>${CHEV}</div>${window.FL_MAKE_FRIENDS && packOn("game-features-v2") ? `<div class="row" data-go="coworker_friends"><img src="emoji/1f91d.png"><div class="t"><b>Socialize & Make Friends</b><span>Hang out with coworkers after work</span></div>${DOTS}</div>` : ""}`
      : "") +
    (partJob
      ? `<div class="sec">Part-Time Job</div><div class="row" data-go="partjob"><img src="${partJob.icon || "occ/parttime.png"}"><div class="t"><b>${partJob.t}</b><span>${partJob.emp} · ${usd(partJob.pay)}/year</span></div>${DOTS}</div>`
      : "") +
    (job || partJob ? '<div class="sec">Find a Job</div>' : school ? '<div class="sec">All</div>' : "") +
    OCC.filter(
      (item) =>
        (mods.painting || item[4] !== "painting") &&
        (!isOldEra() || (item[4] !== "restaurants" && item[4] !== "employers")),
    )
      .map((item) =>
        isOldEra() && item[4] === "fulltime"
          ? ["occ/jobs.png", "1800s Jobs", "Find honest work in town", CHEV, "old"]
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
            tag: "Part-Time Job",
            iconSrc: partJob.icon || "occ/parttime.png",
            title: partJob.t,
            close: true,
            rows: [
              ["Employer", partJob.emp],
              ["Salary", `${usd(partJob.pay)}/year`],
              ["Years Worked", partJob.payYears || 0],
            ],
            choices: [
              [
                "Quit",
                () =>
                  iosConfirm(
                    "Confirm",
                    `Are you sure you want to quit your part-time job as ${/^[aeiou]/i.test(partJob.t) ? "an" : "a"} ${partJob.t}?`,
                    () => {
                      state.partJob = null;
                      say(
                        `I quit my part-time job as ${/^[aeiou]/i.test(partJob.t) ? "an" : "a"} ${partJob.t}.`,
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
    ["Cashier", 1],
    ["Crew Member (Cook)", 1.04],
    ["Drive-Thru Operator", 1.02],
    ["Janitor", 0.97],
    ["Shift Manager", 1.25],
    ["General Manager", 1.9, true],
  ],
  coffee: [
    ["Barista", 1],
    ["Shift Supervisor", 1.22],
    ["Janitor", 0.97],
    ["Store Manager", 2, true],
  ],
  pizza: [
    ["Pizza Maker", 1],
    ["Delivery Driver", 1.08],
    ["Cashier", 0.98],
    ["Shift Manager", 1.25],
    ["General Manager", 1.9, true],
  ],
  casual: [
    ["Host", 0.95],
    ["Server", 1],
    ["Line Cook", 1.15],
    ["Dishwasher", 0.97],
    ["Bartender", 1.1],
    ["Kitchen Manager", 2.1, true],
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
            edu: "High School",
            group: kind === "fast" ? "fast" : null,
          }
        : {
            t: title,
            c: name,
            emp: name,
            e: pay,
            pay: Math.round(rate * scale * 4) / 4,
            hourly: true,
            edu: "None",
            group: kind === "fast" ? "fast" : null,
          },
    ),
    /Shift Manager|Shift Supervisor/,
    /General Manager|Store Manager|Kitchen Manager/,
  );
function openRestaurants() {
  sTitle.textContent = "RESTAURANTS";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openOccupation;
  const sorted = [...RESTAURANTS].sort((left, right) => right[3] - left[3]);
  sList.innerHTML = sorted
    .map(
      (restaurant, index) =>
        `<div class="row" data-r="${index}"><img src="emoji/${restaurant[1]}.png" loading="lazy"><div class="t"><b>${restaurant[0]}</b><span class="sal">Crew from ${hrLabel(restaurant[3])}/hr</span></div>${CHEV}</div>`,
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
            edu: employer.needUni ? "University" : "High School",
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
            edu: "None",
            group: EMP_GROUP[employer.name],
          },
    ),
    /Department Manager/,
    /Area Manager|Store Manager/,
  );
function openEmployers() {
  sTitle.textContent = "BIG EMPLOYERS";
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
  ["actor", "Actor", "Become a famous TV or movie star!", (job) => /Television|Film Studio/.test(job.c)],
  ["astronaut", "Astronaut", "Explore the cosmos!", (job) => job.c === "Space Agency"],
  ["business", "Business", "Start up, acquire, or lead a company!", (job) => job.c === "Own Business"],
  ["dealer", "Dealer", "Join a drug cartel!", (job) => job.c === "Cartel", true],
  ["fighter", "Fighter", "Fight your way to a world title!", (job) => job.fighter, true],
  ["mafia", "Mafia", "Join an organized crime syndicate!", (job) => job.c === "Mafia"],
  ["model", "Model", "Become a famous supermodel!", (job) => job.c === "Modeling Agency"],
  ["producer", "Music Producer", "Become a famous music producer!", (job) => /Music Producer/.test(job.t)],
  [
    "musician",
    "Musician",
    "Join a band or go for a solo career!",
    (job) => job.c === "Record Label" && !/Music Producer/.test(job.t),
  ],
  [
    "politician",
    "Politician",
    "Run for a political office!",
    (job) => job.c === "Government" || job.t === "President",
  ],
  ["pope", "Pope", "Lead the Catholic Church!", null, true],
  ["athlete", "Pro Athlete", "Become a professional athlete!", (job) => job.c === "Pro Sports"],
  ["hustler", "Street Hustler", "Hit the streets and get your hustle on!", (job) => job.c === "Streets"],
];
const SPECIAL_LOCKED = true;
function openSpecialCareers() {
  sTitle.textContent = "SPECIAL CAREERS";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openOccupation;
  const packs = SPECIAL_PACKS.filter((pack) => pack[0] !== "pope" || (window.PAPAL && PAPAL.ON()));
  sList.innerHTML =
    '<div class="sec">Your Job Packs</div>' +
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
            "Error",
            `The ${button.querySelector("b").textContent} job pack is not available right now.`,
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
          title: "PART-TIME WORK",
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
    "Engineer I",
    "Engineer II",
    "Engineer III",
    "Assistant Engineering Manager",
    "Engineering Manager",
    "Director of Engineering",
    "Vice President of Engineering",
  ],
  [
    "Assistant Vice President",
    "Vice President",
    "First Vice President",
    "Senior Vice President",
    "Executive Vice President",
    "Managing Director",
    "President",
    "Chief Executive Officer (CEO)",
  ],
  ["Foot Model", "Hand Model", "Catalog Model", "Lingerie Model", "Runway Model", "Superstar Model"],
  ["Pilot Trainee", "Co-Pilot", "Pilot", "Chief Pilot"],
  ["Associate Nurse", "Clinical Nurse", "Advanced Clinician", "Clinical Nurse Specialist"],
  [
    "Magistrate",
    "Magistrate Court Judge",
    "District Court Judge",
    "Associate Chief Justice",
    "Chief Justice",
  ],
  [
    "Teacher",
    "Tech Teacher",
    "Head Tech Teacher",
    "Assistant Principal",
    "Principal",
    "Assistant Superintendent",
    "Superintendent",
    "School President",
  ],
  ["Law Clerk", "Junior Associate", "Associate", "Junior Partner", "Partner"],
  ["Legal Secretary", "Legal Records Manager", "Paralegal"],
  [
    "Busser",
    "Food Runner",
    "Host",
    "Server",
    "Head Waiter",
    "Expeditor",
    "Assistant Manager",
    "General Manager",
  ],
  ["Introductory Sommelier", "Certified Sommelier", "Advanced Sommelier", "Master Sommelier"],
  [
    "Dishwasher",
    "Line Cook",
    "Short Order Cook",
    "Apprentice Chef",
    "Chef Tournant",
    "Chef Garde Manger",
    "Junior Sous Chef",
    "Saucier",
    "Sous Chef",
    "Chef de Cuisine",
    "Executive Chef",
  ],
  [
    "Cadet (Police)",
    "Patrolman",
    "Trooper",
    "Corporal",
    "Sergeant",
    "Inspector",
    "Lieutenant",
    "Chief of Police",
  ],
  ["Crime Scene Technician", "Forensic Investigator", "Jr. Detective", "Detective"],
  [
    "Probationary Firefighter",
    "Firefighter",
    "Fire Equipment Operator",
    "Lieutenant (Fire Department)",
    "Captain (Fire Department)",
    "Battalion Chief",
    "Assistant Chief",
    "Fire Chief",
  ],
  ["Mortician", "Funeral Director"],
  ["Background Vocalist", "Lounge Singer", "Singer", "Lead Singer"],
  ["Exhibit Associate", "Assistant Curator", "Curator"],
  ["Travel Associate", "Agency Operator", "Regional Manager"],
  ["Library Clerk", "Library Aide", "Librarian", "Sr. Librarian"],
  [
    "Greenhorn (Fishery)",
    "Deck Hand (Fishery)",
    "Deck Boss (Fishery)",
    "Engineer (Fishery)",
    "Captain (Fishery)",
  ],
  [
    "Crew Member (Fast Food)",
    "Shift Manager (Fast Food)",
    "Restaurant Manager (Fast Food)",
    "General Manager (Fast Food)",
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
    ["Title", title],
    ["Employer", employerLabel],
    ["Salary", payLabel(job, kind)],
    ["Education", job.edu],
    ...(job.ladder && job.ladder.length > 1
      ? [["Career", `Rank ${job.rank + 1} of ${job.ladder.length}`]]
      : []),
  ]
    .map(([label, value]) => `<tr><td><b>${label}:</b> ${value}</td></tr>`)
    .join("");
  jmApply.textContent = "Apply for this position";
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
      return notice("Too Young", `You must be at least ${minAge} to apply for this.`, null, true);
    }
    if (job.old && job.req) {
      const reason = oldReqWhy(job);
      if (reason) {
        return notice("Not qualified", reason, null, true);
      }
    }
    if (!perkHire() && job.needUni && !degrees().some((entry) => entry.prog === "uni")) {
      return notice(
        "Degree required",
        `${employerLabel} only hires people with a university degree.`,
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
        `<p>I worked a ${hours}-hour gig as a ${title.toLowerCase()} and earned ${usd(earned)}.</p>`,
      );
      return notice(
        "Gig Complete",
        `You worked ${hours} hours as a ${title.toLowerCase()} and earned ${usd(earned)}.`,
        null,
        true,
      );
    }
    if (!perkHire() && Math.random() < 0.25 - state.stats.Smarts * 0.0015) {
      state.stats.Happiness = clamp(
        state.stats.Happiness - hit(kind === "parttime" ? "partTimeRejection" : "fullTimeRejection"),
      );
      renderStats();
      say(`${employerLabel} decided not to hire me.`);
      return notice("Rejected", `${employerLabel} decided not to hire you.`, null, true);
    }
    hireJob(job, kind, employerLabel);
  };
  jmWrap.classList.add("open");
}
// =================================================================================================
// 9. FELON CHECKS
// =================================================================================================
const FELON_FRIENDLY = new Set([
  "Restaurant",
  "Fast Food",
  "Construction",
  "Logging Company",
  "Fishery",
  "Farm",
  "Moving Company",
  "Cleaning Service",
  "Auto Shop",
  "Butcher Shop",
  "Small Business",
  "Mafia",
  "Cartel",
  "Streets",
  "Circus",
  "Adult Entertainment",
  "Strip Club",
  "Nightclub",
  "Freelance",
  "Own Business",
  "Distillery",
  "Pizzeria",
  "Sandwich Shop",
  "Donut Shop",
  "Coffee Shop",
  "Ice Cream Shop",
  "Bait Shop",
  "Hotel",
  "Record Label",
  "Entertainment",
  "Pro Sports",
  "Television",
  "Film Studio",
  "Studio",
  "Car Wash",
  "Swimming Pool",
  "Arcade",
  "Bowling Alley",
  "Amusement Park",
  "Water Park",
  "Movie Theater",
  "Deodorant Lab",
  "Salon",
  "Gym",
  "Modeling Agency",
]);
const FELON_BANNED = {
  Army: "The military does not accept recruits with a felony conviction.",
  Navy: 0,
  "Air Force": 0,
  Marines: 0,
  "Coast Guard": 0,
  Military: 0,
  "Police Department": "Law enforcement agencies do not hire convicted felons.",
  Investigations: 0,
  "Fire Department": "Fire departments require a clean criminal record.",
  "Security Company": "Security guards need a state license, which felons cannot get.",
  Casino: "Casino jobs need a gaming license, which felons cannot get.",
  Government: "Government jobs require a background check that felons cannot pass.",
  "Space Agency": 0,
  "Postal Service": 0,
  Municipal: 0,
  School: "Schools do not hire felons to work with children.",
  "School District": 0,
  University: 0,
  "University District": 0,
};
const FELON_LICENSED = {
  "Law School": "Felons cannot get a license to practice law.",
  "Medical School": "The medical board will not license a felon.",
  "Nursing School": "The nursing board will not license a felon.",
  "Pharmacy School": "The pharmacy board will not license a felon.",
  "Dental School": "The dental board will not license a felon.",
  "Veterinary School": "The veterinary board will not license a felon.",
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
        Navy: "Army",
        "Air Force": "Army",
        Marines: "Army",
        "Coast Guard": "Army",
        Military: "Army",
        Investigations: "Police Department",
        "Space Agency": "Government",
        "Postal Service": "Government",
        Municipal: "Government",
        "School District": "School",
        University: "School",
        "University District": "School",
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
      "This job needs a commercial driver's license (CDL). Get one at the License Office in Activities.";
  }
  if (
    !banned &&
    /teacher|counselor|babysit|nanny|tutor|caretaker|lifeguard|swim instructor|school bus|principal|superintendent/i.test(
      job.t,
    )
  ) {
    banned = "They do not hire felons to work with children.";
  }
  if (!banned && /Bank|Insurance Agency/.test(code) && THEFT_CRIME.test(felony.crime)) {
    banned = "Federal law (FDIC Section 19) bars people convicted of dishonesty crimes from working there.";
  }
  if (!banned && /Trucking Company|Transit Authority|Airline/.test(code) && years < 7) {
    banned = `Their insurance won't cover anyone with a felony in the last 7 years. (Yours was ${yrs(years)} ago.)`;
  }
  if (
    !banned &&
    THEFT_CRIME.test(felony.crime) &&
    (/Retail|Retailer|Mall|Jeweler|Jewelry Store|Car Dealer/.test(code) ||
      /bookkeeper|accountant|cashier|teller|valet|collections/i.test(job.t))
  ) {
    banned = `They won't trust someone convicted of ${felony.crime} around cash and merchandise.`;
  }
  if (
    !banned &&
    VIOLENT_CRIME.test(felony.crime) &&
    /Hospital|Clinic|Mental Health Center|Veterinary Clinic|Dental Office|Pharmacy/.test(code)
  ) {
    banned = "They do not hire people convicted of violent crimes to work with patients.";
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
  say(`I was rejected by ${name} because of my criminal record.`);
  screen.classList.remove("open");
  if (why.why) {
    return notice(
      "Rejected",
      `${name} doesn't hire felons.`,
      null,
      true,
      `<table class="nt"><tr><td><b>Reason:</b> ${why.why}</td></tr><tr><td><b>Conviction:</b> ${capFirst(state.felony.crime)}</td></tr></table>`,
    );
  }
  notice(
    "Rejected",
    `${name} ran a background check and decided not to hire you because of your felony conviction.`,
    null,
    true,
    `<table class="nt"><tr><td><b>Conviction:</b> ${capFirst(state.felony.crime)}</td></tr></table>`,
  );
}
// =================================================================================================
// 10. GANG TATTOO CHECKS
// =================================================================================================
const INK_BANNED = {
  Army: "The military disqualifies recruits with gang-related tattoos, and face tattoos break uniform regulations.",
  Navy: 0,
  "Air Force": 0,
  Marines: 0,
  "Coast Guard": 0,
  Military: 0,
  "Police Department":
    "Police departments disqualify applicants with gang-related tattoos, no matter where they are.",
  Investigations: 0,
  "Fire Department":
    "Fire departments follow the same tattoo rules as the police, and gang tattoos are disqualifying.",
  Government: "Government jobs require a background check, and gang tattoos flag you as a gang member.",
  "Space Agency": 0,
  "Postal Service": 0,
  Municipal: 0,
  "Law Firm":
    "Courts and law firms will not put someone with gang tattoos on their face in front of a judge or client.",
  School: "Schools will not hire someone with gang tattoos to work around children.",
  "School District": 0,
  University: 0,
  "University District": 0,
  Airline: "Airlines ban visible face tattoos for crew, even where other tattoos are allowed.",
  Bank: "Banks will not trust someone with gang tattoos with customers' money.",
  "Investment Bank": 0,
  "Insurance Agency": 0,
  Casino: "Casino jobs need a gaming license, and suspected gang ties get it denied.",
  Hospital: "Hospitals will not hire someone with gang tattoos on their face to work with patients.",
  Clinic: 0,
  "Medical Office": 0,
  "Mental Health Center": 0,
  "Dental Office": 0,
  Pharmacy: 0,
  "Veterinary Clinic": 0,
  Church: "The church will not ordain someone with gang tattoos on their face.",
  Convent: 0,
  Monastery: 0,
};
const INK_SAME_AS = {
  Navy: "Army",
  "Air Force": "Army",
  Marines: "Army",
  "Coast Guard": "Army",
  Military: "Army",
  Investigations: "Police Department",
  "Space Agency": "Government",
  "Postal Service": "Government",
  Municipal: "Government",
  "School District": "School",
  University: "School",
  "University District": "School",
  "Investment Bank": "Bank",
  "Insurance Agency": "Bank",
  Clinic: "Hospital",
  "Medical Office": "Hospital",
  "Mental Health Center": "Hospital",
  "Dental Office": "Hospital",
  Pharmacy: "Hospital",
  "Veterinary Clinic": "Hospital",
  Convent: "Church",
  Monastery: "Church",
};
const INK_FRIENDLY = new Set([
  "Cartel",
  "Mafia",
  "Streets",
  "Construction",
  "Logging Company",
  "Fishery",
  "Farm",
  "Moving Company",
  "Cleaning Service",
  "Auto Shop",
  "Car Dealer",
  "Small Business",
  "Own Business",
  "Distillery",
  "Record Label",
  "Pro Sports",
  "Nightclub",
  "Strip Club",
  "Adult Entertainment",
  "Adult Film Studio",
  "Circus",
  "Entertainment",
  "Car Wash",
  "Bait Shop",
  "Airport",
  "Trucking Company",
  "Ride Sharing App",
  "Swimming Pool",
  "Arcade",
  "Design Studio",
  "Animation Studio",
  "Deodorant Lab",
  "Salon",
  "Gym",
  "Butcher Shop",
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
    banned = "Parents will not trust someone with gang tattoos on their face around their kids.";
  }
  if (!banned && /judge|justice|magistrate|politician|mayor|governor|prime minister|lobbyist/i.test(job.t)) {
    banned = "Nobody will trust someone with gang tattoos on their face with public office.";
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
  say(`I was rejected by ${name} because of my gang tattoos.`);
  screen.classList.remove("open");
  if (why.why) {
    return notice(
      "Rejected",
      `${name} won't hire someone with gang tattoos on their face.`,
      null,
      true,
      `<table class="nt"><tr><td><b>Reason:</b> ${why.why}</td></tr></table>`,
    );
  }
  notice(
    "Rejected",
    `The hiring manager at ${name} took one look at the gang tattoos on your face and ended the interview.`,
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
    say(`${employer} wouldn't hire me because I'm homeless.`);
    return notice(
      "Rejected",
      `${employer} decided not to hire you.`,
      null,
      true,
      '<table class="nt"><tr><td><b>Reason:</b> No permanent address</td></tr></table>',
    );
  }
  if (window.DRUG_USE && DRUG_USE.rejects()) {
    say(`${employer} wouldn't hire me because of my drug use.`);
    return notice(
      "Rejected",
      `${employer} decided not to hire you.`,
      null,
      true,
      `<table class="nt"><tr><td><b>Reason:</b> ${pickR(["Failed the drug test", "The interviewer noticed you were high", "Your references mentioned your drug use"])}</td></tr></table>`,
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
      say(`I quit my part-time job as ${article(oldPart.t)} ${oldPart.t}.`);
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
      `I got a part-time job as ${article(title)} ${title} at ${employer}${curJob ? `, on top of my job as ${article(curJob.t)} ${curJob.t}` : ""}.`,
    );
    screen.classList.remove("open");
    return notice(
      "Side hustle",
      `You got a part-time job as ${article(title)} ${title} at ${employer}!${curJob ? `<br><br>You're keeping your job as ${article(curJob.t)} ${curJob.t}.` : ""}${oldPart ? `<br><br>You quit your old part-time job as ${article(oldPart.t)} ${oldPart.t}.` : ""}`,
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
  log.lastElementChild.insertAdjacentHTML("beforeend", `<p>I got a job as a ${title} at ${employer}.</p>`);
  screen.classList.remove("open");
  const career =
    job.career ||
    title.replace(/^(Apprentice|Junior|Senior|Jr\.|Sr\.|Head|Assistant|Trainee|Lead|Chief)\s+/i, "");
  const milExpanded = kind === "military" && mods.militaryExpanded;
  const openMos = () => (milExpanded ? setTimeout(() => mosCard(false), 250) : parentsHouseOffer());
  if (kind === "military") {
    const done = () =>
      notice(
        "Welcome aboard",
        `Welcome to the ${job.c}!`,
        openMos,
        true,
        `<table class="nt"><tr><td><b>Country:</b> ${(COUNTRIES[state.country] || ["Unknown"])[0]}</td></tr><tr><td><b>Status:</b> ${milOfficer(state.job) ? "Officer" : "Enlisted"}</td></tr><tr><td><b>Rank:</b> ${title}</td></tr><tr><td><b>Salary:</b> ${usd(wageAmt)}</td></tr></table>`,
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
    "When can you start?",
    `Welcome to ${employer}!`,
    openMos,
    true,
    `<table class="nt"><tr><td><b>Title:</b> ${title}</td></tr><tr><td><b>Career:</b> ${career}</td></tr><tr><td><b>Employer:</b> ${employer}</td></tr><tr><td><b>Salary:</b> ${usd(wageAmt)}</td></tr></table>`,
  );
}
// =================================================================================================
// 12. GIGS
// =================================================================================================
const GIG_CLIENTS = [
  "cyclist",
  "accountant",
  "retiree",
  "single mom",
  "nurse",
  "college student",
  "landlord",
  "chef",
  "businessman",
  "teacher",
  "mechanic",
  "florist",
  "firefighter",
  "dentist",
  "yoga instructor",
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
    return show("Too Young", `You must be at least ${minAge} to work as a ${job.t.toLowerCase()}.`);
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
  ev.innerHTML = `\n      <div class="jm-x" id="propX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div>\n      <div class="jm-tag" style="margin-top:12px">Job</div>\n      <h4><img src="${jobIcon(job)}" alt=""><span>${job.t}</span></h4>\n      <div class="lead">Offer your services as a ${job.t.toLowerCase()} today!</div>\n      <label class="hr-lab">Pick your rate:</label>\n      <div class="hr-sel"><select id="gigRate">${multipliers.map((rate) => `<option value="${rate}">${money(rate)}/hour</option>`).join("")}</select></div>\n      <button class="jm-apply ev-btn" id="gigGo">Post an ad</button>`;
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
      say(`I couldn't find any more clients for ${jobName} work this year.`);
      return notice(
        "All booked out",
        `You've done ${use.n} ${jobName} gigs this year and nobody else needs one. Try again next year.`,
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
        say(`I posted an ad offering my services as a ${lower}, but nobody wanted to hire a felon.`);
        return notice(
          "No takers",
          `Nobody wants to hire a felon as a ${lower}.`,
          null,
          false,
          `<table class="nt"><tr><td><b>Reason:</b> ${job.t === "House Sitter" ? "Homeowners run background checks before handing over their keys." : `Families run background checks before letting anyone near their ${job.t === "Caretaker" ? "loved ones" : "kids"}.`}</td></tr></table>`,
        );
      }
      if (/Pet Sitter|Dog Walker/.test(job.t)) {
        odds *= 0.35;
      }
    }
    if (!chance(odds)) {
      if (tooYoung) {
        say(`I posted an ad offering my services as a ${lower}, but nobody wanted to hire someone so young.`);
        return notice(
          "No takers",
          `Nobody wanted to hire a ${state.age}-year-old ${lower}. People usually want someone with more experience.`,
        );
      } else {
        say(
          `I posted an ad offering my services as a ${lower} for ${money(chosen)}/hour, but nobody hired me.`,
        );
        return notice(
          "No takers",
          chosen > hourly * 1.4
            ? `Nobody wanted to pay ${money(chosen)}/hour for a ${lower}. Try a lower rate.`
            : !homeGig && state.age < 18
              ? `People want someone older or more experienced for ${lower} work.`
              : `Nobody responded to your ad for a ${lower}.`,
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
    say(`A ${client} named ${clientName} hired me as a ${lower} for ${base} hours. I earned ${usd(pay)}.`);
    notice(
      "Racks on racks",
      `A ${client} named ${clientName} hired you as a ${lower} for ${base} hours.`,
      null,
      false,
      `<table class="nt"><tr><td><b>Earnings:</b> ${usd(pay)}</td></tr><tr><td><b>Hours:</b> ${base}</td></tr><tr><td><b>Hourly Rate:</b> ${money(chosen)}</td></tr></table>`,
    );
  };
  evWrap.classList.add("open");
}
// =================================================================================================
// 13. REFERRALS
// =================================================================================================
const REF_ADJ = [
  "Handy",
  "Golden",
  "Sunny",
  "Rapid",
  "Royal",
  "Green",
  "Silver",
  "Happy",
  "Lucky",
  "Blue",
  "Prime",
  "Maple",
  "River",
  "Summit",
];
const REF_NOUN = [
  "Pastures",
  "Works",
  "Industries",
  "Enterprises",
  "Solutions",
  "Supply",
  "Partners",
  "Farms",
  "Group",
  "Co.",
  "Services",
  "Outfitters",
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
        title: "Job Referral",
        desc: `Your ${role} has a friend who works at ${friendEmployer} and can get you a job there as ${/^[AEIOU]/.test(refJob.t) ? "an" : "a"} ${refJob.t}.`,
        table: [
          ["Title", refJob.t],
          ["Career", careerTitle],
          ["Employer", friendEmployer],
          ["Salary", usd(wage(refJob.pay))],
        ],
        choices: [
          [
            "Take the job",
            () => {
              ref.p.rel = clamp(ref.p.rel + rint(2, 5));
              setTimeout(() => hireJob(refJob, "fulltime", friendEmployer), 0);
              return `My ${role} got me a job as ${/^[AEIOU]/.test(refJob.t) ? "an" : "a"} ${refJob.t} at ${friendEmployer}.`;
            },
          ],
          [
            "That's not for me",
            () => {
              ref.p.rel = clamp(ref.p.rel - rint(0, 2));
              return `I turned down my ${role}'s offer to get me a job at ${friendEmployer}.`;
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
    return show("Too Young", "You must be at least 18 to use a job recruiter.");
  }
  const fee = Math.max(5, wage(1200));
  tagCard({
    tag: "Job",
    iconSrc: "occ/recruiter.png",
    title: "Job Recruiter",
    surprise: false,
    lead: "Let the job recruiter find the best possible full-time position for your skill set today!",
    rows: [["Cost", usd(fee)]],
    choices: [
      [
        "Let's try it",
        () => {
          if (state.money < fee) {
            return notice(
              "Not enough",
              `You need ${usd(fee)} to hire a job recruiter.<br><br>You are ${usd(fee - state.money)} short.`,
            );
          }
          state.money -= fee;
          renderStats();
          say(`I paid a job recruiter ${usd(fee)}.`);
          const job = {
            ...pickR(JOB_DATA.fulltime.filter(eraJobOk)),
          };
          job.pay = Math.round(job.pay * (0.9 + Math.random() * 0.25));
          const employer = `The ${any(LAST)} Group`;
          setTimeout(
            () =>
              openEvent({
                kind: "Job",
                make: () => ({
                  plain: true,
                  iconSrc: jobIcon(job),
                  title: "Job Recruiter",
                  desc: `The job recruiter has identified the position of ${job.t} at ${employer} as a good fit for your skill set and has already arranged an interview for you.`,
                  table: [
                    ["Title", job.t],
                    ["Employer", employer],
                    ["Salary", usd(wage(job.pay))],
                  ],
                  choices: [
                    [
                      "Attend the interview",
                      () => {
                        if (chance(0.8)) {
                          setTimeout(() => hireJob(job, "fulltime", employer), 0);
                          return `I attended a job interview for ${job.t} at ${employer}.`;
                        }
                        setTimeout(
                          () =>
                            notice("Rejected", `${employer} decided not to hire you after the interview.`),
                          0,
                        );
                        return `I attended a job interview for ${job.t} at ${employer}, but they didn't hire me.`;
                      },
                    ],
                    ["Turn it down", () => `I turned down the interview for ${job.t} at ${employer}.`],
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
      "Private",
      "Private Second Class",
      "Private First Class",
      "Specialist",
      "Sergeant",
      "Staff Sergeant",
      "Sergeant First Class",
      "Master Sergeant",
      "Sergeant Major",
    ],
    [
      "Second Lieutenant",
      "First Lieutenant",
      "Captain",
      "Major",
      "Lieutenant Colonel",
      "Colonel",
      "Brigadier General",
      "Major General",
      "General",
    ],
  ],
  "Air Force": [
    [
      "Airman Basic",
      "Airman",
      "Airman First Class",
      "Senior Airman",
      "Staff Sergeant",
      "Technical Sergeant",
      "Master Sergeant",
      "Senior Master Sergeant",
      "Chief Master Sergeant",
    ],
    [
      "Second Lieutenant",
      "First Lieutenant",
      "Captain",
      "Major",
      "Lieutenant Colonel",
      "Colonel",
      "Brigadier General",
      "Major General",
      "General",
    ],
  ],
  Navy: [
    [
      "Seaman Recruit",
      "Seaman Apprentice",
      "Seaman",
      "Petty Officer Third Class",
      "Petty Officer Second Class",
      "Petty Officer First Class",
      "Chief Petty Officer",
      "Senior Chief Petty Officer",
      "Master Chief Petty Officer",
    ],
    [
      "Ensign",
      "Lieutenant Junior Grade",
      "Lieutenant",
      "Lieutenant Commander",
      "Commander",
      "Captain",
      "Rear Admiral",
      "Vice Admiral",
      "Admiral",
    ],
  ],
  Marines: [
    [
      "Private",
      "Private First Class",
      "Lance Corporal",
      "Corporal",
      "Sergeant",
      "Staff Sergeant",
      "Gunnery Sergeant",
      "Master Sergeant",
      "Sergeant Major",
    ],
    [
      "Second Lieutenant",
      "First Lieutenant",
      "Captain",
      "Major",
      "Lieutenant Colonel",
      "Colonel",
      "Brigadier General",
      "Major General",
      "General",
    ],
  ],
  "Coast Guard": [
    [
      "Seaman Recruit",
      "Seaman Apprentice",
      "Seaman",
      "Petty Officer Third Class",
      "Petty Officer Second Class",
      "Petty Officer First Class",
      "Chief Petty Officer",
      "Senior Chief Petty Officer",
      "Master Chief Petty Officer",
    ],
    [
      "Ensign",
      "Lieutenant Junior Grade",
      "Lieutenant",
      "Lieutenant Commander",
      "Commander",
      "Captain",
      "Rear Admiral",
      "Vice Admiral",
      "Admiral",
    ],
  ],
};
const MIL_BRANCHES = [
  ["Army", "shield", "Defend the land"],
  ["Air Force", "airplane", "Defend the air"],
  ["Navy", "anchor", "Defend the sea"],
  ["Marines", "crossed-swords", "Attack the beach"],
  ["Coast Guard", "boat", "Defend the homeland"],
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
    edu: college ? "University" : "High School",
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
  ["Second Lieutenant", 105],
  ["First Lieutenant", 108],
  ["Captain", 118],
  ["Major", 169],
  ["Lieutenant Colonel", 181],
  ["Colonel", 212],
];
const ENLISTED_1861 = [
  ["Private", 13],
  ["Corporal", 14],
  ["Sergeant", 17],
  ["First Sergeant", 20],
  ["Sergeant Major", 21],
];
function mil1800Branches() {
  const year = yearNow();
  const civil = civilWar();
  if (inConfederacy()) {
    return [
      {
        k: "csa",
        name: "Confederate States Army",
        ico: "freelife/apple/2694-fe0f.png",
        desc: "Serve in the Confederate army",
        min: year >= 1864 ? 17 : 18,
        max: year >= 1864 ? 50 : 35,
        term: 3,
        assign: ["Infantry", "Cavalry", "Artillery"],
        en: [
          ["Private", year >= 1864 ? 18 : 11],
          ["Corporal", 13],
          ["Sergeant", 17],
          ["First Sergeant", 20],
          ["Sergeant Major", 21],
        ],
        off: [
          ["Second Lieutenant", 80],
          ["First Lieutenant", 90],
          ["Captain", 130],
          ["Major", 150],
          ["Lieutenant Colonel", 170],
          ["Colonel", 195],
        ],
      },
      {
        k: "csn",
        name: "Confederate States Navy",
        ico: "emoji/2693.png",
        desc: "Run the Union blockade at sea",
        min: 18,
        max: 45,
        term: 3,
        assign: ["Deck"],
        en: [
          ["Landsman", 12],
          ["Ordinary Seaman", 14],
          ["Seaman", 18],
          ["Boatswain's Mate", 25],
        ],
        off: [
          ["Midshipman", 40],
          ["Lieutenant", 125],
          ["Commander", 175],
          ["Captain", 290],
        ],
      },
    ];
  }
  return [
    {
      k: "army",
      name: civil ? "Union Army" : "United States Army",
      ico: year < 1880 ? "mil1800/army-1778.png" : "mil1800/army-seal.png",
      min: 18,
      max: civil ? 45 : 35,
      term: civil ? 3 : 5,
      desc: civil
        ? "Join a volunteer regiment and fight for the Union"
        : year >= 1866
          ? "Garrison the western frontier"
          : "Defend the nation",
      assign: ["Infantry", year < 1855 ? "Dragoons" : "Cavalry", "Artillery"],
      en: ENLISTED_1861,
      off: OFFICER_1861,
    },
    {
      k: "navy",
      name: "United States Navy",
      ico: "mil1800/navy-1879.png",
      min: 18,
      max: 35,
      boy: year >= 1875,
      term: 3,
      desc: year >= 1870 ? "Serve aboard steam and sail warships" : "Sail aboard the nation's warships",
      assign: year >= 1870 ? ["Deck", "Engine room"] : ["Deck"],
      en: [
        ["Landsman", 12],
        ["Ordinary Seaman", 14],
        ["Seaman", 18],
        ["Boatswain's Mate", 25],
        [year >= 1893 ? "Chief Boatswain's Mate" : "Master-at-Arms", year >= 1893 ? 40 : 30],
      ],
      eng: [
        ["Coal Heaver", 22],
        ["Fireman Second Class", 30],
        ["Fireman First Class", 35],
        ["Water Tender", 38],
        ["Machinist", 70],
      ],
      off: [
        ["Midshipman", 40],
        year >= 1862 ? ["Ensign", 100] : ["Passed Midshipman", 62],
        ["Lieutenant", 150],
        ...(year >= 1862 ? [["Lieutenant Commander", 200]] : []),
        ["Commander", 230],
        ["Captain", 290],
      ],
    },
    {
      k: "marines",
      name: "United States Marine Corps",
      ico: year >= 1868 ? "mil1800/marines-1868.png?v=2" : "mil1800/marines-early.png",
      desc: "Serve ashore and afloat",
      min: 18,
      max: 35,
      term: 4,
      assign: ["Ship's detachment", "Navy yard guard"],
      en: ENLISTED_1861,
      off: OFFICER_1861,
    },
    {
      k: "revenue",
      name: year >= 1894 ? "Revenue Cutter Service" : "Revenue Marine",
      ico: year < 1867 ? "mil1800/revenue-1799.png" : "mil1800/revenue-1867.png",
      desc: "Chase smugglers and enforce customs laws at sea",
      min: 18,
      max: 40,
      term: 3,
      assign: ["Cutter crew"],
      en: [
        ["Ordinary Seaman", 16],
        ["Seaman", 20],
        ["Coxswain", 25],
        ["Boatswain's Mate", 30],
      ],
      off: [
        ["Third Lieutenant", 60],
        ["Second Lieutenant", 70],
        ["First Lieutenant", 85],
        ["Captain", 135],
      ],
    },
  ];
}
function mil1800Ladder(branch, officer, engine, navy) {
  const steps = (
    officer ? branch.off : engine ? branch.eng : navy ? [["Apprentice Boy", 9], ...branch.en] : branch.en
  ).map(([title, pay]) => ({
    t: title,
    c: branch.name,
    emp: branch.name,
    pay: pay * 12,
    monthly: pay,
    edu: officer ? "Commission" : "None",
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
  const company = `Company ${"ABCDEFGHIK"[rint(0, 9)]}`;
  const regiment = ordinalN(rint(1, 40));
  const ship = pickR([
    "Constitution",
    "Hartford",
    "Kearsarge",
    "Brooklyn",
    "Lancaster",
    "Monongahela",
    "Olympia",
    "Raleigh",
    "Wabash",
    "Susquehanna",
  ]);
  if (branch.k === "army") {
    if (civilWar()) {
      return `${company}, ${regiment} Volunteer ${kind}`;
    } else {
      return `${company}, ${regiment} U.S. ${kind}`;
    }
  } else if (branch.k === "csa") {
    return `${company}, ${regiment} Confederate ${kind}`;
  } else if (branch.k === "navy") {
    return `USS ${ship}`;
  } else if (branch.k === "csn") {
    return `CSS ${pickR(["Alabama", "Virginia", "Shenandoah", "Florida", "Tennessee"])}`;
  } else if (branch.k === "marines") {
    if (kind === "Navy yard guard") {
      return `Marine Barracks, ${pickR(["Brooklyn", "Philadelphia", "Boston", "Norfolk", "Washington"])} Navy Yard`;
    } else {
      return `Marine Detachment, USS ${ship}`;
    }
  } else {
    return `Revenue Cutter ${pickR(["Harriet Lane", "Gallatin", "Hudson", "McCulloch", "Manning", "Bear", "Rush", "Corwin"])}`;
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
        `I ${drafted ? "was drafted into" : "swore the oath and joined"} the ${branch.name} as ${/^[AEIOU]/.test(step.t) ? "an" : "a"} ${step.t} for ${usd(step.monthly)} a month. My enlistment runs ${branch.term} years.`,
      );
    }
  };
  if (state.job && !state.job.mil1800 && !drafted) {
    return iosConfirm(
      "Confirm",
      `Joining the ${branch.name} means leaving your job as ${state.job.t}. Continue?`,
      () => {
        say(`I quit my job as ${state.job.t}.`);
        state.job = null;
        finish();
      },
    );
  }
  if (state.job && drafted) {
    say(`I had to leave my job as ${state.job.t}.`);
    state.job = null;
  }
  finish();
}
function mil1800Recruit(branch) {
  const city = state.city || (COUNTRIES[state.country] || [, "town"])[1];
  const go = (officer) => {
    if (PG() !== "m") {
      return notice("Turned away", `The ${branch.name} only enlists men in ${yearNow()}.`, null, true);
    }
    let navy = false;
    if (state.age < branch.min) {
      if (!branch.boy || !!officer || !(state.age >= 14)) {
        return notice(
          "Too young",
          `The ${branch.name} won't take recruits younger than ${branch.min}.`,
          null,
          true,
        );
      }
      navy = true;
    }
    if (state.age > branch.max) {
      return notice("Too old", `The ${branch.name} doesn't enlist men older than ${branch.max}.`, null, true);
    }
    if (officer && !hasUni() && (!((state.respect ?? 0) >= 65) || state.famClass !== "rich")) {
      return notice(
        "No commission",
        `Commissions go to ${/navy|csn/.test(branch.k) ? "Naval Academy" : "West Point"} graduates, university men, or gentlemen with powerful friends. You need a university degree or high standing.`,
        null,
        true,
      );
    }
    say(`I went to a recruiting office in ${city} to join the ${branch.name}.`);
    if (state.stats.Health < 40 || (state.stats.Health < 60 && chance(0.4))) {
      say("The army surgeon examined me and found me unfit for service.");
      return notice(
        "Failed the physical",
        "The surgeon examined you and found you unfit for service.",
        null,
        true,
        `<table class="nt"><tr><td><b>Health:</b> ${state.stats.Health}%</td></tr></table>`,
      );
    }
    if (state.felony || (state.record || 0) > 1) {
      say(`The ${branch.name} turned me away because of my criminal record.`);
      return notice(
        "Rejected",
        "The recruiting officer refused to enlist a man with a criminal record.",
        null,
        true,
      );
    }
    if ((state.respect ?? 40) < 15 && chance(0.5)) {
      say("The recruiter had heard about my reputation and turned me away.");
      return notice(
        "Rejected",
        "The recruiter had heard about your reputation and sent you away.",
        null,
        true,
      );
    }
    jCard({
      tag: "Military",
      iconSrc: branch.ico,
      title: officer ? "Commission Granted" : "Fit for Service",
      close: true,
      lead: officer
        ? `Your commission in the ${branch.name} has been approved. Raise your right hand and swear the officer's oath.`
        : `You passed the physical examination${navy ? " and will train as a naval apprentice" : ""}. Raise your right hand and swear the oath of enlistment. You'll serve for ${branch.term} years.`,
      choices: [
        [
          "Take the oath",
          () =>
            branch.assign.length > 1 && !officer
              ? jCard({
                  tag: "Military",
                  iconSrc: branch.ico,
                  title: "Assignment",
                  lead: "Where would you like to serve?",
                  choices: branch.assign.map((unit) => [
                    navy && unit === "Engine room" ? `${unit} (when older)` : unit,
                    () => mil1800Join(branch, officer, navy && unit === "Engine room" ? "Deck" : unit, navy),
                  ]),
                })
              : mil1800Join(branch, officer, branch.assign[0], navy),
        ],
        ["Walk away", () => say("I walked out of the recruiting office before taking the oath.")],
      ],
    });
  };
  jCard({
    tag: "Military",
    iconSrc: branch.ico,
    title: branch.name,
    close: true,
    lead: `You visit a recruiting office in ${city} to enlist in the ${branch.name}. The recruiting sergeant asks whether you are prepared to undergo a physical examination.<br><br>What will you do?`,
    choices: [
      ["Take the examination", () => go(false)],
      [
        "Ask about military pay",
        () =>
          notice(
            `${branch.name} Pay`,
            "Monthly pay, plus food, clothing and lodging. Equipment and other deductions come out of your wages.",
            () => mil1800Recruit(branch),
            true,
            `<table class="nt">${[...branch.en, ...(branch.eng || []).slice(0, 2), ...branch.off.slice(0, 3)].map(([label, pay]) => `<tr><td><b>${label}:</b> ${usd(pay)} a month</td></tr>`).join("")}</table>`,
          ),
      ],
      ["Apply for a commission", () => go(true)],
      ["Change my mind", () => say(`I changed my mind about joining the ${branch.name}.`), "gray"],
    ],
  });
}
