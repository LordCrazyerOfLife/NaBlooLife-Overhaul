// University and college: admissions, majors and degree programs, education and apprenticeships in
// the 1800s, paying for school, college life, horse races at the track and time machine snapshots.
//
// HOW IT FITS IN: a plain <script> loaded with the other core files, in order. Top-level names are
// used by other files, so they are not renamed. Player text is kept exactly as written (translations).
//
// CONTENTS
//  1. UNIVERSITY ADMISSIONS AND ENROLLING (line 20)
//  2. DEGREE PROGRAMS AND MAJORS (line 264)
//  3. EDUCATION IN THE 1800s (line 493)
//  4. PAYING FOR SCHOOL IN THE 1800s (line 778)
//  5. APPRENTICESHIPS (line 911)
//  6. EDUCATION MENU AND COMMUNITY COLLEGE (line 1023)
//  7. COLLEGE APPLICATIONS AND PAYMENT (line 1140)
//  8. UNIVERSITY AND GRADUATE SCHOOL (line 1313)
//  9. COLLEGE LIFE (line 1428)
//  10. HORSE RACES (line 1647)
//  11. TIME MACHINE SNAPSHOTS (line 1881)

// =================================================================================================
// 1. UNIVERSITY ADMISSIONS AND ENROLLING
// =================================================================================================
const academics = () =>
  (state.academics ||= {
    studyYears: 0,
    clubYears: 0,
    history: [],
  });
function recordSchool(school) {
  academics().history.push({
    level: school.level,
    school: school.name,
    grades: school.grades,
    endAge: state.age,
    college: !!school.college,
    major: school.major || null,
  });
}
const effortBonus = () =>
  Math.min(0.08, academics().studyYears * 0.01) + Math.min(0.1, academics().clubYears * 0.02);
function meritScholarship(record) {
  const academic = academics();
  if (academic.scholarshipRolled) {
    return;
  }
  academic.scholarshipRolled = true;
  const odds = Math.min(
    0.6,
    Math.max(0, (record.grades - 75) / 100) +
      Math.min(0.15, academic.clubYears * 0.03) +
      Math.min(0.1, academic.studyYears * 0.015),
  );
  if (record.grades >= 70 && chance(odds)) {
    state.scholarship = true;
    academic.meritScholarship = true;
    say("I earned an academic scholarship for university!");
    queuePopup(() =>
      eduCard({
        icon: "1f393",
        title: "Scholarship",
        lead: "Your grades and hard work earned you an academic scholarship! It will cover your university tuition.",
        rows: [
          ["Final Grades", `${record.grades}%`],
          ["Extracurricular Years", academic.clubYears],
          ["Years Studying Harder", academic.studyYears],
        ],
      }),
    );
  }
}
const UNI_WORDS = [
  "State University",
  "University",
  "College",
  "Institute of Technology",
  "Polytechnic University",
];
const MAJORS = [
  "Biology",
  "Business",
  "Chemistry",
  "Computer Science",
  "Economics",
  "Engineering",
  "English",
  "History",
  "Mathematics",
  "Nursing",
  "Philosophy",
  "Physics",
  "Political Science",
  "Psychology",
  "Sociology",
  "Graphic Design",
  "Journalism",
  "Music",
  "Theater",
  "Criminal Justice",
  "Religious Studies",
  "Theology",
];
function graduationCard() {
  if (state.dead || state.prison || state.uni) {
    return;
  }
  const options = [];
  if (!state.goldenDiploma) {
    options.push([
      "Golden diploma",
      () => {
        state.goldenDiploma = true;
        state.stats.Smarts = 100;
        renderStats();
        play("achievement");
        say("I received a golden diploma!");
        notice(
          "Golden diploma",
          "You received a golden diploma! Your Smarts are now maxed out.",
          () => whenClear(graduationCard),
          true,
          '<img src="school/golden-diploma.png" alt="" style="width:64px;height:64px;margin-top:14px">',
        );
      },
      "gold",
    ]);
  }
  options.push(
    ["Apply to university", applyUniversity],
    [
      "Look for a job",
      () => {
        say("I decided to look for a job.");
        screen.classList.add("open");
        openOccupation();
      },
    ],
    [
      "Take some time off",
      () => {
        state.stats.Happiness = clamp(state.stats.Happiness + rint(3, 8));
        renderStats();
        say("I decided to take some time off after high school.");
        notice("Time off", "You decided to take some time off to figure out what to do next.", null, true);
      },
    ],
  );
  jCard({
    tag: "Education",
    iconSrc: "school/grad-cap.png",
    title: "Graduation",
    surprise: true,
    lead: "You graduated from high school.<br><br>What will you do now?",
    choices: options,
  });
}
function applyUniversity() {
  return uniCard();
}
function applyUniversityOld() {
  const schoolName = `${chance(0.5) ? any(SCHOOL_WORDS) : any(LAST)} ${any(UNI_WORDS)}`;
  const major = any(MAJORS);
  const odds = Math.max(0.15, Math.min(0.97, (state.stats.Smarts + (state.goldenDiploma ? 60 : 0)) / 110));
  say(`I applied to ${schoolName}.`);
  if (!chance(odds)) {
    say(`I was rejected by ${schoolName}.`);
    return notice(
      "Rejected",
      `Your application to ${schoolName} was rejected.`,
      () => whenClear(graduationCard),
      true,
    );
  }
  const cost = rint(15, 45) * 1000;
  const relatives = aliveParents().filter((parent) => parent.rel >= 40);
  jCard({
    tag: "Education",
    iconSrc: "school/grad-cap.png",
    title: "Accepted!",
    lead: `You were accepted to ${schoolName}!<br><br>How will you pay for your education?`,
    rows: [
      ["University", schoolName],
      ["Major", major],
      ["Tuition", `${usd(cost)}/yr`],
    ],
    choices: [
      [
        "Ask my parents to pay",
        () => {
          if (relatives.length && chance(0.65)) {
            say(`My parents agreed to pay for my education at ${schoolName}.`);
            return enroll(schoolName, major, "Your parents agreed to pay your tuition!");
          }
          say("My parents refused to pay for my education.");
          notice(
            "No way",
            "Your parents refused to pay for your education.",
            () => applyUniversity.pay(schoolName, major, cost),
            true,
          );
        },
      ],
      [
        "Take out student loans",
        () => {
          say(`I took out ${usd(cost * 4)} in student loans.`);
          enroll(schoolName, major, `You took out ${usd(cost * 4)} in student loans.`);
        },
      ],
      [
        "Pay for it myself",
        () => {
          if (state.money < cost * 4) {
            return notice(
              "Flat broke",
              "You don't have enough money to pay for university yourself.",
              () => applyUniversity.pay(schoolName, major, cost),
              true,
              brokeRows(cost * 4),
            );
          }
          state.money -= cost * 4;
          renderStats();
          chaChing();
          enroll(schoolName, major, `You paid ${usd(cost * 4)} for university yourself.`);
        },
      ],
    ],
  });
}
function enroll(school, major, intro) {
  state.uni = {
    name: school,
    major: major,
    start: state.age,
  };
  say(`I started studying ${major} at ${school}.`);
  renderAvatar();
  notice("University", `${intro}<br><br>You are now studying ${major} at ${school}.`, null, true);
}
applyUniversity.pay = (school, major, cost) =>
  jCard({
    tag: "Education",
    iconSrc: "school/grad-cap.png",
    title: "Tuition",
    lead: `How will you pay for ${school}?`,
    rows: [["Tuition", `${usd(cost)}/yr`]],
    choices: [
      [
        "Take out student loans",
        () => {
          say(`I took out ${usd(cost * 4)} in student loans.`);
          enroll(school, major, `You took out ${usd(cost * 4)} in student loans.`);
        },
      ],
      [
        "Never mind",
        () => {
          say(`I decided not to go to ${school}.`);
        },
      ],
    ],
  });

