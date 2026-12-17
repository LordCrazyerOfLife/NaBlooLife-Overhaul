/*! Copyright (c) 2026 Free Life. All rights reserved. Unauthorized copying, re-hosting or redistribution of this code is prohibited. */
(() => {
  const e = {
      none: FL_I18N.L("JOBS_NONE"),
      hs: L("JOBS_HIGH_SCHOOL"),
      cc: L("SCHOOL_AND_COMMUNITY_COLLEGE"),
      uni: FL_I18N.L("JOBS_UNIVERSITY"),
      grad: L("JOBS_GRADUATE_SCHOOL"),
      business: L("SCHOOL_AND_BUSINESS_SCHOOL"),
      law: L("JOBS_LAW_SCHOOL"),
      medical: L("JOBS_MEDICAL_SCHOOL"),
      dental: L("JOBS_DENTAL_SCHOOL"),
      pharmacy: L("JOBS_PHARMACY_SCHOOL"),
      vet: L("JOBS_VETERINARY_SCHOOL"),
      nursing: L("JOBS_NURSING_SCHOOL"),
    },
    i = {
      None: "none",
      "High School": "hs",
      "Community College": "cc",
      University: "uni",
      "Graduate School": "grad",
      "Business School": "business",
      "Law School": "law",
      "Medical School": "medical",
      "Dental School": "dental",
      "Pharmacy School": "pharmacy",
      "Veterinary School": "vet",
      "Nursing School": "nursing",
      "Flight School": "uni",
      Seminary: "none",
    },
    n = (e) => degrees().some((i) => i.prog === e),
    o = (e) =>
      "none" === e ||
      ("hs" === e
        ? null != state.hsGrades || degrees().length > 0 || !state.droppedOut
        : "cc" === e
          ? n("cc") || n("uni") || !!state.degree
          : "uni" === e
            ? hasUni()
            : n(e)),
    t = (e, i = [], n = {}) => ({ edu: "uni", majors: e, alt: i, ...n }),
    s = [FL_I18N.L("SCHOOL_AND_BIOLOGY"), FL_I18N.L("AVATAR_AND_CHEMISTRY"), FL_I18N.L("SCHOOL_AND_PHYSICS")],
    r = {
      Accountant: t([FL_I18N.L("HOUSING_CARS_ACCOUNTING")], [FL_I18N.L("RELATIONSHIPS_AND_FINANCE"), FL_I18N.L("SCHOOL_AND_ECONOMICS"), FL_I18N.L("KID_EVENTS_BUSINESS")]),
      "Jr. Banker": t([FL_I18N.L("HOUSING_CARS_ACCOUNTING"), FL_I18N.L("RELATIONSHIPS_AND_FINANCE")], [FL_I18N.L("SCHOOL_AND_ECONOMICS"), FL_I18N.L("KID_EVENTS_BUSINESS")]),
      Banker: t([FL_I18N.L("HOUSING_CARS_ACCOUNTING"), FL_I18N.L("RELATIONSHIPS_AND_FINANCE")], [FL_I18N.L("SCHOOL_AND_ECONOMICS"), FL_I18N.L("KID_EVENTS_BUSINESS")]),
      "Sr. Banker": t([FL_I18N.L("HOUSING_CARS_ACCOUNTING"), FL_I18N.L("RELATIONSHIPS_AND_FINANCE")], [FL_I18N.L("SCHOOL_AND_ECONOMICS"), FL_I18N.L("KID_EVENTS_BUSINESS")]),
      "Jr. Financial Advisor": t([FL_I18N.L("RELATIONSHIPS_AND_FINANCE")], [FL_I18N.L("SCHOOL_AND_ECONOMICS"), FL_I18N.L("HOUSING_CARS_ACCOUNTING"), FL_I18N.L("KID_EVENTS_BUSINESS")]),
      "Financial Advisor": t([FL_I18N.L("RELATIONSHIPS_AND_FINANCE")], [FL_I18N.L("SCHOOL_AND_ECONOMICS"), FL_I18N.L("HOUSING_CARS_ACCOUNTING"), FL_I18N.L("KID_EVENTS_BUSINESS")]),
      "Sr. Financial Advisor": t([FL_I18N.L("RELATIONSHIPS_AND_FINANCE")], [FL_I18N.L("SCHOOL_AND_ECONOMICS"), FL_I18N.L("HOUSING_CARS_ACCOUNTING"), FL_I18N.L("KID_EVENTS_BUSINESS")]),
      "Financial Analyst": t([FL_I18N.L("RELATIONSHIPS_AND_FINANCE")], [FL_I18N.L("SCHOOL_AND_ECONOMICS"), FL_I18N.L("AVATAR_AND_MATHEMATICS"), FL_I18N.L("HOUSING_CARS_ACCOUNTING"), FL_I18N.L("KID_EVENTS_BUSINESS")]),
      "Jr. Internal Auditor": t([FL_I18N.L("HOUSING_CARS_ACCOUNTING")], [FL_I18N.L("RELATIONSHIPS_AND_FINANCE"), FL_I18N.L("KID_EVENTS_BUSINESS"), FL_I18N.L("SCHOOL_AND_ECONOMICS")]),
      "Internal Auditor": t([FL_I18N.L("HOUSING_CARS_ACCOUNTING")], [FL_I18N.L("RELATIONSHIPS_AND_FINANCE"), FL_I18N.L("KID_EVENTS_BUSINESS"), FL_I18N.L("SCHOOL_AND_ECONOMICS")]),
      "Sr. Internal Auditor": t([FL_I18N.L("HOUSING_CARS_ACCOUNTING")], [FL_I18N.L("RELATIONSHIPS_AND_FINANCE"), FL_I18N.L("KID_EVENTS_BUSINESS"), FL_I18N.L("SCHOOL_AND_ECONOMICS")]),
      "Jr. Business Analyst": t([FL_I18N.L("RELATIONSHIPS_AND_FINANCE")], [FL_I18N.L("KID_EVENTS_BUSINESS"), FL_I18N.L("SCHOOL_AND_ECONOMICS"), L("SCHOOL_AND_INFORMATION_SYSTEMS")]),
      "Business Analyst": t([FL_I18N.L("RELATIONSHIPS_AND_FINANCE")], [FL_I18N.L("KID_EVENTS_BUSINESS"), FL_I18N.L("SCHOOL_AND_ECONOMICS"), L("SCHOOL_AND_INFORMATION_SYSTEMS")]),
      "Sr. Business Analyst": t([FL_I18N.L("RELATIONSHIPS_AND_FINANCE")], [FL_I18N.L("KID_EVENTS_BUSINESS"), FL_I18N.L("SCHOOL_AND_ECONOMICS"), L("SCHOOL_AND_INFORMATION_SYSTEMS")]),
      "Operations Analyst": t([L("SCHOOL_AND_INFORMATION_SYSTEMS"), FL_I18N.L("RELATIONSHIPS_AND_FINANCE")], [FL_I18N.L("KID_EVENTS_BUSINESS"), FL_I18N.L("SCHOOL_AND_ECONOMICS")]),
      Stockbroker: t([FL_I18N.L("RELATIONSHIPS_AND_FINANCE")], [FL_I18N.L("SCHOOL_AND_ECONOMICS"), FL_I18N.L("KID_EVENTS_BUSINESS")]),
      "Policy Analyst": t([L("SCHOOL_AND_POLITICAL_SCIENCE")], [FL_I18N.L("SCHOOL_AND_ECONOMICS"), FL_I18N.L("SCHOOL_AND_SOCIOLOGY")]),
      Lobbyist: t([L("SCHOOL_AND_POLITICAL_SCIENCE")], [L("SCHOOL_AND_CRIMINAL_JUSTICE"), FL_I18N.L("SCHOOL_AND_ECONOMICS")]),
      "Communications Director": t([FL_I18N.L("SCHOOL_AND_COMMUNICATIONS")], [FL_I18N.L("SCHOOL_AND_JOURNALISM"), FL_I18N.L("WEB_AND_ENGLISH"), FL_I18N.L("SCHOOL_AND_MARKETING"), FL_I18N.L("KID_EVENTS_BUSINESS")], {
        exp: 5,
      }),
      "PR Assistant": t([FL_I18N.L("SCHOOL_AND_COMMUNICATIONS"), FL_I18N.L("WEB_AND_ENGLISH"), FL_I18N.L("SCHOOL_AND_JOURNALISM")], [FL_I18N.L("SCHOOL_AND_MARKETING"), FL_I18N.L("KID_EVENTS_BUSINESS")]),
      "Public Relations Manager": t([FL_I18N.L("SCHOOL_AND_COMMUNICATIONS"), FL_I18N.L("WEB_AND_ENGLISH"), FL_I18N.L("SCHOOL_AND_JOURNALISM")], [FL_I18N.L("SCHOOL_AND_MARKETING"), FL_I18N.L("KID_EVENTS_BUSINESS")]),
      "Assistant Vice President": { edu: "business", exp: 15, entry: !0 },
      "Vice President": { edu: "business", promo: "business" },
      "First Vice President": { edu: "business", promo: "business" },
      "Senior Vice President": { edu: "business", promo: "business" },
      "Executive Vice President": { edu: "business", promo: "business" },
      "Managing Director": { edu: "business", promo: "business" },
      President: { edu: "business", promo: "business" },
      "Chief Executive Officer (CEO)": { edu: "business", promo: "business" },
      "Computer Programmer": t([L("SCHOOL_AND_COMPUTER_SCIENCE")], [L("SCHOOL_AND_INFORMATION_SYSTEMS"), FL_I18N.L("AVATAR_AND_MATHEMATICS"), FL_I18N.L("AVATAR_AND_ENGINEERING")]),
      "Database Administrator": t([L("SCHOOL_AND_COMPUTER_SCIENCE")], [L("SCHOOL_AND_INFORMATION_SYSTEMS")]),
      "Technical Support Specialist": t([L("SCHOOL_AND_COMPUTER_SCIENCE")], [L("SCHOOL_AND_INFORMATION_SYSTEMS")]),
      "IT Support": t([L("SCHOOL_AND_COMPUTER_SCIENCE")], [L("SCHOOL_AND_INFORMATION_SYSTEMS")]),
      "Mobile App Developer": t([L("SCHOOL_AND_COMPUTER_SCIENCE")], [L("SCHOOL_AND_INFORMATION_SYSTEMS")]),
      "Jr. Animator": t([L("SCHOOL_AND_COMPUTER_SCIENCE")], [FL_I18N.L("KID_EVENTS_ART"), L("SCHOOL_AND_GRAPHIC_DESIGN"), FL_I18N.L("SCHOOL_AND_FILM")]),
      Animator: t([L("SCHOOL_AND_COMPUTER_SCIENCE")], [FL_I18N.L("KID_EVENTS_ART"), L("SCHOOL_AND_GRAPHIC_DESIGN"), FL_I18N.L("SCHOOL_AND_FILM")]),
      "Sr. Animator": t([L("SCHOOL_AND_COMPUTER_SCIENCE")], [FL_I18N.L("KID_EVENTS_ART"), L("SCHOOL_AND_GRAPHIC_DESIGN"), FL_I18N.L("SCHOOL_AND_FILM")]),
      "Jr. Architect": t([FL_I18N.L("AVATAR_AND_ARCHITECTURE")], [FL_I18N.L("AVATAR_AND_ENGINEERING")]),
      Architect: t([FL_I18N.L("AVATAR_AND_ARCHITECTURE")], [FL_I18N.L("AVATAR_AND_ENGINEERING")]),
      "Chemical Engineer": t([FL_I18N.L("AVATAR_AND_ENGINEERING")], [FL_I18N.L("AVATAR_AND_CHEMISTRY")]),
      "Mechanical Engineer": t([FL_I18N.L("AVATAR_AND_ENGINEERING")], [FL_I18N.L("SCHOOL_AND_PHYSICS")]),
      "Engineer I": t([FL_I18N.L("AVATAR_AND_ENGINEERING")], [FL_I18N.L("SCHOOL_AND_PHYSICS"), FL_I18N.L("AVATAR_AND_MATHEMATICS"), L("SCHOOL_AND_COMPUTER_SCIENCE")]),
      "Jr. Microbiologist": t([FL_I18N.L("SCHOOL_AND_BIOLOGY")], [FL_I18N.L("AVATAR_AND_CHEMISTRY")]),
      Microbiologist: t([FL_I18N.L("SCHOOL_AND_BIOLOGY")], [FL_I18N.L("AVATAR_AND_CHEMISTRY")]),
      "Jr. Biotechnologist": t([FL_I18N.L("SCHOOL_AND_BIOLOGY")], [FL_I18N.L("AVATAR_AND_CHEMISTRY")]),
      Biotechnologist: t([FL_I18N.L("SCHOOL_AND_BIOLOGY")], [FL_I18N.L("AVATAR_AND_CHEMISTRY")]),
      "Sr. Biotechnologist": t([FL_I18N.L("SCHOOL_AND_BIOLOGY")], [FL_I18N.L("AVATAR_AND_CHEMISTRY")]),
      "Environmental Scientist": t([FL_I18N.L("SCHOOL_AND_PHYSICS")], [FL_I18N.L("SCHOOL_AND_BIOLOGY"), FL_I18N.L("AVATAR_AND_CHEMISTRY")]),
      "Forensic Scientist": t([L("SCHOOL_AND_CRIMINAL_JUSTICE"), FL_I18N.L("AVATAR_AND_CHEMISTRY")], [FL_I18N.L("SCHOOL_AND_BIOLOGY")]),
      "Crime Scene Technician": t([L("SCHOOL_AND_CRIMINAL_JUSTICE")], [FL_I18N.L("AVATAR_AND_CHEMISTRY"), FL_I18N.L("SCHOOL_AND_BIOLOGY")]),
      "Marine Biologist": { edu: "grad", majors: [FL_I18N.L("SCHOOL_AND_BIOLOGY")], alt: [FL_I18N.L("AVATAR_AND_MATHEMATICS")] },
      "Jr. Archaeologist": { edu: "grad", majors: [FL_I18N.L("AVATAR_AND_HISTORY")], alt: [FL_I18N.L("KID_EVENTS_ART"), FL_I18N.L("SCHOOL_AND_SOCIOLOGY")] },
      Archaeologist: { edu: "grad", majors: [FL_I18N.L("AVATAR_AND_HISTORY")], alt: [FL_I18N.L("KID_EVENTS_ART"), FL_I18N.L("SCHOOL_AND_SOCIOLOGY")] },
      "Sr. Archaeologist": { edu: "grad", majors: [FL_I18N.L("AVATAR_AND_HISTORY")], alt: [FL_I18N.L("KID_EVENTS_ART"), FL_I18N.L("SCHOOL_AND_SOCIOLOGY")] },
      Mortician: t([FL_I18N.L("AVATAR_AND_CHEMISTRY")], [FL_I18N.L("SCHOOL_AND_BIOLOGY")]),
      "History Teacher": t([FL_I18N.L("AVATAR_AND_HISTORY")]),
      "Jr. Private Investigator": t([L("SCHOOL_AND_CRIMINAL_JUSTICE")], [FL_I18N.L("SCHOOL_AND_PSYCHOLOGY"), FL_I18N.L("SCHOOL_AND_SOCIOLOGY")]),
      "Private Investigator": t([L("SCHOOL_AND_CRIMINAL_JUSTICE")], [FL_I18N.L("SCHOOL_AND_PSYCHOLOGY"), FL_I18N.L("SCHOOL_AND_SOCIOLOGY")]),
      "Jr. Detective": t([L("SCHOOL_AND_CRIMINAL_JUSTICE")], [FL_I18N.L("SCHOOL_AND_PSYCHOLOGY"), FL_I18N.L("SCHOOL_AND_SOCIOLOGY"), L("SCHOOL_AND_POLITICAL_SCIENCE")], {
        exp: 10,
        entry: !0,
      }),
      Detective: t([L("SCHOOL_AND_CRIMINAL_JUSTICE")], [FL_I18N.L("SCHOOL_AND_PSYCHOLOGY"), FL_I18N.L("SCHOOL_AND_SOCIOLOGY"), L("SCHOOL_AND_POLITICAL_SCIENCE")]),
      Teacher: t([FL_I18N.L("SPEND_EVENTS_EDUCATION")], [FL_I18N.L("WEB_AND_ENGLISH"), FL_I18N.L("AVATAR_AND_HISTORY"), FL_I18N.L("AVATAR_AND_MATHEMATICS"), ...s, FL_I18N.L("KID_EVENTS_MUSIC"), FL_I18N.L("KID_EVENTS_ART")]),
      "School Teacher": t([FL_I18N.L("SPEND_EVENTS_EDUCATION")], [FL_I18N.L("WEB_AND_ENGLISH"), FL_I18N.L("AVATAR_AND_HISTORY"), FL_I18N.L("AVATAR_AND_MATHEMATICS"), ...s, FL_I18N.L("KID_EVENTS_MUSIC"), FL_I18N.L("KID_EVENTS_ART")]),
      "Assistant Principal": { edu: "uni", promo: "grad" },
      Principal: { edu: "grad", promo: "grad" },
      "Assistant Superintendent": { edu: "grad", promo: "grad" },
      Superintendent: { edu: "grad", promo: "grad" },
      "School President": { edu: "grad", promo: "grad" },
      "School Psychologist": t([FL_I18N.L("SCHOOL_AND_PSYCHOLOGY")]),
      "Marriage Counselor": t([FL_I18N.L("SCHOOL_AND_PSYCHOLOGY")], [FL_I18N.L("SCHOOL_AND_SOCIOLOGY")]),
      Professor: { edu: "grad", exp: 10 },
      "School Administrator": {
        edu: "grad",
        majors: [FL_I18N.L("SPEND_EVENTS_EDUCATION")],
        alt: [FL_I18N.L("SCHOOL_AND_PSYCHOLOGY"), FL_I18N.L("AVATAR_AND_HISTORY"), FL_I18N.L("WEB_AND_ENGLISH")],
        exp: 5,
      },
      "College Dean": { edu: "uni", exp: 30 },
      "Jr. Graphic Designer": t([L("SCHOOL_AND_GRAPHIC_DESIGN")], [FL_I18N.L("KID_EVENTS_ART")]),
      "Graphic Designer": t([L("SCHOOL_AND_GRAPHIC_DESIGN")], [FL_I18N.L("KID_EVENTS_ART")]),
      "Sr. Graphic Designer": t([L("SCHOOL_AND_GRAPHIC_DESIGN")], [FL_I18N.L("KID_EVENTS_ART")]),
      "Jr. Fashion Designer": t([L("SCHOOL_AND_GRAPHIC_DESIGN")], [FL_I18N.L("KID_EVENTS_ART")]),
      "Fashion Designer": t([L("SCHOOL_AND_GRAPHIC_DESIGN")], [FL_I18N.L("KID_EVENTS_ART")]),
      "Interior Designer": t([L("SCHOOL_AND_GRAPHIC_DESIGN"), FL_I18N.L("KID_EVENTS_ART")], [FL_I18N.L("AVATAR_AND_ARCHITECTURE")]),
      "Art Gallery Worker": t([FL_I18N.L("KID_EVENTS_ART")], [FL_I18N.L("AVATAR_AND_HISTORY")]),
      "Museum Worker": t([FL_I18N.L("AVATAR_AND_HISTORY")], [FL_I18N.L("KID_EVENTS_ART")]),
      "Exhibit Associate": t([FL_I18N.L("AVATAR_AND_HISTORY")], [FL_I18N.L("KID_EVENTS_ART")]),
      Reporter: t([FL_I18N.L("SCHOOL_AND_JOURNALISM")], [FL_I18N.L("WEB_AND_ENGLISH"), FL_I18N.L("SCHOOL_AND_COMMUNICATIONS")]),
      "Jr. Editor": t([FL_I18N.L("WEB_AND_ENGLISH")], [FL_I18N.L("SCHOOL_AND_JOURNALISM"), FL_I18N.L("SCHOOL_AND_COMMUNICATIONS")], { exp: 7 }),
      Editor: t([FL_I18N.L("WEB_AND_ENGLISH")], [FL_I18N.L("SCHOOL_AND_JOURNALISM"), FL_I18N.L("SCHOOL_AND_COMMUNICATIONS")]),
      "Sr. Editor": t([FL_I18N.L("WEB_AND_ENGLISH")], [FL_I18N.L("SCHOOL_AND_JOURNALISM"), FL_I18N.L("SCHOOL_AND_COMMUNICATIONS")]),
      "Apprentice Music Composer": t([FL_I18N.L("KID_EVENTS_MUSIC")]),
      "Music Composer": t([FL_I18N.L("KID_EVENTS_MUSIC")]),
      Choreographer: t([FL_I18N.L("KID_EVENTS_DANCE")], [FL_I18N.L("KID_EVENTS_THEATER")]),
      "Dance Instructor": t([FL_I18N.L("KID_EVENTS_DANCE")], [FL_I18N.L("KID_EVENTS_THEATER")]),
      "Jr. Translator": t([FL_I18N.L("SCHOOL_AND_COMMUNICATIONS")], [FL_I18N.L("WEB_AND_ENGLISH"), FL_I18N.L("SCHOOL_AND_JOURNALISM")]),
      Translator: t([FL_I18N.L("SCHOOL_AND_COMMUNICATIONS")], [FL_I18N.L("WEB_AND_ENGLISH"), FL_I18N.L("SCHOOL_AND_JOURNALISM")]),
      "Sr. Translator": t([FL_I18N.L("SCHOOL_AND_COMMUNICATIONS")], [FL_I18N.L("WEB_AND_ENGLISH"), FL_I18N.L("SCHOOL_AND_JOURNALISM")]),
      Writer: t([FL_I18N.L("WEB_AND_ENGLISH")], [FL_I18N.L("SCHOOL_AND_JOURNALISM"), FL_I18N.L("SCHOOL_AND_COMMUNICATIONS"), FL_I18N.L("AVATAR_AND_PHILOSOPHY")]),
      "Set Designer": { edu: "hs" },
      "Assistant Set Designer": { edu: "hs" },
      "Cat Behavior Consultant": t([FL_I18N.L("SCHOOL_AND_PSYCHOLOGY"), FL_I18N.L("SCHOOL_AND_BIOLOGY")]),
      "Pilot Trainee": { edu: "uni" },
      "Apprentice Midwife": { edu: "nursing" },
      Midwife: { edu: "nursing" },
      "Brain Surgeon": { edu: "medical" },
      "Family Physician": { edu: "medical" },
      "Plastic Surgeon": { edu: "medical" },
      "Jr. Psychiatrist": { edu: "medical" },
      Psychiatrist: { edu: "medical" },
      "Sr. Psychiatrist": { edu: "medical" },
      "Jr. Chiropractor": { edu: "medical" },
      Chiropractor: { edu: "medical" },
      "Jr. Physical Therapist": { edu: "medical" },
      "Physical Therapist": { edu: "medical" },
      Dentist: { edu: "dental" },
      "Dental Hygienist": { edu: "cc" },
      "Associate Nurse": { edu: "nursing" },
      "Clinical Nurse": { edu: "nursing" },
      "Advanced Clinician": { edu: "nursing" },
      "Clinical Nurse Specialist": { edu: "nursing" },
      Nurse: { edu: "nursing" },
      Lawyer: { edu: "law" },
      Magistrate: { edu: "law", field: "legal", fexp: 30, entry: !0 },
      Judge: { edu: "law", field: "legal", fexp: 30, entry: !0 },
      "Legal Secretary": { edu: "cc" },
      "Legal Records Manager": { edu: "cc" },
      Paralegal: { edu: "cc" },
      "Massage Therapist": { edu: "cc" },
      Chef: { edu: "cc" },
      "Line Cook": { edu: "hs", entry: !0 },
      "Short Order Cook": { edu: "hs", entry: !0 },
      "Apprentice Chef": { edu: "hs", entry: !0 },
      "Travel Associate": { edu: "hs" },
    },
    a =
      /^(Partner|Chief Executive Officer \(CEO\)|President|Chief Justice|Chief of Police|Fire Chief|School President|Superintendent|Executive Chef|Vice President of Engineering|Curator|Captain \(Fishery\)|General Manager( \(Fast Food\))?|Chief Pilot|Superstar Model|Master Sommelier|Funeral Director)$/,
    c =
      /^(Law Clerk|Junior Associate|Associate|Junior Partner|Partner|Lawyer|Paralegal|Legal Secretary|Legal Records Manager|Magistrate|Magistrate Court Judge|District Court Judge|Associate Chief Justice|Chief Justice|Judge)$/,
    l = (e) =>
      c.test(e.t)
        ? "legal"
        : /Corporate|Bank|Investment Bank|Insurance Agency/.test(e.c || "")
          ? "corporate"
          : /School|University/.test(e.c || "")
            ? "education"
            : e.c || "other",
    u = { legal: "legal", corporate: "corporate", education: "education" },
    d = (e) => {
      const n = r[e.t] || {};
      return {
        edu: n.edu || i[e.edu] || "none",
        majors: n.majors || [],
        alt: n.alt || [],
        exp: n.exp || 0,
        field: n.field,
        fexp: n.fexp || 0,
        entry: !!n.entry,
        promo: n.promo,
      };
    },
    m = (e) => (e.ladder && e.ladder[0] && e.ladder[0].t) || e.t,
    g = () => (state.careerBest ||= {}),
    h = () => !!mods.easyJobs,
    p = (e) => (e.length < 2 ? e.join("") : e.slice(0, -1).join(", ") + " or " + e[e.length - 1]);
  function y(i) {
    if (h()) return null;
    const n = d(i),
      t = [];
    if (o(n.edu)) {
      if (n.majors.length && ("uni" === n.edu || "grad" === n.edu)) {
        const e = mods.strictMajors ? n.majors : [...n.majors, ...n.alt],
          i = (() => {
            const e = degrees().find((e) => "uni" === e.prog);
            return e ? e.major : state.degree || null;
          })();
        e.includes(i) ||
          t.push([
            FL_I18N.L("CAREERS_DEGREE"),
            `${p(n.majors)}${!mods.strictMajors && n.alt.length ? ` (also: ${p(n.alt)})` : ""}`,
          ]);
      }
    } else t.push([FL_I18N.L("SPEND_EVENTS_EDUCATION"), e[n.edu]]);
    if (
      (n.exp &&
        (state.workYears || 0) < n.exp &&
        t.push([FL_I18N.L("INVEST_EXPERIENCE"), L("CAREERS_YEARS_OF_WORK_YOU_HAVE", { EXP: n.exp, WORK_YEARS: state.workYears || 0 })]),
      n.fexp &&
        ((state.fieldYears || {})[n.field] || 0) < n.fexp &&
        t.push([
          FL_I18N.L("INVEST_EXPERIENCE"),
          L("CAREERS_YEARS_OF_WORK_YOU_HAVE_2", { FEXP: n.fexp, U: u[n.field] || n.field, FIELD_YEARS: (state.fieldYears || {})[n.field] || 0 }),
        ]),
      i.ladder && i.rank > 0 && !n.entry)
    ) {
      const e = m(i),
        n = g()[e] ?? -1,
        o = i.rank === i.ladder.length - 1 && a.test(i.t);
      n < i.rank - 1 &&
        (o || (state.workYears || 0) < 3 * i.rank) &&
        t.push([FL_I18N.L("WAR_AND_RANK"), L("CAREERS_PROMOTION_FROM", { T: i.ladder[i.rank - 1].t })]);
    }
    return t.length ? t : null;
  }
  const S = openJob;
  openJob = function (i, n) {
    if ((S.apply(this, arguments), "freelance" === n || "military" === n || h())) return;
    const o = [...jmTable.querySelectorAll("tr")].find((e) => /Education:/.test(e.textContent));
    o && (o.innerHTML = `<td><b>${FL_I18N.L("HOUSING_CARS_EDUCATION")}</b> ${e[d(i).edu]}</td>`);
    const t = jmApply.onclick;
    jmApply.onclick = () => {
      if (!y(i)) return t();
      jmWrap.classList.remove("open");
      const e = i.minAge || ("parttime" === n ? 14 : 18);
      if (state.age < e) return notice(L("JOBS_AND_TOO_YOUNG"), L("CAREERS_YOU_MUST_BE_AT_LEAST", { E: e }), null, !0);
      screen.classList.remove("open");
      const o = jmTable.textContent.match(/Employer:\s*(.+?)Salary/)?.[1]?.trim() || L("CAREERS_THE_EMPLOYER");
      notice(FL_I18N.L("LIFE_EVENTS_REJECTED"), L("CAREERS_DECIDED_NOT_TO_HIRE_YOU", { O: o }), null, !0);
    };
  };
  const f = hireJob;
  hireJob = function (e) {
    const i = f.apply(this, arguments);
    if (state.job && state.job.t === e.t) {
      const e = m(state.job);
      (g()[e] = Math.max(g()[e] ?? -1, state.job.rank || 0)), (state.job.field = l(state.job));
    }
    return i;
  };
  const C = () => {
      const i = state.job,
        n = i && i.ladder && i.ladder[i.rank + 1];
      if (!n || h()) return null;
      const t = d(n);
      return t.promo && !o(t.promo) ? { next: n, need: e[t.promo] } : null;
    },
    A = promote;
  promote = function () {
    const e = C();
    if (e)
      return void (
        (state.job.toldPromo && state.job.toldPromo === state.age) ||
        ((state.job.toldPromo = state.age),
        say(L("CAREERS_I_WAS_PASSED_OVER_FOR", { T: e.next.t, NEED: e.need })),
        whenClear(() =>
          notice(L("CAREERS_PROMOTION_BLOCKED"), L("CAREERS_YOU_CAN_T_BE_PROMOTED", { T: e.next.t, NEED: e.need }), null, !0),
        ))
      );
    const i = A.apply(this, arguments);
    if (state.job) {
      const e = m(state.job);
      g()[e] = Math.max(g()[e] ?? -1, state.job.rank);
    }
    return i;
  };
  const E = openMyJob;
  (openMyJob = function () {
    E.apply(this, arguments);
    const e = C();
    if (!e) return;
    const i = [...ev.querySelectorAll("tr")].find((e) => /Next promotion:/.test(e.textContent));
    i && i.insertAdjacentHTML("afterend", `<tr><td><b>${FL_I18N.L("CAREERS_NEEDS")}</b> ${e.need}</td></tr>`);
  }),
    ageBtnEl.addEventListener("click", () => {
      const e = state.job;
      if (!e || state.dead) return;
      state.workYears = (state.workYears || 0) + 1;
      const i = e.field || l(e);
      if ((((state.fieldYears ||= {})[i] = (state.fieldYears[i] || 0) + 1), e.ladder)) {
        const i = m(e);
        g()[i] = Math.max(g()[i] ?? -1, e.rank || 0);
      }
    }),
    setTimeout(() => {
      const e = state.job;
      if (e && e.ladder) {
        const i = m(e);
        g()[i] = Math.max(g()[i] ?? -1, e.rank || 0);
      }
    }, 800),
    (window.CAREERS = {
      R: r,
      reqFor: d,
      missingFor: y,
      eduOK: o,
      reqText: (i) => {
        const n = d(i),
          o = [];
        return (
          "none" !== n.edu && o.push(n.majors.length ? `${e[n.edu]} (${p(n.majors)})` : e[n.edu]),
          n.exp && o.push(L("CAREERS_YEARS_OF_WORK", { EXP: n.exp })),
          n.fexp && o.push(L("CAREERS_YEARS_OF_WORK_2", { FEXP: n.fexp, U: u[n.field] || n.field })),
          i.ladder && i.rank > 0 && !n.entry && o.push(L("CAREERS_PROMOTION_FROM_2", { T: i.ladder[i.rank - 1].t })),
          o.join(" · ") || FL_I18N.L("JOBS_NONE")
        );
      },
      fieldOf: l,
    });
})();
