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
    say(L("SCHOOL_AND_I_EARNED_AN_ACADEMIC_SCHOLARSHIP"));
    queuePopup(() =>
      eduCard({
        icon: "1f393",
        title: FL_I18N.L("SCHOOL_AND_SCHOLARSHIP"),
        lead: L("SCHOOL_AND_YOUR_GRADES_AND_HARD_WORK"),
        rows: [
          [L("SCHOOL_AND_FINAL_GRADES"), `${record.grades}%`],
          [L("SCHOOL_AND_EXTRACURRICULAR_YEARS"), academic.clubYears],
          [L("SCHOOL_AND_YEARS_STUDYING_HARDER"), academic.studyYears],
        ],
      }),
    );
  }
}
const UNI_WORDS = [
  L("SCHOOL_AND_STATE_UNIVERSITY"),
  FL_I18N.L("JOBS_UNIVERSITY"),
  FL_I18N.L("SPEND_EVENTS_COLLEGE"),
  L("SCHOOL_AND_INSTITUTE_OF_TECHNOLOGY"),
  L("SCHOOL_AND_POLYTECHNIC_UNIVERSITY"),
];
const MAJORS = [
  FL_I18N.L("SCHOOL_AND_BIOLOGY"),
  FL_I18N.L("KID_EVENTS_BUSINESS"),
  FL_I18N.L("AVATAR_AND_CHEMISTRY"),
  L("SCHOOL_AND_COMPUTER_SCIENCE"),
  FL_I18N.L("SCHOOL_AND_ECONOMICS"),
  FL_I18N.L("AVATAR_AND_ENGINEERING"),
  FL_I18N.L("WEB_AND_ENGLISH"),
  FL_I18N.L("AVATAR_AND_HISTORY"),
  FL_I18N.L("AVATAR_AND_MATHEMATICS"),
  FL_I18N.L("SCHOOL_AND_NURSING"),
  FL_I18N.L("AVATAR_AND_PHILOSOPHY"),
  FL_I18N.L("SCHOOL_AND_PHYSICS"),
  L("SCHOOL_AND_POLITICAL_SCIENCE"),
  FL_I18N.L("SCHOOL_AND_PSYCHOLOGY"),
  FL_I18N.L("SCHOOL_AND_SOCIOLOGY"),
  L("SCHOOL_AND_GRAPHIC_DESIGN"),
  FL_I18N.L("SCHOOL_AND_JOURNALISM"),
  FL_I18N.L("KID_EVENTS_MUSIC"),
  FL_I18N.L("KID_EVENTS_THEATER"),
  L("SCHOOL_AND_CRIMINAL_JUSTICE"),
  L("SCHOOL_AND_RELIGIOUS_STUDIES"),
  FL_I18N.L("AVATAR_AND_THEOLOGY"),
];
function graduationCard() {
  if (state.dead || state.prison || state.uni) {
    return;
  }
  const options = [];
  if (!state.goldenDiploma) {
    options.push([
      L("SCHOOL_AND_GOLDEN_DIPLOMA"),
      () => {
        state.goldenDiploma = true;
        state.stats.Smarts = 100;
        renderStats();
        play("achievement");
        say(L("SCHOOL_AND_I_RECEIVED_A_GOLDEN_DIPLOMA"));
        notice(
          L("SCHOOL_AND_GOLDEN_DIPLOMA"),
          L("SCHOOL_AND_YOU_RECEIVED_A_GOLDEN_DIPLOMA"),
          () => whenClear(graduationCard),
          true,
          '<img src="school/golden-diploma.png" alt="" style="width:64px;height:64px;margin-top:14px">',
        );
      },
      "gold",
    ]);
  }
  options.push(
    [L("SCHOOL_AND_APPLY_TO_UNIVERSITY"), applyUniversity],
    [
      L("SCHOOL_AND_LOOK_FOR_A_JOB"),
      () => {
        say(L("SCHOOL_AND_I_DECIDED_TO_LOOK_FOR"));
        screen.classList.add("open");
        openOccupation();
      },
    ],
    [
      L("SCHOOL_AND_TAKE_SOME_TIME_OFF"),
      () => {
        state.stats.Happiness = clamp(state.stats.Happiness + rint(3, 8));
        renderStats();
        say(L("SCHOOL_AND_I_DECIDED_TO_TAKE_SOME"));
        notice(L("SCHOOL_AND_TIME_OFF"), L("SCHOOL_AND_YOU_DECIDED_TO_TAKE_SOME"), null, true);
      },
    ],
  );
  jCard({
    tag: FL_I18N.L("SPEND_EVENTS_EDUCATION"),
    iconSrc: "school/grad-cap.png",
    title: FL_I18N.L("DEATH_AND_GRADUATION"),
    surprise: true,
    lead: `${FL_I18N.L("SCHOOL_AND_YOU_GRADUATED_FROM_HIGH_SCHOOL")}<br><br>${FL_I18N.L("SCHOOL_AND_WHAT_WILL_YOU_DO_NOW")}`,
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
  say(L("SCHOOL_AND_I_APPLIED_TO", { SCHOOL_NAME: schoolName }));
  if (!chance(odds)) {
    say(L("SCHOOL_AND_I_WAS_REJECTED_BY", { SCHOOL_NAME: schoolName }));
    return notice(
      FL_I18N.L("LIFE_EVENTS_REJECTED"),
      L("SCHOOL_AND_YOUR_APPLICATION_TO_WAS_REJECTED", { SCHOOL_NAME: schoolName }),
      () => whenClear(graduationCard),
      true,
    );
  }
  const cost = rint(15, 45) * 1000;
  const relatives = aliveParents().filter((parent) => parent.rel >= 40);
  jCard({
    tag: FL_I18N.L("SPEND_EVENTS_EDUCATION"),
    iconSrc: "school/grad-cap.png",
    title: FL_I18N.L("SCHOOL_AND_ACCEPTED"),
    lead: `${FL_I18N.L("SCHOOL_AND_YOU_WERE_ACCEPTED_TO", { SCHOOL_NAME: schoolName })}<br><br>${FL_I18N.L("SCHOOL_AND_HOW_WILL_YOU_PAY_FOR_2")}`,
    rows: [
      [FL_I18N.L("JOBS_UNIVERSITY"), schoolName],
      [FL_I18N.L("JOBS_MAJOR"), major],
      [FL_I18N.L("SCHOOL_AND_TUITION"), `${usd(cost)}/yr`],
    ],
    choices: [
      [
        L("SCHOOL_AND_ASK_MY_PARENTS_TO_PAY"),
        () => {
          if (relatives.length && chance(0.65)) {
            say(L("SCHOOL_AND_MY_PARENTS_AGREED_TO_PAY", { SCHOOL_NAME: schoolName }));
            return enroll(schoolName, major, L("SCHOOL_AND_YOUR_PARENTS_AGREED_TO_PAY"));
          }
          say(L("SCHOOL_AND_MY_PARENTS_REFUSED_TO_PAY"));
          notice(
            L("KID_EVENTS_NO_WAY"),
            L("SCHOOL_AND_YOUR_PARENTS_REFUSED_TO_PAY"),
            () => applyUniversity.pay(schoolName, major, cost),
            true,
          );
        },
      ],
      [
        L("SCHOOL_AND_TAKE_OUT_STUDENT_LOANS"),
        () => {
          say(L("SCHOOL_AND_I_TOOK_OUT_IN_STUDENT", { USD: usd(cost * 4) }));
          enroll(schoolName, major, L("SCHOOL_AND_YOU_TOOK_OUT_IN_STUDENT", { USD: usd(cost * 4) }));
        },
      ],
      [
        L("SCHOOL_AND_PAY_FOR_IT_MYSELF"),
        () => {
          if (state.money < cost * 4) {
            return notice(
              L("HOUSING_CARS_FLAT_BROKE"),
              L("SCHOOL_AND_YOU_DON_T_HAVE_ENOUGH"),
              () => applyUniversity.pay(schoolName, major, cost),
              true,
              brokeRows(cost * 4),
            );
          }
          state.money -= cost * 4;
          renderStats();
          chaChing();
          enroll(schoolName, major, L("SCHOOL_AND_YOU_PAID_FOR_UNIVERSITY_YOURSELF", { USD: usd(cost * 4) }));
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
  say(L("SCHOOL_AND_I_STARTED_STUDYING_AT", { MAJOR: major, SCHOOL: school }));
  renderAvatar();
  notice(FL_I18N.L("JOBS_UNIVERSITY"), `${intro}<br><br>${FL_I18N.L("SCHOOL_AND_YOU_ARE_NOW_STUDYING_AT", { MAJOR: major, SCHOOL: school })}`, null, true);
}
applyUniversity.pay = (school, major, cost) =>
  jCard({
    tag: FL_I18N.L("SPEND_EVENTS_EDUCATION"),
    iconSrc: "school/grad-cap.png",
    title: FL_I18N.L("SCHOOL_AND_TUITION"),
    lead: L("SCHOOL_AND_HOW_WILL_YOU_PAY_FOR", { SCHOOL: school }),
    rows: [[FL_I18N.L("SCHOOL_AND_TUITION"), `${usd(cost)}/yr`]],
    choices: [
      [
        L("SCHOOL_AND_TAKE_OUT_STUDENT_LOANS"),
        () => {
          say(L("SCHOOL_AND_I_TOOK_OUT_IN_STUDENT", { USD: usd(cost * 4) }));
          enroll(school, major, L("SCHOOL_AND_YOU_TOOK_OUT_IN_STUDENT", { USD: usd(cost * 4) }));
        },
      ],
      [
        L("SOCIAL_ACCOUNTS_NEVER_MIND"),
        () => {
          say(L("SCHOOL_AND_I_DECIDED_NOT_TO_GO", { SCHOOL: school }));
        },
      ],
    ],
  });

// =================================================================================================
// 2. DEGREE PROGRAMS AND MAJORS
// =================================================================================================
const EDU_PROGS = {
  cc: {
    name: L("SCHOOL_AND_COMMUNITY_COLLEGE"),
    ico: "college",
    sub: L("SCHOOL_AND_TAKE_SOME_LOCAL_CLASSES"),
    years: 2,
    cost: 0,
    verb: L("SCHOOL_AND_ENROLL_IN_COMMUNITY_COLLEGE_TODAY"),
  },
  uni: {
    name: FL_I18N.L("JOBS_UNIVERSITY"),
    ico: "university",
    sub: L("SCHOOL_AND_GET_A_COLLEGE_DEGREE"),
    years: 4,
    major: true,
    verb: L("SCHOOL_AND_APPLY_TO_UNIVERSITY_TODAY"),
    tuition: [15, 45],
  },
  grad: {
    name: L("JOBS_GRADUATE_SCHOOL"),
    ico: "grad-cap",
    sub: L("SCHOOL_AND_CONTINUE_YOUR_UNIVERSITY_FOCUS"),
    years: 2,
    needsUni: true,
    verb: L("SCHOOL_AND_APPLY_TO_GRADUATE_SCHOOL_TODAY"),
    tuition: [20, 50],
    degree: L("SCHOOL_AND_MASTER_S_DEGREE"),
  },
  business: {
    name: L("SCHOOL_AND_BUSINESS_SCHOOL"),
    ico: "business",
    sub: L("SCHOOL_AND_STUDY_TO_BE_A_BUSINESS"),
    years: 2,
    needsUni: true,
    verb: L("SCHOOL_AND_APPLY_TO_BUSINESS_SCHOOL_TODAY"),
    tuition: [40, 75],
    degree: "MBA",
  },
  dental: {
    name: L("JOBS_DENTAL_SCHOOL"),
    ico: "dental",
    sub: L("SCHOOL_AND_STUDY_TO_BE_A_DENTIST"),
    years: 4,
    needsUni: true,
    verb: L("SCHOOL_AND_APPLY_TO_DENTAL_SCHOOL_TODAY"),
    tuition: [45, 80],
    degree: L("SCHOOL_AND_DENTAL_DEGREE"),
  },
  law: {
    name: L("JOBS_LAW_SCHOOL"),
    ico: "law",
    sub: L("SCHOOL_AND_STUDY_TO_BE_A_LAWYER"),
    years: 3,
    needsUni: true,
    verb: L("SCHOOL_AND_APPLY_TO_LAW_SCHOOL_TODAY"),
    tuition: [40, 70],
    degree: L("SCHOOL_AND_LAW_DEGREE"),
  },
  medical: {
    name: L("JOBS_MEDICAL_SCHOOL"),
    ico: "medical",
    sub: L("SCHOOL_AND_STUDY_TO_BE_A_DOCTOR"),
    years: 4,
    needsUni: true,
    verb: L("SCHOOL_AND_APPLY_TO_MEDICAL_SCHOOL_TODAY"),
    tuition: [50, 90],
    degree: L("SCHOOL_AND_MEDICAL_DEGREE"),
  },
  nursing: {
    name: L("JOBS_NURSING_SCHOOL"),
    ico: "nursing",
    sub: L("SCHOOL_AND_STUDY_TO_BE_A_NURSE"),
    years: 2,
    needsUni: true,
    verb: L("SCHOOL_AND_APPLY_TO_NURSING_SCHOOL_TODAY"),
    tuition: [20, 40],
    degree: L("SCHOOL_AND_NURSING_DEGREE"),
  },
  pharmacy: {
    name: L("JOBS_PHARMACY_SCHOOL"),
    ico: "pharmacy",
    sub: L("SCHOOL_AND_STUDY_TO_BE_A_PHARMACIST"),
    years: 4,
    needsUni: true,
    verb: L("SCHOOL_AND_APPLY_TO_PHARMACY_SCHOOL_TODAY"),
    tuition: [35, 60],
    degree: L("SCHOOL_AND_PHARMACY_DEGREE"),
  },
  vet: {
    name: L("JOBS_VETERINARY_SCHOOL"),
    ico: "vet",
    sub: L("SCHOOL_AND_STUDY_TO_BE_A_VETERINARIAN"),
    years: 4,
    needsUni: true,
    verb: L("SCHOOL_AND_APPLY_TO_VETERINARY_SCHOOL_TODAY"),
    tuition: [35, 65],
    degree: L("SCHOOL_AND_VETERINARY_DEGREE"),
  },
  normal: {
    name: L("SCHOOL_AND_TEACHER_TRAINING"),
    ico: "college",
    sub: L("SCHOOL_AND_TRAIN_TO_BE_A_SCHOOLTEACHER"),
    years: 2,
    era: true,
    verb: L("SCHOOL_AND_TRAIN_TO_BE_A_TEACHER"),
    degree: L("SCHOOL_AND_TEACHING_CERTIFICATE"),
  },
};
const UNI_MAJORS = [
  FL_I18N.L("RELATIONSHIPS_AND_FINANCE"),
  FL_I18N.L("HOUSING_CARS_ACCOUNTING"),
  FL_I18N.L("SCHOOL_AND_MARKETING"),
  FL_I18N.L("AVATAR_AND_MATHEMATICS"),
  FL_I18N.L("SCHOOL_AND_COMMUNICATIONS"),
  L("SCHOOL_AND_INFORMATION_SYSTEMS"),
  FL_I18N.L("SCHOOL_AND_NURSING"),
  L("SCHOOL_AND_GRAPHIC_DESIGN"),
  FL_I18N.L("SCHOOL_AND_PSYCHOLOGY"),
  FL_I18N.L("SCHOOL_AND_BIOLOGY"),
  FL_I18N.L("AVATAR_AND_CHEMISTRY"),
  L("SCHOOL_AND_COMPUTER_SCIENCE"),
  L("SCHOOL_AND_CRIMINAL_JUSTICE"),
  FL_I18N.L("SCHOOL_AND_ECONOMICS"),
  FL_I18N.L("SPEND_EVENTS_EDUCATION"),
  FL_I18N.L("AVATAR_AND_ENGINEERING"),
  FL_I18N.L("WEB_AND_ENGLISH"),
  FL_I18N.L("SCHOOL_AND_FILM"),
  FL_I18N.L("AVATAR_AND_HISTORY"),
  FL_I18N.L("SCHOOL_AND_JOURNALISM"),
  FL_I18N.L("KID_EVENTS_MUSIC"),
  FL_I18N.L("AVATAR_AND_PHILOSOPHY"),
  FL_I18N.L("SCHOOL_AND_PHYSICS"),
  L("SCHOOL_AND_POLITICAL_SCIENCE"),
  FL_I18N.L("SCHOOL_AND_SOCIOLOGY"),
  FL_I18N.L("KID_EVENTS_THEATER"),
  FL_I18N.L("KID_EVENTS_DANCE"),
  FL_I18N.L("KID_EVENTS_ART"),
  FL_I18N.L("AVATAR_AND_ARCHITECTURE"),
  FL_I18N.L("KID_EVENTS_BUSINESS"),
  L("SCHOOL_AND_RELIGIOUS_STUDIES"),
  FL_I18N.L("AVATAR_AND_THEOLOGY"),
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
  L("SCHOOL_AND_COMMUNITY_COLLEGE"),
  L("SCHOOL_AND_STATE_UNIVERSITY"),
  FL_I18N.L("JOBS_UNIVERSITY"),
  FL_I18N.L("SPEND_EVENTS_COLLEGE"),
  L("SCHOOL_AND_INSTITUTE_OF_TECHNOLOGY"),
  L("SCHOOL_AND_POLYTECHNIC_UNIVERSITY"),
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
      title: `${role === "Dean" || chance(0.5) ? "Dr." : FL_I18N.L("JOBS_PROFESSOR")} ${person.last}`,
    };
  };
  const record = {
    college: true,
    prog: prog,
    major: major || null,
    name:
      name ||
      (prog === "cc"
        ? L("SCHOOL_AND_COMMUNITY_COLLEGE_2", { PLACE: place })
        : prog === "uni"
          ? `${place} ${any(COLLEGE_WORDS.slice(1))}`
          : `${place} ${program.name}`),
    type: FL_I18N.L("DEATH_AND_PUBLIC"),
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
      makeStaff(FL_I18N.L("JOBS_PROFESSOR")),
      makeStaff(FL_I18N.L("JOBS_PROFESSOR")),
      makeStaff(L("SCHOOL_AND_TEACHING_ASSISTANT")),
      makeStaff(FL_I18N.L("SCHOOL_AND_DEAN")),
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
    ? L("SCHOOL_AND_YOU_RE_ALREADY_ENROLLED_IN", { TO_LOWER_CASE: state.school.level.toLowerCase() })
    : state.school || state.age < 17
      ? L("SCHOOL_AND_YOU_NEED_TO_FINISH_HIGH")
      : state.graduated || state.goldenDiploma
        ? prog.needsUni && !hasUni()
          ? L("SCHOOL_AND_YOU_NEED_A_UNIVERSITY_DEGREE")
          : ""
        : L("SCHOOL_AND_YOU_NEED_A_HIGH_SCHOOL");

// =================================================================================================
// 3. EDUCATION IN THE 1800s
// =================================================================================================
const UNIS_1800 = {
  us: [
    [L("SCHOOL_AND_HARVARD_UNIVERSITY"), 1800, 90, 200, null, 72],
    [L("SCHOOL_AND_YALE_COLLEGE"), 1800, 45, 150, null, 70],
    [L("SCHOOL_AND_PRINCETON_COLLEGE_OF_NEW_JERSEY"), 1800, 40, 120, null, 66],
    [L("SCHOOL_AND_UNIVERSITY_OF_PENNSYLVANIA"), 1800, 50, 150, null, 62],
    [L("SCHOOL_AND_UNIVERSITY_OF_VIRGINIA"), 1825, 75, 140, null, 58],
    [L("SCHOOL_AND_NEW_YORK_UNIVERSITY"), 1832, 50, 130, null, 52],
    [L("SCHOOL_AND_OBERLIN_COLLEGE"), 1833, 20, 90, 1837, 42],
    [L("SCHOOL_AND_UNIVERSITY_OF_MICHIGAN"), 1837, 10, 75, 1870, 48],
    [L("SCHOOL_AND_MASSACHUSETTS_INSTITUTE_OF_TECHNOLOGY"), 1865, 100, 200, 1870, 68],
    [L("SCHOOL_AND_CORNELL_UNIVERSITY"), 1868, 30, 150, 1872, 56],
    [L("SCHOOL_AND_JOHNS_HOPKINS_UNIVERSITY"), 1876, 75, 200, null, 72],
    [L("SCHOOL_AND_STANFORD_UNIVERSITY"), 1891, 0, 0, 1891, 58],
  ],
  gb: [
    [L("SCHOOL_AND_UNIVERSITY_OF_OXFORD"), 1800, 80, 250, 1920, 74],
    [L("SCHOOL_AND_UNIVERSITY_OF_CAMBRIDGE"), 1800, 80, 250, 1948, 74],
    [L("SCHOOL_AND_UNIVERSITY_OF_EDINBURGH"), 1800, 10, 40, 1892, 58],
    [L("SCHOOL_AND_UNIVERSITY_OF_GLASGOW"), 1800, 4, 20, 1892, 48],
    [L("SCHOOL_AND_UNIVERSITY_OF_ST_ANDREWS"), 1800, 5, 30, 1892, 50],
    [L("SCHOOL_AND_UNIVERSITY_COLLEGE_LONDON"), 1828, 15, 50, 1878, 54],
    [L("SCHOOL_AND_KING_S_COLLEGE_LONDON"), 1831, 20, 60, 1878, 54],
    [L("SCHOOL_AND_DURHAM_UNIVERSITY"), 1832, 30, 90, 1895, 52],
  ],
  ie: [[L("SCHOOL_AND_TRINITY_COLLEGE_DUBLIN"), 1800, 20, 80, 1904, 62]],
};
const UNI_NO_DEGREE = {
  "University of Oxford": 1920,
  "University of Cambridge": 1948,
};
const SUBJECTS_1800 = [
  [FL_I18N.L("AVATAR_AND_MEDICINE"), 4, 1.3, 1800, L("SCHOOL_AND_PHYSICIAN_SURGEON")],
  [FL_I18N.L("AVATAR_AND_LAW"), 3, 1.1, 1800, FL_I18N.L("JOBS_LAWYER")],
  [FL_I18N.L("AVATAR_AND_THEOLOGY"), 4, 0.7, 1800, L("SCHOOL_AND_CLERGYMAN_PRIEST")],
  [FL_I18N.L("AVATAR_AND_ENGINEERING"), 4, 1.15, 1824, L("SCHOOL_AND_CIVIL_ENGINEER_SURVEYOR")],
  [L("AVATAR_AND_NATURAL_PHILOSOPHY"), 4, 1, 1800, L("SCHOOL_AND_SCIENTIST_LECTURER")],
  [FL_I18N.L("AVATAR_AND_MATHEMATICS"), 4, 0.9, 1800, L("SCHOOL_AND_SURVEYOR_LECTURER")],
  [FL_I18N.L("AVATAR_AND_LITERATURE"), 4, 0.8, 1800, L("SCHOOL_AND_TUTOR_LECTURER_SCHOOLTEACHER")],
  [FL_I18N.L("AVATAR_AND_PHILOSOPHY"), 4, 0.9, 1800, L("SCHOOL_AND_PROFESSOR_LECTURER")],
  [FL_I18N.L("AVATAR_AND_HISTORY"), 4, 0.85, 1800, L("SCHOOL_AND_HISTORIAN_SCHOOLTEACHER")],
  [FL_I18N.L("AVATAR_AND_AGRICULTURE"), 3, 0.65, 1855, L("AVATAR_AND_AGRICULTURAL_SPECIALIST")],
  [FL_I18N.L("AVATAR_AND_CHEMISTRY"), 4, 1.1, 1800, L("SCHOOL_AND_CHEMIST_PHARMACIST_SCIENTIST")],
  [FL_I18N.L("AVATAR_AND_ARCHITECTURE"), 4, 1, 1865, FL_I18N.L("JOBS_ARCHITECT")],
  [FL_I18N.L("AVATAR_AND_DENTISTRY"), 3, 1, 1840, FL_I18N.L("JOBS_DENTIST")],
  [FL_I18N.L("JOBS_PHARMACY"), 3, 0.75, 1821, FL_I18N.L("JOBS_PHARMACIST")],
  [L("AVATAR_AND_CLASSICAL_STUDIES"), 4, 0.8, 1800, L("SCHOOL_AND_TUTOR_PROFESSOR")],
  [L("AVATAR_AND_VETERINARY_MEDICINE"), 4, 0.9, 1800, L("AVATAR_AND_VETERINARY_SURGEON")],
].map(([name, years, key, from, jobs]) => ({
  name: name,
  years: years,
  k: key,
  from: from,
  jobs: jobs,
}));
const APPRENTICESHIPS = [
  [FL_I18N.L("JOBS_BLACKSMITH"), "emoji/1f528.png", 12, 16, 4, FL_I18N.L("SCHOOL_AND_FORGE")],
  [FL_I18N.L("JOBS_CARPENTER"), "job-emoji/hammer.png", 12, 16, 4, FL_I18N.L("BUSINESSES_AND_WORKSHOP")],
  [FL_I18N.L("JOBS_TAILOR"), "emoji/2702-fe0f.png", 12, 16, 4, L("SCHOOL_AND_TAILORING_SHOP")],
  [FL_I18N.L("AVATAR_AND_COBBLER"), "emoji/1f9f5.png", 12, 16, 3, L("SCHOOL_AND_BOOT_SHOP")],
  [FL_I18N.L("AVATAR_AND_PRINTER"), "emoji/1f4f0.png", 13, 17, 5, L("AVATAR_AND_PRINT_WORKS")],
  [FL_I18N.L("JOBS_BAKER"), "job-emoji/croissant.png", 12, 16, 3, FL_I18N.L("HOUSING_CARS_BAKERY")],
  [FL_I18N.L("JOBS_MIDWIFE"), "freelife/apple/1f469-200d-2695-fe0f.png", 16, 30, 2, FL_I18N.L("AVATAR_AND_PARISH"), "f"],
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
      [L("SCHOOL_AND_UNIVERSITY_OF", { COUNTRIES: (COUNTRIES[state.country] || [, L("SCHOOL_AND_THE_CAPITAL")])[1] }), 1800, 10, 40, 1880, 52],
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
      ? L("SCHOOL_AND_WON_T_AWARD_DEGREES_TO", { REPLACE: uni.name.replace(/^University of /, ""), UNI_NO_DEGREE: UNI_NO_DEGREE[uni.name] })
      : !uni.women || yearNow() < uni.women
        ? uni.women
          ? L("SCHOOL_AND_DOESN_T_ADMIT_WOMEN_UNTIL", { NAME: uni.name, WOMEN: uni.women })
          : L("SCHOOL_AND_DOESN_T_ADMIT_WOMEN", { NAME: uni.name })
        : "";
function oldReqWhy(job) {
  const req = job.req;
  if (req) {
    if (req.deg && !hasSubject(req.deg)) {
      return L("SCHOOL_AND_TO_WORK_AS_YOU_NEED", { VALUE: /^[AEIOU]/.test(job.t) ? "an" : "a", TO_LOWER_CASE: job.t.toLowerCase(), VALUE_2: req.deg.length > 2 ? L("SCHOOL_AND_AN_ACADEMIC_SUBJECT") : req.deg.join(" or ") });
    } else if (!req.teach || degrees().some((deg) => deg.prog === "normal") || hasUni()) {
      if (req.horse && !hasHorse(req.horse)) {
        if (req.horse === "ride") {
          return L("SCHOOL_AND_YOU_CAN_T_WORK_AS", { VALUE: /^[AEIOU]/.test(job.t) ? "an" : "a", TO_LOWER_CASE: job.t.toLowerCase() });
        } else {
          return L("SCHOOL_AND_YOU_CAN_T_FARM_WITHOUT");
        }
      } else if (req.pick && !hasPick()) {
        return L("SCHOOL_AND_NO_MINING_COMPANY_HIRES_A");
      } else if (req.appr && !trained(req.appr)) {
        return L("SCHOOL_AND_NOBODY_HIRES_WHO_HASN_T", { VALUE: /^[AEIOU]/.test(req.appr) ? "an" : "a", TO_LOWER_CASE: req.appr.toLowerCase() });
      } else {
        return "";
      }
    } else {
      return L("SCHOOL_AND_SCHOOLS_ONLY_HIRE_TEACHERS_WHO");
    }
  } else {
    return "";
  }
}
function openEducation1800() {
  sTitle.textContent = FL_I18N.L("SCHOOL_AND_EDUCATION");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openOccupation;
  const unis = unisHere();
  const country = (COUNTRIES[state.country] || [L("WAR_AND_YOUR_COUNTRY")])[0];
  const appr = state.appr;
  const degreesHeld = [
    ...degrees()
      .filter((deg) => deg.prog === "uni")
      .map((deg) => FL_I18N.L("SCHOOL_AND_DEGREE", { MAJOR: deg.major })),
    ...(degrees().some((deg) => deg.prog === "normal") ? [L("SCHOOL_AND_TEACHING_CERTIFICATE_2")] : []),
    ...(state.trained || []).map((trade) => FL_I18N.L("SCHOOL_AND_APPRENTICESHIP", { TRADE: trade })),
  ];
  sList.innerHTML = `${degreesHeld.length ? `<div class="sec">${FL_I18N.L("SCHOOL_AND_YOUR_QUALIFICATIONS")}</div><div class="row"><img src="emoji/1f393.png" alt=""><div class="t"><b>${degreesHeld.join(", ")}</b><span>${FL_I18N.L("SCHOOL_AND_COMPLETED")}</span></div></div>` : ""}<div class="sec">${FL_I18N.L("SCHOOL_AND_UNIVERSITIES_IN", { COUNTRY: country, YEAR_NOW: yearNow() })}</div>${unis
    .map((uni, index) => {
      const block = uniBlock(uni);
      return `<div class="row${block ? " dis" : ""}" data-uni="${index}"><img src="edu/university.png" alt=""><div class="t"><b>${uni.name}</b><span>${block || FL_I18N.L("SCHOOL_AND_SINCE", { L: uni.cost ? L("SCHOOL_AND_FROM_A_YEAR", { USD: usd(uni.cost) }) : L("SCHOOL_AND_NO_TUITION"), VALUE: Math.max(uni.from, 1800) === 1800 ? "before 1800" : uni.from })}</span></div>${block ? "" : DOTS}</div>`;
    })
    .join(
      "",
    )}<div class="sec">${FL_I18N.L("SCHOOL_AND_TEACHER_TRAINING")}</div><div class="row" data-normal="1"><img src="edu/college.png" alt=""><div class="t"><b>${state.country === "us" ? L("LIFE_AND_NORMAL_SCHOOL") : L("SCHOOL_AND_TEACHER_TRAINING_COLLEGE")}</b><span>${yearNow() < 1839 ? L("SCHOOL_AND_OPENS_IN_1839") : L("SCHOOL_AND_2_YEARS_A_YEAR_QUALIFIES", { USD: usd(teachCost()) })}</span></div>${yearNow() < 1839 ? "" : DOTS}</div><div class="sec">${FL_I18N.L("SCHOOL_AND_APPRENTICESHIPS")}</div>${APPRENTICESHIPS.map(
    (trade, index) => {
      const done = trained(trade.t);
      const busy = appr && appr.trade === trade.t;
      return `<div class="row${done ? " dis" : ""}" data-appr="${index}"><img src="${trade.ico}" alt=""><div class="t"><b>${trade.t}</b><span>${done ? FL_I18N.L("SCHOOL_AND_COMPLETED") : busy ? L("SCHOOL_AND_IN_PROGRESS_YEAR_LEFT", { VALUE: trade.years - (state.age - appr.start), VALUE_2: trade.years - (state.age - appr.start) == 1 ? "" : "s" }) : L("SCHOOL_AND_AGES_YEARS", { LO: trade.lo, HI: trade.hi, VALUE: trade.g === "f" ? L("SCHOOL_AND_WOMEN_ONLY") : "", YEARS: trade.years })}</span></div>${done || busy ? "" : DOTS}</div>`;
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
    ? L("SCHOOL_AND_YOU_RE_ALREADY_STUDYING_AT", { NAME: state.school.name })
    : state.appr
      ? L("SCHOOL_AND_YOU_RE_IN_THE_MIDDLE", { TO_LOWER_CASE: state.appr.trade.toLowerCase() })
      : "";
function uniApply1800(uni) {
  const busy = eduBusy();
  if (busy) {
    return notice(uni.name, busy, null, true);
  }
  if (state.age < 15) {
    return notice(uni.name, L("SCHOOL_AND_YOU_MUST_BE_AT_LEAST"), null, true);
  }
  const subjects = subjectsNow();
  eduSelectCard({
    ico: "edu/university.png",
    title: uni.name,
    lead: L("SCHOOL_AND_APPLY_TO_FEES_DEPEND_ON", { NAME: uni.name }),
    selects: [
      [
        L("SCHOOL_AND_PICK_YOUR_SUBJECT"),
        subjects.map(
          (subjectItem) =>
            FL_I18N.L("SCHOOL_AND_YRS", { NAME: subjectItem.name, YEARS: subjectItem.years, VALUE: uni.cost ? `${usd(subjectCost(uni, subjectItem))}/yr` : "free", JOBS: subjectItem.jobs }),
        ),
      ],
    ],
    btn: FL_I18N.L("CRIME_AND_APPLY"),
    go: (index) => {
      const subject = subjects[index];
      const cost = subjectCost(uni, subject);
      const famClass = state.famClass || "poor";
      say(L("SCHOOL_AND_I_APPLIED_TO_TO_STUDY", { NAME: uni.name, NAME_2: subject.name }));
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
        say(L("SCHOOL_AND_I_WAS_REJECTED_BY_2", { NAME: uni.name }));
        return notice(
          FL_I18N.L("LIFE_EVENTS_REJECTED"),
          L("SCHOOL_AND_REJECTED_YOUR_APPLICATION_TO_STUDY", { NAME: uni.name, NAME_2: subject.name, VALUE: state.stats.Smarts < uni.prestige ? `<br><br>${FL_I18N.L("SCHOOL_AND_THE_EXAMINERS_THOUGHT_YOU_WEREN")}` : "" }),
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
        title: FL_I18N.L("SCHOOL_AND_ACCEPTED"),
        lead: L("SCHOOL_AND_ACCEPTED_YOU_TO_STUDY", { NAME: uni.name, NAME_2: subject.name }),
      });
    },
  });
}
function teacherTraining() {
  const busy = eduBusy();
  if (busy) {
    return notice(L("SCHOOL_AND_TEACHER_TRAINING"), busy, null, true);
  }
  if (yearNow() < 1839) {
    return notice(
      L("SCHOOL_AND_TEACHER_TRAINING"),
      L("SCHOOL_AND_THERE_ARE_NO_TEACHER_TRAINING"),
      null,
      true,
    );
  }
  if (state.age < 15) {
    return notice(L("SCHOOL_AND_TEACHER_TRAINING"), L("SCHOOL_AND_YOU_MUST_BE_AT_LEAST_2"), null, true);
  }
  const label =
    state.country === "us" ? L("SCHOOL_AND_STATE_NORMAL_SCHOOL", { ANY: any(LAST) }) : L("SCHOOL_AND_TEACHER_TRAINING_COLLEGE_2", { ANY: any(LAST) });
  payFor1800({
    name: label,
    prog: "normal",
    major: null,
    years: 2,
    cost: teachCost(),
    title: L("SCHOOL_AND_TEACHER_TRAINING"),
    lead: L("SCHOOL_AND_HAS_A_PLACE_FOR_YOU", { LABEL: label }),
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
      say(L("SCHOOL_AND_I_LEFT_EARLY_TO_GO", { NAME: state.school.name, NAME_2: name }));
    }
    enrollCollege(kind, major, message, name);
    const school = state.school;
    if (school) {
      school.years = years;
      school.fee = fee;
      school.payer = payer;
      school.era1800 = true;
      if (kind === "normal") {
        school.level = L("SCHOOL_AND_TEACHER_TRAINING");
      }
    }
  };
  const choices = [];
  if (!fee) {
    choices.push([L("SCHOOL_AND_ENROLL_NO_TUITION"), () => payWith("free", L("SCHOOL_AND_CHARGES_NO_TUITION", { NAME: name }))]);
  }
  if (fee && state.stats.Smarts >= 85) {
    choices.push([
      L("SCHOOL_AND_APPLY_FOR_A_SCHOLARSHIP"),
      () => {
        if (chance(0.45)) {
          say(L("SCHOOL_AND_I_WON_A_SCHOLARSHIP_TO", { NAME: name }));
          return payWith("free", L("SCHOOL_AND_YOU_WON_A_SCHOLARSHIP_YOUR"));
        }
        return notice(
          L("SCHOOL_AND_NO_SCHOLARSHIP"),
          L("SCHOOL_AND_THE_SCHOLARSHIP_WENT_TO_SOMEONE"),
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
      L("SCHOOL_AND_ASK_THE_CHURCH_TO_SPONSOR"),
      () => {
        say(L("SCHOOL_AND_THE_CHURCH_AGREED_TO_SPONSOR", { NAME: name }));
        payWith("free", L("SCHOOL_AND_THE_CHURCH_WILL_PAY_YOUR"));
      },
    ]);
  }
  if (fee && payers.length) {
    choices.push([
      L("SCHOOL_AND_ASK_MY_FAMILY_TO_PAY"),
      () => {
        const richest = payers.sort((rel, other) => other.prof.money - rel.prof.money)[0];
        if (chance(state.famClass === "rich" ? 0.9 : 0.55)) {
          richest.prof.money -= fee;
          say(L("SCHOOL_AND_MY_FAMILY_AGREED_TO_PAY", { NAME: name }));
          payWith("family", L("SCHOOL_AND_YOUR_FAMILY_AGREED_TO_PAY"));
        } else {
          notice(
            L("WAR_AND_NO"),
            L("SCHOOL_AND_YOUR_FAMILY_REFUSED_TO_PAY"),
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
      L("SCHOOL_AND_PAY_IT_MYSELF_A_YEAR", { USD: usd(fee) }),
      () => {
        if (state.money < fee) {
          return notice(
            L("MY_JOB_NOT_ENOUGH_MONEY"),
            L("SCHOOL_AND_THE_FIRST_YEAR_COSTS_YOU", { USD: usd(fee), USD_2: usd(state.money) }),
            null,
            true,
          );
        }
        state.money -= fee;
        renderStats();
        payWith("self", L("SCHOOL_AND_YOU_PAID_THE_FIRST_YEAR", { USD: usd(fee) }));
      },
    ]);
  }
  choices.push([L("SOCIAL_ACCOUNTS_NEVER_MIND"), () => say(L("SCHOOL_AND_I_DECIDED_NOT_TO_GO_2", { NAME: name })), "gray"]);
  jCard({
    tag: FL_I18N.L("SPEND_EVENTS_EDUCATION"),
    iconSrc: kind === "normal" ? "edu/college.png" : "edu/university.png",
    title: title,
    lead: lead,
    rows: [
      [FL_I18N.L("JOBS_SCHOOL"), name],
      ...(major ? [[FL_I18N.L("SCHOOL_AND_SUBJECT"), major]] : []),
      [FL_I18N.L("DEATH_AND_LENGTH"), FL_I18N.L("SCHOOL_AND_YEARS", { YEARS: years })],
      [FL_I18N.L("SCHOOL_AND_FEES"), fee ? FL_I18N.L("AVATAR_AND_A_YEAR", { USD: usd(fee) }) : FL_I18N.L("JOBS_NONE")],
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
      L("SCHOOL_AND_YOU_VE_ALREADY_FINISHED_YOUR", { TO_LOWER_CASE: trade.t.toLowerCase() }),
      null,
      true,
    );
  }
  if (state.appr) {
    return notice(
      trade.t,
      L("SCHOOL_AND_YOU_RE_ALREADY_APPRENTICED_AS", { VALUE: /^[AEIOU]/.test(state.appr.trade) ? "an" : "a", TO_LOWER_CASE: state.appr.trade.toLowerCase() }),
      null,
      true,
    );
  }
  if (state.school && state.school.college) {
    return notice(trade.t, L("SCHOOL_AND_YOU_RE_STUDYING_AT", { NAME: state.school.name }), null, true);
  }
  if (trade.g && PG() !== trade.g) {
    return notice(trade.t, L("SCHOOL_AND_ONLY_WOMEN_ARE_TAKEN_ON"), null, true);
  }
  if (state.age < trade.lo || state.age > trade.hi) {
    return notice(
      trade.t,
      L("SCHOOL_AND_MASTERS_ONLY_TAKE_ON_APPRENTICES", { TO_LOWER_CASE: trade.t.toLowerCase(), LO: trade.lo, HI: trade.hi }),
      null,
      true,
    );
  }
  const master = `${uname(trade.g || "m")} ${ulast(state.country)}`;
  const cost = eraCash(state.famClass === "rich" ? 30 : state.famClass === "middle" ? 15 : 5);
  const desc = trade.t === "Midwife" ? `under ${master}` : `at ${master.split(" ").pop()}'s ${trade.shop}`;
  const enrollNow = () => {
    if (state.school && !state.school.college) {
      say(L("SCHOOL_AND_I_LEFT_SCHOOL_TO_BECOME"));
      state.school = null;
      renderJobLine();
      updateDockTab();
    }
    hireJob(
      {
        t: FL_I18N.L("SCHOOL_AND_APPRENTICE", { T: trade.t }),
        c: FL_I18N.L("KID_EVENTS_TRADE"),
        pay: 20,
        old: true,
        img: trade.ico,
      },
      "apprentice",
      trade.t === "Midwife" ? FL_I18N.L("SCHOOL_AND_MIDWIFE", { MASTER: master }) : `${master.split(" ").pop()}'s ${trade.shop}`,
    );
    if (state.job && state.job.t === `Apprentice ${trade.t}`) {
      state.appr = {
        trade: trade.t,
        start: state.age,
        years: trade.years,
        master: master,
      };
      say(L("SCHOOL_AND_I_BECAME_AN_APPRENTICE", { TO_LOWER_CASE: trade.t.toLowerCase(), DESC: desc }));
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
      say(L("SCHOOL_AND_MY_PAID_THE_PREMIUM_FOR", { TO_LOWER_CASE: payer.role.toLowerCase() }));
      return enrollNow();
    } else if (chance(0.5)) {
      say(L("SCHOOL_AND_WAIVED_THE_PREMIUM_FOR_MY", { MASTER: master }));
      return enrollNow();
    } else {
      notice(L("JOBS_AND_TURNED_AWAY"), L("SCHOOL_AND_WON_T_TAKE_YOU_ON", { MASTER: master, USD: usd(cost) }), null, true);
      return;
    }
  };
  jCard({
    tag: FL_I18N.L("SCHOOL_AND_APPRENTICESHIP_2"),
    iconSrc: trade.ico,
    title: FL_I18N.L("SCHOOL_AND_APPRENTICE", { T: trade.t }),
    close: true,
    lead: L("SCHOOL_AND_WILL_TAKE_YOU_ON_AS", { MASTER: master, TO_LOWER_CASE: trade.t.toLowerCase(), YEARS: trade.years }),
    rows: [
      [FL_I18N.L("SCHOOL_AND_MASTER"), master],
      [FL_I18N.L("DEATH_AND_LENGTH"), FL_I18N.L("SCHOOL_AND_YEARS", { YEARS: trade.years })],
      [FL_I18N.L("ACCOUNT_MARKET_PREMIUM"), usd(cost)],
      [FL_I18N.L("SCHOOL_AND_WAGE"), FL_I18N.L("AVATAR_AND_A_YEAR", { USD: usd(eraCash(20)) })],
    ],
    choices: [
      [
        L("SCHOOL_AND_BECOME_AN_APPRENTICE"),
        () =>
          state.job && !state.job.appr
            ? iosConfirm(
                FL_I18N.L("JOBS_AND_CONFIRM"),
                L("SCHOOL_AND_BECOMING_AN_APPRENTICE_MEANS_LEAVING", { T: state.job.t }),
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
  sTitle.textContent = FL_I18N.L("SCHOOL_AND_EDUCATION");
  sSub.style.display = "none";
  sBack.innerHTML = BACK_ICON;
  sBack.onclick = openOccupation;
  const hasDegree = degrees().some((deg) => deg.prog === "cc" || deg.prog === "uni") || hasUni();
  const visible = (kind) =>
    kind === "cc" || kind === "uni" ? hasDegree : degrees().some((deg) => deg.prog === kind);
  const card = (key, icon, title, text) =>
    visible(key)
      ? `<div class="row dis" data-ed="${key}"><img src="${icon}"><div class="t"><b>${title}</b><span>${FL_I18N.L("SCHOOL_AND_ALREADY_GRADUATED")}</span></div></div>`
      : `<div class="row" data-ed="${key}"><img src="${icon}"><div class="t"><b>${title}</b><span>${text}</span></div>${DOTS}</div>`;
  const programs = Object.keys(EDU_PROGS);
  sList.innerHTML =
    (window.POOR ? POOR.gedRow() : "") +
    card("cc", "edu/college.png", L("SCHOOL_AND_COMMUNITY_COLLEGE"), EDU_PROGS.cc.sub) +
    card("uni", "edu/university.png", FL_I18N.L("JOBS_UNIVERSITY"), EDU_PROGS.uni.sub) +
    card(
      "golden",
      "school/golden-diploma.png",
      L("PERK_DIPLOMA"),
      L("SCHOOL_AND_BECOME_AN_OVERNIGHT_EXPERT_IN"),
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
              ? L("SCHOOL_AND_YOU_VE_ALREADY_BEEN_TO")
              : L("SCHOOL_AND_YOU_ALREADY_GRADUATED_FROM", { TO_LOWER_CASE: EDU_PROGS[kind].name.toLowerCase() }),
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
  ev.innerHTML = `<div class="jcw"><div class="jm-x" id="edX" style="left:-14px;top:-14px"><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8" stroke="#e2401f" stroke-width="2.6" stroke-linecap="round"/></svg></div><div class="jm-tag" style="margin-top:12px">${FL_I18N.L("SPEND_EVENTS_EDUCATION")}</div>
      <h4><img src="${heading}" alt=""><span>${sub}</span></h4><div class="lead">${id}</div>
      ${rows.map(([label, opts], selectId) => `<label class="hr-lab">${label}</label><div class="hr-sel"><select data-sel="${selectId}">${opts.map((optLabel, optValue) => `<option value="${optValue}">${optLabel}</option>`).join("")}</select></div>`).join("")}
      <button class="jm-apply ev-btn" id="edGo">${note}</button></div>`;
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
  say(L("SCHOOL_AND_I_ENROLLED_AT", { NAME: school.name, VALUE: major ? FL_I18N.L("SCHOOL_AND_TO_STUDY", { MAJOR: major }) : "" }));
  renderJobLine();
  updateDockTab();
  renderAvatar();
  screen.classList.remove("open");
  notice(
    FL_I18N.L("SCHOOL_AND_SCHOLAR"),
    L("SCHOOL_AND_YOU_ARE_NOW_ENROLLED_IN", { VALUE: note ? note + "<br><br>" : "", VALUE_2: prog === "uni" ? L("SCHOOL_AND_UNIVERSITY_STUDYING", { MAJOR: major }) : school.level.toLowerCase() }),
    null,
    true,
  );
}
function ccCard() {
  jCard({
    tag: FL_I18N.L("SPEND_EVENTS_EDUCATION"),
    iconSrc: "edu/college.png",
    title: L("SCHOOL_AND_COMMUNITY_COLLEGE"),
    lead: L("SCHOOL_AND_ENROLL_IN_COMMUNITY_COLLEGE_TODAY"),
    close: true,
    rows: [[FL_I18N.L("JOBS_AND_COST"), usd(0)]],
    choices: [[L("KID_EVENTS_SIGN_ME_UP"), () => enrollCollege("cc")]],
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
        say(L("SCHOOL_AND_MY_FAMILY_COULD_NO_LONGER"));
      }
      state.money -= school.fee;
    } else {
      say(L("SCHOOL_AND_I_COULDN_T_PAY_MY", { NAME: school.name }));
      state.school = null;
      renderJobLine();
      updateDockTab();
      queuePopup(() =>
        notice(
          L("SCHOOL_AND_LEFT_SCHOOL"),
          L("SCHOOL_AND_YOU_COULDN_T_AFFORD_THE", { USD: usd(school.fee), NAME: school.name }),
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
        say(L("SCHOOL_AND_I_FINISHED_MY_APPRENTICESHIP_AND", { TO_LOWER_CASE: appr.trade.toLowerCase() }));
        state.respect = clamp((state.respect ?? 40) + 4);
        queuePopup(() =>
          notice(
            L("SCHOOL_AND_APPRENTICESHIP_COMPLETE"),
            L("SCHOOL_AND_YOU_SERVED_YOUR_TIME_UNDER", { MASTER: appr.master, TO_LOWER_CASE: appr.trade.toLowerCase(), VALUE: oldJob ? FL_I18N.L("SCHOOL_AND_YOUR_WAGE_IS_NOW_A", { USD: usd(eraCash(oldJob.pay)) }) : "" }),
            null,
            true,
          ),
        );
      }
    } else {
      say(L("SCHOOL_AND_I_GAVE_UP_MY_APPRENTICESHIP", { TO_LOWER_CASE: appr.trade.toLowerCase() }));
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
      L("SCHOOL_AND_USE_MY_SCHOLARSHIP"),
      () => {
        state.scholarship = false;
        say(L("SCHOOL_AND_MY_SCHOLARSHIP_PAID_FOR_MY", { NOTE: note }));
        enrollCollege(prog, major, L("SCHOOL_AND_YOUR_SCHOLARSHIP_COVERS_YOUR_TUITION"), note);
      },
    ]);
  }
  if (payers.length && state.age < 26 && !paid.gone.includes("parents")) {
    choices.push([
      L("SCHOOL_AND_ASK_MY_PARENTS_TO_PAY"),
      () => {
        if (chance(0.6)) {
          say(L("SCHOOL_AND_MY_PARENTS_AGREED_TO_PAY_2", { NOTE: note }));
          return enrollCollege(prog, major, L("SCHOOL_AND_YOUR_PARENTS_AGREED_TO_PAY"), note);
        }
        say(L("SCHOOL_AND_MY_PARENTS_REFUSED_TO_PAY"));
        notice(L("KID_EVENTS_NO_WAY"), L("SCHOOL_AND_YOUR_PARENTS_REFUSED_TO_PAY"), pay("parents"), true);
      },
    ]);
  }
  choices.push([
    L("SCHOOL_AND_TAKE_OUT_STUDENT_LOANS"),
    () => {
      state.studentLoans = (state.studentLoans || 0) + yearCost;
      say(L("SCHOOL_AND_I_TOOK_OUT_IN_STUDENT", { USD: usd(yearCost) }));
      enrollCollege(prog, major, L("SCHOOL_AND_YOU_TOOK_OUT_IN_STUDENT", { USD: usd(yearCost) }), note);
    },
  ]);
  if (!paid.gone.includes("self")) {
    choices.push([
      L("SCHOOL_AND_PAY_FOR_IT_MYSELF"),
      () => {
        if (state.money < yearCost) {
          return notice(
            L("HOUSING_CARS_FLAT_BROKE"),
            L("HEALTH_AND_YOU_CAN_T_AFFORD", { TO_LOWER_CASE: program.name.toLowerCase() }),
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
          L("SCHOOL_AND_YOU_PAID_FOR_YOURSELF", { USD: usd(yearCost), TO_LOWER_CASE: program.name.toLowerCase() }),
          note,
        );
      },
    ]);
  }
  choices.push([L("SOCIAL_ACCOUNTS_NEVER_MIND"), () => say(L("SCHOOL_AND_I_DECIDED_NOT_TO_GO_3", { NOTE: note }))]);
  jCard({
    tag: FL_I18N.L("SPEND_EVENTS_EDUCATION"),
    iconSrc: `edu/${program.ico}.png`,
    title: FL_I18N.L("SCHOOL_AND_ACCEPTED"),
    lead: `${FL_I18N.L("SCHOOL_AND_YOU_WERE_ACCEPTED_TO_2", { NOTE: note })}<br><br>${FL_I18N.L("SCHOOL_AND_HOW_WILL_YOU_PAY_FOR_2")}`,
    rows: [[program.name, note], ...(major ? [[FL_I18N.L("JOBS_MAJOR"), major]] : []), [FL_I18N.L("SCHOOL_AND_TUITION"), `${usd(tuition)}/yr`]],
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
    return notice(FL_I18N.L("JOBS_UNIVERSITY"), blocked, null, true);
  }
  eduSelectCard({
    ico: "edu/university.png",
    title: FL_I18N.L("JOBS_UNIVERSITY"),
    lead: L("SCHOOL_AND_APPLY_TO_UNIVERSITY_TODAY"),
    selects: [[L("SCHOOL_AND_PICK_YOUR_MAJOR"), UNI_MAJORS]],
    btn: L("SCHOOL_AND_APPLY_TO_UNIVERSITY"),
    go: (key) => {
      const major = UNI_MAJORS[key];
      const school = newCollege("uni", major).name;
      say(L("SCHOOL_AND_I_APPLIED_TO_TO_STUDY_2", { SCHOOL: school, MAJOR: major }));
      if (!accepted(25, state.hsGrades)) {
        say(L("SCHOOL_AND_I_WAS_REJECTED_BY_3", { SCHOOL: school }));
        return notice(
          FL_I18N.L("LIFE_EVENTS_REJECTED"),
          L("SCHOOL_AND_YOUR_APPLICATION_TO_WAS_REJECTED_2", { SCHOOL: school, VALUE: state.hsGrades != null && state.hsGrades < 40 ? `<br><br>${FL_I18N.L("SCHOOL_AND_YOUR_HIGH_SCHOOL_GRADES_WERE")}` : "" }),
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
    tag: FL_I18N.L("SPEND_EVENTS_EDUCATION"),
    iconSrc: `edu/${info.ico}.png`,
    title: info.name,
    close: true,
    lead: prog === "grad" && major ? L("SCHOOL_AND_APPLY_TO_GRADUATE_SCHOOL_TO", { MAJOR: major }) : info.verb,
    rows: [[FL_I18N.L("DEATH_AND_LENGTH"), FL_I18N.L("SCHOOL_AND_YEARS", { YEARS: info.years })]],
    choices: [
      [
        L("SCHOOL_AND_APPLY_TO", { TO_LOWER_CASE: info.name.toLowerCase() }),
        () => {
          const name = newCollege(prog, major).name;
          say(L("SCHOOL_AND_I_APPLIED_TO_2", { NAME: name }));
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
            say(L("SCHOOL_AND_I_WAS_REJECTED_BY_2", { NAME: name }));
            return notice(FL_I18N.L("LIFE_EVENTS_REJECTED"), L("SCHOOL_AND_YOUR_APPLICATION_TO_WAS_REJECTED_3", { NAME: name }), null, true);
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
    title: L("PERK_DIPLOMA"),
    lead: L("SCHOOL_AND_BECOME_AN_OVERNIGHT_EXPERT_IN"),
    selects: [
      [L("SCHOOL_AND_PICK_YOUR_DEGREE"), progs.map((key) => EDU_PROGS[key].name)],
      [L("SCHOOL_AND_PICK_YOUR_MAJOR"), UNI_MAJORS],
    ],
    btn: L("SCHOOL_AND_GET_MY_DIPLOMA"),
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
        ? L("SCHOOL_AND_DEGREE_IN", { TO_LOWER_CASE: EDU_PROGS[kind].name.toLowerCase(), DEGREE: degree })
        : (EDU_PROGS[kind].degree || EDU_PROGS[kind].name).toLowerCase();
      say(L("SCHOOL_AND_I_RECEIVED_A_GOLDEN_DIPLOMA_2", { DESC: desc }));
      notice(
        L("SCHOOL_AND_GOLDEN_DIPLOMA"),
        L("SCHOOL_AND_YOU_RECEIVED_A_GOLDEN_DIPLOMA_2", { DESC: desc }),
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
  sTitle.textContent = FL_I18N.L("DEATH_AND_SCHOOL");
  sSub.style.display = "none";
  sBack.innerHTML = X_ICON;
  sBack.onclick = () => screen.classList.remove("open");
  const row = (id, icon, titleText, sub, extra) =>
    `<div class="row" data-cs="${id}"><img src="${icon}"><div class="t"><b>${titleText}</b>${sub}</div>${extra}</div>`;
  const stressBar = `<div class="rel">${FL_I18N.L("JOBS_AND_STRESS")} <i><u style="width:${Math.max(school.stress, 2)}%;background:${school.stress > 60 ? "#b3261e" : school.stress > 40 ? "#f5841f" : "#2fa03b"}"></u></i></div>`;
  sList.innerHTML =
    row("info", `edu/${EDU_PROGS[school.prog].ico}.png`, school.level, sBar(FL_I18N.L("JOBS_AND_GRADES"), school.grades), DOTS) +
    (school.club
      ? row(
          "myclub",
          `xc/${clubBy(school.club.id)[2]}.png`,
          clubBy(school.club.id)[1],
          `<span>${FL_I18N.L("DEATH_AND_VIEW_YOUR_EXTRACURRICULAR_ACTIVITY")}</span>`,
          DOTS,
        )
      : "") +
    row("schedule", "edu/schedule.png", FL_I18N.L("JOBS_AND_SCHEDULE"), stressBar, DOTS) +
    row(
      "golden",
      "school/golden-diploma.png",
      L("PERK_DIPLOMA"),
      `<span>${FL_I18N.L("SCHOOL_AND_BECOME_AN_OVERNIGHT_EXPERT_IN")}</span>`,
      DOTS,
    ) +
    `<div class="sec">${FL_I18N.L("GAME_HTML_ACTIVITIES")}</div>` +
    row("clubs", "xc/soccer.png", FL_I18N.L("GAME_HTML_ACTIVITIES"), `<span>${FL_I18N.L("DEATH_AND_JOIN_AN_EXTRACURRICULAR_ACTIVITY")}</span>`, CHEV) +
    row("class", "edu/pencil.png", FL_I18N.L("KID_EVENTS_CLASS"), sBar(FL_I18N.L("WAR_AND_POPULARITY"), school.popularity), CHEV) +
    row("drop", "edu/drop.png", L("DEATH_AND_DROP_OUT"), `<span>${FL_I18N.L("DEATH_AND_DROP_OUT_OF", { TO_LOWER_CASE: school.level.toLowerCase() })}</span>`, DOTS) +
    row("faculty", "edu/faculty.png", FL_I18N.L("DEATH_AND_FACULTY"), `<span>${FL_I18N.L("DEATH_AND_INTERACT_WITH_YOUR_TEACHERS")}</span>`, CHEV) +
    row("nurse", "school/woman-doctor.png", FL_I18N.L("JOBS_NURSE"), `<span>${FL_I18N.L("DEATH_AND_VISIT_THE_SCHOOL_NURSE")}</span>`, DOTS) +
    row("skip", "edu/skip.png", L("DEATH_AND_SKIP_SCHOOL"), `<span>${FL_I18N.L("DEATH_AND_SKIP_CLASS_AND_DO_SOMETHING")}</span>`, DOTS) +
    row("study", "edu/study.png", L("DEATH_AND_STUDY_HARDER"), `<span>${FL_I18N.L("WAR_AND_PUT_IN_SOME_EXTRA_EFFORT")}</span>`, DOTS);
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
        say(L("SCHOOL_AND_I_BEGAN_STUDYING_HARDER_FOR", { LEVEL: level }));
      }
      screen.classList.remove("open");
      notice(L("DEATH_AND_NOSE_IN_THE_BOOKS"), L("SCHOOL_AND_YOU_BEGAN_STUDYING_HARDER_FOR", { LEVEL: level }), null, true);
      return;
    }
    if (action === "skip") {
      return skipSchool();
    } else if (action === "drop") {
      return iosConfirm(
        FL_I18N.L("JOBS_AND_CONFIRM"),
        L("SCHOOL_AND_ARE_YOU_SURE_YOU_WANT", { TO_LOWER_CASE: school.level.toLowerCase() }),
        () => {
          say(L("SCHOOL_AND_I_DROPPED_OUT_OF", { NAME: school.name }));
          state.school = null;
          renderJobLine();
          updateDockTab();
          renderAvatar();
          notice(L("SCHOOL_AND_DROPPED_OUT"), L("DEATH_AND_YOU_DROPPED_OUT_OF", { NAME: school.name }), null, true);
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
    tag: FL_I18N.L("SPEND_EVENTS_EDUCATION"),
    iconSrc: "edu/schedule.png",
    title: FL_I18N.L("JOBS_AND_SCHEDULE"),
    close: true,
    lead: L("SCHOOL_AND_PICK_YOUR_CLASS_SCHEDULE"),
    rows: [[FL_I18N.L("SCHOOL_AND_CURRENT"), school.schedule]],
    bars: [[FL_I18N.L("JOBS_AND_STRESS"), school.stress, school.stress > 60 ? "#b3261e" : "#2fa03b"]],
    choices: [
      [
        L("SCHOOL_AND_FULL_TIME_STUDENT"),
        () => {
          if (school.schedule === "Part-Time") {
            school.years = Math.max(state.age - school.start + 1, Math.round(school.years / 1.5));
          }
          school.schedule = "Full-Time";
          say(L("SCHOOL_AND_I_SWITCHED_TO_A_FULL"));
          openCollege();
        },
      ],
      [
        L("SCHOOL_AND_PART_TIME_STUDENT"),
        () => {
          if (school.schedule === "Full-Time") {
            school.years = Math.round(school.years * 1.5);
          }
          school.schedule = "Part-Time";
          school.stress = clamp(school.stress - 15);
          say(L("SCHOOL_AND_I_SWITCHED_TO_A_PART"));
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
    say(L("SCHOOL_AND_I_FAILED_MY_FINAL_YEAR", { NAME: school.name }));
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
    ? L("SCHOOL_AND_A_DEGREE_IN", { MAJOR: school.major })
    : prog.degree
      ? `a ${prog.degree.replace(/ Degree$/, " degree")}`
      : L("SCHOOL_AND_AN_ASSOCIATE_S_DEGREE");
  say(L("SCHOOL_AND_I_GRADUATED_FROM_WITH", { NAME: school.name, DEGREE_TEXT: degreeText }));
  setTimeout(
    () =>
      whenClear(() =>
        jCard({
          tag: FL_I18N.L("SPEND_EVENTS_EDUCATION"),
          iconSrc: "edu/grad-cap.png",
          title: FL_I18N.L("DEATH_AND_GRADUATION"),
          lead: L("SCHOOL_AND_YOU_GRADUATED_FROM_WITH", { NAME: school.name, DEGREE_TEXT: degreeText }),
          rows: [
            [FL_I18N.L("JOBS_SCHOOL"), school.name],
            ...(school.major ? [[FL_I18N.L("JOBS_MAJOR"), school.major]] : []),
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
  L("SCHOOL_AND_DILLIGENT_DOWNS"),
  L("SCHOOL_AND_CHURCHILL_MEADOWS"),
  L("SCHOOL_AND_SARATOGA_PARK"),
  L("SCHOOL_AND_BELMONT_FIELDS"),
  L("SCHOOL_AND_PIMLICO_RUN"),
  L("SCHOOL_AND_SANTA_ANITA_OAKS"),
  L("SCHOOL_AND_KEENELAND_GREEN"),
  L("SCHOOL_AND_DEL_MAR_DOWNS"),
  L("SCHOOL_AND_AQUEDUCT_ACRES"),
  L("SCHOOL_AND_GULFSTREAM_PARK"),
  L("SCHOOL_AND_ASCOT_HEATH"),
  L("SCHOOL_AND_EPSOM_RIDGE"),
  L("SCHOOL_AND_LONGCHAMP_LANE"),
  L("SCHOOL_AND_FLEMINGTON_FLATS"),
  L("SCHOOL_AND_ROYAL_RANDWICK"),
];
const HORSE_NAMES = [
  L("SCHOOL_AND_RED_RUM"),
  L("SCHOOL_AND_OLD_SOL"),
  FL_I18N.L("ACCOUNT_MARKET_ATLAS"),
  L("SCHOOL_AND_PHONY_PONY"),
  FL_I18N.L("SCHOOL_AND_DASHER"),
  FL_I18N.L("SCHOOL_AND_SEABISCUIT"),
  L("SCHOOL_AND_THUNDER_HOOF"),
  L("SCHOOL_AND_LUCKY_STRIKE"),
  L("SCHOOL_AND_MIDNIGHT_RUN"),
  L("SCHOOL_AND_GALLOP_POLL"),
  L("SCHOOL_AND_HAY_GIRL"),
  L("SCHOOL_AND_NEIGH_SAYER"),
  L("SCHOOL_AND_SIR_TROTS_A_LOT"),
  L("SCHOOL_AND_MANE_EVENT"),
  L("SCHOOL_AND_USAIN_COLT"),
  L("SCHOOL_AND_PONY_SOPRANO"),
  L("SCHOOL_AND_SECRETARIAT_JR"),
  L("SCHOOL_AND_BLACK_BEAUTY"),
  L("SCHOOL_AND_WHINNY_THE_POOH"),
  L("SCHOOL_AND_HOOF_HEARTED"),
  L("SCHOOL_AND_NACHO_HORSE"),
  L("SCHOOL_AND_FURIOUS_FRED"),
  L("SCHOOL_AND_SILVER_BULLET"),
  L("SCHOOL_AND_LIGHTNING_BOLT"),
  FL_I18N.L("SCHOOL_AND_BUTTERCUP"),
  L("SCHOOL_AND_BIG_BROWN"),
  L("SCHOOL_AND_ROCKET_MAN"),
  L("SCHOOL_AND_CLIP_CLOP"),
  L("SCHOOL_AND_STABLE_GENIUS"),
  FL_I18N.L("SCHOOL_AND_SPIRIT"),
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
    return show(L("TIMBER_METALS_HORSE_RACES"), L("SCHOOL_AND_YOU_MUST_BE_18_TO"));
  }
  const track = any(TRACKS);
  ev.innerHTML = `
      <div class="jm-x" id="propX" style="left:-14px;top:-14px">${HX}</div>
      <div class="jm-tag" style="margin-top:12px">${FL_I18N.L("TIMBER_METALS_LEISURE")}</div>
      <h4><img src="horse/jockey.png"><span>${track}</span></h4>
      <div class="lead">${FL_I18N.L("SCHOOL_AND_GO_TO_THE_HORSE_RACES")}</div>
      <table class="hr-one"><tbody><tr><td><b>${FL_I18N.L("TIMBER_METALS_ADMISSION")}</b> $10</td></tr></tbody></table>
      <button class="jm-apply ev-btn" id="hrGo">${FL_I18N.L("LIFE_AND_LET_S_GO")}</button>`;
  ev.style.overflow = "visible";
  document.getElementById("propX").onclick = closeCard;
  document.getElementById("hrGo").onclick = () => {
    if (state.money < 10) {
      closeCard();
      return notice(L("MY_JOB_NOT_ENOUGH_MONEY"), L("SCHOOL_AND_YOU_CAN_T_AFFORD_THE"));
    }
    state.money -= 10;
    renderStats();
    say(L("SCHOOL_AND_I_WENT_TO_THE_HORSE", { TRACK: track }));
    horseBets(track);
  };
  evWrap.classList.add("open");
}
function horseBets(track) {
  const horses = [...HORSE_NAMES].sort(() => Math.random() - 0.5).slice(0, 5);
  const bets = [
    10, 50, 100, 250, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000, 250000, 500000, 1000000,
  ].filter((bet) => bet <= state.money);
  ev.innerHTML = `
      <div class="jm-x" id="propX" style="left:-14px;top:-14px">${HX}</div>
      <div class="jm-tag" style="margin-top:12px">${FL_I18N.L("SCHOOL_AND_TRACK")}</div>
      <h4><img src="horse/face-horse.png"><span>${track}</span></h4>
      <div class="lead">${FL_I18N.L("TIMBER_METALS_PLACE_YOUR_BETS")}</div>
      <table class="hr-one"><tbody><tr><td><b>${FL_I18N.L("RELATIONSHIPS_AND_BANK_BALANCE")}</b> ${usd(state.money)}</td></tr></tbody></table>
      <label class="hr-lab">${FL_I18N.L("SCHOOL_AND_PICK_YOUR_HORSE")}</label>
      <div class="hr-sel"><select id="hrHorse">${horses.map((label, value) => `<option value="${value}">${label}</option>`).join("")}</select></div>
      ${bets.length ? `<label class="hr-lab">${FL_I18N.L("SCHOOL_AND_BET_AMOUNT")}</label>
      <div class="hr-sel"><select id="hrAmt">${bets.map((amount) => `<option value="${amount}">${usd(amount)}</option>`).join("")}</select></div>
      <button class="jm-apply ev-btn" id="hrBet">${FL_I18N.L("SCHOOL_AND_PLACE_BET")}</button>` : ""}
      <button class="jm-apply ev-btn" id="hrWatch">${FL_I18N.L("SCHOOL_AND_I_JUST_WANT_TO_WATCH")}</button>`;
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
  ev.innerHTML = `
      <div class="jm-tag" style="margin-top:12px">${FL_I18N.L("SCHOOL_AND_TRACK")}</div>
      <h4><img src="horse/face-horse.png"><span>${track}</span></h4>
      <div class="hr-track">${horses.map((horse, lane) => `<i class="hr-trail" style="top:${LANE_Y[lane] * 100}%;background:${LANE_COLORS[lane]}"></i><img class="hr-horse" src="horse/racehorse${lane + 1}.png" style="top:${LANE_Y[lane] * 100}%;animation-delay:-${(lane * 0.07).toFixed(2)}s">`).join("")}</div>
      <div class="hr-list">${horses.map((horse, lane) => `<div class="hr-item">${lane === pick ? '<img class="hr-cash" src="horse/dollar-bill.png">' : ""}<span class="hr-bar" style="background:${LANE_COLORS[lane]}">${horse}</span><span class="hr-place" data-p="${lane}"></span></div>`).join("")}</div>
      <div class="hr-msg" id="hrMsg">${pick >= 0 ? `${FL_I18N.L("SCHOOL_AND_YOU_HAVE", { USD: usd(bet) })}<br>${FL_I18N.L("SCHOOL_AND_RIDING_ON_TO_WIN", { HORSES: horses[pick] })}` : L("SCHOOL_AND_YOU_RE_JUST_HERE_TO")}</div>
      <button class="jm-apply ev-btn hr-green" id="hrStart">${FL_I18N.L("SCHOOL_AND_START_THE_RACE")}</button>`;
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
            ? `<img src="horse/trophy.png"><span>${FL_I18N.L("SCHOOL_AND_WON", { WINNER: winner })}</span>`
            : won
              ? `<img src="emoji/1f911.png"><span>${FL_I18N.L("SPIRITS_AND_YOU_WON")}</span>`
              : `<img src="emoji/1f631.png"><span>${FL_I18N.L("SPIRITS_AND_YOU_LOST")}</span>`;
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
              ? L("SCHOOL_AND_I_BET_ON_AND_WON", { USD: usd(bet), HORSES: horses[pick], USD_2: usd(payout) })
              : L("SCHOOL_AND_I_BET_ON_AND_LOST", { USD: usd(bet), HORSES: horses[pick] }),
          );
        } else {
          say(L("SCHOOL_AND_I_WATCHED_WIN_THE_RACE", { WINNER: winner }));
        }
        renderStats();
        ev.insertAdjacentHTML(
          "beforeend",
          `<button class="jm-apply ev-btn hr-green" id="hrDone">${FL_I18N.L("SOCIAL_ACCOUNTS_CONTINUE")}</button>`,
        );
        document.getElementById("hrDone").onclick = () => {
          closeCard();
          if (!(pick < 0)) {
            if (won) {
              notice(
                L("SCHOOL_AND_WINNER_WINNER"),
                `${FL_I18N.L("SCHOOL_AND_WON_THE_RACE", { WINNER: winner })}<br><br>${FL_I18N.L("SCHOOL_AND_YOU_WON_BY_BETTING_ON", { USD: usd(payout), HORSES: horses[pick] })}`,
              );
            } else {
              notice(
                any([L("SCHOOL_AND_DAMN_HORSE"), L("SCHOOL_AND_GLUE_FACTORY"), L("LIFE_AND_SO_CLOSE"), L("SCHOOL_AND_SHOULD_HAVE_KNOWN")]),
                `${FL_I18N.L("SCHOOL_AND_WON_THE_RACE", { WINNER: winner })}<br><br>${FL_I18N.L("SCHOOL_AND_YOU_LOST_BY_BETTING_ON", { USD: usd(bet), HORSES: horses[pick] })}`,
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