// =================================================================================================
// 2. DEGREE PROGRAMS AND MAJORS
// =================================================================================================
const EDU_PROGS = {
  cc: {
    name: "Community College",
    ico: "college",
    sub: "Take some local classes",
    years: 2,
    cost: 0,
    verb: "Enroll in community college today!",
  },
  uni: {
    name: "University",
    ico: "university",
    sub: "Get a college degree",
    years: 4,
    major: true,
    verb: "Apply to university today!",
    tuition: [15, 45],
  },
  grad: {
    name: "Graduate School",
    ico: "grad-cap",
    sub: "Continue your university focus",
    years: 2,
    needsUni: true,
    verb: "Apply to graduate school today!",
    tuition: [20, 50],
    degree: "Master's Degree",
  },
  business: {
    name: "Business School",
    ico: "business",
    sub: "Study to be a business leader",
    years: 2,
    needsUni: true,
    verb: "Apply to business school today!",
    tuition: [40, 75],
    degree: "MBA",
  },
  dental: {
    name: "Dental School",
    ico: "dental",
    sub: "Study to be a dentist",
    years: 4,
    needsUni: true,
    verb: "Apply to dental school today!",
    tuition: [45, 80],
    degree: "Dental Degree",
  },
  law: {
    name: "Law School",
    ico: "law",
    sub: "Study to be a lawyer",
    years: 3,
    needsUni: true,
    verb: "Apply to law school today!",
    tuition: [40, 70],
    degree: "Law Degree",
  },
  medical: {
    name: "Medical School",
    ico: "medical",
    sub: "Study to be a doctor",
    years: 4,
    needsUni: true,
    verb: "Apply to medical school today!",
    tuition: [50, 90],
    degree: "Medical Degree",
  },
  nursing: {
    name: "Nursing School",
    ico: "nursing",
    sub: "Study to be a nurse",
    years: 2,
    needsUni: true,
    verb: "Apply to nursing school today!",
    tuition: [20, 40],
    degree: "Nursing Degree",
  },
  pharmacy: {
    name: "Pharmacy School",
    ico: "pharmacy",
    sub: "Study to be a pharmacist",
    years: 4,
    needsUni: true,
    verb: "Apply to pharmacy school today!",
    tuition: [35, 60],
    degree: "Pharmacy Degree",
  },
  vet: {
    name: "Veterinary School",
    ico: "vet",
    sub: "Study to be a veterinarian",
    years: 4,
    needsUni: true,
    verb: "Apply to veterinary school today!",
    tuition: [35, 65],
    degree: "Veterinary Degree",
  },
  normal: {
    name: "Teacher Training",
    ico: "college",
    sub: "Train to be a schoolteacher",
    years: 2,
    era: true,
    verb: "Train to be a teacher!",
    degree: "Teaching Certificate",
  },
};
const UNI_MAJORS = [
  "Finance",
  "Accounting",
  "Marketing",
  "Mathematics",
  "Communications",
  "Information Systems",
  "Nursing",
  "Graphic Design",
  "Psychology",
  "Biology",
  "Chemistry",
  "Computer Science",
  "Criminal Justice",
  "Economics",
  "Education",
  "Engineering",
  "English",
  "Film",
  "History",
  "Journalism",
  "Music",
  "Philosophy",
  "Physics",
  "Political Science",
  "Sociology",
  "Theater",
  "Dance",
  "Art",
  "Architecture",
  "Business",
  "Religious Studies",
  "Theology",
];
const degrees = () =>
  (state.degrees ||= state.degree
    ? [
        {
          prog: "uni",
          major: state.degree,
        },
      ]
    : []);
const hasUni = () => degrees().some((deg) => deg.prog === "uni") || !!state.degree;
const COLLEGE_WORDS = [
  "Community College",
  "State University",
  "University",
  "College",
  "Institute of Technology",
  "Polytechnic University",
];
function newCollege(prog, major, name) {
  const program = EDU_PROGS[prog];
  const place = chance(0.5) ? any(SCHOOL_WORDS) : any(LAST);
  const makeStaff = (role, gender = chance(0.5) ? "m" : "f") => {
    const person = schoolPerson(rint(30, 68), gender);
    return {
      ...person,
      role: role,
      rel: rint(40, 90),
      title: `${role === "Dean" || chance(0.5) ? "Dr." : "Professor"} ${person.last}`,
    };
  };
  const record = {
    college: true,
    prog: prog,
    major: major || null,
    name:
      name ||
      (prog === "cc"
        ? `${place} Community College`
        : prog === "uni"
          ? `${place} ${any(COLLEGE_WORDS.slice(1))}`
          : `${place} ${program.name}`),
    type: "Public",
    level: program.name,
    start: state.age,
    years: program.years,
    schedule: "Full-Time",
    grades: rint(35, 75),
    popularity: rint(10, 45),
    stress: rint(20, 45),
    studied: 0,
    skipped: 0,
    faculty: [
      makeStaff("Professor"),
      makeStaff("Professor"),
      makeStaff("Teaching Assistant"),
      makeStaff("Dean"),
    ],
    classmates: Array.from(
      {
        length: rint(10, 14),
      },
      () => schoolPerson(state.age + rint(-1, 3)),
    ),
  };
  setTimeout(
    () =>
      [...record.faculty, ...record.classmates].forEach((person) =>
        npcFace(person.look, person.g, personAge(person), moodOf(person.rel)),
      ),
    50,
  );
  return record;
}
const cantEnroll = (prog) =>
  state.school && state.school.college
    ? `You're already enrolled in ${state.school.level.toLowerCase()}.`
    : state.school || state.age < 17
      ? "You need to finish high school first."
      : state.graduated || state.goldenDiploma
        ? prog.needsUni && !hasUni()
          ? "You need a university degree first."
          : ""
        : "You need a high school diploma to do that.";

// =================================================================================================
// 3. EDUCATION IN THE 1800s
// =================================================================================================
const UNIS_1800 = {
  us: [
    ["Harvard University", 1800, 90, 200, null, 72],
    ["Yale College", 1800, 45, 150, null, 70],
    ["Princeton (College of New Jersey)", 1800, 40, 120, null, 66],
    ["University of Pennsylvania", 1800, 50, 150, null, 62],
    ["University of Virginia", 1825, 75, 140, null, 58],
    ["New York University", 1832, 50, 130, null, 52],
    ["Oberlin College", 1833, 20, 90, 1837, 42],
    ["University of Michigan", 1837, 10, 75, 1870, 48],
    ["Massachusetts Institute of Technology", 1865, 100, 200, 1870, 68],
    ["Cornell University", 1868, 30, 150, 1872, 56],
    ["Johns Hopkins University", 1876, 75, 200, null, 72],
    ["Stanford University", 1891, 0, 0, 1891, 58],
  ],
  gb: [
    ["University of Oxford", 1800, 80, 250, 1920, 74],
    ["University of Cambridge", 1800, 80, 250, 1948, 74],
    ["University of Edinburgh", 1800, 10, 40, 1892, 58],
    ["University of Glasgow", 1800, 4, 20, 1892, 48],
    ["University of St Andrews", 1800, 5, 30, 1892, 50],
    ["University College London", 1828, 15, 50, 1878, 54],
    ["King's College London", 1831, 20, 60, 1878, 54],
    ["Durham University", 1832, 30, 90, 1895, 52],
  ],
  ie: [["Trinity College Dublin", 1800, 20, 80, 1904, 62]],
};
const UNI_NO_DEGREE = {
  "University of Oxford": 1920,
  "University of Cambridge": 1948,
};
const SUBJECTS_1800 = [
  ["Medicine", 4, 1.3, 1800, "Physician, Surgeon"],
  ["Law", 3, 1.1, 1800, "Lawyer"],
  ["Theology", 4, 0.7, 1800, "Clergyman, Priest"],
  ["Engineering", 4, 1.15, 1824, "Civil Engineer, Surveyor"],
  ["Natural Philosophy", 4, 1, 1800, "Scientist, Lecturer"],
  ["Mathematics", 4, 0.9, 1800, "Surveyor, Lecturer"],
  ["Literature", 4, 0.8, 1800, "Tutor, Lecturer, Schoolteacher"],
  ["Philosophy", 4, 0.9, 1800, "Professor, Lecturer"],
  ["History", 4, 0.85, 1800, "Historian, Schoolteacher"],
  ["Agriculture", 3, 0.65, 1855, "Agricultural Specialist"],
  ["Chemistry", 4, 1.1, 1800, "Chemist, Pharmacist, Scientist"],
  ["Architecture", 4, 1, 1865, "Architect"],
  ["Dentistry", 3, 1, 1840, "Dentist"],
  ["Pharmacy", 3, 0.75, 1821, "Pharmacist"],
  ["Classical Studies", 4, 0.8, 1800, "Tutor, Professor"],
  ["Veterinary Medicine", 4, 0.9, 1800, "Veterinary Surgeon"],
].map(([name, years, key, from, jobs]) => ({
  name: name,
  years: years,
  k: key,
  from: from,
  jobs: jobs,
}));
const APPRENTICESHIPS = [
  ["Blacksmith", "emoji/1f528.png", 12, 16, 4, "Forge"],
  ["Carpenter", "job-emoji/hammer.png", 12, 16, 4, "Workshop"],
  ["Tailor", "emoji/2702-fe0f.png", 12, 16, 4, "Tailoring Shop"],
  ["Cobbler", "emoji/1f9f5.png", 12, 16, 3, "Boot Shop"],
  ["Printer", "emoji/1f4f0.png", 13, 17, 5, "Print Works"],
  ["Baker", "job-emoji/croissant.png", 12, 16, 3, "Bakery"],
  ["Midwife", "freelife/apple/1f469-200d-2695-fe0f.png", 16, 30, 2, "Parish", "f"],
].map(([tier, icon, low, high, years, shop, gender]) => ({
  t: tier,
  ico: icon,
  lo: low,
  hi: high,
  years: years,
  shop: shop,
  g: gender,
}));
const yearNow = () => state.birthYear + state.age;
function unisHere() {
  const year = yearNow();
  return (
    UNIS_1800[state.country] || [
      [`University of ${(COUNTRIES[state.country] || [, "the Capital"])[1]}`, 1800, 10, 40, 1880, 52],
    ]
  )
    .filter((opened) => year >= opened[1])
    .map(([name, from, low, high, women, prestige]) => ({
      name: name,
      from: from,
      women: women,
      prestige: prestige,
      cost: Math.round(low + (high - low) * Math.max(0, Math.min(1, (year - 1800) / 100))),
    }));
}
const subjectsNow = () => SUBJECTS_1800.filter((item) => yearNow() >= item.from);
const subjectCost = (subject, level) => (subject.cost ? Math.max(1, Math.round(subject.cost * level.k)) : 0);
const hasSubject = (subjects) => degrees().some((deg) => deg.prog === "uni" && subjects.includes(deg.major));
const trained = (trade) => (state.trained || []).includes(trade);
const uniBlock = (uni) =>
  PG() !== "f"
    ? ""
    : UNI_NO_DEGREE[uni.name] && yearNow() < UNI_NO_DEGREE[uni.name]
      ? `${uni.name.replace(/^University of /, "")} won't award degrees to women until ${UNI_NO_DEGREE[uni.name]}.`
      : !uni.women || yearNow() < uni.women
        ? uni.women
          ? `${uni.name} doesn't admit women until ${uni.women}.`
          : `${uni.name} doesn't admit women.`
        : "";
function oldReqWhy(job) {
  const req = job.req;
  if (req) {
    if (req.deg && !hasSubject(req.deg)) {
      return `To work as ${/^[AEIOU]/.test(job.t) ? "an" : "a"} ${job.t.toLowerCase()} you need a university degree in ${req.deg.length > 2 ? "an academic subject" : req.deg.join(" or ")}. Apply through Occupation → Education.`;
    } else if (!req.teach || degrees().some((deg) => deg.prog === "normal") || hasUni()) {
      if (req.horse && !hasHorse(req.horse)) {
        if (req.horse === "ride") {
          return `You can't work as ${/^[AEIOU]/.test(job.t) ? "an" : "a"} ${job.t.toLowerCase()} without a riding horse. Buy one at the horse market.`;
        } else {
          return "You can't farm without a workhorse to pull the plow. Buy a draft horse, mustang or Morgan at the horse market.";
        }
      } else if (req.pick && !hasPick()) {
        return "No mining company hires a miner who turns up without a pickaxe. Buy one under Activities → Mining & Prospecting.";
      } else if (req.appr && !trained(req.appr)) {
        return `Nobody hires ${/^[AEIOU]/.test(req.appr) ? "an" : "a"} ${req.appr.toLowerCase()} who hasn't served an apprenticeship. Find a master under Occupation → Education.`;
      } else {
        return "";
      }
    } else {
      return "Schools only hire teachers who finished teacher training or hold a university degree. Look under Occupation → Education.";
    }
  } else {
    return "";
  }
}
function openEducation1800() {
  sTitle.textContent = "EDUCATION";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openOccupation;
  const unis = unisHere();
  const country = (COUNTRIES[state.country] || ["your country"])[0];
  const appr = state.appr;
  const degreesHeld = [
    ...degrees()
      .filter((deg) => deg.prog === "uni")
      .map((deg) => `${deg.major} degree`),
    ...(degrees().some((deg) => deg.prog === "normal") ? ["Teaching certificate"] : []),
    ...(state.trained || []).map((trade) => `${trade} apprenticeship`),
  ];
  sList.innerHTML = `${degreesHeld.length ? `<div class="sec">Your Qualifications</div><div class="row"><img src="emoji/1f393.png" alt=""><div class="t"><b>${degreesHeld.join(", ")}</b><span>Completed</span></div></div>` : ""}<div class="sec">Universities in ${country} · ${yearNow()}</div>${unis
    .map((uni, index) => {
      const block = uniBlock(uni);
      return `<div class="row${block ? " dis" : ""}" data-uni="${index}"><img src="edu/university.png" alt=""><div class="t"><b>${uni.name}</b><span>${block || `${uni.cost ? `From ${usd(uni.cost)} a year` : "No tuition"} · since ${Math.max(uni.from, 1800) === 1800 ? "before 1800" : uni.from}`}</span></div>${block ? "" : DOTS}</div>`;
    })
    .join(
      "",
    )}<div class="sec">Teacher Training</div><div class="row" data-normal="1"><img src="edu/college.png" alt=""><div class="t"><b>${state.country === "us" ? "Normal School" : "Teacher Training College"}</b><span>${yearNow() < 1839 ? "Opens in 1839" : `2 years · ${usd(teachCost())} a year · qualifies you to teach`}</span></div>${yearNow() < 1839 ? "" : DOTS}</div><div class="sec">Apprenticeships</div>${APPRENTICESHIPS.map(
    (trade, index) => {
      const done = trained(trade.t);
      const busy = appr && appr.trade === trade.t;
      return `<div class="row${done ? " dis" : ""}" data-appr="${index}"><img src="${trade.ico}" alt=""><div class="t"><b>${trade.t}</b><span>${done ? "Completed" : busy ? `In progress · ${trade.years - (state.age - appr.start)} year${trade.years - (state.age - appr.start) == 1 ? "" : "s"} left` : `Ages ${trade.lo}–${trade.hi}${trade.g === "f" ? ", women only" : ""} · ${trade.years} years`}</span></div>${done || busy ? "" : DOTS}</div>`;
    },
  ).join("")}`;
  sList.scrollTop = 0;
  sList.querySelectorAll("[data-uni]").forEach(
    (row) =>
      (row.onclick = () => {
        play("choice");
        const uni = unis[+row.dataset.uni];
        const block = uniBlock(uni);
        if (block) {
          return notice(uni.name, block, null, true);
        }
        uniApply1800(uni);
      }),
  );
  const normal = sList.querySelector("[data-normal]");
  if (normal) {
    normal.onclick = () => {
      play("choice");
      teacherTraining();
    };
  }
  sList.querySelectorAll("[data-appr]").forEach(
    (row) =>
      (row.onclick = () => {
        play("choice");
        apprenticeCard(APPRENTICESHIPS[+row.dataset.appr]);
      }),
  );
  screen.classList.add("open");
}
const teachCost = () => (state.country === "us" ? 5 : 2);
const eduBusy = () =>
  state.school && state.school.college
    ? `You're already studying at ${state.school.name}.`
    : state.appr
      ? `You're in the middle of a ${state.appr.trade.toLowerCase()} apprenticeship.`
      : "";
function uniApply1800(uni) {
  const busy = eduBusy();
  if (busy) {
    return notice(uni.name, busy, null, true);
  }
  if (state.age < 15) {
    return notice(uni.name, "You must be at least 15 to apply to university.", null, true);
  }
  const subjects = subjectsNow();
  eduSelectCard({
    ico: "edu/university.png",
    title: uni.name,
    lead: `Apply to ${uni.name}! Fees depend on the subject.`,
    selects: [
      [
        "Pick your subject:",
        subjects.map(
          (subjectItem) =>
            `${subjectItem.name} · ${subjectItem.years} yrs · ${uni.cost ? `${usd(subjectCost(uni, subjectItem))}/yr` : "free"} → ${subjectItem.jobs}`,
        ),
      ],
    ],
    btn: "Apply",
    go: (index) => {
      const subject = subjects[index];
      const cost = subjectCost(uni, subject);
      const famClass = state.famClass || "poor";
      say(`I applied to ${uni.name} to study ${subject.name}.`);
      const odds = Math.max(
        0.05,
        Math.min(
          0.95,
          0.5 +
            (state.stats.Smarts - uni.prestige) / 50 +
            (famClass === "rich" ? 0.12 : famClass === "middle" ? 0.04 : -0.06) +
            ((state.respect ?? 40) - 40) / 400,
        ),
      );
      if (!chance(odds)) {
        say(`I was rejected by ${uni.name}.`);
        return notice(
          "Rejected",
          `${uni.name} rejected your application to study ${subject.name}.${state.stats.Smarts < uni.prestige ? "<br><br>The examiners thought you weren't learned enough." : ""}`,
          null,
          true,
        );
      }
      payFor1800({
        name: uni.name,
        prog: "uni",
        major: subject.name,
        years: subject.years,
        cost: cost,
        title: "Accepted!",
        lead: `${uni.name} accepted you to study ${subject.name}!`,
      });
    },
  });
}
function teacherTraining() {
  const busy = eduBusy();
  if (busy) {
    return notice("Teacher Training", busy, null, true);
  }
  if (yearNow() < 1839) {
    return notice(
      "Teacher Training",
      "There are no teacher-training schools yet. The first opens in 1839.",
      null,
      true,
    );
  }
  if (state.age < 15) {
    return notice("Teacher Training", "You must be at least 15 to train as a teacher.", null, true);
  }
  const label =
    state.country === "us" ? `${any(LAST)} State Normal School` : `${any(LAST)} Teacher Training College`;
  payFor1800({
    name: label,
    prog: "normal",
    major: null,
    years: 2,
    cost: teachCost(),
    title: "Teacher Training",
    lead: `${label} has a place for you. Two years of training will qualify you to teach.`,
  });
}

// =================================================================================================
// 4. PAYING FOR SCHOOL IN THE 1800s
// =================================================================================================
function payFor1800({
  name: name,
  prog: kind,
  major: major,
  years: years,
  cost: fee,
  title: title,
  lead: lead,
}) {
  const payers = aliveParents().filter(
    (parent) => parent.rel >= 30 && profileOf(parent, parent.ageAtBirth + state.age).money >= fee * years,
  );
  const payWith = (payer, message) => {
    if (state.school && !state.school.college) {
      say(`I left ${state.school.name} early to go to ${name}.`);
    }
    enrollCollege(kind, major, message, name);
    const school = state.school;
    if (school) {
      school.years = years;
      school.fee = fee;
      school.payer = payer;
      school.era1800 = true;
      if (kind === "normal") {
        school.level = "Teacher Training";
      }
    }
  };
  const choices = [];
  if (!fee) {
    choices.push(["Enroll (no tuition)", () => payWith("free", `${name} charges no tuition.`)]);
  }
  if (fee && state.stats.Smarts >= 85) {
    choices.push([
      "Apply for a scholarship",
      () => {
        if (chance(0.45)) {
          say(`I won a scholarship to ${name}.`);
          return payWith("free", "You won a scholarship! Your fees are paid.");
        }
        return notice(
          "No scholarship",
          "The scholarship went to someone else.",
          () =>
            payFor1800({
              name: name,
              prog: kind,
              major: major,
              years: years,
              cost: fee,
              title: title,
              lead: lead,
            }),
          true,
        );
      },
    ]);
  }
  if (fee && major === "Theology" && (state.respect ?? 0) >= 55) {
    choices.push([
      "Ask the church to sponsor me",
      () => {
        say(`The church agreed to sponsor my studies at ${name}.`);
        payWith("free", "The church will pay your fees in return for your service.");
      },
    ]);
  }
  if (fee && payers.length) {
    choices.push([
      "Ask my family to pay",
      () => {
        const richest = payers.sort((rel, other) => other.prof.money - rel.prof.money)[0];
        if (chance(state.famClass === "rich" ? 0.9 : 0.55)) {
          richest.prof.money -= fee;
          say(`My family agreed to pay for my studies at ${name}.`);
          payWith("family", "Your family agreed to pay your fees each year.");
        } else {
          notice(
            "No",
            "Your family refused to pay.",
            () =>
              payFor1800({
                name: name,
                prog: kind,
                major: major,
                years: years,
                cost: fee,
                title: title,
                lead: lead,
              }),
            true,
          );
        }
      },
    ]);
  }
  if (fee) {
    choices.push([
      `Pay it myself (${usd(fee)} a year)`,
      () => {
        if (state.money < fee) {
          return notice(
            "Not enough money",
            `The first year costs ${usd(fee)}. You have ${usd(state.money)}.`,
            null,
            true,
          );
        }
        state.money -= fee;
        renderStats();
        payWith("self", `You paid the first year's fees of ${usd(fee)}. You'll pay each year after.`);
      },
    ]);
  }
  choices.push(["Never mind", () => say(`I decided not to go to ${name}.`), "gray"]);
  jCard({
    tag: "Education",
    iconSrc: kind === "normal" ? "edu/college.png" : "edu/university.png",
    title: title,
    lead: lead,
    rows: [
      ["School", name],
      ...(major ? [["Subject", major]] : []),
      ["Length", `${years} years`],
      ["Fees", fee ? `${usd(fee)} a year` : "None"],
    ],
    choices: choices,
  });
}

// =================================================================================================
// 5. APPRENTICESHIPS
// =================================================================================================
function apprenticeCard(trade) {
  if (trained(trade.t)) {
    return notice(
      trade.t,
      `You've already finished your ${trade.t.toLowerCase()} apprenticeship.`,
      null,
      true,
    );
  }
  if (state.appr) {
    return notice(
      trade.t,
      `You're already apprenticed as ${/^[AEIOU]/.test(state.appr.trade) ? "an" : "a"} ${state.appr.trade.toLowerCase()}.`,
      null,
      true,
    );
  }
  if (state.school && state.school.college) {
    return notice(trade.t, `You're studying at ${state.school.name}.`, null, true);
  }
  if (trade.g && PG() !== trade.g) {
    return notice(trade.t, "Only women are taken on as apprentice midwives.", null, true);
  }
  if (state.age < trade.lo || state.age > trade.hi) {
    return notice(
      trade.t,
      `Masters only take on ${trade.t.toLowerCase()} apprentices aged ${trade.lo} to ${trade.hi}.`,
      null,
      true,
    );
  }
  const master = `${uname(trade.g || "m")} ${ulast(state.country)}`;
  const cost = eraCash(state.famClass === "rich" ? 30 : state.famClass === "middle" ? 15 : 5);
  const desc = trade.t === "Midwife" ? `under ${master}` : `at ${master.split(" ").pop()}'s ${trade.shop}`;
  const enrollNow = () => {
    if (state.school && !state.school.college) {
      say("I left school to become an apprentice.");
      state.school = null;
      renderJobLine();
      updateDockTab();
    }
    hireJob(
      {
        t: `Apprentice ${trade.t}`,
        c: "Trade",
        pay: 20,
        old: true,
        img: trade.ico,
      },
      "apprentice",
      trade.t === "Midwife" ? `${master} (Midwife)` : `${master.split(" ").pop()}'s ${trade.shop}`,
    );
    if (state.job && state.job.t === `Apprentice ${trade.t}`) {
      state.appr = {
        trade: trade.t,
        start: state.age,
        years: trade.years,
        master: master,
      };
      say(`I became an apprentice ${trade.t.toLowerCase()} ${desc}.`);
    }
  };
  const confirmPay = () => {
    if (state.money >= cost) {
      state.money = cents(state.money - cost);
      renderStats();
      return enrollNow();
    }
    const payer = aliveParents().find((rel) => profileOf(rel, rel.ageAtBirth + state.age).money >= cost);
    if (payer) {
      payer.prof.money = cents(payer.prof.money - cost);
      say(`My ${payer.role.toLowerCase()} paid the premium for my apprenticeship.`);
      return enrollNow();
    } else if (chance(0.5)) {
      say(`${master} waived the premium for my apprenticeship.`);
      return enrollNow();
    } else {
      notice("Turned away", `${master} won't take you on without the ${usd(cost)} premium.`, null, true);
      return;
    }
  };
  jCard({
    tag: "Apprenticeship",
    iconSrc: trade.ico,
    title: `Apprentice ${trade.t}`,
    close: true,
    lead: `${master} will take you on as an apprentice ${trade.t.toLowerCase()}. You'll learn the trade over ${trade.years} years for room, board and a tiny wage.`,
    rows: [
      ["Master", master],
      ["Length", `${trade.years} years`],
      ["Premium", usd(cost)],
      ["Wage", `${usd(eraCash(20))} a year`],
    ],
    choices: [
      [
        "Become an apprentice",
        () =>
          state.job && !state.job.appr
            ? iosConfirm(
                "Confirm",
                `Becoming an apprentice means leaving your job as ${state.job.t}. Continue?`,
                confirmPay,
              )
            : confirmPay(),
      ],
    ],
  });
}

// =================================================================================================
// 6. EDUCATION MENU AND COMMUNITY COLLEGE
// =================================================================================================
function openEducation() {
  if (isOldEra()) {
    return openEducation1800();
  }
  sTitle.textContent = "EDUCATION";
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openOccupation;
  const hasDegree = degrees().some((deg) => deg.prog === "cc" || deg.prog === "uni") || hasUni();
  const visible = (kind) =>
    kind === "cc" || kind === "uni" ? hasDegree : degrees().some((deg) => deg.prog === kind);
  const card = (key, icon, title, text) =>
    visible(key)
      ? `<div class="row dis" data-ed="${key}"><img src="${icon}"><div class="t"><b>${title}</b><span>Already graduated</span></div></div>`
      : `<div class="row" data-ed="${key}"><img src="${icon}"><div class="t"><b>${title}</b><span>${text}</span></div>${DOTS}</div>`;
  const programs = Object.keys(EDU_PROGS);
  sList.innerHTML =
    (window.POOR ? POOR.gedRow() : "") +
    card("cc", "edu/college.png", "Community College", EDU_PROGS.cc.sub) +
    card("uni", "edu/university.png", "University", EDU_PROGS.uni.sub) +
    card(
      "golden",
      "school/golden-diploma.png",
      "Golden Diploma",
      "Become an overnight expert in the field of your dreams!",
    ) +
    programs
      .slice(2)
      .filter((key) => !EDU_PROGS[key].era)
      .map((key) => card(key, `edu/${EDU_PROGS[key].ico}.png`, EDU_PROGS[key].name, EDU_PROGS[key].sub))
      .join("");
  sList.scrollTop = 0;
  sList.querySelectorAll("[data-ed]").forEach(
    (row) =>
      (row.onclick = () => {
        const kind = row.dataset.ed;
        play("choice");
        if (kind === "golden") {
          return goldenDiplomaCard();
        }
        if (kind === "ged") {
          return window.POOR && POOR.gedCard();
        }
        if (visible(kind)) {
          return notice(
            EDU_PROGS[kind].name,
            kind === "cc" || kind === "uni"
              ? "You've already been to college."
              : `You already graduated from ${EDU_PROGS[kind].name.toLowerCase()}.`,
            null,
            true,
          );
        }
        const reason = cantEnroll(EDU_PROGS[kind]);
        if (reason) {
          return notice(EDU_PROGS[kind].name, reason, null, true);
        }
        if (kind === "cc") {
          ccCard();
        } else if (kind === "uni") {
          uniCard();
        } else {
          gradCard(kind);
        }
      }),
  );
  screen.classList.add("open");
}
function eduSelectCard({ ico: heading, title: sub, lead: id, selects: rows, btn: note, go: parts }) {
  ev.classList.remove("death18");
  ev.innerHTML = `<div class="jcw"><div class="jm-x" id="edX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div><div class="jm-tag" style="margin-top:12px">Education</div>\n      <h4><img src="${heading}" alt=""><span>${sub}</span></h4><div class="lead">${id}</div>\n      ${rows.map(([label, opts], selectId) => `<label class="hr-lab">${label}</label><div class="hr-sel"><select data-sel="${selectId}">${opts.map((optLabel, optValue) => `<option value="${optValue}">${optLabel}</option>`).join("")}</select></div>`).join("")}\n      <button class="jm-apply ev-btn" id="edGo">${note}</button></div>`;
  ev.style.overflow = "visible";
  const close = () => {
    evWrap.classList.remove("open");
    ev.style.overflow = "";
  };
  document.getElementById("edX").onclick = () => {
    play("dismiss");
    close();
  };
  document.getElementById("edGo").onclick = () => {
    const chosen = [...ev.querySelectorAll("[data-sel]")].map((el) => +el.value);
    close();
    parts(...chosen);
  };
  evWrap.classList.add("open");
}
function enrollCollege(prog, major, note, cost) {
  const school = newCollege(prog, major, cost);
  state.school = school;
  say(`I enrolled at ${school.name}${major ? ` to study ${major}` : ""}.`);
  renderJobLine();
  updateDockTab();
  renderAvatar();
  screen.classList.remove("open");
  notice(
    "Scholar",
    `${note ? note + "<br><br>" : ""}You are now enrolled in ${prog === "uni" ? `university, studying ${major}` : school.level.toLowerCase()}.`,
    null,
    true,
  );
}
function ccCard() {
  jCard({
    tag: "Education",
    iconSrc: "edu/college.png",
    title: "Community College",
    lead: "Enroll in community college today!",
    close: true,
    rows: [["Cost", usd(0)]],
    choices: [["Sign me up", () => enrollCollege("cc")]],
  });
}

// =================================================================================================
// 7. COLLEGE APPLICATIONS AND PAYMENT
// =================================================================================================
document.getElementById("ageBtn").addEventListener("click", () => {
  if (state.dead || !isOldEra()) {
    return;
  }
  const school = state.school;
  if (
    school &&
    school.era1800 &&
    state.age - school.start < school.years &&
    school.fee &&
    school.payer !== "free"
  ) {
    const payer =
      school.payer === "family" &&
      aliveParents()
        .map((parent) => [parent, profileOf(parent, parent.ageAtBirth + state.age)])
        .sort((parent, prof) => prof[1].money - parent[1].money)[0];
    if (payer && payer[1].money >= school.fee) {
      payer[1].money -= school.fee;
    } else if (state.money >= school.fee) {
      if (school.payer === "family") {
        school.payer = "self";
        say("My family could no longer pay my fees, so I started paying them myself.");
      }
      state.money -= school.fee;
    } else {
      say(`I couldn't pay my fees and had to leave ${school.name}.`);
      state.school = null;
      renderJobLine();
      updateDockTab();
      queuePopup(() =>
        notice(
          "Left school",
          `You couldn't afford the ${usd(school.fee)} fees, so you had to leave ${school.name}.`,
          null,
          true,
        ),
      );
    }
  }
  const appr = state.appr;
  if (appr) {
    if (state.job && state.job.t === `Apprentice ${appr.trade}`) {
      if (state.age - appr.start >= appr.years) {
        (state.trained ||= []).push(appr.trade);
        state.appr = null;
        const oldJob = OLD_JOBS.find((candidate) => candidate.t === appr.trade);
        const job = state.job;
        if (oldJob) {
          job.t = oldJob.t;
          job.pay = eraCash(oldJob.pay);
          job.icon = oldJob.img;
          job.ladder = [oldJob];
          job.appr = false;
        }
        say(`I finished my apprenticeship and became a ${appr.trade.toLowerCase()}!`);
        state.respect = clamp((state.respect ?? 40) + 4);
        queuePopup(() =>
          notice(
            "Apprenticeship complete",
            `You served your time under ${appr.master} and are now a qualified ${appr.trade.toLowerCase()}.${oldJob ? ` Your wage is now ${usd(eraCash(oldJob.pay))} a year.` : ""}`,
            null,
            true,
          ),
        );
      }
    } else {
      say(`I gave up my ${appr.trade.toLowerCase()} apprenticeship.`);
      state.appr = null;
    }
  }
});
const accepted = (smarts, grades) => {
  if (grades != null && grades < 25 && !state.goldenDiploma) {
    return false;
  }
  const gradeBonus = grades == null ? 0 : (grades - 50) / 120;
  return chance(
    Math.max(
      0.08,
      Math.min(
        0.97,
        (state.stats.Smarts + (state.goldenDiploma ? 50 : 0) - smarts + 40) / 90 + gradeBonus + effortBonus(),
      ),
    ),
  );
};
function payFor(
  prog,
  major,
  note,
  paid = {
    gone: [],
  },
) {
  const program = EDU_PROGS[prog];
  const tuition = (paid.tuition ||= rint(...program.tuition) * 1000);
  const yearCost = tuition * program.years;
  const payers = aliveParents().filter((rel) => rel.rel >= 40);
  const pay = (source) => () => {
    paid.gone.push(source);
    payFor(prog, major, note, paid);
  };
  const choices = [];
  if (prog === "uni" && state.scholarship) {
    choices.push([
      "Use my scholarship",
      () => {
        state.scholarship = false;
        say(`My scholarship paid for my education at ${note}.`);
        enrollCollege(prog, major, "Your scholarship covers your tuition!", note);
      },
    ]);
  }
  if (payers.length && state.age < 26 && !paid.gone.includes("parents")) {
    choices.push([
      "Ask my parents to pay",
      () => {
        if (chance(0.6)) {
          say(`My parents agreed to pay for my education at ${note}.`);
          return enrollCollege(prog, major, "Your parents agreed to pay your tuition!", note);
        }
        say("My parents refused to pay for my education.");
        notice("No way", "Your parents refused to pay for your education.", pay("parents"), true);
      },
    ]);
  }
  choices.push([
    "Take out student loans",
    () => {
      state.studentLoans = (state.studentLoans || 0) + yearCost;
      say(`I took out ${usd(yearCost)} in student loans.`);
      enrollCollege(prog, major, `You took out ${usd(yearCost)} in student loans.`, note);
    },
  ]);
  if (!paid.gone.includes("self")) {
    choices.push([
      "Pay for it myself",
      () => {
        if (state.money < yearCost) {
          return notice(
            "Flat broke",
            `You can't afford ${program.name.toLowerCase()}.`,
            pay("self"),
            true,
            brokeRows(yearCost),
          );
        }
        state.money -= yearCost;
        renderStats();
        enrollCollege(
          prog,
          major,
          `You paid ${usd(yearCost)} for ${program.name.toLowerCase()} yourself.`,
          note,
        );
      },
    ]);
  }
  choices.push(["Never mind", () => say(`I decided not to go to ${note}.`)]);
  jCard({
    tag: "Education",
    iconSrc: `edu/${program.ico}.png`,
    title: "Accepted!",
    lead: `You were accepted to ${note}!<br><br>How will you pay for your education?`,
    rows: [[program.name, note], ...(major ? [["Major", major]] : []), ["Tuition", `${usd(tuition)}/yr`]],
    choices: choices,
  });
}

// =================================================================================================
// 8. UNIVERSITY AND GRADUATE SCHOOL
// =================================================================================================
function uniCard() {
  if (isOldEra()) {
    screen.classList.add("open");
    return openEducation1800();
  }
  const blocked = cantEnroll(EDU_PROGS.uni);
  if (blocked) {
    return notice("University", blocked, null, true);
  }
  eduSelectCard({
    ico: "edu/university.png",
    title: "University",
    lead: "Apply to university today!",
    selects: [["Pick your major:", UNI_MAJORS]],
    btn: "Apply to university",
    go: (key) => {
      const major = UNI_MAJORS[key];
      const school = newCollege("uni", major).name;
      say(`I applied to ${school} to study ${major}.`);
      if (!accepted(25, state.hsGrades)) {
        say(`I was rejected by ${school}.`);
        return notice(
          "Rejected",
          `Your application to ${school} was rejected.${state.hsGrades != null && state.hsGrades < 40 ? "<br><br>Your high school grades were too low." : ""}`,
          null,
          true,
        );
      }
      payFor("uni", major, school);
    },
  });
}
function gradCard(prog) {
  const info = EDU_PROGS[prog];
  const uniDeg = degrees().find((deg) => deg.prog === "uni");
  const major = prog === "grad" ? (uniDeg ? uniDeg.major : state.degree) : null;
  jCard({
    tag: "Education",
    iconSrc: `edu/${info.ico}.png`,
    title: info.name,
    close: true,
    lead: prog === "grad" && major ? `Apply to graduate school to continue studying ${major}!` : info.verb,
    rows: [["Length", `${info.years} years`]],
    choices: [
      [
        `Apply to ${info.name.toLowerCase()}`,
        () => {
          const name = newCollege(prog, major).name;
          say(`I applied to ${name}.`);
          if (
            !accepted(
              {
                medical: 45,
                law: 40,
                dental: 40,
                vet: 35,
                pharmacy: 35,
                business: 30,
              }[prog] || 25,
              state.collegeGrades,
            )
          ) {
            say(`I was rejected by ${name}.`);
            return notice("Rejected", `Your application to ${name} was rejected.`, null, true);
          }
          payFor(prog, major, name);
        },
      ],
    ],
  });
}
function goldenDiplomaCard() {
  const progs = Object.keys(EDU_PROGS).filter((key) => !EDU_PROGS[key].era);
  eduSelectCard({
    ico: "school/golden-diploma.png",
    title: "Golden Diploma",
    lead: "Become an overnight expert in the field of your dreams!",
    selects: [
      ["Pick your degree:", progs.map((key) => EDU_PROGS[key].name)],
      ["Pick your major:", UNI_MAJORS],
    ],
    btn: "Get my diploma",
    go: (prog, major) => {
      const kind = progs[prog];
      const degree = kind === "uni" || kind === "grad" ? UNI_MAJORS[major] : null;
      degrees().push({
        prog: kind,
        major: degree,
      });
      if (kind === "uni" && !state.degree) {
        state.degree = degree;
      }
      state.goldenDiploma = true;
      state.graduated = true;
      state.stats.Smarts = 100;
      renderStats();
      play("achievement");
      const desc = degree
        ? `${EDU_PROGS[kind].name.toLowerCase()} degree in ${degree}`
        : (EDU_PROGS[kind].degree || EDU_PROGS[kind].name).toLowerCase();
      say(`I received a golden diploma: a ${desc}!`);
      notice(
        "Golden diploma",
        `You received a golden diploma! You now have a ${desc}.`,
        null,
        true,
        '<img src="school/golden-diploma.png" alt="" style="width:64px;height:64px;margin-top:14px">',
      );
    },
  });
}

// =================================================================================================
// 9. COLLEGE LIFE
// =================================================================================================
function openCollege() {
  const school = state.school;
  if (!school || !school.college) {
    return openOccupation();
  }
  syncProfile();
  sTitle.textContent = "SCHOOL";
  sSub.style.display = "none";
  sBack.innerHTML = X_ICON;
  sBack.onclick = () => screen.classList.remove("open");
  const row = (id, icon, titleText, sub, extra) =>
    `<div class="row" data-cs="${id}"><img src="${icon}"><div class="t"><b>${titleText}</b>${sub}</div>${extra}</div>`;
  const stressBar = `<div class="rel">Stress <i><u style="width:${Math.max(school.stress, 2)}%;background:${school.stress > 60 ? "#b3261e" : school.stress > 40 ? "#f5841f" : "#2fa03b"}"></u></i></div>`;
  sList.innerHTML =
    row("info", `edu/${EDU_PROGS[school.prog].ico}.png`, school.level, sBar("Grades", school.grades), DOTS) +
    (school.club
      ? row(
          "myclub",
          `xc/${clubBy(school.club.id)[2]}.png`,
          clubBy(school.club.id)[1],
          "<span>View your extracurricular activity</span>",
          DOTS,
        )
      : "") +
    row("schedule", "edu/schedule.png", "Schedule", stressBar, DOTS) +
    row(
      "golden",
      "school/golden-diploma.png",
      "Golden Diploma",
      "<span>Become an overnight expert in the field of your dreams!</span>",
      DOTS,
    ) +
    '<div class="sec">Activities</div>' +
    row("clubs", "xc/soccer.png", "Activities", "<span>Join an extracurricular activity</span>", CHEV) +
    row("class", "edu/pencil.png", "Class", sBar("Popularity", school.popularity), CHEV) +
    row("drop", "edu/drop.png", "Drop Out", `<span>Drop out of ${school.level.toLowerCase()}</span>`, DOTS) +
    row("faculty", "edu/faculty.png", "Faculty", "<span>Interact with your teachers</span>", CHEV) +
    row("nurse", "school/woman-doctor.png", "Nurse", "<span>Visit the school nurse</span>", DOTS) +
    row("skip", "edu/skip.png", "Skip School", "<span>Skip class and do something else</span>", DOTS) +
    row("study", "edu/study.png", "Study Harder", "<span>Put in some extra effort</span>", DOTS);
  sList
    .querySelectorAll("[data-cs]")
    .forEach((rowEl) => (rowEl.onclick = () => collegeAction(rowEl.dataset.cs)));
  sList.scrollTop = 0;
  screen.classList.add("open");
}
function collegeAction(action) {
  const school = state.school;
  if (school) {
    if (action === "class") {
      return openClass();
    }
    if (action === "faculty") {
      return openFaculty();
    }
    if (action === "golden") {
      return goldenDiplomaCard();
    }
    if (action === "clubs") {
      return openClubs();
    }
    if (action === "myclub") {
      if (school.club) {
        return myClubCard();
      } else {
        return openCollege();
      }
    }
    if (action === "schedule") {
      return scheduleCard();
    }
    if (action === "nurse") {
      return schoolAction("nurse");
    }
    if (action === "info") {
      return schoolCard();
    }
    if (action === "study") {
      const level = school.level.toLowerCase();
      if (!school.studied) {
        school.studied = 1;
        school.grades = clamp(school.grades + rint(3, 9));
        school.stress = clamp(school.stress + rint(3, 8));
        state.stats.Smarts = clamp(state.stats.Smarts + rint(1, 3));
        renderStats();
        say(`I began studying harder for ${level}.`);
      }
      screen.classList.remove("open");
      notice("Nose in the books", `You began studying harder for ${level}.`, null, true);
      return;
    }
    if (action === "skip") {
      return skipSchool();
    } else if (action === "drop") {
      return iosConfirm(
        "Confirm",
        `Are you sure you want to drop out of ${school.level.toLowerCase()}?`,
        () => {
          say(`I dropped out of ${school.name}.`);
          state.school = null;
          renderJobLine();
          updateDockTab();
          renderAvatar();
          notice("Dropped out", `You dropped out of ${school.name}.`, null, true);
          openOccupation();
        },
      );
    } else {
      return undefined;
    }
  }
}
function scheduleCard() {
  const school = state.school;
  jCard({
    tag: "Education",
    iconSrc: "edu/schedule.png",
    title: "Schedule",
    close: true,
    lead: "Pick your class schedule.",
    rows: [["Current", school.schedule]],
    bars: [["Stress", school.stress, school.stress > 60 ? "#b3261e" : "#2fa03b"]],
    choices: [
      [
        "Full-time student",
        () => {
          if (school.schedule === "Part-Time") {
            school.years = Math.max(state.age - school.start + 1, Math.round(school.years / 1.5));
          }
          school.schedule = "Full-Time";
          say("I switched to a full-time class schedule.");
          openCollege();
        },
      ],
      [
        "Part-time student",
        () => {
          if (school.schedule === "Full-Time") {
            school.years = Math.round(school.years * 1.5);
          }
          school.schedule = "Part-Time";
          school.stress = clamp(school.stress - 15);
          say("I switched to a part-time class schedule.");
          openCollege();
        },
      ],
    ],
  });
}
function collegeYear(school) {
  school.studied = 0;
  school.skipped = 0;
  school.grades = clamp(
    Math.round(
      school.grades + (state.stats.Smarts - school.grades) * 0.2 + rint(-6, 6) - (school.stress > 75 ? 5 : 0),
    ),
  );
  school.popularity = clamp(Math.round(school.popularity + (state.stats.Looks - 50) / 12 + rint(-6, 6)));
  school.stress = clamp(
    Math.round(
      school.stress + (school.schedule === "Full-Time" ? rint(-4, 8) : rint(-10, 2)) + (state.job ? 6 : 0),
    ),
  );
  school.classmates.forEach((rel) => (rel.rel = clamp(rel.rel + rint(-4, 4))));
  if (state.age - school.start < school.years) {
    return;
  }
  const prog = EDU_PROGS[school.prog];
  if (school.grades < 15 && chance(0.5)) {
    say(`I failed my final year at ${school.name} and had to repeat it.`);
    school.years++;
    return;
  }
  degrees().push({
    prog: school.prog,
    major: school.major,
  });
  if (school.prog === "uni") {
    state.degree = school.major;
  }
  state.collegeGrades = school.grades;
  recordSchool(school);
  state.graduated = true;
  state.school = null;
  state.stats.Smarts = clamp(state.stats.Smarts + rint(3, 8));
  renderStats();
  renderJobLine();
  const degreeText = school.major
    ? `a degree in ${school.major}`
    : prog.degree
      ? `a ${prog.degree.replace(/ Degree$/, " degree")}`
      : "an associate's degree";
  say(`I graduated from ${school.name} with ${degreeText}!`);
  setTimeout(
    () =>
      whenClear(() =>
        jCard({
          tag: "Education",
          iconSrc: "edu/grad-cap.png",
          title: "Graduation",
          lead: `You graduated from ${school.name} with ${degreeText}!`,
          rows: [
            ["School", school.name],
            ...(school.major ? [["Major", school.major]] : []),
            ["GPA", (1.6 + school.grades / 40).toFixed(2)],
          ],
          ok: () => {},
        }),
      ),
    380,
  );
}
SND.race = new Audio("sounds/a16_sndRace.wav");
SND.casinoWin = new Audio("sounds/a16_sndCasinoWin1.wav");
SND.casinoLose = new Audio("sounds/a16_sndCasinoLose1.wav");

// =================================================================================================
// 10. HORSE RACES
// =================================================================================================
const TRACKS = [
  "Dilligent Downs",
  "Churchill Meadows",
  "Saratoga Park",
  "Belmont Fields",
  "Pimlico Run",
  "Santa Anita Oaks",
  "Keeneland Green",
  "Del Mar Downs",
  "Aqueduct Acres",
  "Gulfstream Park",
  "Ascot Heath",
  "Epsom Ridge",
  "Longchamp Lane",
  "Flemington Flats",
  "Royal Randwick",
];
const HORSE_NAMES = [
  "Red Rum",
  "Old Sol",
  "Atlas",
  "Phony Pony",
  "Dasher",
  "Seabiscuit",
  "Thunder Hoof",
  "Lucky Strike",
  "Midnight Run",
  "Gallop Poll",
  "Hay Girl",
  "Neigh Sayer",
  "Sir Trots-a-Lot",
  "Mane Event",
  "Usain Colt",
  "Pony Soprano",
  "Secretariat Jr.",
  "Black Beauty",
  "Whinny the Pooh",
  "Hoof Hearted",
  "Nacho Horse",
  "Furious Fred",
  "Silver Bullet",
  "Lightning Bolt",
  "Buttercup",
  "Big Brown",
  "Rocket Man",
  "Clip Clop",
  "Stable Genius",
  "Spirit",
];
const LANE_COLORS = ["#e60000", "#f0711f", "#038a1c", "#0b46ff", "#6c0a8d"];
const LANE_Y = [0.17, 0.35, 0.53, 0.705, 0.88];
const ordinal = (num) => num + (["th", "st", "nd", "rd"][num] || "th");
const HX =
  '<svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg>';
const closeCard = () => {
  evWrap.classList.remove("open");
  ev.style.overflow = "";
};
function openHorseRaces() {
  if (state.age < 18) {
    return show("Horse Races", "You must be 18 to go to the horse races.");
  }
  const track = any(TRACKS);
  ev.innerHTML = `\n      <div class="jm-x" id="propX" style="left:-14px;top:-14px">${HX}</div>\n      <div class="jm-tag" style="margin-top:12px">Leisure</div>\n      <h4><img src="horse/jockey.png"><span>${track}</span></h4>\n      <div class="lead">Go to the horse races today!</div>\n      <table class="hr-one"><tbody><tr><td><b>Admission:</b> $10</td></tr></tbody></table>\n      <button class="jm-apply ev-btn" id="hrGo">Let's go!</button>`;
  ev.style.overflow = "visible";
  document.getElementById("propX").onclick = closeCard;
  document.getElementById("hrGo").onclick = () => {
    if (state.money < 10) {
      closeCard();
      return notice("Not enough money", "You can't afford the $10 admission.");
    }
    state.money -= 10;
    renderStats();
    say(`I went to the horse races at ${track}.`);
    horseBets(track);
  };
  evWrap.classList.add("open");
}
function horseBets(track) {
  const horses = [...HORSE_NAMES].sort(() => Math.random() - 0.5).slice(0, 5);
  const bets = [
    10, 50, 100, 250, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000, 250000, 500000, 1000000,
  ].filter((bet) => bet <= state.money);
  ev.innerHTML = `\n      <div class="jm-x" id="propX" style="left:-14px;top:-14px">${HX}</div>\n      <div class="jm-tag" style="margin-top:12px">Track</div>\n      <h4><img src="horse/face-horse.png"><span>${track}</span></h4>\n      <div class="lead">Place your bets!</div>\n      <table class="hr-one"><tbody><tr><td><b>Bank Balance:</b> ${usd(state.money)}</td></tr></tbody></table>\n      <label class="hr-lab">Pick your horse:</label>\n      <div class="hr-sel"><select id="hrHorse">${horses.map((label, value) => `<option value="${value}">${label}</option>`).join("")}</select></div>\n      ${bets.length ? `<label class="hr-lab">Bet amount:</label>\n      <div class="hr-sel"><select id="hrAmt">${bets.map((amount) => `<option value="${amount}">${usd(amount)}</option>`).join("")}</select></div>\n      <button class="jm-apply ev-btn" id="hrBet">Place bet</button>` : ""}\n      <button class="jm-apply ev-btn" id="hrWatch">I just want to watch</button>`;
  document.getElementById("propX").onclick = closeCard;
  const betBtn = document.getElementById("hrBet");
  if (betBtn) {
    betBtn.onclick = () =>
      horseRace(
        track,
        horses,
        +document.getElementById("hrHorse").value,
        +document.getElementById("hrAmt").value,
      );
  }
  document.getElementById("hrWatch").onclick = () => horseRace(track, horses, -1, 0);
}
function horseRace(track, horses, pick, bet) {
  ev.style.overflow = "";
  ev.innerHTML = `\n      <div class="jm-tag" style="margin-top:12px">Track</div>\n      <h4><img src="horse/face-horse.png"><span>${track}</span></h4>\n      <div class="hr-track">${horses.map((horse, lane) => `<i class="hr-trail" style="top:${LANE_Y[lane] * 100}%;background:${LANE_COLORS[lane]}"></i><img class="hr-horse" src="horse/racehorse${lane + 1}.png" style="top:${LANE_Y[lane] * 100}%;animation-delay:-${(lane * 0.07).toFixed(2)}s">`).join("")}</div>\n      <div class="hr-list">${horses.map((horse, lane) => `<div class="hr-item">${lane === pick ? '<img class="hr-cash" src="horse/dollar-bill.png">' : ""}<span class="hr-bar" style="background:${LANE_COLORS[lane]}">${horse}</span><span class="hr-place" data-p="${lane}"></span></div>`).join("")}</div>\n      <div class="hr-msg" id="hrMsg">${pick >= 0 ? `You have ${usd(bet)}<br>riding on ${horses[pick]} to win.` : "You're just here to watch."}</div>\n      <button class="jm-apply ev-btn hr-green" id="hrStart">Start the race!</button>`;
  if (pick >= 0) {
    state.money -= bet;
    renderStats();
  }
  const horseEls = [...ev.querySelectorAll(".hr-horse")];
  const trails = [...ev.querySelectorAll(".hr-trail")];
  const finishLine = 88.5;
  const pos = horses.map(() => 2.5);
  const finished = [];
  const moveAll = () =>
    horseEls.forEach((el, index) => {
      el.style.left = pos[index] + "%";
      trails[index].style.width = Math.max(0, pos[index] + 5 - 7) + "%";
    });
  moveAll();
  document.getElementById("hrStart").onclick = (clickEvent) => {
    clickEvent.currentTarget.remove();
    SND.race.currentTime = 0;
    SND.race.play().catch(() => {});
    horseEls.forEach((el) => el.classList.add("run"));
    const speed = horses.map(() => 0.94 + Math.random() * 0.12);
    const stamina = horses.map(() => 0.3);
    const pace = horses.map(() => 1);
    const slow = horses.map(() => 0);
    const hold = horses.map(() => 0);
    let finishAt = 1 + Math.random();
    let progress = 0;
    let startTime = performance.now();
    const tick = (now) => {
      const dt = Math.min(50, now - startTime) / 1000;
      startTime = now;
      const active = horses.map((lane, index) => index).filter((lane) => !finished.includes(lane));
      const lead = Math.max(...active.map((lane) => pos[lane]));
      const leaderFrac = (lead - 2.5) / 86;
      const sprint = leaderFrac > 0.72 && !finished.length;
      const move = dt * (sprint ? 0.5 : finished.length ? 1.6 : 1);
      progress += move;
      if (progress >= finishAt && active.length > 1) {
        const ready = active.filter((lane) => pos[lane] < lead - 1 && hold[lane] <= 0);
        if (ready.length) {
          hold[any(ready)] = 0.9 + Math.random() * 0.8;
        }
        finishAt = progress + (leaderFrac > 0.6 ? 0.5 + Math.random() * 0.7 : 1 + Math.random() * 1.3);
      }
      active.forEach((lane) => {
        if ((slow[lane] -= move) <= 0) {
          pace[lane] = 0.75 + Math.random() * 0.5;
          slow[lane] = 0.5 + Math.random() * 0.8;
        }
        const mult = leaderFrac < 0.7 ? 1 + Math.min(0.35, (lead - pos[lane]) * 0.045) : 1;
        const goal = (hold[lane] > 0 ? 1.65 : pace[lane]) * mult;
        stamina[lane] += (goal - stamina[lane]) * Math.min(1, move * 3);
        if (hold[lane] > 0) {
          hold[lane] -= move;
        }
        pos[lane] = Math.min(finishLine, pos[lane] + move * 9.5 * speed[lane] * stamina[lane]);
        const duration =
          (Math.round((0.5 / Math.max(0.7, stamina[lane]) / (sprint ? 0.5 : 1)) * 10) / 10).toFixed(1) + "s";
        if (horseEls[lane].style.animationDuration !== duration) {
          horseEls[lane].style.animationDuration = duration;
        }
        if (pos[lane] >= finishLine) {
          finished.push(lane);
          horseEls[lane].classList.remove("run");
        }
      });
      moveAll();
      if (finished.length < horses.length) {
        return setTimeout(() => tick(performance.now()), 16);
      }
      (function () {
        finished.forEach((place, index) => {
          ev.querySelector(`.hr-place[data-p="${place}"]`).innerHTML =
            index === 0 ? '<img src="horse/trophy.png">' : ordinal(index + 1);
        });
        const winner = horses[finished[0]];
        const won = pick >= 0 && finished[0] === pick;
        const payout = Math.round(bet * 4 * (nekoLuck() ? 1.2 : 1));
        const msg = document.getElementById("hrMsg");
        msg.className = "hr-result";
        msg.innerHTML =
          pick < 0
            ? `<img src="horse/trophy.png"><span>${winner} Won!</span>`
            : won
              ? '<img src="emoji/1f911.png"><span>You Won!</span>'
              : '<img src="emoji/1f631.png"><span>You Lost!</span>';
        if (pick >= 0) {
          (won ? SND.casinoWin : SND.casinoLose).currentTime = 0;
          (won ? SND.casinoWin : SND.casinoLose).play().catch(() => {});
        }
        if (won) {
          state.money += payout;
        }
        if (pick >= 0) {
          state.stats.Happiness = clamp(state.stats.Happiness + (won ? rint(6, 12) : -rint(3, 8)));
          say(
            won
              ? `I bet ${usd(bet)} on ${horses[pick]} and won ${usd(payout)}!`
              : `I bet ${usd(bet)} on ${horses[pick]} and lost.`,
          );
        } else {
          say(`I watched ${winner} win the race.`);
        }
        renderStats();
        ev.insertAdjacentHTML(
          "beforeend",
          '<button class="jm-apply ev-btn hr-green" id="hrDone">Continue</button>',
        );
        document.getElementById("hrDone").onclick = () => {
          closeCard();
          if (!(pick < 0)) {
            if (won) {
              notice(
                "Winner winner!",
                `${winner} won the race!<br><br>You won ${usd(payout)} by betting on ${horses[pick]}.`,
              );
            } else {
              notice(
                any(["Damn horse", "Glue factory", "So close", "Should have known"]),
                `${winner} won the race!<br><br>You lost ${usd(bet)} by betting on ${horses[pick]}.`,
              );
            }
          }
        };
      })();
    };
    setTimeout(() => tick(performance.now()), 16);
  };
}
SND.thunder = new Audio("sounds/a16_sndThunder.wav");

// =================================================================================================
// 11. TIME MACHINE SNAPSHOTS
// =================================================================================================
const tmSnaps = {};
const snapLife = () => {
  if (!state.dead) {
    try {
      tmSnaps[state.age] = {
        state: structuredClone(state),
        log: log.innerHTML,
      };
      for (const index in tmSnaps) {
        if (+index < state.age - 15) {
          delete tmSnaps[index];
        }
      }
    } catch (err) {
      console.warn("time machine snapshot failed", err);
    }
    tmBtn.classList.toggle("off", !tmOptions().length);
  }
};
const tmOptions = () => [1, 3, 5].filter((age) => tmSnaps[state.age - age]);
const tmBtn = document.querySelector(".minus");
